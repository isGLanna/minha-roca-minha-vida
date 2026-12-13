import { api } from "@platform/api/index.js";
import { notify } from "@platform/components/index.js";
import { connectFarm } from "../network/connection.js";
import { loadRules, visitingFarm } from "../systems/farming/crops.js";
import { shopCatalog } from "../systems/inventory/catalog.ts";
import { mountFarm } from "../ui/screens/index.js";

// A sessão da fazenda controla o relógio, a conexão do jogador e a visita.
export async function createFarmSession(main, { authenticate, showAccount }) {
  const [rules] = await Promise.all([api("crops"), shopCatalog()]);
  loadRules(rules.crops, rules.world, rules.retiredCrops);
  const state = {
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

  let mounted, connection, visitConnection;
  const actions = {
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
            farm.version < state.visitFarm?.version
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
  function startConnection() {
    state.status = "Conectando";
    state.farm = null;
    connection = connectFarm({
      userID: state.user.id,
      onChanged: authenticate,
      onFriendsChanged: () => mounted?.refreshFriends(),
      onSnapshot(message) {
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

  function setUser(user, welcome) {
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
    if (user) startConnection();
  }

  function mount(user, welcome) {
    setUser(user, welcome);
    mounted = mountFarm(main, state, actions);
  }
  return { close, mount, setUser };
}
