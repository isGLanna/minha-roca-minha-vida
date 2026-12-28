import "./guide.css";
import { requiredElement } from "@platform/components/index";
import { seasonName } from "../../engine/seasons.ts";
import type { Farm } from "../../entities/model.ts";
import { harvestCoins, levelOf } from "../../entities/model.ts";
import { drawCrop } from "../../rendering/environment/crops.ts";
import { crops, duration } from "../../systems/farming/crops.ts";
import { actionMs } from "../../systems/interaction/interaction.ts";
import { displayOffer } from "./offer.ts";
import type { OpenPanel } from "./panels.ts";
import "./seeds.css";

const phases = [
  ["seed", "Semente"],
  ["growing1", "Broto"],
  ["growing2", "Planta jovem"],
  ["early", "Colheita precoce"],
  ["ready", "Pronta para colher"],
  ["rotten", "Apodrecida"],
];
function setupYields(body: HTMLElement) {
  const mode = requiredElement<HTMLSelectElement>(body, ".yield-mode select");
  const rows = requiredElement(body, ".crop-yields tbody");
  const headers = body.querySelectorAll(".crop-yields th");
  const active = Object.values(crops).filter((crop) => !crop.retired);
  const format = new Intl.NumberFormat("pt-BR");
  const coins = (payout: number) =>
    mode.value === "single"
      ? payout
      : harvestCoins(payout, mode.value === "boost");
  let column = 0;
  let direction = 1;
  function render() {
    active.sort((a, b) => {
      const byName = a.name.localeCompare(b.name, "pt-BR");
      const diff = [
        byName,
        a.seconds - b.seconds,
        coins(a.payout) - coins(b.payout),
        a.xp - b.xp,
      ][column];
      return direction * diff || byName;
    });
    headers.forEach((th, i) => {
      if (i === column)
        th.setAttribute(
          "aria-sort",
          direction === 1 ? "ascending" : "descending",
        );
      else th.removeAttribute("aria-sort");
    });
    rows.innerHTML = active
      .map(
        (c) =>
          `<tr><th scope="row">${c.name}</th><td>${duration(c.seconds).replace(/(\d) (h|min|dias?)/g, "$1\u00a0$2")}</td><td>${format.format(coins(c.payout))}</td><td>${format.format(c.xp)}</td></tr>`,
      )
      .join("");
  }
  headers.forEach((th, i) => {
    requiredElement(th, "button").onclick = () => {
      direction = column === i ? -direction : i >= 2 ? -1 : 1;
      column = i;
      render();
    };
  });
  mode.onchange = render;
  render();
}

