# Plano de produção

O primeiro marco termina quando uma pessoa consegue abrir o portal, criar uma conta, completar um ciclo de cultivo e recuperar o resultado em outra sessão. A evolução do portal depende de estabilizar esse caminho. Um segundo jogo passa a fazer sentido quando houver uma proposta jogável com equipe e critério de aceite próprios.

## Sequência de entregas

| Ordem e situação | Entrega | Dependências | Critério para encerrar |
| --- | --- | --- | --- |
| 1. Referência e direção, documentadas | Fontes históricas, inventário de uso, identidade visual e regras originais | Pesquisa e arte podem começar em paralelo | Cada referência importante tem procedência. A equipe distingue comportamento observado de hipótese e consegue produzir uma nova cultura com identidade própria |
| 2. Corte vertical local, em código | Catálogo, conta, WebSocket, PostgreSQL, loja, estoque, duas moedas, zoom do mundo, caderno no jogo, cenário e avatar | Regras econômicas, IDs e contrato de mensagens combinados entre cliente e servidor | Passam a jornada de primeira visita, o exemplo econômico, a retomada de conta, a sincronização de duas abas e a personalização após recarregar |
| 2a. Pagamento opcional, integrado | Ofertas de verdes em BRL e Checkout hospedado, confirmado por webhook | Chaves do ambiente e destino registrado para o operador | O ensaio em sandbox confirma o crédito, o cancelamento, a repetição de eventos e a conciliação de uma compra com a aba fechada |
| 3. Piloto controlado, planejado | Ambiente com HTTPS/WSS, cópia restaurável do banco, recuperação de conta por e-mail, observação do serviço, acessibilidade e teste de uso em aparelhos reais | Concluir o corte vertical. Definir responsável pelo ambiente, domínio, serviço de e-mail e quantidade esperada de sessões simultâneas | Uma restauração recupera a fazenda de teste. A recuperação de conta entrega acesso ao dono. Após interrupção, cada aba recupera o estado confirmado. Testes de carga medem a capacidade no host escolhido |
| 4. Conteúdo recorrente, proposto | Um pedido da feira consome uma quantidade definida de colheitas e paga recompensa. Uma banca constitui a entrada visual | Avaliar se o piloto demonstra intenção de voltar. Definir se o jogador armazena itens ou direciona colheitas ao pedido, pois as colheitas atuais remuneram com moedas e XP e o estoque guarda itens adquiridos | Jogador entende prazo, quantidade e prêmio, conclui o pedido e recebe uma única recompensa. Uma conta com dados antigos continua jogável |
| 5. Recursos sociais, implementados | Convite por e-mail cadastrado dentro do jogo, aceite ou recusa e visita em tempo real | Contas e amizade aceita. A remoção posterior de uma amizade fica para uma próxima versão | A visita permite colher plantas, frutos e produtos dos animais. A produção e o dinheiro ficam com o dono, e ambos recebem o mesmo XP uma única vez |
| 6. Expansão do portal, condicional | Segundo jogo registrado no catálogo, acessível pela conta da plataforma | Proposta de jogo aprovada e fronteiras de plataforma testadas. Este marco pode seguir ao piloto independentemente das expansões agrícolas | O mesmo login abre os dois títulos. Alternar entre eles preserva os progressos e os controles de acesso de cada título |

Até o piloto, a sequência crítica é fechar o contrato, integrar a conta à fazenda, validar o ciclo persistido e testar a recuperação do serviço. A pesquisa histórica, a produção do panorama e a biblioteca visual podem avançar enquanto o servidor toma forma. Ao planejar datas, usar o tempo medido do corte vertical e a disponibilidade da equipe. A recuperação por e-mail e o ambiente do piloto exigem responsáveis e recursos externos ainda por definir.

## Divisão paralela de trabalho

| Frente / propriedade | Entrada necessária | Entrega para a outra frente |
| --- | --- | --- |
| Pesquisa histórica | Perguntas sobre experiência e procedência | Dossiê organizado por sistema e fontes com grau de certeza. Produto recebe padrões funcionais a estudar |
| Produto e balanceamento | Dossiê e objetivos do primeiro ciclo | Matriz de culturas, estados do canteiro, jornadas e um exemplo de saldo para orientar testes |
| Arte do jogo | Regras de visibilidade e área útil da cena | Panorama original, personagem em camadas, variações, guia de edifícios e critérios dos botões internos. Cliente recebe dimensões, IDs e pontos de integração |
| Plataforma e sistema visual | Fluxos de catálogo e conta | Navegação, autenticação na interface e componentes genéricos. Composições de cultura, caderno e personagem pertencem à tela da fazenda |
| Servidor Go | Contrato de identidade, comando e estado | Conta e sessão, regras autoritativas, persistência, sincronização e casos reproduzíveis de erro |
| Cliente do jogo | IDs dos cultivos e do avatar, amostras de estado, contrato e arte | Cena navegável, comandos, retorno visual, confirmação, reconexão e preservação de foco |
| Integração e qualidade | Um corte executável e uma conta descartável | Evidências do caminho completo, relatório dos limites encontrados e decisão sobre entrada no piloto |

Uma mudança na duração do milho pertence ao balanceamento e ao domínio. Ela exige conferir o texto do cliente e o exemplo econômico. Já uma nova cor de camisa envolve arte, seleção no cliente, validação no servidor e persistência. Esses dois cenários servem para encontrar dependências que uma divisão apenas por diretórios deixaria passar.

## Aceite do corte vertical

