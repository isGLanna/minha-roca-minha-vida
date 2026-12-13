# Da MiniFazenda à nossa roça

**12 de dezembro de 2026 · Loja, campo, personagens, áudio e regras.** A mudança mais perceptível é poder identificar o que comprar antes de ler. Na loja antiga do projeto, o cadeado cobria a ilustração. Na nova, o desenho ocupa o centro, o nível aparece acima e a compra bloqueada fica no rodapé. A compra continua seguindo o saldo e o nível informados pelo servidor.

[Comparar as dez espécies e ouvir os sons](../../art/galeria.html#comparar) · [Abrir a loja no celular](../../art/feira-celular.png) · [Ver o terreno](../../art/roca-zefa.png) · [Ver a prancha transparente](../../art/catalogo.png)

## Qual material permite a comparação

- **A** identifica a [captura da loja enviada nesta conversa](materiais/loja-enviada.png), com 574 × 336 px. Ela mostra duas linhas, a segunda cortada, e não informa data ou versão. As medidas em pixels valem para esse arquivo.
- **B** identifica o [inventário anterior de três capturas](experiencia/imagens-e-objetos.md). Ele registra o tutorial, uma fazenda avançada e uma visita. Usei as descrições já presentes no projeto. Os três originais não estavam entre os arquivos desta entrega.
- **C** identifica relatos externos. As páginas do [Guia Mini Fazenda sobre o início](https://guiaminifazenda.blogspot.com/2009/12/o-que-e-mini-fazenda.html) e as [respostas de dezembro de 2009](https://guiaminifazenda.blogspot.com/2009/12/faq-perguntas-e-respostas.html) descrevem uma versão inicial. O [teste de Beatriz Smaal](https://www.baixaki.com.br/apps/rede-social/mini-fazenda/windows) registra a loja, moedas e vizinhança. A [campanha descrita pela Promoview](https://www.promoview.com.br/del-valle-lanca-campanha-inovadora-na-mini-fazenda/) é um exemplo de evento de 2011. Uma regra de uma versão não pode ser generalizada para as demais.
- **Projeto** reúne [antes](../../art/loja-bloqueios.png), [depois](../../art/feira-sementes.png), [catálogo](../../../shared/catalogs/items.json), [rendimentos](../../../server/game/farm.go), [terreno](../../../server/game/land.go) e [cliente](../../../client/src/ui/screens). O levantamento cobre o que está visível ou documentado. Não há uma instalação histórica completa para medir todos os menus, eventos, quadros ou sons.

![Loja de referência, com duas fileiras de cartões creme](materiais/loja-enviada.png)

![Loja nova, no filtro Sementes](../../art/feira-sementes.png)

## Leitura da loja

| Elemento | Evidência na referência A | Antes em Minha Roça, Minha Vida | Resultado e diferença que permanece |
| --- | --- | --- | --- |
| Enquadramento | A madeira ocupa quase o recorte todo. Há uma fresta do mapa à direita | Painel lateral de até 590 px | Janela central de até 828 × 664 px. Mantém a fazenda visível e continua não modal |
| Material | Tábuas em ocre médio, frisos e veios horizontais | Corpo creme, cabeçalho terracota e cartões amarelos | Tábuas com textura vetorial de cedro, moldura escura e filete mel. Cabeçalho próprio com título, carteiras e fechar |
| Navegação | Oito abas marrons no topo. Especiais está inclinada | Oito filtros no rodapé, duas linhas | Oito controles acima da lista, ativos em amarelo. Ordem própria com Todos e Insumos. Em tela estreita cabem em duas faixas ou deslizam |
| Nomes de categoria | Especiais, Sementes, Árvores, Animais, Construções, Decorações, Veículos, Expansão | Todos, Sementes, Animais, Árvores, Construções, Decorações, Insumos, Máquinas | Máquinas contém também a gasolina. Expansão continua no terreno. Especiais agrupa a mutante entre sementes |
| Filtro de produto | Todos, Frutas, Vegetais, Grãos e Flores com pequenas figuras | Sem subdivisão | Todas, Frutas (15), Horta (4), Grãos (4), Flores (1) e Especiais (1), com ícones próprios. Abóbora fica na Horta pelo uso culinário |
| Navegação entre ofertas | Setas nas bordas, esquerda parcialmente cortada | Rolagem vertical | Duas setas verticais avançam por fileira. Roda, toque e teclado seguem disponíveis. A direção e a paginação originais não são verificáveis pela foto |
| Densidade | Cinco cartões por linha, cerca de 91 × 140 px, intervalo horizontal de aproximadamente 6 px | Três colunas na captura de computador | Cinco em largura ampla, quatro, três ou duas conforme o espaço. Fonte, arte e alvos são maiores. Listas curtas ficam centralizadas |
| Suporte do item | Papel marfim com cantos irregulares | Moldura dourada, brilho amarelo | Recorte creme com raios assimétricos, base quente, sombra curta e margem inferior para o botão |
| Nome | Uma linha curta, traço grosso, por vezes inglês | Nomes locais mais longos | Nomes em português com até duas linhas usuais, altura mínima comum e composição central. A fonte de sistema varia com o dispositivo |
| Imagem | Produto isolado de cerca de 25 a 40 px, linha escura e brilho | Mistura de plantas, imagens pré-renderizadas e formas planas | Produto isolado, contorno café, luz superior esquerda e volume em dois ou três tons. Ícones de 54 a 66 px na loja usual. A cultura no canteiro conserva o caule |
| XP e tempo | Mesma linha com relógio pequeno | Estrela e relógio, sem filtro por família | Mantém ambos. Tempos extensos podem ocupar duas linhas sem perder os segundos |
| Dinheiro | Uma moeda redonda amarela para custo, valor de venda em linha separada | Pilha de ouro e nota verde | Custo destacado com pilha ou nota, recompensa da safra em linha própria. O rótulo “Colher por” distingue colheita de revenda de estoque |
| Comando | Comprar em botão verde estreito, parcialmente sobreposto ao papel | Comprar, escolher ou usar conforme estoque e tipo | Verde para ação, marrom para bloqueio, cinza para indisponibilidade. Escolher uma semente avulsa não desconta o preço até plantar |
| Bloqueio | Placa escura da alcachofra indica nível 5 e preserva o produto | Cartão cinza listrado e cadeado grande | O cadeado ocupa o canto inferior da ilustração. A arte continua colorida na loja, na sementeira e na trilha de níveis |
| Promoção | A prótea mostra um prazo vermelho e há um selo junto ao canto | Sem prazo promocional | A planta aparece como selo dos bilhetes. Não há contagem regressiva de oferta ou preço inventado |
| Acessibilidade | A foto não informa atalhos, foco, rolagem ou toque | Foco, Escape e nomes acessíveis | Botões com estado de seleção, região rolável nomeada, foco visível e estados textuais. A cor sozinha nunca é a regra de compra |

## Dez produtos, conferidos um a um

Nos valores abaixo, a ordem é **custo de plantio / venda ou colheita / XP / tempo**. As moedas, curvas de progressão e ciclos pertencem a jogos distintos. As linhas da segunda fileira terminam na borda da imagem. A associação entre “Blueberries” e mirtilo segue o nome. A figura roxa isolada também poderia lembrar amora.

| Nome na foto | Valores lidos em A | No projeto | Diferença de desenho e uso |
| --- | --- | --- | --- |
| Blueberries | 20 / 70 / 1 / 4 h | 5 / 67 / 4 / 10 min · nível 1 | De um cacho violeta para três bagas azuis com coroa estrelada. [Ver](../../art/oficina/loja/mirtilo.png) |
| Soja | 50 / 165 / 2 / 2 dias | Selo | Vagem aberta com grãos. [Ver](../../art/oficina/bilhetes/soja.png) |
| Abóbora | 70 / 115 / 2 / 3 dias | 12 / 432 / 10 / 1 h · nível 10 | A alongada dá lugar a uma variedade redonda com gomos e rama. A gigante é outra oferta. [Ver](../../art/oficina/loja/abobora.png) |
| Pimentões | 30 / 125 / 2 / 1 dia | Selo | Dois frutos em composição conjunta substituem a silhueta única. [Ver](../../art/oficina/bilhetes/pimentoes.png) |
| Pimenta | 80 / 240 / 2 / 2 dias | Selo | Dedo-de-moça, haste e brilho curvo. [Ver](../../art/oficina/bilhetes/pimenta.png) |
| Cenoura | 65 / 140 / 1 / 8 h | 2 / 5 / 2 / 30 s · nível 1 | Raiz mais larga, diagonal, folhas grandes e marcas de casca. [Ver](../../art/oficina/loja/cenoura.png) |
| Arroz | 140 / 400 / 2 / 4 dias | 9 / 215 / 8 / 30 min · nível 6 | A panícula dourada identifica a planta no lugar dos grãos soltos. [Ver](../../art/oficina/loja/arroz.png) |
| Lírio | 140 / 330 / 1 / 1 dia | Selo | Seis pétalas douradas, estames e folhas longas. [Ver](../../art/oficina/bilhetes/lirio.png) |
| Protea | 200 / 300 / 2 / 1 dia. Restam 5 dias | Selo | Flor rosa com brácteas destacadas, sem compromisso de compra. [Ver](../../art/oficina/bilhetes/protea.png) |
| Alcachofra | Bloqueada no nível mostrado como requisito 5. Demais números encobertos | Selo | Camadas verdes com pontas em contraste. [Ver](../../art/oficina/bilhetes/alcachofra.png) |

Os níveis acima vêm do [catálogo ativo](../../../shared/catalogs/items.json). No nosso jogo o adubo dá mais 50% de ouro arredondado para cima. O saldo em notas verdes acompanha a progressão definida no servidor. O valor de revenda da semente guardada é outro campo. A captura não fornece equivalência entre as duas moedas.

## Mundo, interface e animação

![Campo com Vó Jandira, coqueiro, curral e estábulo](../../art/roca-zefa.png)

| Tema | Registro histórico | Jogo atual e decisões de arte |
| --- | --- | --- |
| Perspectiva e escala | B mostra grades em losangos e blocos largos de cultivo | Grade isométrica com meios eixos 77 e 32. A largura de um quadrado é 154 unidades e a altura 64. A escala muda com o zoom. O ângulo exato do original é desconhecido |
| Terreno | B mostra marrom em faixas e gramado vivo | Verdes mais vivos, pequenas touceiras e flores fora da área útil. O desenho e o tom mudam com a condição do solo |
| Terra | B mostra sulcos paralelos e parcelas próximas | Canteiros com borda em corte, seis sulcos, brilho de um lado e terra escura adubada. Terra esgotada mantém rachaduras claras |
| Crescimento | B permite reconhecer campos verdes uniformes e solo livre | Semente, broto, jovem, madura e apodrecida. Parte das fases compartilha arte. Os pés maduros mantêm contorno escuro. A foto não prova uma quantidade histórica de estágios |
| Água e divisas | B registra ponte de madeira, margens, pedras e vegetação | Riacho com cachoeira e corrente animada. A ponte continua decorativa. As setas de expansão só ocupam duas bordas. O fundo tem mais espaço livre |
| Pomar | B tem árvores de copa cheia, flores rosas e palmeiras | Seis modelos com duas aparências cada. Frutas e flores distinguem produção pronta e em curso. Três frutíferas estão na venda. A cítrica genérica é um modelo de reserva |
| Construções | B registra celeiro vermelho, silo, casa de telhas e anexos | Seis modelos, incluindo estábulo de duas baias, oficina, cabana de taipa, moinho e poço. Escala ajustada por silhueta. Não há silo funcional nem construção coletiva por etapas |
| Animais | B mostra rebanhos, aves e pelagens distintas | Galinha, porco, vaca, carneiro e cavalo com focinho e olhar legíveis. O marcador indica produção pronta. Os bichos permanecem na célula e não têm animação de pastoreio, reprodução ou coleção de pelagens |
| Caminho e ornamentos | B mostra cercas, canteiros ornamentais, postes e espelho d’água | Cerca, feno, caminho, fogueira e lagoa com flores. Curral próprio do terreno. Caminhos aceitam passagem. A lagoa não funciona como piscina |
| Avatar | B mostra personagem pequeno sobre a malha | Caminhada por rotas, três peles, três camisas e três acessórios. Os 27 retratos combinam o mesmo conjunto de opções. Sem coleção de roupas de estação |
| Profundidade e movimento | B só oferece quadros estáticos | Pés e bases ancorados no terreno. Ordem pela altura projetada, caminhada em Canvas, trabalho de 300 ms e fila. Ritmo e número de quadros históricos não foram medidos |
| Topo | B registra estrela, XP em fração e dois saldos | Retrato e barra à esquerda, ouro e notas à direita, nome da conta e estado da conexão. A barra segue os marcos variáveis do servidor |
| Ferramentas | B mostra seis atalhos inferiores e controles de visão | Pá e broto no centro, com controle para guardar a ferramenta. Adubo pelo caderno. Mapa, guia, caderno e ajustes acima. Oito pictogramas originais, botões com bases coloridas. O zoom usa a roda do mouse |
| Vizinhos | B traz uma fita persistente com retratos e setas | Amigos abre a lista sob demanda. Durante a visita o nome e o retorno aparecem. Não há fita de avatares permanentemente aberta |
| Tutorial | B descreve figura sobre a interface guiando plantio | Vó Jandira fala em português próximo, permite dispensar e repetir as dicas. A história de família chega pelo Guia em intervalos longos |
| Som | A e B não têm áudio | Dez efeitos locais. Cordas na colheita, terra e palha no preparo e frase de fole no nível. Sem trilha contínua, voz gravada ou tentativa de identificar sons históricos |

## Sistemas e progressão

| Tema | Referência e limite | Funcionamento atual |
| --- | --- | --- |
| Começo | O [guia de 2009](https://guiaminifazenda.blogspot.com/2009/12/o-que-e-mini-fazenda.html) relata 400 miniouros, 5 minigranas, 4 canteiros, uma safra pronta, 2 cerejeiras e cabana | Grade 8 × 8, 12 canteiros, milho e feijão maduros, 40 moedas, 5 notas, estábulo, curral, macieira, mangueira e coqueiro |
| Colheita e tempo | Os quatro itens comparáveis em A levam horas ou dias. A [FAQ de 2009](https://guiaminifazenda.blogspot.com/2009/12/faq-perguntas-e-respostas.html) descreve venda automática | Os quatro casos comparáveis chegam entre 30 s e 1 h. Há também sementes de vários dias. O servidor determina maturação, janela mínima de 12 h e deterioração |
| Trabalho | C registra enxada e pá separadas. Os gestos de uma foto são indeterminados | Botão direito ou toque longo para colher. Pá para arar ou limpar. Ficha por clique, arraste para mover, Esc para cancelar, Shift + Enter para colher |
| Oferta e acervo | A só estabelece dez itens da tela. [Outros produtos](materiais/loja.md) vêm de registros de épocas diferentes | 48 ofertas, 25 sementes, 5 animais, 3 árvores, 6 construções, 5 decorações, 2 insumos e 2 máquinas. Quatro sementes iniciais. As restantes abrem até o nível 45 |
| Máquinas e terreno | A confirma abas de Veículos e Expansão, sem especificar regras | Arador e colheitadeira usam um galão por 4 a 9 alvos válidos. A expansão no mapa abre duas linhas ou colunas por vez, limitada a 64 por eixo |
| Níveis e presentes | B registra níveis e C descreve presentes entre vizinhos | 100 níveis, com custos crescentes calculados no [servidor](../../../server/game/levels.go). Sorteio de presente e notas por nível. Histórico e chances no caderno. Sem troca direta de presentes entre amigos |
| Social | Na [FAQ](https://guiaminifazenda.blogspot.com/2009/12/faq-perguntas-e-respostas.html), vizinhos podiam doar e adubar | Convite por e-mail entre contas do portal, aceite e visita. Colheita compartilhada dá XP aos dois. Produtos e dinheiro ficam com o dono. Não há adubação alheia |
| Eventos | O prazo da prótea é visível em A. A [ação de 2011](https://www.promoview.com.br/del-valle-lanca-campanha-inovadora-na-mini-fazenda/) exigia ajuda externa para regar | Os bilhetes independem de amigos, compras e frequência diária. Não há expiração, evento de marca ou perda de conteúdo por ficar fora |
| Conta e cliente | O [teste de época](https://www.baixaki.com.br/apps/rede-social/mini-fazenda/windows) trata da rede Orkut | Conta do Terreiro, navegador, Canvas, servidor Go, WebSocket e PostgreSQL. A arquitetura de produção da Vostu não foi presumida |

## O que foi extraído e o que foi desenhado

O [mapa de recortes](materiais/recortes.json) contém 49 retângulos sobre o [anexo original](materiais/loja-enviada.png). São dez produtos, oito abas, cinco filtros, doze controles e símbolos, quatro amostras de material e dez cartões. As regiões podem se sobrepor. Os PNGs reproduzem os pixels com o fundo que aparece na captura. Arquivos de animação, camadas transparentes originais, partes cortadas, fontes e áudio não podem ser recuperados dessa imagem.

Os desenhos do [pacote do projeto](../../art/oficina.zip) são separados desses recortes. O [guia de produção](../../art/oficina.md) indica autores por tarefa, dimensões, paleta, exportação e verificações. Para avaliar ferramentas externas, consulte a [pesquisa de MCPs](../../architecture/mcps-de-arte.md).
