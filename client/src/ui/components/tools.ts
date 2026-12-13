import { requiredElement } from "@platform/components/index";
import type { createSounds } from "../../audio/sound.ts";
import type { createScene } from "../../engine/scene.ts";
import { seasonName } from "../../engine/seasons.ts";
import type { Farm } from "../../entities/model.ts";
import { harvestCoins, levelOf } from "../../entities/model.ts";
import { drawCrop } from "../../rendering/environment/crops.ts";
import { crops, duration } from "../../systems/farming/crops.ts";
import { actionMs } from "../../systems/interaction/interaction.ts";
import { hudCredits } from "../hud/hud.ts";
import { displayOffer } from "../screens/notebook.ts";
import type { gamePanels, OpenPanel } from "./panels.ts";

const phases = [
  ["seed", "Semente"],
  ["growing1", "Broto"],
  ["growing2", "Planta jovem"],
  ["ready", "Pronta para colher"],
  ["rotten", "Apodrecida"],
];
export function openGuide(open: OpenPanel) {
  const body = open(
    "guide",
    "Guia de cultivo",
    `<ol class="guide">
    <li><b>${seasonName()} na fazenda</b> · A paisagem muda no primeiro dia de cada mês, à meia-noite de Brasília. O ciclo segue verão, outono, inverno e primavera. O clima não interfere na produção.</li>
    <li><b>Caminhar</b> · Clique com o botão direito no destino. No toque, mantenha o dedo no destino. No teclado, use as setas ou WASD com o terreno em foco.</li>
    <li><b>Consultar</b> · Com as mãos livres, clique com o botão esquerdo ou toque em um objeto ou canteiro para ver sua ficha. Use × para guardar a ferramenta sem cancelar a fila.</li>
    <li><b>Guardar e remover</b> · Na ficha, escolha Guardar no inventário. Use Colocar no caderno para devolver a peça ao mapa. Árvores e animais recomeçam a produção ao voltar. Para manter o ciclo, arraste a peça. Até quatro árvores cabem no mesmo quadrado. Em canteiros sem plantação, escolha Remover canteiro para recuperar o adubo aplicado.</li>
    <li><b>Mover objetos</b> · Na sua fazenda, arraste um objeto ou canteiro e solte em um espaço livre. A produção continua no novo lugar.</li>
    <li><b>Mover a câmera</b> · Arraste o chão livre ou segure o botão central do mouse e arraste. A roda ajusta o zoom e o botão do mapa enquadra o terreno inteiro.</li>
    <li><b>Expandir</b> · Passe o mouse sobre a borda inferior esquerda ou inferior direita para ver a prévia. A cada cinco níveis, você pode comprar duas fileiras desse lado. A primeira expansão custa 5 notas e cada nova expansão custa 2 notas a mais. As bordas aparecem quando você alcança o nível exigido e tem notas suficientes. No celular, toque uma vez para ver e outra para confirmar.</li>
    <li><b>Arar</b> · Use a pá no chão livre para criar um canteiro. Após a colheita, o solo fica esgotado. Use a pá de novo ou clique com o botão direito no canteiro para arar.</li>
    <li><b>Plantar</b> · Escolha uma semente na loja ou em Plantar. Clique em canteiros livres para enfileirar o plantio. Cada semente avulsa é cobrada ao plantar.</li>
    <li><b>Fila de tarefas</b> · Um novo destino substitui a caminhada anterior e mantém os trabalhos na fila. Trocar de ferramenta mantém as tarefas anteriores. Pressione Esc para limpar a fila e soltar a ferramenta.</li>
    <li><b>Sementes raras</b> · A pitaya vem em pacotes de 15 sementes por 3 notas verdes. Cada plantio ou revenda consome uma unidade do caderno. A mutante custa 4 notas por plantio. Uva, lichia e carambola custam moedas de ouro.</li>
    <li><b>Bônus de colheita</b> · Cada dez níveis de desbloqueio da planta somam 2% ao valor de colheita. O preço exibido já inclui esse bônus.</li>
    <li><b>Presentear amigos</b> · Na tábua de amigos, toque em Presentear para enviar uma semente surpresa gratuita ao caderno de cada amigo. O prazo de 24 horas é individual.</li>
    <li><b>Presentes</b> · Cada nível premiado pela primeira vez rende notas verdes e um presente sorteado entre as categorias Comum, Raro e Épico. Veja as chances e os desbloqueios em Níveis e os resultados em Histórico no caderno. Você já pode usar os presentes antes de atingir o nível de compra.</li>
    <li><b>Inventário</b> · No caderno, plante sementes, coloque presentes no mapa ou venda uma unidade por ouro. A venda usa o estoque antes de retirar itens do mapa.</li>
    <li><b>Máquinas</b> · Compre a gasolina na loja, em Máquinas. Selecione Usar e clique no canto superior da área 2 × 2 ou no centro da área 3 × 3. Cada passada exige pelo menos quatro canteiros válidos e consome um galão. O fertilizador também usa um saco de adubo por canteiro. Nas visitas, colha à mão.</li>
    <li><b>Adubar</b> · Compre adubo em Insumos na loja. Selecione o saco no caderno. Aplique uma vez por safra no canteiro arado vazio ou na planta em crescimento. Cada aplicação consome um saco. A terra escurece e a colheita rende 25% a mais em ouro, com arredondamento para cima. O XP continua igual.</li>
    <li><b>Pomar</b> · Compre mudas em Loja → Árvores. Cada quadrado comporta até quatro árvores. Arraste cada uma até o quarto verde que deseja ocupar. Cada espécie leva de 2 a 6 dias para produzir. A goiaba agora cresce na goiabeira. Se você já tinha goiabas plantadas em canteiros, ainda pode colher essa safra.</li>
    <li><b>Colher</b> · Clique com o botão direito na planta, árvore ou animal com produção pronta. No celular, mantenha o dedo sobre o alvo. No teclado, use Shift + Enter. Ao chegar, o personagem leva ${actionMs} ms para colher.</li>
    <li><b>Ajudar</b> · Abra Amigos, convide pelo e-mail da conta e aguarde o aceite. Na visita, a produção e o dinheiro ficam com o dono. Cada um recebe o XP da colheita.</li>
    <li><b>Decorar</b> · Escolha Caminho de pedras em Decorações na loja e clique no chão livre. A cobrança ocorre ao posicionar a peça.</li>
  </ol>
  <h3>Da semente à colheita</h3><ol class="crop-stages">${phases.map(([key, label]) => `<li><canvas data-phase="${key}" width="64" height="58" aria-hidden="true"></canvas>${label}</li>`).join("")}</ol>
  <p>Depois de amadurecer, a planta fica disponível por metade do tempo de cultivo, com um mínimo de 3 horas. Use a pá para limpar um canteiro apodrecido.</p>
  <details><summary>Rendimento de cada cultura</summary>
  <p>Valores recebidos por colheita, antes de descontar o custo das sementes e do adubo.</p>
  <table class="crop-yields"><thead><tr><th>Cultura</th><th>Tempo</th><th>Moedas</th><th>Com adubo</th><th>XP</th></tr></thead><tbody>${Object.values(
    crops,
  )
    .filter((c) => !c.retired)
    .map(
      (c) =>
        `<tr><td>${c.name}</td><td>${duration(c.seconds)}</td><td>${c.payout}</td><td>${harvestCoins(c.payout, true)}</td><td>${c.xp}</td></tr>`,
    )
    .join("")}</tbody></table></details>`,
  );
  for (const canvas of body.querySelectorAll<HTMLCanvasElement>(
    "[data-phase]",
  )) {
    const context = canvas.getContext("2d");
    if (context) drawCrop(context, "milho", 32, 60, 58, canvas.dataset.phase);
  }
  return body;
}
export function chooseSeed(
  open: OpenPanel,
  farm: Farm | null,
  choose: (id: string) => void,
) {
  const body = open(
    "seeds",
    "Sementeira",
    '<p class="seed-cost">Avulsas são cobradas ao plantar. Pacotes exigem estoque. Sementes do inventário são usadas primeiro.</p><div class="seed-list"></div>',
  );
  const list = requiredElement(body, ".seed-list");
  for (const [id, crop] of Object.entries(crops).sort(
    ([, a], [, b]) => a.level - b.level,
  )) {
    if (crop.retired) continue;
    const qty = farm?.inventory[id] ?? 0;
    const pack = crop.packSize > 1;
    const locked = qty === 0 && levelOf(farm?.xp ?? 0) < crop.level;
    const insufficient =
      qty === 0 && (pack || (farm?.[crop.currency] ?? 0) < crop.cost);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "seed-entry";
    button.dataset.seed = id;
    const display = displayOffer(button, {
      ...crop,
      id,
      category: "sementes",
      price: crop.cost,
      growSeconds: crop.seconds,
      tier: crop.tier,
      reward: crop.payout,
    });
    const note = qty
      ? `${qty} em estoque · sem cobrança`
      : !locked && insufficient
        ? pack
          ? "Compre o pacote na loja"
          : "Saldo insuficiente"
        : "";
    display(
      locked,
      locked ? "Bloqueado" : qty ? "Usar estoque" : "Escolher",
      note,
    );
    button.disabled = locked || insufficient;
    button.onclick = () => choose(id);
    list.append(button);
  }
}