1. Abrir o catálogo como visitante, localizar Minha Roça, Minha Vida e visitar a fazenda. Uma tentativa de ação que exige progresso deve encaminhar a pessoa à conta.
2. Criar duas contas de teste. Em uma delas, executar o [exemplo econômico](economia.md). A outra deve manter os recursos iniciais.
3. Abrir a mesma conta em duas abas. Colher em uma e observar o novo saldo e o canteiro livre na outra. Repetir o comando confirmado com o mesmo identificador e conferir uma única recompensa.
4. Plantar, fechar o navegador, aguardar a maturação e entrar de novo. Colher a mesma planta e comparar o saldo com o esperado. Repetir o retorno após reiniciar o servidor usando o mesmo banco.
5. Alterar o avatar, salvar e reabrir. Conferir pele, camisa e acessório, inclusive ao trocar o chapéu por cabelo descoberto.
6. Fazer o caminho de catálogo, autenticação, sementeira e canteiro com teclado. Em tela estreita, testar o toque nos lotes adjacentes e a leitura do estado sem depender da cor.
7. Alternar a caminhada e a pá. Expandir pelas duas bordas inferiores e preparar a primeira célula adquirida. Reabrir a conta e conferir os novos limites e o ID do lote. Tentar preparar a célula do estábulo e verificar o bloqueio.
8. Com o relógio de teste, acompanhar semente, dois crescimentos, maturação e apodrecimento. Limpar o lote podre e conferir o mesmo saldo. Abrir loja, caderno e configuração do jogo em janela interna; abrir conta com o fluxo da plataforma.
7. Desconectar durante uma operação. Reconectar, consultar o estado confirmado e conferir que a tela permite continuar. Sair da conta e verificar que as próximas ações precisam de uma sessão válida.
8. Escolher uma semente de cada moeda. Observar o débito durante o plantio, conferir as recompensas após a maturação e validar o consumo gratuito de uma semente presenteada. Comprar também um objeto de cenário e confirmar sua presença antes e depois de usar o zoom.
9. Em ambiente Stripe de teste, comprar um pacote, confirmar o crédito único com a aba fechada e repetir a entrega do webhook. Conferir também um cancelamento, a conta correspondente e o saldo no PostgreSQL.
10. Importar uma cópia de dados antigos e conferir a correspondência entre IDs legados e UUIDv7, progresso, recibos e sessões conforme o [guia de migração](https://github.com/isGLanna/terreno-game/blob/main/docs/tecnica/servidor.md).

Os itens acima são condições de aceite reproduzíveis. O relatório de validação da entrega deve indicar quais foram executados, a versão testada, o resultado observado e o que falta medir.

## Riscos, sinais e decisões

| Risco | Sinal a observar | Decisão de produto ou operação |
| --- | --- | --- |
| Colheita inicial mascara o aprendizado | Pessoa recolhe a safra grátis e deixa a tela sem plantar | Observar a primeira sessão com a pessoa. Rever a indicação de semente selecionada, o custo e a ação do lote livre |
| Esperas e ganhos atraem só um cultivo | A maior parte dos lotes recebe sempre a mesma espécie | Comparar duração da visita e frequência de retorno antes de alterar recompensa ou tempo |
| Alvos de toque pequenos no terreno | Pessoa aciona o lote vizinho ou precisa ampliar a página repetidamente | Testar novos tamanhos, separação e alternativa de seleção por lista |
| Interrupção divide o estado entre abas | Duas telas da mesma conta mostram saldos diferentes depois da reconexão | Registrar versão do estado, confirmação e tempo de reconexão. Corrigir a retomada antes de abrir o piloto |
| Demanda excede a capacidade do processo único | Esperas de escrita ou confirmações aumentam sob a carga prevista | Medir latência de comando e conexões ativas. Medir bloqueios no PostgreSQL e implementar distribuição de eventos antes de ativar múltiplas instâncias Go |
| Banco perdido ou restauração incompleta | Uma simulação de falha perde as colheitas esperadas | Testar restauração em banco isolado. Definir frequência das cópias e perda tolerável com o responsável pelo piloto |
| Conteúdo novo exige material histórico sem procedência | A equipe encontra imagem ou código do jogo antigo sem registro de autorização | Usar a pergunta funcional do [inventário](../development/referencia-mini-fazenda/materiais/inventario.md) e produzir ou selecionar um recurso com procedência registrada |

Para o piloto, medir a proporção de contas novas que fazem o primeiro plantio, a proporção dessas contas que volta para colher e o tempo até a primeira colheita de uma semente comprada. Separar a safra inicial da safra plantada. No lado do serviço, medir tempos de confirmação, reconexões, falhas de persistência e resultado da restauração. Números-alvo serão definidos após uma linha de base e uma previsão de público.

## Inclusão de jogos no portal

O catálogo atual publica um único título. Ao aprovar um segundo, começar por um registro com identificador estável, nome de exibição, destino navegável e configuração de disponibilidade. Conservar a conta, a sessão, o catálogo e as primitivas de interface no portal. Dar ao novo jogo domínio, tela, comandos e persistência próprios. O avatar da fazenda, suas moedas e seus canteiros pertencem a Minha Roça, Minha Vida.

A entrada no catálogo é a última alteração do lançamento de um novo título. Antes dela, testar acesso direto, entrada por login, retorno ao catálogo, isolamento entre duas contas e leitura dos dados anteriores da fazenda. Assim um novo jogo chega ao jogador com um caminho de ida e volta verificável.
