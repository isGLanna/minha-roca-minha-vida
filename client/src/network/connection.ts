import type { SessionUser } from "@platform/types/session";
import type { FarmCommand, Snapshot } from "./farm-socket.ts";

type SocketMessage =
  | Snapshot
  | { type: "friendsChanged"; requestId?: never }
  | { type: "error"; requestId?: string; message: string };
type Pending = {
  resolve: (snapshot: Snapshot) => void;
  reject: (error: unknown) => void;
  timer: ReturnType<typeof setTimeout>;
};
interface ConnectionOptions {
  userID: string;
  visitID?: string;
  onDenied?: () => void;
  onFriendsChanged?: () => void;
  onChanged: (user: SessionUser) => void;
  onSnapshot: (message: Snapshot) => void;
  onStatus: (status: string) => void;
  onExpired: () => void;
}

import { api } from "@platform/api/index";

export function connectFarm({
  userID,
  visitID,
  onDenied,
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
  const pending = new Map<string, Pending>();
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
      let message: SocketMessage;
      try {
        if (typeof data !== "string") return;
        message = JSON.parse(data) as SocketMessage;
      } catch {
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
      const requestId = message.requestId;
      const command =
        requestId === undefined ? undefined : pending.get(requestId);
      if (command) {
        clearTimeout(command.timer);
        if (requestId !== undefined) pending.delete(requestId);
        if (message.type === "error")
          command.reject(new Error(message.message));
        else if (message.type === "snapshot") command.resolve(message);
      }
    };
    socket.onclose = async () => {
      synced = false;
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
    close() {
      active = false;
      clearTimeout(retry);
      disconnectPending();
      socket?.close();
    },
    send(command: FarmCommand): Promise<Snapshot> {
      const connection = socket;
      if (!synced || connection?.readyState !== WebSocket.OPEN)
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
          connection.send(JSON.stringify({ ...command, id }));
        } catch (error) {
          pending.delete(id);
          clearTimeout(timer);
          reject(error);
        }
      });
    },
  };
}
