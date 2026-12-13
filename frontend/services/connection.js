import { api } from "@platform/services/api.js";

export function connectFarm({
  userID,
  visitID,
  onDenied,
  onFriendsChanged,
  onChanged,
  onSnapshot,
  onStatus,
  onExpired,
}) {
  let active = true;
  let socket;
  let retry;
  let attempts = 0;
  let synced = false;
  const pending = new Map();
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
      let message;
      try {
        message = JSON.parse(data);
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
      const command = pending.get(message.requestId);
      if (command) {
        clearTimeout(command.timer);
        pending.delete(message.requestId);
        if (message.type === "error")
          command.reject(new Error(message.message));
        else command.resolve(message);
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
            onDenied();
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
    send(command) {
      if (!synced || socket.readyState !== WebSocket.OPEN)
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
          socket.send(JSON.stringify({ ...command, id }));
        } catch (error) {
          pending.delete(id);
          clearTimeout(timer);
          reject(error);
        }
      });
    },
  };
}
