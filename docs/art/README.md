# Direção de arte de Minha Roça, Minha Vida

As imagens ativas ficam em [assets](../../assets). O [acervo histórico](archive) preserva 18 imagens retiradas do cliente e os créditos das coleções. A capa é usada pelo catálogo e o retrato PNG original alimenta a exportação do retrato WebP.

[Galeria de desenhos e sons](galeria.html) · [Oficina e pacote de arte](oficina.md) · [Vó Jandira e o saquinho azul](vo-zefa.md) · [Comparativo visual](../development/referencia-mini-fazenda/comparativo-visual.md)

## Estábulo

![Estábulo vazio, com um morador e com dois, em quatro orientações](estabulo-ocupacao.png)

O desenho da loja e do terreno usa baias vazias. A camada de moradores enquadra os dois primeiros animais nas aberturas. A ficha da construção lista o restante do grupo.

## Galinheiro

![Galinheiro com rampa e caixa de ovos sob as janelas](galinheiro.png)

A [primeira versão](archive/galinheiro-v1.png) usava um ovo na fachada e um ninho no chão. Na revisão, a caixa de madeira com palha fica sob as duas janelas e a entrada tem uma veneziana acima da rampa.

Desenho original do projeto em [Canvas](../../client/src/rendering/environment/buildings.ts), com fachada, fundos e vistas espelhadas. A imagem acima é uma exportação da loja. O jogo desenha as aves alojadas nas janelas usando os mesmos modelos do terreno.

## Personagem

![Retratos, caminhada e poses de trabalho](novo-personagem.png)

O retrato e o mapa compartilham a pintura do rosto. A cabeça tem vistas de frente, de três quartos, de perfil e de costas. Na caminhada, os joelhos acompanham o balanço dos braços. O ombro permanece junto ao tronco e o punho gira conforme a tarefa. A mão relaxa ao caminhar, abre para semear e fecha em torno de cabos e alças.

[Prévia dos gestos](gestos-personagem.webp). Após 60 a 120 segundos sem atividade, o personagem faz um gesto sorteado entre os disponíveis, excluindo o anterior. Todos acenam e enviam um coração. As personagens femininas também oferecem uma flor, fazem um gesto de timidez, dão uma voltinha e pulam. Os personagens masculinos também fazem uma saudação e mostram força. Os gestos param ao retomar a partida e respeitam a preferência de movimento reduzido.

## Orientação das peças

[Moinho em movimento entre o estábulo e o celeiro](moinho.webp). A torre usa a textura da estação. As quatro pás giram juntas no eixo inclinado e passam por trás da torre na vista traseira. Uma volta leva 12 segundos. O novo celeiro tem lanternim e ferragens nas portas. Uma baia do estábulo mostra o focinho do cavalo atrás da cancela.

As [construções](construcoes.png) e os [animais de costas](animais-de-costas.png) combinam vistas dianteiras e traseiras com reflexão horizontal no eixo da peça. A rotação preserva o ponto de apoio e a área ocupada. O curral muda a posição da cancela. A quantidade e os avisos ficam fora da transformação.

## Coleta e cultivo

![Animais, coleta, pomar e as cinco fases da videira](coleta-e-cultivo.png)

Os [utensílios e produtos](../../client/src/rendering/characters/work-items.ts) usam o mesmo desenho na mão e no ponteiro. A foice aparece no canteiro maduro. A pá pontuda prepara a terra e a pá reta limpa o canteiro. O produto enviado pelo servidor determina o objeto de coleta. O pomar usa uma cesta de frutas.

- [Galinhas ciscando](galinhas.webp). A prévia repete os gestos sem a espera da partida. Cada galinha sorteia um intervalo de 15 a 30 segundos e raspa o chão antes de bicar.
- [Animais em movimento](animais-em-movimento.webp) e [prancha das 15 variantes](animais.png). A luz no dorso e a sombra sob a barriga sugerem volume. Bovinos, equinos e suínos reutilizam texturas do corpo, da cabeça e do focinho. As orelhas e a cauda acompanham o movimento de cada animal. A prévia em WebP é exclusiva da galeria.
- [Trepadeiras e sementes](trepadeiras.png). As estacas aparecem junto com o plantio. A videira começa com uma muda presa ao fio. Maracujá, kiwi e feijão também se apoiam na espaldeira. Cada fase usa a mesma posição dos postes.
- [Cartão de cores](cores-rgb.png). Os seletores mostram os canais vermelho, verde e azul da pele e da camisa. A prévia e o mapa consultam a mesma paleta.

A revisão de dezembro de 2026 foi desenhada em Canvas e SVG para este projeto, sem recursos de terceiros adicionais. Os desenhos seguem a licença do projeto. As versões anteriores permanecem no histórico Git.

## Cenário

O estábulo com baias abertas, o curral e as três árvores frutíferas orientam a primeira visita. Os objetos da partida compartilham a perspectiva do terreno. O personagem apoia os pés na célula atual e passa atrás dos objetos próximos à câmera. A silhueta e a roupa do caminhante refletem a personalização da conta.

