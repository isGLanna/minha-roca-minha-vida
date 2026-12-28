# Terreno e interação

A câmera usa a mesma projeção para desenhar e testar um clique. Um passo de coluna equivale a `(+77,+32)` unidades de tela e um passo de linha equivale a `(−77,+32)`. Aplicar escala uniforme e translação preserva o losango em telas de tamanhos diferentes. O canvas ajusta a resolução física à densidade de pixels do aparelho.

![Vista de cultivo com os canteiros, o caminhante e o estábulo](vista-cultivo.png)

O personagem é desenhado em camadas de Canvas, com pernas e braços animados, direção relativa à câmera, pele, camisa e acessório da conta. Macieiras, mangueiras, coqueiros, bananeiras e cerejeiras exibem frutos quando a hora do jogo alcança `production.readyAt`. Após a coleta, o próximo prazo recebido do servidor oculta os frutos até o novo ciclo amadurecer. A copa mantém a mesma forma entre as fases. A loja apresenta as espécies com frutos. Os animais conservam o indicador gráfico de produção.

## Área inicial e expansão

Uma propriedade nova ocupa 10 colunas (−3 a 6) e 9 linhas (−3 a 5). O servidor entrega limites inclusivos, objetos e lotes com coordenadas inteiras. Cada área adquirida prolonga uma borda da propriedade. A câmera de visão geral usa os quatro extremos dessa malha e reserva margem para as copas. A seleção recalcula os alvos após mudanças de zoom, tamanho, limites ou inventário.

![Propriedade inicial na visão geral](vista-terreno.png)

A roda do mouse aproxima ou afasta a cena, mantendo o ponto sob o ponteiro dentro dos limites da câmera. Com o mapa em foco, as teclas de adição e subtração ajustam o zoom pelo centro. As duas margens inferiores mostram setas no mapa. Ao receber foco ou o ponteiro, a borda projeta uma faixa de duas células de profundidade. A confirmação acrescenta linhas na esquerda ou colunas na direita.

![Borda norte destacada antes da confirmação](vista-expansao.png)

| Objeto inicial | Identificação na cena | Ponto de interação |
| --- | --- | --- |
| Curral | Quatro lados de madeira delimitam o cercado. | Célula central do cercado. |
| Estábulo | Telhado de metal verde, fachada de madeira com baias, fardos e sacos. | Fachada e célula de apoio. |
| Macieira | Frutos vermelhos e copa arredondada. | Copa ou tronco. |
| Mangueira | Massa de folhagem mais escura e frutos amarelos. | Copa ou tronco. |
| Coqueiro | Caule inclinado, folhas divididas em leque e cocos junto à coroa. | Folhas ou tronco. |

O jogo ordena os objetos, os canteiros e o personagem pela altura projetada dos pés. Podem ser adicionados animais, árvores, construções e decorações pelo catálogo. Cada objeto vem com ID, espécie, coordenadas, quantidade e indicação de bloqueio. Isso permite manter a imagem em sincronia com compras e migrações de conta.

### Rio, ponte e cachoeira

Na visão inteira, o rio passa acima da borda esquerda da propriedade. A ponte arqueada de madeira e a cachoeira acompanham o vértice norte a cada expansão. São elementos de cenário fora da grade de interação. O enquadramento, as rotas do personagem e os espaços para cultivo permanecem iguais.

O [desenho do riacho](../../client/src/rendering/environment/creek.ts) compõe o fundo com as margens, as pedras, a vegetação, o tabuleiro da ponte e a espuma. A camada de movimento acrescenta filetes de água, respingos e reflexos com base no tempo da cena. A função `waterRect` delimita a região visível desses efeitos em pixels CSS e retorna `null` quando estão fora da tela. A [camada transparente](../../client/src/rendering/effects/water.ts) redesenha esse recorte a cada 80 ms, pausa em abas ocultas e deixa a água estática se houver preferência por movimento reduzido ao abrir a cena.

### Caminho de pedras

O terreno começa sem caminhos. Em **Loja → Decorações**, escolha o caminho e indique uma célula livre. Cada compra custa duas moedas de ouro. O comando `buy` inclui `item: "caminho"`, `col` e `row`. O servidor verifica o espaço antes de debitar o saldo. Cada peça tem identidade própria e ocupa um losango inteiro, mesmo quando há outras peças adjacentes. O personagem pode cruzar as pedras. A pá e as compras de outras peças exigem espaço livre.

## Caminhada e ferramentas

![Fila de seis ações no terreno](fila-mista.png)

As ilustrações de mirtilo, pitaya, uva e [dez outras frutas](../../client/src/rendering/environment/fruits.ts) são usadas no canteiro, na loja e no cursor da mão. As [máquinas](../../client/src/rendering/environment/machines.ts) têm miniaturas, cursores e prévia sobre os alvos. Um galão vermelho identifica a gasolina na loja e no inventário. A [animação de nível](../../client/src/ui/components/rewards.ts) exibe os ganhos, destaca novas ofertas e respeita a preferência de movimento reduzido.


