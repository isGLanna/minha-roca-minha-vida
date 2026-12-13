# Design do jogo e jornadas

## A primeira sessão

O jogo deve servir a quem quer cuidar de um sítio entre outras atividades do dia, usando mouse, toque ou teclado. Na primeira visita, a pessoa vê uma fazenda de demonstração, identifica uma cultura pelo nome e pela ilustração e entende o que pode fazer ao abrir sua própria conta. A primeira colheita já está madura para que a pessoa experimente a recompensa antes de esperar por uma nova safra.

| Momento | Escolha do jogador | Resultado observável |
| --- | --- | --- |
| Descoberta | Abrir a fazenda diretamente ou pelo catálogo | A vitrine apresenta os canteiros e a sementeira. A câmera aproxima e afasta o mundo. A pessoa pode consultar o caderno e as regras antes de entrar |
| Entrada | Criar uma conta ou entrar com credenciais existentes | Uma conta nova ganha a fazenda inicial. Uma conta existente recupera a própria fazenda |
| Colheita inicial | Acionar o milho ou o feijão que já amadureceu | A terra fica clara e rachada, aguardando a pá. O saldo comum, o saldo verde e os pontos de experiência aumentam após a confirmação |
| Preparo | Usar a pá ou o botão direito sobre a terra esgotada | O solo volta a aceitar sementes |
| Adubação | Usar um saco de adubo do inventário antes da maturação | A terra escurece e a recompensa em moedas sobe 50% até a próxima colheita |
| Organização | Arrastar um objeto ou canteiro para uma célula vazia | A posição é salva. O estado do solo e os prazos continuam os mesmos |
| Plantio | Escolher a semente pelo custo e pelo tempo. Acionar um canteiro livre | A seleção fica no ponteiro, e o servidor cobra cada plantio confirmado ou usa uma semente de presente. A tela passa a mostrar o crescimento |
| Retorno | Fechar a aba e voltar durante a janela de colheita | A pessoa pode colher antes de apodrecer. Depois do prazo, usa a pá para liberar o lote |
| Expansão | Escolher a borda inferior esquerda ou direita quando houver nível e saldo suficientes | Duas linhas ou duas colunas são incorporadas ao terreno. A pá prepara um novo canteiro em uma célula livre |
| Loja do sítio | Comparar os itens das cinco categorias, conferir preço e moeda, comprar e consultar a posse | Sementes passam ao estoque e podem ser plantadas. Os demais tipos ganham representação no cenário |
| Moedas verdes | Ganhar uma verde por colheita ou adquirir um pacote de 25 ou 90 pelo Checkout habilitado | O pagamento confirmado gera crédito único na conta e pode ser conciliado ao retornar |
| Personalização | Combinar pele, camisa e acessório e salvar | O retrato exibe a combinação confirmada e a próxima sessão a recupera |
| Troca de conta | Sair e entrar com outra conta | Cada pessoa acessa sua própria fazenda e seus próprios recursos |

A vitrine é uma composição demonstrativa. Entrar abre o progresso da conta. Para conferir o patrimônio inicial e a sua evolução, consulte a [economia do cultivo](economia.md).

## Canteiro e ciclo de cultivo

Cada canteiro aceita uma cultura por vez. O cliente apresenta a semente escolhida, o estágio e o tempo restante. O servidor calcula a maturação e o apodrecimento. Após amadurecer, a safra pode ser colhida durante a maior de duas janelas, 3 horas ou metade do tempo de crescimento. Limpar uma cultura podre libera a mesma célula e conserva saldos e XP.

```mermaid
stateDiagram-v2
    [*] --> Livre
    Livre --> Semente: Plantio confirmado
    Semente --> Crescimento1: Um terço do tempo
    Crescimento1 --> Crescimento2: Dois terços do tempo
    Crescimento2 --> Maduro: Prazo de maturação atingido
    Maduro --> Esgotado: Colheita confirmada
    Esgotado --> Livre: Preparo com a pá
    Maduro --> Podre: Janela de colheita encerrada
    Podre --> Livre: Limpeza com a pá
```

O banco guarda cultura, coordenadas, preparo do solo, adubação, plantio, maturação e apodrecimento. Ao retornar de uma pausa, a pessoa encontra o estágio correspondente ao horário do servidor. A pá também permite preparar a terra dentro dos limites atuais. Curral, estábulo, árvores e outras peças sólidas ocupam suas células.