| Material | Onde está | Uso |
| --- | --- | --- |
| Terreno jogável | [mundo.ts](../../client/src/rendering/camera/world.ts) e [cena.js](../../client/src/engine/scene.ts) | Terra preparada, objetos selecionáveis, caminhada, zoom e enquadramento de todas as expansões. |
| Cultivos | [ilustracoes.js](../../client/src/rendering/environment/crops.ts) | 26 espécies na sementeira. No campo há cinco fases entre a semeadura e o apodrecimento. |
| Veículos | [Seis modelos](veiculos.png) e [desenhos em Canvas](../../client/src/rendering/environment/machines.ts) | Aradores com grade de discos ou lâminas, colheitadeiras com esteiras ou pneus e fertilizadores com funil ou tanque. A loja, o caderno, o cursor e a prévia do terreno usam a mesma ilustração de cada modelo. |
| Caminhada e trabalho | [Personagem em Canvas](../../client/src/rendering/characters/farmer.ts) e [detalhe no mapa](fazendeiro-mapa.png) | Passos alternados, orientação pela projeção isométrica e gestos de colheita, preparo e semeadura. |
| Rio | [Riacho](../../client/src/rendering/environment/creek.ts) e [visão de verão](estacao-verao.png) | Reflexos, peixes e espuma entre o terreno e os objetos. As pedras, plantas e margens acompanham as curvas da água. |
| Retrato e guarda-roupa | [avatar.ts](../../client/src/rendering/characters/avatar.ts) e [prancha de personagens](prancha-personagens.png) | Amostra de 27 combinações do retrato em camadas. |
| Cartão do jogo | [paisagem.webp](archive/paisagem.webp) | Captura da partida em 990 × 490 px. |
| Cenário e objetos | [guia de produção](cenario-e-interface.md) | Câmera, pontos de apoio, controles por teclado e leitura das fases. |
| Créditos | [proveniência dos sprites](procedencia.md) e [arte do HUD](hud/README.md) | Fontes, licenças, modificações e usos no jogo. |
## Personagem e guarda-roupa

O retrato mostra alguém que trabalha no sítio. O macacão de lona mantém a leitura dos ombros mesmo quando a camisa muda de cor. O chapéu de palha tem aba larga. O lenço deixa o rosto à vista e forma um nó do lado direito. A terceira opção deixa os cachos descobertos. Qualquer pele combina com qualquer camisa e acessório.

![Prancha com as três opções de pele, as três camisas e os três acessórios](prancha-personagens.png)

| Camada | Identificadores persistidos | Referência visual |
| --- | --- | --- |
| Pele | `clara`, `media`, `escura` | `#dba37a`, `#ac6945`, `#6d402d` |
| Camisa | `verde`, `azul`, `terracota` | `#42765a`, `#3f6d8b`, `#a9543d` |
| Acessório | `palha`, `pano`, `nenhum` | Chapéu, lenço e cabelo descoberto |

As 27 amostras usam o mesmo desenho. A camada traseira contém pescoço, cabeça e cabelo. A roupa vem por cima do pescoço. O último desenho é o acessório. Os olhos ficam na altura 47 de uma área lógica de 96 × 96. A aba do chapéu permanece acima das sobrancelhas. Para produzir uma nova peça, preserve essas âncoras e inspecione o retrato a 32, 48 e 96 px.

O servidor mantém os identificadores das paletas. As cores personalizadas usam o formato hexadecimal RGB de seis dígitos nos próprios campos `pele` e `roupa`. A tela pode aplicar mudanças a uma cópia do avatar para pré-visualização e enviar a combinação escolhida pelo comando `customize`. O leitor de tela deve receber as opções em texto pelos próprios controles. Um retrato duplicado ao lado desses controles pode ser marcado como decorativo.

```js
import { drawAvatar } from '/farm-source/rendering/characters/avatar.ts';

canvas.width = canvas.height = 144; // Retrato exibido a 72 px em uma tela de densidade 2.
drawAvatar(canvas, { pele: 'media', roupa: '#298588', chapeu: 'pano' });
```

O contexto mantém a proporção do retrato dentro de um canvas retangular. A renderização limpa a imagem anterior, o que permite alternar do chapéu para o cabelo descoberto sem resíduos.

## Direção do movimento

A caminhada é construída em [Canvas](../../client/src/rendering/characters/farmer.ts). A posição dos pés segue a célula e os passos usam a fase do percurso. A aparência combina os três parâmetros do retrato. A folha de caminhada antiga está documentada no [histórico de procedência](procedencia.md).

O terreno, as plantas maduras, a cerca, os fardos e o estábulo usam desenho local. As bases redondas dos controles ainda vêm do UI Pack de Kenney. Consulte o [inventário da referência](../development/referencia-mini-fazenda/materiais/inventario.md) para o acervo histórico.

A [prancha de máquinas](maquinas-novas.png) mostra os três cultivadores e os modelos 4×4 de arador, fertilizador e colheitadeira.