- O clique direito em chão livre determina o destino. A busca A* usa oito direções e minimiza a distância na grade. Uma diagonal custa √2 vezes o passo reto equivalente. O personagem respeita as quinas dos obstáculos e percorre dois quadrados por segundo. Em lavouras contínuas também usa meios passos nos corredores entre os sulcos para alcançar os lotes do centro. No toque, pressionar e segurar dá a ordem de andar. As setas e as teclas WASD também movem o personagem com o mapa focado. A posição do passeio dura uma sessão de tela.
- O clique esquerdo consulta a ficha do objeto ou do canteiro. Para reposicionar uma peça da própria fazenda, arraste-a com o botão esquerdo. Para deslocar a câmera, arraste pelo chão livre ou use o botão do meio.
- O clique direito em produção pronta inicia a aproximação. O personagem colhe, planta ou ara em 300 ms depois de chegar. A barra sobre o chapéu acompanha cada ação. Ao plantar, cliques em outros canteiros entram em uma fila numerada e Esc cancela o restante. Após a colheita, o clique direito na terra seca ara o canteiro para o próximo plantio. A pá em chão livre cria um canteiro e, sobre uma cultura apodrecida, solicita a limpeza.
- Arrastar repete em vários canteiros o trabalho que o mesmo botão faz no clique. O esquerdo vale para pá, semente e adubo. O direito, ou o toque longo seguido de arraste, vale para colher, arar e limpar. Cada passada repete um só tipo de trabalho e ignora colheitas precoces. Os canteiros marcados entram na fila ao soltar, na ordem do gesto, e Esc desiste da seleção. Com a pá na mão, use o botão do meio para mover a câmera sobre o chão livre.
- No modo pá ou seleção, as setas movem um cursor de célula. Enter ou espaço aciona o ponto. Isso preserva o acesso a uma célula encoberta pela copa de outra. Quando a janela contém mais de 160 elementos selecionáveis, o cursor atende o terreno sem criar um botão HTML por elemento.
- Os seletores visuais refletem a confirmação do servidor. Se uma alteração preencher a célula do caminhante, o motor procura a posição livre mais próxima. A caminhada pode usar movimento reduzido e a mesma verificação de caminho.
- Ao ampliar ou reduzir com os controles, a projeção e os alvos mudam juntos. O ajuste para ver toda a fazenda usa os limites atuais do mapa. A volta à vista próxima centraliza o personagem.

### Solo e cursores

O [desenho do solo](../../client/src/rendering/environment/soil.ts) combina a textura de terra com os sinais de cada estado. A terra preparada tem sulcos castanhos. O adubo escurece o solo e aprofunda a sombra dos sulcos enquanto `fertilized` estiver ativo. Depois da colheita, `needsTilling` indica uma superfície clara e rachada. É preciso arar essa terra antes de plantar ou adubar novamente. Uma borda dourada identifica o lote selecionado em qualquer estado.

| Cursor | Ação ou estado |
| --- | --- |
| Foice | Colher um canteiro maduro |
| Cesta de frutas | Colher no pomar |
| Balde, cestas de ovos e trufas, novelo e vale de frete | Recolher a produção de cada animal |
| Pá | Preparar o solo |
| Pá com cruz vermelha | Limpar uma cultura apodrecida |
| Sementes | Plantar |
| Broto com relógio | Aguardar o crescimento |
| Saco com folha | Adubar |
| Lupa | Consultar informações |
| Quatro setas | Mover |

## Fases do cultivo

![Cinco fases de milho, feijão e abóbora renderizadas pelo jogo](fases-do-cultivo.png)

| Fase | Marca visual | Rótulo |
| --- | --- | --- |
| Solo vazio | Terra sulcada exposta. | Livre para plantar |
| `seed` | Sementes claras, distribuídas pelo canteiro. | Semente |
| `growing1` | Broto pequeno. | Broto |
| `growing2` | Caule e folhagem ampliados. | Planta jovem |
| `ready` | Silhueta adulta e produto de cada espécie. | Pronto para colher |
| `rotten` | Folhas caídas e ressecadas, com fruto escurecido. | Apodrecido |

O rótulo acessível do canteiro inclui seu número, nome do cultivo, fase e tempo restante de crescimento. O leitor de imagem usa a mesma fase derivada dos horários autoritativos do servidor. Para acrescentar uma espécie, valide as transições antes, no instante e depois do amadurecimento e da perda.

## Integração e revisão

O painel cria a cena com os manipuladores de lote, objeto e célula vazia. Atualiza a visualização com `render(plots, now, inventory, farm)`. O controle local expõe `setTool`, `setMotion`, `closeExpansion`, `fit` e `focusPlayer`. `actOnPlot` retoma a aproximação após a escolha da semente. `cancelAction` descarta uma ação pendente ao trocar de conta ou perder a sincronização. Ao sair, `close` cancela o quadro de animação, desliga a observação de tamanho e remove os ouvintes do mapa.

Revise em tamanho real a leitura da cultura madura e da cultura perdida, o alcance da última fileira por toque e teclado, a colisão no caminho ao redor do plantio e a seleção de um objeto tanto pela copa quanto pelo foco. Para uma nova peça de arte, registre a origem e a transformação no [registro de procedência](procedencia.md).
