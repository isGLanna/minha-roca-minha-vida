import type { SoundName } from "../../audio/sound.ts";
import type {
  Order,
  PlotAction,
  SceneActions,
  Tool,
} from "../../engine/scene/types.ts";
import type {
  Cell,
  Farm,
  FarmCommand,
  GameState,
  Item,
} from "../../entities/model.ts";
import { fertilizerDoses, machineSide } from "../../entities/model.ts";
import type { FarmActions } from "../../network/contracts.ts";
import { initialBounds, usesQuarter } from "../../rendering/camera/world.ts";
import "./farm.css";

import { createSounds } from "../../audio/sound.ts";
import { drawAvatar } from "../../rendering/characters/avatar.ts";
import { grandmother } from "../components/grandmother.ts";
import "../components/grandmother.css";
import { notify, requiredElement } from "@platform/components/index";
import { createScene } from "../../engine/scene.ts";
import { isBuilding } from "../../entities/buildings.ts";
import { levelOf } from "../../entities/model.ts";
import { harvestGain } from "../../rendering/effects/gains.ts";
import {
  crops,
  defaultAvatar,
  initialWorld,
  stage,
} from "../../systems/farming/crops.ts";
import { isMachine } from "../../systems/farming/mechanization.ts";
import { helpToday } from "../../systems/interaction/help.ts";
import { shopCatalog } from "../../systems/inventory/catalog.ts";
import { readyOrders } from "../../systems/inventory/fair.ts";
import { piecesLeft } from "../../systems/inventory/items.ts";
import { chooseExpansion } from "../components/expansion.ts";
import { gamePanels } from "../components/panels.ts";
import { milestones } from "../components/rewards.ts";
import { settings } from "../components/settings.ts";
import { buildHUD, showProgress } from "../hud/hud.ts";

import { mountFriends } from "./friends.ts";

