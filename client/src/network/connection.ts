import type { SessionUser } from "@platform/types/session";
import type { Cell, FarmCommand, PublicFarm } from "../entities/model.ts";
import type { FarmSnapshot } from "./contracts.ts";

interface ConnectionOptions {
  userID: string;
  visitID?: string;
  onDenied?(): void;
  onPresence?(position: Cell | null): void;
  onFriendsChanged?(): void;
  onChanged(user: SessionUser): void;
  onSnapshot(message: FarmSnapshot): void;
  onStatus(status: string): void;
  onExpired(): void;
}
interface PendingCommand {
  timer: ReturnType<typeof setTimeout>;
  resolve(message: FarmSnapshot): void;
  reject(error: unknown): void;
}
type SocketMessage =
  | FarmSnapshot
  | { type: "presence"; position: Cell | null }
  | { type: "friendsChanged" }
  | { type: "error"; message: string; requestId?: string };

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function publicFarm(value: unknown): value is PublicFarm {
  return (
    record(value) &&
    typeof value.version === "number" &&
    Array.isArray(value.plots) &&
    Array.isArray(value.objects) &&
    record(value.bounds) &&
    record(value.avatar)
  );
}
function isSnapshot(
  value: Record<string, unknown>,
): value is Record<string, unknown> & FarmSnapshot {
  return (
    value.type === "snapshot" &&
    publicFarm(value.farm) &&
    typeof value.serverTime === "string" &&
    (value.requestId === undefined || typeof value.requestId === "string") &&
    (value.helperXP === undefined || typeof value.helperXP === "number") &&
    (value.owner === undefined ||
      (record(value.owner) &&
        typeof value.owner.id === "string" &&
        typeof value.owner.name === "string"))
  );
}
function readMessage(data: unknown): SocketMessage | null {
  if (typeof data !== "string") return null;
  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    return null;
  }
  if (!record(value)) return null;
  if (value.type === "friendsChanged") return { type: "friendsChanged" };
  if (value.type === "presence") {
    const p = value.position;
    if (p === null) return { type: "presence", position: null };
    if (
      record(p) &&
      typeof p.col === "number" &&
      typeof p.row === "number" &&
      Number.isFinite(p.col) &&
      Number.isFinite(p.row)
    )
      return { type: "presence", position: { col: p.col, row: p.row } };
    return null;
  }
  if (isSnapshot(value)) return value;
  if (value.type === "error" && typeof value.message === "string")
    return {
      type: "error",
      message: value.message,
      requestId:
        typeof value.requestId === "string" ? value.requestId : undefined,
    };
  return null;
}

import { api } from "@platform/api/index";

export function connectFarm({
  userID,
  visitID,
  onDenied,
  onPresence,
  onFriendsChanged,
  onChanged,
  onSnapshot,
  onStatus,
  onExpired,
}: ConnectionOptions) {
  let active = true;
  let socket: WebSocket | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let attempts = 0;
  let synced = false;
  const pending = new Map<string, PendingCommand>();
  let sent: Cell | null = null;
  let latest: Cell | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  function publish() {
    timer = undefined;
    if (!active || !synced || socket?.readyState !== WebSocket.OPEN) return;
    if (sent?.col === latest?.col && sent?.row === latest?.row) return;
    socket.send(JSON.stringify({ type: "presence", position: latest }));
    sent = latest;
  }
  function disconnectPending() {
    for (const command of pending.values()) {
      clearTimeout(command.timer);
      command.reject(
        new Error(
          "Conexão interrompida. Confira o canteiro após a sincronização.",
        ),
      );
    }
    pending.clear();
  }
  function open() {
    if (!active) return;
    onStatus("Conectando");
    socket = new WebSocket(
      (location.protocol === "https:" ? "wss://" : "ws://") +
        location.host +
        (visitID ? `/ws?visit=${encodeURIComponent(visitID)}` : "/ws"),
    );
    socket.onmessage = ({ data }) => {
      if (!active) return;
      const message = readMessage(data);
      if (!message) return;
      if (message.type === "presence") {
        onPresence?.(message.position);
        return;
      }
      if (message.type === "friendsChanged") {
        onFriendsChanged?.();
        return;
      }
      if (message.type === "snapshot") {
        synced = true;
        attempts = 0;
        onSnapshot(message);
        onStatus("Sincronizado");
      }
      const requestID = message.requestId;
      const command = requestID ? pending.get(requestID) : undefined;
      if (command && requestID) {
        clearTimeout(command.timer);
        pending.delete(requestID);
        if (message.type === "error")
          command.reject(new Error(message.message));
        else command.resolve(message);
      }
    };
    socket.onclose = async () => {
      synced = false;
      clearTimeout(timer);
      timer = undefined;
      sent = null;
      if (active) onPresence?.(null);
      disconnectPending();
      if (!active) return;
      onStatus("Reconectando");
      try {
        const { user } = await api("session");
        if (!active) return;
        if (!user) {
          onExpired();
          return;
        }
        if (user.id !== userID) {
          onChanged(user);
          return;
        }
        if (visitID) {
          const { friends } = await api("friends");
          if (!active) return;
          if (!friends.some((friend) => friend.id === visitID)) {
            onDenied?.();
            return;
          }
        }
      } catch {
        /* Uma queda de rede também impede a consulta de sessão. */
      }
      if (active)
        retry = setTimeout(
          open,
          Math.min(15000, 600 * 2 ** Math.min(attempts++, 5)) +
            Math.random() * 200,
        );
    };
  }
  open();
  return {
    position(cell: Cell | null) {
      latest = cell;
      if (!cell || !sent) {
        clearTimeout(timer);
        publish();
        return;
      }
      if (
        timer === undefined &&
        (cell.col !== sent.col || cell.row !== sent.row)
      )
        timer = setTimeout(publish, 90);
    },
    close() {
      clearTimeout(timer);
      active = false;
      clearTimeout(retry);
      disconnectPending();
      socket?.close();
    },
    send(command: FarmCommand): Promise<FarmSnapshot> {
      const current = socket;
      if (!synced || !current || current.readyState !== WebSocket.OPEN)
        return Promise.reject(new Error("Aguarde a sincronização da fazenda."));
      const id = crypto.randomUUID();
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(id);
          reject(
            new Error(
              "A confirmação demorou. Confira o estado da fazenda antes de tentar de novo.",
            ),
          );
        }, 10000);
        pending.set(id, { resolve, reject, timer });
        try {
          current.send(JSON.stringify({ ...command, id }));
        } catch (error) {
          pending.delete(id);
          clearTimeout(timer);
          reject(error);
        }
      });
    },
  };
}
