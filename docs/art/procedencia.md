# Procedência dos sprites da partida

Os arquivos são servidos localmente pelo jogo. O [arquivo de créditos](archive/licenciados/CREDITOS.txt) reúne as atribuições de distribuição. Os ícones dos controles têm [registro próprio](hud/README.md).

A [oficina](oficina.md) registra a arte que está no cliente, os modelos, o retrato da avó e os sons. A tabela abaixo preserva as aplicações anteriores. Os sprites rurais do pacote Kenney foram substituídos por desenho em Canvas. O HUD conserva as bases de outro pacote do mesmo autor, UI Pack.

## Arquivo anterior de Kenney · Isometric Miniature Farm

Kenney publicou o pacote em CC0 1.0. A versão selecionada traz a data de criação de 22 de fevereiro de 2019 em seu arquivo de licença. A página do autor no itch.io declara a ausência de IA generativa. [Página do autor no itch.io](https://kenney-assets.itch.io/isometric-miniature-farm) · [Distribuição do autor](https://kenney.nl/assets/isometric-miniature-farm) · [Licença fornecida no pacote](archive/licenciados/LICENCA-KENNEY.txt)

| Arquivo no pacote, em `Isometric/` | Arquivo derivado, em `docs/art/archive/licenciados/` | Aplicação |
| --- | --- | --- |
| `dirtFarmland_S.png` | `terra.webp` | Base do canteiro, com camadas de sulcos, adubo, rachaduras e seleção desenhadas no jogo. |
| `corn_S.png` | `milho.webp` | Milho adulto no terreno e na sementeira. |
| `cornYoung_S.png` | `broto-milho.webp` | Crescimento do milho, em dois tamanhos. |
| `fenceLow_S.png` | `cerca.webp` | Cerca adquirida e sua miniatura. |
| `hayBalesStacked_S.png` | `feno.webp` | Fardos do estábulo e da decoração comprável. |
| `sacksCrate_S.png` | `sacos.webp` | Sacos e caixa na entrada do estábulo. |

As transformações removeram margens transparentes, limitaram o maior lado a 320 pixels e converteram os recortes para WebP com transparência. O SHA-256 do ZIP baixado é `6dd0db7d26cb2999fd4a7a28e25b4727e61dafaf1662cac364eb97172a027268`.

## Cursores e solo

O módulo [solo.js](../../client/src/rendering/environment/soil.ts) contém os oito cursores originais em SVG de 36 × 36 pixels. Cada imagem é codificada uma vez e reutilizada pela cena. As rachaduras, os grãos e os sulcos são desenhos próprios em Canvas sobre uma base vetorial.

## Folha de caminhada da versão anterior · devurandom · 16x16 8-bit RPG character set

O autor publicou a folha no OpenGameArt em 24 de agosto de 2012 sob CC0. A base usada é o personagem superior direito, com células originais de 16 pixels. [Publicação e licença](https://opengameart.org/content/16x16-8-bit-rpg-character-set) · [PNG original](https://opengameart.org/sites/default/files/rpg_16x16_0.png) · [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)

A adaptação recorta a região entre `(192,0)` e `(240,48)`, aplica as cores de pele e camisa do jogo, acrescenta cabelo ou acessório e organiza as poses em uma [folha de 540 × 180 pixels](archive/licenciados/caminhada.png). Cada célula de 20 × 20 conserva a posição dos pés. O SHA-256 do PNG de origem é `edaf9cbd192f52778caa6c0818d050042ea8d3356a8a2f0d77b112d7c55c0e2d`.

A capa do catálogo e as duas vistas documentais são capturas do terreno com esses materiais aplicados. As demais silhuetas de cultivos, animais, arquitetura e vegetação são desenhos programados do projeto. O [renderizador do mundo](../../client/src/rendering/camera/world.ts) desenha as pedras do caminho e os frutos de cada espécie em Canvas, com as mesmas formas na cena e nas miniaturas.

## Galinhas

As galinhas Caipira e Leghorn Branca são desenhos originais em Canvas, com corpo, asas, cabeça e cauda articulados em [animals.ts](../../client/src/rendering/characters/animals.ts). A [prévia animada](galinhas.webp) foi gerada com o desenho do cliente. A [versão estática anterior](archive/hens.webp), gerada para o jogo com ImageGen, fica no acervo. Nenhuma dessas imagens é baixada durante a partida.