export function mountFarm(
  main: HTMLElement,
  state: GameState,
  actions: FarmActions,
) {
  buildHUD(main);
  const el = (id: string) => requiredElement(main, `#${id}`);
  const board = requiredElement(main, ".game-board"),
    scene = requiredElement(main, ".scene");
  const toast = requiredElement(document, "#aviso");
  const accountDialog = requiredElement<HTMLDialogElement>(
    document,
    "#dialogo",
  );
  board.append(accountDialog, toast);
  const rewards = milestones(board);
  const sounds = createSounds();
  const jandira = grandmother(board, state);
  const wakeAudio = () => void sounds.start();
  board.addEventListener("pointerdown", wakeAudio, true);
  board.addEventListener("keydown", wakeAudio, true);
  const soundFor: Partial<Record<FarmCommand["type"], SoundName>> = {
    harvest: "colher",
    collect: "colher",
    till: "arar",
    clear: "arar",
    plant: "plantar",
    fertilize: "adubar",
    buy: "comprar",
    sell: "comprar",
    place: "plantar",
    expand: "pronto",
    deliverOrder: "comprar",
  };
  const farmActions: FarmActions = {
    ...actions,
    async send(cmd) {
      const id = state.user?.id;
      const visit = state.visiting?.id;
      const reply = await actions.send(cmd);
      if (state.user?.id === id && state.visiting?.id === visit) {
        if (!visit) jandira.action(cmd.type);
        sounds.play(
          cmd.type === "machine"
            ? cmd.item.startsWith("cultivador")
              ? "plantar"
              : cmd.item.startsWith("arador")
                ? "arar"
                : "colher"
            : soundFor[cmd.type],
        );
      }
      return reply;
    },
  };
  let soundState: { id: string; level: number } | undefined;
  function updateSounds(farm: Farm | null) {
    if (!state.user || !farm || state.visiting) {
      soundState = undefined;
      return;
    }
    const level = levelOf(farm.xp);
    if (soundState?.id === state.user.id && level > soundState.level)
      sounds.play("nivel");
    soundState = { id: state.user.id, level };
  }
  const panels = gamePanels(board),
    friends = mountFriends(board, state, panels, actions);
  let details:
    | ReturnType<typeof import("../components/inspector.ts").inspector>
    | undefined;
  let desk: ReturnType<typeof import("./notebook.ts").fieldDesk> | undefined;
  let stall: ReturnType<typeof import("./fair.ts").fairStall> | undefined;
  function loadInspector(
    inspector: typeof import("../components/inspector.ts").inspector,
  ) {
    details ??= inspector(
      panels,
      seeds,
      (action, id) => {
        if (state.visiting || !canFarm()) return;
        panels.close();
        setTool(action);
        render.actOnPlot(id);
      },
      (...selection) => {
        const [type, value] = selection;
        if (state.visiting || !canFarm()) return;
        if (type === "plot" && value.crop) {
          panels.close();
          void command(
            `plot-${value.id}`,
            { type: "removePlot", plot: value.id, crop: value.crop },
            "Canteiro removido.",
          );
          return;
        }
        if (type === "object" && isBuilding(value)) setTool("storeBuildings");
        render.removeEntity(...selection);
      },
      () => landscape()?.objects ?? [],
      async (animals) => {
        if (state.visiting || !canFarm()) return;
        panels.close();
        let total = 0;
        for (const animal of animals) {
          if (
            state.visiting ||
            !(await command(
              "object-" + animal.id,
              { type: "collect", object: animal.id },
              null,
              animal,
            ))
          )
            break;
          total++;
        }
        if (total === animals.length)
          notify(
            total === 1
              ? "Produção recolhida."
              : String(total) + " coletas concluídas.",
          );
      },
      (id, crop) => {
        if (state.visiting || !canFarm()) return;
        panels.close();
        void command(
          `plot-${id}`,
          { type: "earlyHarvest", plot: id, crop },
          null,
        );
      },
      (object, mode) => {
        if (state.visiting || !canFarm()) return;
        if (mode === "rotate") {
          void command(
            `object-${object.id}`,
            { type: "rotate", object: object.id },
            "Peça girada.",
          );
          return;
        }
        panels.close();
        setTool(`relocate:${usesQuarter(object) ? object.kind : ""}`);
        render.beginMove(object);
      },
    );
    return details;
  }
  function openDesk(
    action: (
      tools: ReturnType<typeof import("./notebook.ts").fieldDesk>,
    ) => void,
  ) {
    void panels.load(import("./notebook.ts"), ({ fieldDesk }) => {
      desk ??= fieldDesk(
        state,
        farmActions,
        panels,
        (item, stored) => {
          panels.close();
          piece = item;
          setTool(`piece:${stored ? "place" : "buy"}:${item.id}`);
        },
        pickSeed,
        pickMachine,
        pickFertilizer,
        (item, stored) => {
          panels.close();
          setTool(`animal:${stored ? "place" : "buy"}:${item.id}`);
          const price = stored
            ? "do caderno"
            : `${item.price} ${item.currency === "coins" ? "moedas" : "notas"} por animal`;
          el("tool-hint").textContent =
            `${item.name} · ${price} · clique para colocar`;
        },
      );
      action(desk);
    });
  }
  const landscape = () => (state.visiting ? state.visitFarm : state.farm);
  const serverNow = () =>
    Date.now() + (state.visiting ? state.visitOffset : state.offset);
  const status = () => (state.visiting ? state.visitStatus : state.status);
  let lastVisit: string | undefined,
    focusOnArrival = false;
  let lastUser = state.user?.id,
    lastStatus = state.status;
  let giftOnly = false;
  let piece: Item | undefined;
  let tool: Tool = "walk",
    whole = false,
    previousAvatar = "";
  const pending = new Set<string>();

  function canFarm() {
    if (!state.user) {
      panels.close();
      actions.enter();
      return false;
    }
    if (!landscape() || status() !== "Sincronizado") {
      notify("Aguarde a sincronização da fazenda.");
      return false;
    }
    return true;
  }
  async function command(
    key: string,
    cmd: FarmCommand,
    message: string | null,
    cell?: Cell,
  ) {
    if (!canFarm() || pending.has(key)) return false;
    pending.add(key);
    try {
      const result = await farmActions.send(cmd);
      const helping =
        cell && state.visiting && state.visiting.id === result.owner?.id;
      if (helping && result.helperXP)
        render.showGain({ cell, xp: result.helperXP });
      else if (helping)
        notify(
          `${state.visiting?.name} recebeu a colheita. Seu XP de ajuda volta amanhã.`,
        );
      else if (message) notify(message);
      return true;
    } catch (error) {
      notify(
        error instanceof Error ? error.message : "Falha ao realizar ação.",
      );
      return false;
    } finally {
      pending.delete(key);
    }
  }
  function setTool(next: Tool) {
    tool = next;
    el("release-tool").hidden = tool === "walk";
    render.setTool(
      tool,
      tool === "select" || tool.startsWith("cultivador")
        ? state.selected
        : undefined,
    );
    for (const [id, value] of [
      ["tool-till", "plow"],
      ["seed-picker", "select"],
    ])
      el(id).setAttribute("aria-pressed", String(tool === value));
    if (tool.startsWith("relocate:")) {
      el("tool-hint").textContent =
        "Mover · escolha o destino ou × para cancelar";
      return;
    }
    if (tool === "storeBuildings") {
      el("tool-hint").textContent =
        "Clique nas construções para guardar · × para sair";
      return;
    }
    el("tool-hint").textContent = isMachine(tool)
      ? machineHint()
      : tool === "plow"
        ? "Pá · clique ou arraste sobre a terra"
        : tool === "fertilize"
          ? fertilizerHint()
          : tool === "select"
            ? seedHint()
            : tool.startsWith("piece:")
              ? pieceHint()
              : "";
  }
  // Conta as peças que o saldo ou o caderno ainda permitem colocar.
  function availablePieces(hand: Tool) {
    if (!piece || !state.farm || hand.split(":")[2] !== piece.id) return 0;
    return piecesLeft(state.farm, piece, hand.startsWith("piece:place:"));
  }
  function pieceHint() {
    if (!piece) return "";
    const supply = tool.startsWith("piece:place:")
      ? `${availablePieces(tool)} no caderno`
      : `${piece.price.toLocaleString("pt-BR")} ${piece.currency === "coins" ? "moedas" : "notas"} cada`;
    return `${piece.name} · ${supply} · clique no chão livre · Esc para soltar`;
  }
  function fertilizerHint() {
    const qty = fertilizerDoses(state.farm?.inventory);
    return `Adubo · ${qty} ${qty === 1 ? "dose" : "doses"} · 13 unidades por canteiro`;
  }
  function reserveFertilizer(count: number) {
    if (state.visiting || !canFarm()) return false;
    const stock = fertilizerDoses(state.farm?.inventory);
    if (stock > count) return true;
    if (!stock) {
      setTool("walk");
      openDesk((d) => d.openShop("insumos"));
    } else notify("Todo o adubo disponível já está na fila.");
    return false;
  }
  function pickFertilizer() {
    panels.close();
    if (reserveFertilizer(0)) setTool("fertilize");
  }
  function machineHint() {
    const fuel = state.farm?.inventory.gasolina ?? 0;
    const label =
      tool.charAt(0).toUpperCase() +
      tool.slice(1).split("-")[0] +
      ` ${machineSide(tool)}×${machineSide(tool)}` +
      (tool.startsWith("cultivador") ? ` · ${crops[state.selected].name}` : "");
    return `${label} · ${fuel} ${fuel === 1 ? "galão" : "galões"} · ${fuel ? "Mínimo 4 canteiros · Esc para soltar" : "Abasteça na loja"}`;
  }
  function pickMachine(id: string) {
    if (state.visiting || !isMachine(id) || !state.farm?.inventory[id]) return;
    if (id.startsWith("cultivador")) {
      void panels.load(import("../components/tools.ts"), ({ chooseSeed }) =>
        chooseSeed(
          panels.open,
          state.farm,
          (seed) => {
            state.selected = seed;
            panels.close();
            setTool(id);
          },
          machineSide(id) ** 2,
        ),
      );
      return;
    }
    panels.close();
    setTool(id);
  }
  function seedHint() {
    const key = state.selected,
      crop = crops[key];
    const cost = giftOnly
      ? `${state.farm?.inventory[key] ?? 0} em estoque`
      : `${crop.cost} ${crop.currency === "greenCoins" ? "notas" : "moedas"} por canteiro`;
    return `${crop.name} · ${cost} · arraste para vários · Esc para soltar`;
  }
  function pickSeed(id: string) {
    if (state.visiting || !crops[id]) return;
    state.selected = id;
    giftOnly = crops[id].packSize > 1 || Boolean(state.farm?.inventory[id]);
    panels.close();
    setTool("select");
  }
  function seeds(plotID?: number) {
    void panels.load(import("../components/tools.ts"), ({ chooseSeed }) =>
      chooseSeed(panels.open, state.farm, (id) => {
        pickSeed(id);
        if (plotID !== undefined) render.actOnPlot(plotID);
      }),
    );
  }
  function prepareSeed(orders: readonly Order[]) {
    if (!canFarm() || state.visiting || !state.farm) return;
    const id = state.selected;
    const crop = crops[id];
    if (giftOnly) {
      const reserved = orders.filter(
        (o) => o.intent === "plant" && o.crop === id && o.giftOnly,
      ).length;
      if ((state.farm.inventory[id] ?? 0) <= reserved) {
        notify("Todas as sementes em estoque já estão na fila.");
        return;
      }
    } else {
      if (levelOf(state.farm.xp) < crop.level) return;
      const reserved = orders.reduce((sum, o) => {
        const seed =
          o.intent === "plant" && !o.giftOnly && o.crop ? crops[o.crop] : null;
        return sum + (seed?.currency === crop.currency ? seed.cost : 0);
      }, 0);
      if (state.farm[crop.currency] < reserved + crop.cost) {
        notify("Saldo insuficiente para mais um canteiro.");
        return;
      }
    }
    return { crop: id, giftOnly };
  }
  const onPlot: PlotAction = (plot, intent, order) => {
    const { id, col, row } = plot;
    const key = `plot-${id}`;
    if (intent === "harvest") {
      if (!state.visiting && plot.crop && stage(plot, serverNow()) === "early")
        return command(
          key,
          { type: "earlyHarvest", plot: id, crop: plot.crop },
          null,
          plot,
        );
      return command(key, { type: "harvest", plot: id }, null, plot);
    }
    if (state.visiting) return;
    switch (intent) {
      case "till":
        return command(
          key,
          { type: "till", col, row },
          "Terra arada e pronta para plantar.",
        );
      case "clear":
        return command(
          key,
          { type: "clear", plot: id },
          "Canteiro limpo e pronto para plantar.",
        );
      case "fertilize":
        return command(
          key,
          { type: "fertilize", plot: id },
          "Solo adubado · 13 unidades por canteiro.",
        );
      case "plant":
        if (!order?.crop) return;
        return command(
          key,
          {
            type: "plant",
            plot: id,
            crop: order.crop,
            giftOnly: order.giftOnly,
          },
          `${crops[order.crop].name} plantado no canteiro ${id + 1}.`,
        );

      case "choose":
        if (canFarm()) seeds(id);
        break;
    }
  };
  const sceneActions: SceneActions = {
    onWalk: () => sounds.play("andar"),
    onSelect: (count) => sounds.play("selecionar", count - 1),
    endMove: () => setTool("walk"),
    onBlocked: notify,
    onMachine(item, { col, row }, crop) {
      if (state.visiting || !canFarm()) return;
      if (!state.farm?.inventory.gasolina) {
        notify("Sem gasolina. Compre um tambor na loja.");
        return false;
      }
      return command(
        "machine",
        { type: "machine", item, col, row, crop },
        item.startsWith("arador")
          ? "Terra preparada · −1 galão"
          : item.startsWith("cultivador")
            ? "Terra preparada e semeada · −1 galão"
            : item.startsWith("fertilizador")
              ? "Terra adubada · −1 galão"
              : null,
      );
    },
    prepareSeed,
    reserveFertilizer,
    reservePiece(hand, queued) {
      if (!hand.startsWith("piece:")) return true;
      if (state.visiting || !canFarm()) return false;
      if (availablePieces(hand) > queued) return true;
      notify(
        hand.startsWith("piece:place:")
          ? "Todas as peças guardadas já estão na fila."
          : "Saldo insuficiente para mais uma peça.",
      );
      return false;
    },
    visiting: () => Boolean(state.visiting),
    position: actions.position,
    ownerAvatar: () => state.visitFarm?.avatar,
    canMove: () =>
      Boolean(state.user && !state.visiting && state.status === "Sincronizado"),
    onRemove(...[type, id]) {
      if (state.visiting) return false;
      return type === "plot"
        ? command(
            `plot-${id}`,
            { type: "removePlot", plot: id },
            "Canteiro removido.",
          )
        : command(
            `object-${id}`,
            { type: "removeObject", object: id },
            "Guardado no inventário do caderno.",
          );
    },
    onMove(type, id, { col, row, slot }, shelterId?: string) {
      if (typeof id === "string" && shelterId)
        return command(
          `object-${id}`,
          { type: "move", object: id, shelterId },
          "Animal alojado.",
        );
      const target = typeof id === "number" ? { plot: id } : { object: id };
      return command(
        `${type}-${id}`,
        { type: "move", ...target, col, row, slot },
        type === "plot" ? "Canteiro movido." : "Objeto movido.",
      );
    },
    chooseExpansion: chooseExpansion(panels.open),
    async expand(direction, name, currency, expectedPrice) {
      if (
        await command(
          "expand",
          { type: "expand", direction, currency, expectedPrice },
          `Terreno expandido para ${name.toLowerCase()}.`,
        )
      ) {
        markView(true);
        render.fit();
        return true;
      }
      return false;
    },
    onApproach: panels.close,
    onInspect(...selection) {
      const [type, value] = selection;
      if (tool === "storeBuildings") {
        if (
          type === "object" &&
          isBuilding(value) &&
          !state.visiting &&
          canFarm()
        ) {
          render.removeEntity(...selection);
          return;
        }
        setTool("walk");
      }
      void panels.load(import("../components/inspector.ts"), ({ inspector }) =>
        loadInspector(inspector).inspect(
          selection,
          serverNow(),
          Boolean(state.visiting),
        ),
      );
    },
    onCell({ col, row, slot }, intent, hand) {
      if (intent === "place") {
        const [kind, mode, item] = hand.split(":");
        return command(
          `cell-${col},${row},${slot}`,
          { type: mode === "buy" ? "buy" : "place", item, col, row, slot },
          kind === "animal" ? "Animal colocado." : "Peça colocada.",
        );
      } else if (intent === "till")
        return command(
          `cell-${col},${row}`,
          { type: "till", col, row },
          "Novo canteiro preparado.",
        );
    },
    onObject(obj) {
      const production = obj.production;
      if (!production || Date.parse(production.readyAt) > serverNow()) return;
      return command(
        `object-${obj.id}`,
        { type: "collect", object: obj.id },
        null,
        obj,
      );
    },
  };
  const render = createScene(scene, onPlot, sceneActions);
  const openSettings = settings(board, render, sounds);
  el("settings").onclick = () => openSettings(panels, () => markView(false));
  el("guide").onclick = () =>
    void panels.load(import("../components/tools.ts"), ({ openGuide }) =>
      jandira.guide(openGuide(panels.open), panels.close),
    );
  el("shop").onclick = () => {
    sounds.play("abrir");
    openDesk((d) => d.openShop());
  };
  for (const id of ["book", "inventory", "gifts"] as const) {
    el(id).onclick = () => {
      sounds.play("abrir");
      openDesk((d) => d.openNotebook(id));
    };
  }
  el("fair").onclick = () => {
    sounds.play("abrir");
    void panels.load(
      Promise.all([import("./fair.ts"), shopCatalog()]),
      ([{ fairStall }, catalog]) => {
        stall ??= fairStall(state, farmActions, panels, catalog.fair);
        stall.open();
      },
    );
  };
  el("wallet-green").onclick = () => openDesk((d) => d.openPacks());
  el("character").onclick = () =>
    void panels.load(import("./character.ts"), ({ customize }) =>
      customize(
        state.farm?.avatar ?? defaultAvatar,
        actions.send,
        !state.user,
        actions.enter,
        panels,
      ),
    );
  el("release-tool").onclick = () => {
    panels.close();
    setTool("walk");
  };
  el("tool-till").onclick = () => {
    panels.close();
    setTool("plow");
  };
  el("seed-picker").onclick = () => seeds();
  const viewport = el("viewport");
  const fullscreen = el("fullscreen");
  let fallback = false;
  function setExpanded(expanded: boolean) {
    if (!expanded) fallback = false;
    board.classList.toggle("is-expanded", expanded);
    const label = expanded ? "Restaurar tamanho" : "Expandir no navegador";
    viewport.setAttribute("aria-pressed", String(expanded));
    viewport.setAttribute("aria-label", label);
    requiredElement(viewport, ".hud-caption").textContent = label;
    syncFullscreen();
  }
  viewport.onclick = () =>
    setExpanded(!board.classList.contains("is-expanded"));
  setExpanded(false);
  function releaseHand(event: KeyboardEvent) {
    if (board.querySelector("dialog[open]")) return;
    if (
      event.key.toLowerCase() === "f" &&
      !event.repeat &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey &&
      !event.defaultPrevented &&
      !(
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          event.target.closest("input,select,textarea"))
      )
    ) {
      event.preventDefault();
      fullscreen.click();
      return;
    }
    if (event.key !== "Escape") return;
    if (
      !document.fullscreenElement &&
      board.classList.contains("is-expanded") &&
      tool === "walk"
    ) {
      setExpanded(false);
      return;
    }
    render.cancelAction();
    if (tool !== "walk") setTool("walk");
  }
  document.addEventListener("keydown", releaseHand, true);
  function syncFullscreen() {
    const active = document.fullscreenElement === board || fallback;
    const label = active ? "Sair da tela cheia" : "Tela cheia";
    viewport.hidden = active || !document.fullscreenEnabled;
    fullscreen.setAttribute("aria-pressed", String(active));
    fullscreen.setAttribute("aria-label", label);
    fullscreen.setAttribute("aria-keyshortcuts", "F");
    fullscreen.title = label + " (F)";
    requiredElement(fullscreen, ".hud-caption").textContent = active
      ? "Sair"
      : label;
    requestAnimationFrame(() => {
      if (board.isConnected) render.fit();
    });
  }
  fullscreen.onclick = async () => {
    if (fallback) return setExpanded(false);
    if (document.fullscreenElement === board) {
      try {
        await document.exitFullscreen();
      } catch {
        notify("Use Esc para sair da tela cheia.");
      }
      return;
    }
    if (document.fullscreenEnabled) {
      try {
        await board.requestFullscreen();
        return;
      } catch {
        notify("Tela cheia bloqueada. Ampliamos a fazenda na janela.");
      }
    }
    fallback = true;
    setExpanded(true);
  };
  document.addEventListener("fullscreenchange", syncFullscreen);
  const map = requiredElement(main, ".map-toggle");
  function markView(wide: boolean) {
    whole = wide;
    board.classList.toggle("world-view", wide);
    map.setAttribute("aria-pressed", String(wide));
    const label = wide ? "Voltar aos canteiros" : "Visão inteira do terreno";
    map.setAttribute("aria-label", label);

    requiredElement(map, ".hud-caption").textContent = label;
  }
  map.onclick = () => {
    markView(!whole);
    if (whole) render.fit();
    else render.focusPlayer();
  };
  setTool("walk");
  let displayedXP: number | null | undefined = null;
  function setLabel(id: string, value: string) {
    const label = el(id);
    if (label.textContent !== value) label.textContent = value;
  }
  let previousFarm: Farm | null | undefined;
  const fairButton = el("fair");
  const fairBadge = requiredElement<HTMLElement>(fairButton, ".fair-count");
  let shownOrders = -1;
  function showFairBadge(farm: Farm | null, now: number) {
    const ready =
      farm && state.user && !state.visiting ? readyOrders(farm, now) : 0;
    if (ready === shownOrders) return;
    shownOrders = ready;
    fairBadge.hidden = !ready;
    fairBadge.textContent = String(ready);
    fairButton.setAttribute(
      "aria-description",
      ready === 1
        ? "1 encomenda pronta para entregar"
        : ready
          ? `${ready} encomendas prontas para entregar`
          : "Encomendas dos fregueses",
    );
  }
  const helpLine = el("help-today");
  function showHelp(farm: Farm | null) {
    helpLine.hidden = !state.visiting || !farm;
    if (!state.visiting || !farm) return;
    // O limite pertence à fazenda do visitante, com o relógio dela.
    const { earned, limit, full } = helpToday(
      farm.help,
      Date.now() + state.offset,
    );
    setLabel(
      "help-today",
      `Ajuda de hoje: ${earned}/${limit} XP${full ? ". A colheita ainda vai para o dono." : ""}`,
    );
  }
  function update() {
    const farm = state.farm,
      world = landscape(),
      now = serverNow();
    const changed =
      lastVisit !== state.visiting?.id && (lastVisit || state.visiting);
    board.classList.toggle("visiting", !!state.visiting);
    if (changed) focusOnArrival = true;
    if (
      changed ||
      lastUser !== state.user?.id ||
      (lastStatus === "Sincronizado" && status() !== lastStatus)
    ) {
      render.cancelAction();
      render.clearGains();
      previousFarm = undefined;
      render.closeExpansion();
      panels.close();
      setTool("walk");
    }
    lastUser = state.user?.id;
    lastStatus = status();
    lastVisit = state.visiting?.id;
    jandira.update();
    updateSounds(farm);
    friends.update();
    if (tool === "select") {
      if (giftOnly && !farm?.inventory[state.selected]) setTool("walk");
      else el("tool-hint").textContent = seedHint();
    }
    if (tool.startsWith("piece:")) {
      if (availablePieces(tool) < 1) setTool("walk");
      else el("tool-hint").textContent = pieceHint();
    }
    if (isMachine(tool)) {
      if (!farm?.inventory[tool]) setTool("walk");
      else el("tool-hint").textContent = machineHint();
    }
    const stock = fertilizerDoses(farm?.inventory);
    if (tool === "fertilize") {
      if (!stock) setTool("walk");
      else el("tool-hint").textContent = fertilizerHint();
    }
    void rewards.update(
      state.user?.id,
      farm?.xp,
      state.welcome,
      farm?.levelPrizes,
    );
    if (state.user && farm) state.welcome = false;
    setLabel("land-name", state.user?.name ?? "Fazenda de visita");
    setLabel("coins", String(farm?.coins ?? "—"));
    setLabel("green-coins", String(farm?.greenCoins ?? "—"));
    setLabel("connection", status());
    showFairBadge(farm, now);
    showHelp(farm);
    const connection = el("connection");
    const online = String(status() === "Sincronizado");
    if (connection.dataset.online !== online)
      connection.dataset.online = online;
    if (displayedXP !== farm?.xp) {
      displayedXP = farm?.xp;
      showProgress(main, displayedXP);
    }
    const avatar = farm?.avatar ?? defaultAvatar;
    if (JSON.stringify(avatar) !== previousAvatar) {
      drawAvatar(
        requiredElement<HTMLCanvasElement>(main, ".person-art"),
        avatar,
      );
      previousAvatar = JSON.stringify(avatar);
    }
    render(
      world?.plots ?? [],
      now,
      farm?.inventory ?? {},
      world
        ? { ...world, avatar }
        : {
            bounds: initialWorld?.bounds ?? initialBounds,
            avatar,
            objects: [],
          },
    );
    if (focusOnArrival && world) {
      focusOnArrival = false;
      markView(true);
      render.fit();
    }
    if (state.user && !state.visiting && status() === "Sincronizado") {
      const gain = harvestGain(previousFarm, farm);
      if (gain) render.showGain(gain);
      previousFarm = farm;
    }
    details?.update(world, now, Boolean(state.visiting));
    desk?.update();
    stall?.update();
  }
  update();
  const timer = setInterval(update, 1000);
  return {
    update,
    refreshFriends: friends.refresh,
    setOwner: render.setOwner,
    close() {
      friends.close();
      clearInterval(timer);
      rewards.close();
      jandira.close();
      board.removeEventListener("pointerdown", wakeAudio, true);
      board.removeEventListener("keydown", wakeAudio, true);
      sounds.dispose();
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.removeEventListener("keydown", releaseHand, true);
      panels.dispose();
      render.close();
      if (accountDialog.open) accountDialog.close();
      document.body.append(accountDialog, toast);
      main.classList.remove("game-page");
    },
  };
}