export function settings(
  board: HTMLElement,
  scene: Pick<ReturnType<typeof createScene>, "focusPlayer">,
  sounds: ReturnType<typeof createSounds>,
) {
  const key = "terreiro.fazenda.preferencias";
  let preferences = { glow: true, hints: true };
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    preferences = {
      glow: saved?.glow !== false,
      hints: saved?.hints !== false,
    };
  } catch {
    /* Armazenamento indisponível. */
  }
  function apply() {
    board.classList.toggle("muted-effects", !preferences.glow);
    board.classList.toggle("hide-hints", !preferences.hints);
  }
  apply();
  return (panels: ReturnType<typeof gamePanels>, onCenter: () => void) => {
    const body = panels.open(
      "settings",
      "Configurações",
      `<label class="game-pref"><input type="checkbox" id="game-glow"> Brilho dos botões</label>
    <label class="game-pref"><input type="checkbox" id="game-hints"> Dicas das ferramentas</label>
    <label class="game-pref"><input type="checkbox" id="game-sound"> Sons da roça</label>
    <button type="button" class="button" id="center-view">Centrar no personagem</button><details><summary>Créditos da arte</summary>${hudCredits}
    <small class="hud-credits">Ilustrações, personagens e sons criados para Minha Roça, Minha Vida com auxílio de IA. Efeitos gerados no navegador.</small></details>`,
    );
    const audio = requiredElement<HTMLInputElement>(body, "#game-sound");
    audio.checked = sounds.enabled();
    audio.disabled = !(
      globalThis.AudioContext ||
      (
        globalThis as typeof globalThis & {
          webkitAudioContext?: typeof AudioContext;
        }
      ).webkitAudioContext
    );
    audio.onchange = async () => {
      audio.checked = sounds.toggle();
      if (audio.checked && (await sounds.start())) sounds.play("ativar");
    };
    for (const name of ["glow", "hints"] as const) {
      const option = requiredElement<HTMLInputElement>(body, `#game-${name}`);
      option.checked = preferences[name];
      option.onchange = () => {
        preferences[name] = option.checked;
        apply();
        try {
          localStorage.setItem(key, JSON.stringify(preferences));
        } catch {
          /* Mantém a preferência durante a partida. */
        }
      };
    }
    requiredElement(body, "#center-view").onclick = () => {
      panels.close();
      scene.focusPlayer();
      onCenter();
    };
  };
}
