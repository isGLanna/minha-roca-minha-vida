# Direção de arte de Minha Roça, Minha Vida

As imagens ativas ficam em [assets](../../assets). O [acervo histórico](archive) preserva 18 imagens retiradas do cliente e os créditos das coleções. A capa é usada pelo catálogo e o retrato PNG original alimenta a exportação do retrato WebP.

[Galeria de desenhos e sons](galeria.html) · [Oficina e pacote de arte](oficina.md) · [Vó Jandira e o saquinho azul](vo-zefa.md) · [Comparativo visual](../development/referencia-mini-fazenda/comparativo-visual.md)

O estábulo com baias abertas, o curral e as três árvores frutíferas orientam a primeira visita. Os objetos da partida compartilham a perspectiva do terreno. O personagem apoia os pés na célula atual e passa atrás dos objetos próximos à câmera. A silhueta e a roupa do caminhante refletem a personalização da conta.

| Material | Onde está | Uso |
| --- | --- | --- |
| Terreno jogável | [world.ts](../../client/src/rendering/camera/world.ts) e [scene.ts](../../client/src/engine/scene.ts) | Terra preparada, objetos selecionáveis, caminhada, zoom e enquadramento de todas as expansões. |
| Cultivos | [crops.ts](../../client/src/rendering/environment/crops.ts) | 25 espécies na sementeira. No campo há cinco fases entre a semeadura e o apodrecimento. |
| Veículos | [Seis modelos](veiculos.png) e [desenhos em Canvas](../../client/src/rendering/environment/machines.ts) | Aradores com grade de discos ou lâminas, colheitadeiras com esteiras ou pneus e fertilizadores com funil ou tanque. A loja, o caderno, o cursor e a prévia do terreno usam a mesma ilustração de cada modelo. |
| Caminhada e trabalho | [Personagem em Canvas](../../client/src/rendering/characters/farmer.ts) e [detalhe no mapa](fazendeiro-mapa.png) | Passos alternados, orientação pela projeção isométrica e gestos de colheita, preparo e semeadura. |
| Rio | [Riacho](../../client/src/rendering/environment/creek.ts) e [visão de verão](estacao-verao.png) | Reflexos, peixes e espuma entre o terreno e os objetos. As pedras, plantas e margens acompanham as curvas da água. |
| Retrato e guarda-roupa | [avatar.ts](../../client/src/rendering/characters/avatar.ts) e [prancha de personagens](prancha-personagens.png) | Retrato em camadas, com 27 combinações. |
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

As 27 combinações usam o mesmo desenho. A camada traseira contém pescoço, cabeça e cabelo. A roupa vem por cima do pescoço. O último desenho é o acessório. Os olhos ficam na altura 47 de uma área lógica de 96 × 96. A aba do chapéu permanece acima das sobrancelhas. Para produzir uma nova peça, preserve essas âncoras e inspecione o retrato a 32, 48 e 96 px.

O servidor persiste os três identificadores. A tela pode aplicar mudanças a uma cópia do avatar para pré-visualização e enviar a combinação escolhida pelo comando `customize`. O leitor de tela deve receber as opções em texto pelos próprios controles. Um retrato duplicado ao lado desses controles pode ser marcado como decorativo.

```ts
import { drawAvatar } from './rendering/characters/avatar.ts';

canvas.width = canvas.height = 144; // Retrato exibido a 72 px em uma tela de densidade 2.
drawAvatar(canvas, { pele: 'media', roupa: 'azul', chapeu: 'pano' });
```

O contexto mantém a proporção do retrato dentro de um canvas retangular. A renderização limpa a imagem anterior, o que permite alternar do chapéu para o cabelo descoberto sem resíduos.

## Direção do movimento

A caminhada é construída em [Canvas](../../client/src/rendering/characters/farmer.ts). A posição dos pés segue a célula e os passos usam a fase do percurso. A aparência combina os três parâmetros do retrato. A folha de caminhada antiga está documentada no [histórico de procedência](procedencia.md).

O terreno, as plantas maduras, a cerca, os fardos e o estábulo usam desenho local. As bases redondas dos controles ainda vêm do UI Pack de Kenney. Consulte o [inventário da referência](../development/referencia-mini-fazenda/materiais/inventario.md) para o acervo histórico.
