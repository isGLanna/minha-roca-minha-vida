import type { AccountChange, SessionUser } from "@platform/types/session";
import type { GameState } from "../entities/model.ts";
import type { Friend } from "../network/contracts.ts";
import {
  type FarmCommand,
  hasPrivateFarm,
  type Snapshot,
} from "../network/farm-socket.ts";

interface SessionOptions {
  authenticate: AccountChange;
  showAccount: (message?: string) => void;
}
export interface FarmActions {
  account(): void;
  enter(): void;
  visit(friend: Pick<Friend, "id" | "name">): void;
  home(): void;
  send(command: FarmCommand): Promise<Snapshot>;
}

import { api } from "@platform/api/index";
import { notify } from "@platform/components/index";
import { connectFarm } from "../network/connection.ts";
import { loadRules, visitingFarm } from "../systems/farming/crops.ts";
import { shopCatalog } from "../systems/inventory/catalog.ts";
import { mountFarm } from "../ui/screens/index.ts";

// A sessão da fazenda controla o relógio, a conexão do jogador e a visita.
export async function createFarmSession(
  main: HTMLElement,
  { authenticate, showAccount }: SessionOptions,
) {
  const [rules] = await Promise.all([api("crops"), shopCatalog()]);
  loadRules(rules.crops, rules.world, rules.retiredCrops);
  const state: GameState = {
    user: null,
    farm: null,
    visiting: null,
    visitFarm: null,
    visitStatus: "",
    visitOffset: 0,
    offset: 0,
    status: "Visitante",
    selected: "milho",
  };

  let mounted: ReturnType<typeof mountFarm> | null = null;
  let connection: ReturnType<typeof connectFarm> | null = null;
  let visitConnection: ReturnType<typeof connectFarm> | null = null;
  const actions: FarmActions = {
    account: () => showAccount(),
    enter: () =>
      showAccount(
        "Entre ou crie uma conta para cultivar e salvar sua própria fazenda.",
      ),
    visit(friend) {
      if (!state.user || friend.id === state.user.id) return;
      endVisit();
      state.visiting = friend;
      visitConnection = connectFarm({
        userID: state.user.id,
        visitID: friend.id,
        onChanged: authenticate,
        onExpired: () => authenticate(null),
        onDenied() {
          actions.home();
          notify("Esta fazenda não está disponível para visitas.");
        },
        onSnapshot({ owner, farm, serverTime }) {
          if (
            owner?.id !== friend.id ||
            (state.visitFarm && farm.version < state.visitFarm.version)
          )
            return;
          state.visitFarm = farm;
          state.visitOffset = Date.parse(serverTime) - Date.now();
        },
        onStatus(status) {
          state.visitStatus = status;
          mounted?.update();
        },
      });
    },
    home() {
      endVisit();
      mounted?.update();
    },
    async send(command) {
      if (state.visiting && !["harvest", "collect"].includes(command.type)) {
        throw new Error("Durante a visita você pode ajudar na colheita.");
      }
      const target = state.visiting ? visitConnection : connection;
      if (!target) throw new Error("Aguarde a conexão com o servidor.");
      return target.send(command);
    },
  };
  function endVisit() {
    visitConnection?.close();
    visitConnection = null;
    state.visiting = state.visitFarm = null;
    state.visitStatus = "";
    state.visitOffset = 0;
  }
  function startConnection(user: SessionUser) {
    state.status = "Conectando";
    state.farm = null;
    connection = connectFarm({
      userID: user.id,
      onChanged: authenticate,
      onFriendsChanged: () => mounted?.refreshFriends(),
      onSnapshot(message) {
        if (!hasPrivateFarm(message.farm)) return;
        if (state.farm && message.farm.version < state.farm.version) return;
        state.farm = message.farm;
        state.offset = Date.parse(message.serverTime) - Date.now();
        mounted?.update();
      },
      onStatus(status) {
        if (state.status !== status && status === "Sincronizado")
          mounted?.refreshFriends();
        state.status = status;
        mounted?.update();
      },
      onExpired() {
        authenticate(null);
        notify("Sua sessão terminou. Entre novamente para cultivar.");
      },
    });
  }

  function close() {
    endVisit();
    mounted?.close();
    mounted = null;
    connection?.close();
    connection = null;
  }

  function setUser(user: SessionUser | null, welcome?: boolean) {
    endVisit();
    connection?.close();
    connection = null;
    Object.assign(state, {
      user,
      welcome,
      offset: 0,
      status: user ? "Conectando" : "Visitante",
      farm: user ? null : visitingFarm(),
    });
    mounted?.update();
    if (user) startConnection(user);
  }

  function mount(user: SessionUser | null, welcome?: boolean) {
    setUser(user, welcome);
    mounted = mountFarm(main, state, actions);
  }
  return { close, mount, setUser };
}