| Situação | Resposta que o jogador precisa receber |
| --- | --- |
| Canteiro crescendo | Identificar a cultura e o tempo restante |
| Saldo insuficiente | Ver o motivo antes de tentar outro cultivo. O saldo e o terreno preservam os valores anteriores |
| Duas abas tentam colher o mesmo lote | A primeira colheita válida gera recompensa. A outra aba recebe o estado atualizado e pode escolher outro lote |
| Conexão interrompida durante uma ação | Aguardar a reconexão e conferir o novo estado antes de tomar outra decisão |
| Sessão expirada | Entrar de novo e recuperar os cultivos já confirmados |

## Caderno de campo

O caderno se abre dentro do jogo e reúne carteira, inventário, quantidade de lotes por estado e progresso. A aba Níveis lista os [100 marcos](100-requisitos.md). A dificuldade cresce e cada subida entrega um item e notas verdes. A última oferta aparece no nível 45. Com 74 XP, falta 1 para o nível 2. Com 75 XP, a barra inicia a contagem até o nível 3. O cadastro rende cinco notas e as subidas seguintes rendem cinco mais o nível alcançado. Também é possível comprar pacotes. Guardar um objeto pelo painel de informações libera seu espaço. Recolocar pelo caderno inicia um novo ciclo de produção. Arrastar preserva o ciclo. A compra de um objeto registra a quantidade em estoque. O caminho de pedras ocupa uma célula livre escolhida a cada compra. Para objetos colocados no terreno, o mundo reserva uma posição por tipo e indica a multiplicidade quando há mais de uma unidade. [Modelo da tela](../../client/src/entities/model.ts) · [Projeção e cenário](../../client/src/rendering/camera/world.ts)

## Personagem e espaço

As opções de pele, camisa e acessório geram 27 combinações cosméticas. O jogador pode caminhar pela grade e reconhecer o sítio pelo curral, pelo estábulo, pela macieira, pela mangueira e pelo coqueiro. O zoom mantém a correspondência entre o ponto desenhado e a célula acionada. O caderno, a sementeira e as configurações abrem em janelas da própria fazenda. Ilustrações do projeto convivem com sprites e ícones licenciados, com créditos na interface. [Direção de arte](../art/README.md)

O terreno é desenhado uma vez por enquadramento. Uma segunda camada anima a cachoeira, as ondas e os peixes. A terceira desenha canteiros, animais, árvores, construções e o fazendeiro em ordem de profundidade. Assim a água passa atrás de todas as peças. Quem prefere movimento reduzido vê a versão estática do rio.

A caminhada alterna braços e pernas com o avanço pela grade. No pomar, as linhas de meio quadrado permanecem livres para caminhar, inclusive entre quatro árvores no mesmo quadrado. As diagonais desviam dos troncos e as copas ficam translúcidas quando cobrem o personagem. A foice, a pá e a semeadura têm gestos distintos. Entre dois trabalhos, o fazendeiro termina o primeiro gesto e volta ao repouso por 120 ms. Uma máquina opera em lote como uma única tarefa.

Quem usa teclado precisa conseguir selecionar o canteiro e reconhecer sua cultura, estágio e ação disponível, inclusive a limpeza com a pá. O rótulo informa o que muda entre semente, brotos, maturação e apodrecimento. Em telas estreitas, a pessoa deve conseguir consultar seus saldos e a ferramenta selecionada durante o cultivo.

## Da referência histórica ao novo jogo

O dossiê de Mini Fazenda orienta perguntas concretas. O que convida a pessoa a voltar? Como reconhecer a própria personagem? Como distinguir um edifício decorativo de um edifício funcional? No primeiro corte, essas perguntas se traduzem em safra persistente, retrato personalizável e cenário original com área de cultivo identificável. Árvores e animais produtores têm um ciclo de coleta. O caderno registra o produto recebido após a aproximação e a confirmação do servidor. Amigos com convite aceito podem colher na fazenda um do outro. O dono fica com a produção e as moedas, e cada jogador ganha o XP integral da ação. A procedência dos 24 tipos históricos e do caminho de pedras consta no [levantamento da loja](../development/referencia-mini-fazenda/materiais/loja.md).

O inventário histórico identifica a origem de cada referência. A produção mantém os links e as descrições do levantamento e produz as imagens, a interface, os textos e o balanceamento para Minha Roça, Minha Vida. Caso surja um material autorizado pelo titular, sua incorporação depende de registrar autoria, arquivo, autorização e uso permitido no inventário. [Inventário de materiais](../development/referencia-mini-fazenda/materiais/inventario.md)