export function openGuide(open: OpenPanel) {
  const body = open(
    "guide",
    "Guia de cultivo",
    `<h3>Da semente à colheita</h3><ol class="crop-stages">${phases.map(([key, label]) => `<li><canvas data-phase="${key}" width="64" height="58" aria-hidden="true"></canvas>${label}</li>`).join("")}</ol>
  <p>Depois de amadurecer, a planta fica disponível por um ciclo completo de cultivo, com um mínimo de 12 horas. Use a pá para limpar um canteiro apodrecido.</p>
  <details class="guide-topic"><summary>Rendimento de cada cultura</summary>
  <label class="yield-mode">Moedas
    <select><option value="normal">Por canteiro · 10 un.</option><option value="boost">Com adubo · 13 un.</option><option value="single">Por unidade</option></select>
  </label>
  <p>Valores da colheita madura, sem descontar sementes e adubo. O XP é sempre por canteiro.</p>
  <table class="crop-yields" aria-label="Rendimento das culturas"><thead><tr>${["Cultura", "Tempo", "Moedas", "XP"].map((label) => `<th scope="col"><button type="button">${label}</button></th>`).join("")}</tr></thead><tbody></tbody></table></details>
  <h3>Como jogar</h3>
  <details class="guide-topic"><summary>Primeiros passos e controles</summary>
  <ul class="guide">
    <li><b>Caminhar</b> · Clique com o botão direito no destino. No toque, mantenha o dedo no destino. No teclado, use as setas ou WASD com o terreno em foco.</li>
    <li><b>Consultar</b> · Com as mãos livres, clique com o botão esquerdo ou toque em um objeto ou canteiro para ver sua ficha. Use × para guardar a ferramenta sem cancelar a fila.</li>
    <li><b>Mover a câmera</b> · Com as mãos livres, arraste o terreno. Com uma ferramenta na mão, segure o botão central do mouse e arraste. A roda ajusta o zoom e o botão do mapa enquadra o terreno inteiro.</li>
    <li><b>Vários canteiros de uma vez</b> · Arraste com o mesmo botão que você usa no clique. Com a pá, a semente ou o adubo na mão, arraste com o esquerdo. Para colher ou arar com as mãos livres, arraste com o direito. No toque, arraste com a ferramenta ou, com as mãos livres, segure o primeiro canteiro e depois arraste. Solte para mandar tudo à fila ou pressione Esc para desistir. A colheita precoce continua uma por vez.</li>
    <li><b>Fila de tarefas</b> · Um novo destino substitui a caminhada anterior e mantém os trabalhos na fila. Trocar de ferramenta mantém as tarefas anteriores. Pressione Esc para limpar a fila e soltar a ferramenta.</li>
  </ul></details>
  <details class="guide-topic"><summary>Plantio e colheita</summary>
  <ul class="guide">
    <li><b>Arar</b> · Use a pá no chão livre para criar um canteiro. Após a colheita, o solo fica esgotado. Use a pá de novo ou clique com o botão direito no canteiro para arar.</li>
    <li><b>Plantar</b> · Escolha uma semente na loja ou em Plantar. Clique em canteiros livres para enfileirar o plantio. Cada semente avulsa é cobrada ao plantar.</li>
    <li><b>Adubar</b> · Compre adubo em Insumos na loja. Selecione o saco no caderno. Aplique uma vez por safra no canteiro arado vazio antes de plantar. Cada saco rende 9 doses. Cada dose aumenta a colheita de 10 para 13 unidades (+30%). O XP continua igual.</li>
    <li><b>Colheita precoce</b> · Aos 80% do ciclo, use a foice ou abra a ficha da planta para colher por metade das moedas e o mesmo XP, sem cesta para a feira. A fração de moeda é descartada. Máquinas e visitantes só colhem plantas maduras.</li>
    <li><b>Colher</b> · Clique com o botão direito na planta, árvore ou animal com produção pronta. No celular, mantenha o dedo sobre o alvo. No teclado, use Shift + Enter. Ao chegar, o personagem leva ${actionMs} ms para colher.</li>
    <li><b>Sementes raras</b> · A pitaya vem em pacotes e a mutante é cobrada por plantio. As duas custam notas verdes. Cada plantio ou revenda de pitaya consome uma unidade do caderno.</li>
    <li><b>Trepadeiras</b> · Uva, maracujá, kiwi e feijão já vêm com estacas e fios. A muda de uva começa amarrada e cresce pelo suporte.</li>
  </ul></details>
  <details class="guide-topic"><summary>Feira e encomendas</summary>
  <ul class="guide">
    <li><b>Cestas</b> · Cada canteiro colhido maduro paga as moedas de sempre e ainda separa uma cesta. Árvores e animais somam seus produtos. Veja tudo em Produção recolhida, no caderno.</li>
    <li><b>Encomendas</b> · Abra Feira para ver o que cada freguês pediu. A entrega usa as cestas e paga moedas e XP. Se não puder atender, dispense o freguês para chamar outro mais cedo.</li>
    <li><b>Prêmio e melhorias</b> · A barra da feira mostra quantas entregas faltam para ganhar notas verdes. No mapa, o poço melhora o pagamento e o moinho e a cabana abrem uma vaga cada.</li>
  </ul></details>
  <details class="guide-topic"><summary>Animais e pomar</summary>
  <ul class="guide">
    <li><b>Alojar animais</b> · Arraste um animal adulto até o curral, celeiro ou estábulo. O galinheiro recebe apenas galinhas adultas. Cada quadrado da instalação tem nove vagas. Mesmo com o jogo fechado, cada produtor guarda até três ciclos. Abra a construção para recolher ou retirar o animal.</li>
    <li><b>Filhotes</b> · Junte vaca e boi, égua e cavalo, duas galinhas, dois porcos ou dois carneiros. Em 7 a 14 dias, confira o inventário. A cria cresce em 2 a 7 dias, mesmo guardada. Sem espaço no terreno, o adulto vai para o inventário. Filhotes não são vendidos.</li>
    <li><b>Pomar</b> · Compre mudas em Loja → Árvores. Cada quadrado comporta até quatro árvores. Arraste cada uma até o quarto verde que deseja ocupar. Cada espécie leva de 2 a 6 dias para produzir. A goiaba agora cresce na goiabeira. Se você já tinha goiabas plantadas em canteiros, ainda pode colher essa safra.</li>
  </ul></details>
  <details class="guide-topic"><summary>Terreno, máquinas e inventário</summary>
  <ul class="guide">
    <li><b>Expandir</b> · A cada quatro níveis, compre duas fileiras em moedas ou notas. A primeira faixa custa 1.000 moedas por quadrado novo. Cada expansão feita soma 1.000 moedas a esse valor. Passe o mouse sobre uma borda inferior para ver a prévia e clique para escolher o pagamento. No celular, toque uma vez para ver e outra para escolher.</li>
    <li><b>Mover objetos</b> · Arraste animais e árvores até um espaço livre. Para mudar uma construção ou decoração de lugar, abra a ficha e escolha Mover. Canteiros ficam fixos.</li>
    <li><b>Guardar e remover</b> · Na ficha, escolha Guardar no inventário. Use Colocar no caderno para devolver a peça ao mapa. Árvores e animais recomeçam a produção ao voltar. Use Mover ou arraste a peça para manter o ciclo. Girar muda a direção no mesmo lugar. Na loja, selecione o animal e clique nos espaços livres. Cada colocação cobra uma unidade. Cada quadrado comporta nove aves ou filhotes. Bovinos e equinos adultos ocupam dois espaços vizinhos. Porcos, carneiros e árvores usam um quarto. O prisma rosa indica que a produção está pronta. Passe o ponteiro sobre o animal para ver o produto e clique com o botão direito para recolher. Remover canteiro devolve o adubo aplicado. Se houver plantação, confirme o descarte sem colheita.</li>
    <li><b>Inventário</b> · No caderno, plante sementes, coloque presentes no mapa ou venda uma unidade por ouro. A venda usa o estoque antes de retirar itens do mapa.</li>
    <li><b>Máquinas</b> · Na loja, compre um tambor com 8 galões em moedas ou notas. Com uma oficina no mapa, ele rende 12. Selecione Usar e clique no canto superior da área 2 × 2 ou 4 × 4, ou no centro da área 3 × 3. O cultivador prepara e semeia canteiros sem plantas, mantendo o adubo. Cada passada exige pelo menos quatro canteiros válidos e consome um galão. O fertilizador também usa uma dose de adubo por canteiro vazio. Nas visitas, colha à mão.</li>
    <li><b>Decorar</b> · Escolha uma peça em Decorações na loja e clique nos quadrados livres. Cada peça é cobrada ao ser colocada. Ela continua na mão para montar cercas e caminhos. Pressione Esc ou × para soltar.</li>
  </ul></details>
  <details class="guide-topic"><summary>Amigos e presentes</summary>
  <ul class="guide">
    <li><b>Ajudar</b> · Abra Amigos, convide pelo e-mail da conta e aguarde o aceite. Na visita, a produção e o dinheiro ficam com o dono. O dono recebe a colheita inteira. Você também ganha XP, até meio nível por dia. O limite recomeça à meia-noite de Brasília.</li>
    <li><b>Presentear amigos</b> · Na tábua de amigos, toque em Presentear para enviar uma semente surpresa gratuita ao caderno de cada amigo. O prazo de 24 horas é individual.</li>
    <li><b>Presentes</b> · Cada nível premiado pela primeira vez rende notas verdes e um presente, maior nos níveis altos, sorteado entre as categorias Comum, Raro e Épico. Veja as chances e os desbloqueios em Níveis e os resultados em Histórico no caderno. Você já pode usar os presentes antes de atingir o nível de compra.</li>
  </ul></details>
  <details class="guide-topic"><summary>Estações do ano</summary>
  <ul class="guide">
    <li><b>${seasonName()} na fazenda</b> · A paisagem muda no primeiro dia de cada mês, à meia-noite de Brasília. O ciclo segue verão, outono, inverno e primavera. O clima não interfere na produção.</li>
  </ul></details>`,
  );
  setupYields(body);
  for (const canvas of body.querySelectorAll<HTMLCanvasElement>(
    "[data-phase]",
  )) {
    const ctx = canvas.getContext("2d");
    if (!ctx || !canvas.dataset.phase) continue;
    drawCrop(ctx, "milho", 32, 60, 58, canvas.dataset.phase);
  }
  return body;
}
export function chooseSeed(
  open: OpenPanel,
  farm: Farm | null,
  choose: (id: string) => void,
  batchSize = 0,
) {
  const body = open(
    "seeds",
    batchSize ? "Cultivador · escolha a semente" : "Sementeira",
    `<p class="seed-cost">Use primeiro o estoque. Sementes avulsas são cobradas ao plantar. Pacotes exigem estoque.</p>
    <div class="seed-stock-filters" role="group" aria-label="Filtrar sementes"></div>
    <p class="seed-empty" role="status"></p>
    <div class="seed-list"></div>`,
  );
  if (batchSize)
    requiredElement(body, ".seed-cost").textContent =
      `Até ${batchSize} canteiros por passada. Usa o estoque e cobra cada semente avulsa que faltar. Pacotes exigem estoque para todo o lote.`;
  const list = requiredElement(body, ".seed-list");
  const entries: { button: HTMLButtonElement; qty: number }[] = [];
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
      ? batchSize
        ? `${qty} em estoque`
        : `${qty} em estoque · sem cobrança`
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
    entries.push({ button, qty });
  }
  const filters = requiredElement(body, ".seed-stock-filters");
  const message = requiredElement(body, ".seed-empty");
  function filter(
    label: string,
    matches: (entry: (typeof entries)[number]) => boolean,
    empty = "",
  ) {
    const count = entries.filter(matches).length;
    const control = document.createElement("button");
    control.type = "button";
    control.textContent = `${label} (${count})`;
    control.setAttribute("aria-pressed", String(!filters.childElementCount));
    control.onclick = () => {
      for (const other of filters.querySelectorAll("button"))
        other.setAttribute("aria-pressed", String(other === control));
      for (const entry of entries) entry.button.hidden = !matches(entry);
      message.textContent = count ? "" : empty;
    };
    filters.append(control);
  }
  filter("Todas", () => true);
  filter(
    "Posso plantar",
    ({ button }) => !button.disabled,
    "Sem sementes disponíveis. Confira o saldo e o estoque.",
  );
  filter(
    "Em estoque",
    ({ qty }) => qty > 0,
    "Estoque vazio. Veja as sementes avulsas em Todas.",
  );
}
