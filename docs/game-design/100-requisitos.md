# Minha Roça, Minha Vida • 100 requisitos e plano de evolução

Edição de 11 de dezembro de 2026 · Especificação de produto, economia e validação · Portal Terreiro

## Leitura e procedência

O objetivo é fazer uma visita curta valer a pena, deixar o jogador preparar a próxima safra e oferecer uma evolução longa sem esconder as ferramentas essenciais. O escopo reúne o jogo existente e esta ampliação. Cada linha tem uma condição verificável. **Base** identifica comportamento a preservar e **Evolução** identifica trabalho desta entrega. Os números da economia, os desenhos e os critérios de aceite são próprios deste jogo.

- **Mini Fazenda**. O [FAQ comunitário de 2009](https://guiaminifazenda.blogspot.com/2009/12/faq-perguntas-e-respostas.html) registra terrenos, vizinhos, duas moedas e recompensa ao subir de nível. Aqui, a ajuda social é uma colheita compartilhada. O [registro de fontes](../development/referencia-mini-fazenda/fontes/registro.md) detalha versões e incertezas.
- **FarmVille 2**. A [introdução da Zynga](https://zyngasupport.helpshift.com/hc/en/10-farmville-2/section/22-getting-started/) descreve a escolha de sementes pelo mercado. O [guia do avião de adubação](https://zyngasupport.helpshift.com/hc/en/10-farmville-2/faq/550-how-do-i-use-the-fertilizer-plane/) descreve uma ação 3 × 3 com reserva de combustível. Aqui, duas máquinas terrestres dividem a gasolina.
- **Hay Day**. A [página de conquistas da Supercell](https://support.supercell.com/hay-day/en/articles/achievements-2.html) relaciona metas, nível e prêmios. Adaptamos a ideia para a trilha do caderno, com reconhecimento de cada avanço e prêmios consultáveis sem sair da fazenda.

## Catálogo de requisitos


### Primeira visita e identidade

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R001 | Base | Entrar na fazenda | Ao abrir o jogo pelo portal, manter controles e mapa na mesma tela. |
| R002 | Base | Criar conta | Aceitar uma senha de quatro dígitos incluindo zero inicial e rejeitar três. |
| R003 | Base | Retomar a partida | Ao recarregar com sessão válida, recuperar saldo e terreno do titular. |
| R004 | Base | Preparar a primeira safra | Começar com doze canteiros, mirtilo e cenoura prontos e dez espaços preparados. |
| R005 | Base | Financiar a estreia | Creditar 40 de ouro, cinco notas e um presente sorteado uma vez no cadastro. |
| R006 | Base | Montar o avatar | Trocar pele, roupa e chapéu e recuperar escolhas após entrar de novo. |
| R007 | Base | Andar pelo chão | Usar o botão direito em célula alcançável e percorrer dois blocos por segundo. |
| R008 | Base | Encurtar percursos | Usar diagonais permitidas e contornar obstáculos sólidos. |
| R009 | Base | Examinar um alvo | Com o botão esquerdo, abrir a ficha do canteiro, árvore, animal ou construção. |
| R010 | Base | Sinalizar o trabalho | Após chegar, exibir barra por 0,3 s ao plantar, arar ou colher manualmente. |

### Terreno e organização

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R011 | Base | Começar pequeno | Desenhar uma grade isométrica inicial de 8 × 8 quadrados. |
| R012 | Base | Explorar a fazenda | Arrastar chão livre para mover a câmera sem deslocar itens. |
| R013 | Base | Ampliar detalhes | A roda aproxima ou afasta a região sob o ponteiro. |
| R014 | Base | Reenquadrar | A visão geral inclui as bordas do terreno expandido. |
| R015 | Base | Ambientar o cenário | Exibir uma ponte e uma cachoeira com água animada e respeitar movimento reduzido. |
| R016 | Base | Prever uma expansão | Apontar para uma das duas bordas inferiores e ver a prévia no próprio terreno. |
| R017 | Base | Escolher direção | Acrescentar duas linhas na borda inferior esquerda ou duas colunas na inferior direita, a cada cinco níveis. A primeira expansão custa cinco notas e cada compra aumenta o próximo custo em duas notas. As margens junto ao rio permanecem fixas. |
| R018 | Base | Reorganizar a produção | Arrastar canteiro plantado sem alterar prazo, adubo ou estado da cultura. |
| R019 | Base | Mover bens | Conservar o ciclo ao mover um objeto. Até quatro árvores ocupam quadrantes independentes na mesma célula. |
| R020 | Base | Evitar sobreposição | Indicar destino inválido e manter posição original ao soltar em célula ocupada. |

### Trabalho manual e calendário de cultivo

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R021 | Base | Criar canteiro | Aplicar a pá numa célula livre dentro da fazenda para abrir solo plantável. |
| R022 | Base | Escolher a semente | A escolha de venda avulsa equipa o ponteiro sem diminuir o saldo. |
| R023 | Base | Planejar sequência | Listar cada ação em ordem e preservar as escolhas ao trocar de ferramenta. Permitir colher, arar, plantar e adubar no mesmo lote em sequência. |
| R024 | Base | Desistir da fila | Esc descarta tarefas ainda não executadas sem cobrar por elas. |
| R025 | Base | Plantar por unidade | Cobrar apenas uma semente avulsa por plantio válido, dando prioridade ao estoque. |
| R026 | Base | Distinguir fases | Exibir semente, dois crescimentos, maturidade e deterioração no mesmo canteiro. |
| R027 | Base | Informar o prazo | Mostrar o tempo de produção da espécie e a situação da cultura na ficha. |
| R028 | Base | Conservar o tempo offline | Ao retornar, calcular a fase pelos instantes registrados no servidor. |
| R029 | Base | Dar tempo de retorno | Manter a janela de colheita por pelo menos 3 h ou metade do cultivo, o maior valor. |
| R030 | Base | Limpar perdas | A pá remove safra apodrecida sem conceder moedas nem XP. |

### Colheita, solo e criação

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R031 | Base | Guiar pelo cursor | Exibir foice em safra pronta e pá em terra que precisa de preparo. |
| R032 | Base | Adubar um ciclo | Cada saco comprado por uma nota verde vai ao inventário. Aplicar uma vez por safra e preservar o estoque nas tentativas inválidas. |
| R033 | Base | Premiar o adubo | Pagar 125% do ouro, arredondado para cima, sem multiplicar XP. |
| R034 | Base | Colher à mão | Com o botão direito, caminhar ao alvo e colher apenas se ainda estiver pronto. |
| R035 | Base | Vender a safra | Somar ouro e XP por canteiro colhido, sem venda manual adicional. |
| R036 | Base | Esgotar a terra | Exibir rachaduras e impedir o replantio antes de arar o canteiro colhido. |
| R037 | Base | Cuidar do pomar | Macieira, mangueira e coqueiro iniciais têm ciclos independentes. |
| R038 | Base | Recolher frutos | Retirar os frutos visíveis e iniciar a próxima produção da árvore. |
| R039 | Base | Criar animais | Após comprar um animal, consultar prazo e produção antes da coleta. |
| R040 | Base | Respeitar o lote ativo | Ao ampliar um grupo animal em produção, não antecipar ganhos dos novos animais. |

### Loja e inventário

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R041 | Base | Separar moedas | Exibir ouro e notas verdes com símbolos e saldos independentes. |
| R042 | Base | Explorar categorias | Filtrar sementes, árvores, animais, construções e decorações na loja. |
| R043 | Base | Comparar safras | Mostrar XP, duração, valor da colheita, custo de compra e nível em cada cartão. A margem diária é interna. |
| R044 | Base | Proteger a estreia | No nível 1, oferecer mirtilo e cenoura para plantio avulso. |
| R045 | Base | Respeitar o nível | Cobrir a oferta bloqueada com máscara cinza e cadeado. Recusar a compra no servidor mesmo com saldo suficiente. |
| R046 | Base | Decorar caminhos | Comprar pedra em Decorações, posicionar em célula livre e permitir passagem. |
| R047 | Base | Guardar presentes | Colocar um bem recebido sem nova cobrança e sem exigir o nível de compra. |
| R048 | Base | Revender excedentes | Vender uma unidade pelo valor reduzido e retirar a peça colocada se necessário. |
| R049 | Base | Preservar bens iniciais | A venda de unidades compradas não pode retirar a árvore base. |
| R050 | Evolução | Completar a vitrine | Expor 58 ofertas, incluindo combustível e maquinário, com o último desbloqueio no nível 45. |

### Dez novas frutas de canteiro

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R051 | Evolução | Abacaxi | No nível 9, cobrar 18 de ouro e amadurecer em 48 h. |
| R052 | Evolução | Framboesa | No nível 14, cobrar 20 de ouro e amadurecer em 48 h. |
| R053 | Evolução | Amora | No nível 17, cobrar 21 de ouro e amadurecer em 60 h. |
| R054 | Evolução | Melão | No nível 11, cobrar 20 de ouro e amadurecer em 24 h. |
| R055 | Evolução | Maracujá | No nível 10, cobrar 22 de ouro e amadurecer em 36 h. |
| R056 | Evolução | Acerola | No nível 45, cobrar 35 de ouro e amadurecer em 144 h. |
| R057 | Evolução | Goiaba | No nível 28, vender a goiabeira por 24 de ouro. Cada ciclo dura quatro dias. |
| R058 | Evolução | Kiwi | No nível 35, cobrar 30 de ouro e amadurecer em 84 h. |
| R059 | Evolução | Lichia | No nível 30, cobrar 30 moedas por plantio, com maturação em 72 h. |
| R060 | Evolução | Carambola | No nível 40, cobrar 42 moedas por plantio, com maturação em 168 h. |

### Pacotes e equilíbrio

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R061 | Evolução | Distinguir o pacote | Exibir a quantidade e o preço total na loja antes da compra. |
| R062 | Evolução | Abastecer o caderno | Cada compra confirmada soma 15 ao estoque da espécie e desconta o lote uma vez. |
| R063 | Evolução | Evitar compra involuntária | Com estoque zerado, recusar o plantio de fruta de pacote mesmo com notas suficientes. |
| R064 | Evolução | Usar uma por vez | Plantar três de um pacote de 15 deixa 12 sementes e mantém o saldo. |
| R065 | Evolução | Limitar a fila | Impedir que a fila reserve mais sementes de pacote do que há disponíveis. |
| R066 | Evolução | Proteger contra disputa | Se outra aba consumir a última semente, não recorrer a compra automática. |
| R067 | Evolução | Revender uma semente | Descontar uma unidade de pacote e pagar só o preço unitário de revenda em ouro. |
| R068 | Evolução | Reconhecer a espécie | Diferenciar as dez frutas maduras no mapa e na escolha de sementes. |
| R069 | Evolução | Comparar custo unitário | Dividir o custo do pacote de pitaya por 15 para comparar preços, preservando a cobrança integral. |
| R070 | Evolução | Evitar cultura dominante | Usar 200 de ouro por canteiro ao dia como referência sem recalcular a colheita ao mudar o preço da semente. |

### Máquinas e combustível

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R071 | Evolução | Comprar arador | Comprar o arador ×4 no nível 14 por 600.000 de ouro ou o ×9 no nível 30 por 970.000. |
| R072 | Evolução | Comprar colheitadeira | Comprar a colheitadeira ×4 no nível 24 por 680.000 de ouro ou a ×9 no nível 42 por 1.050.000. |
| R073 | Evolução | Reabastecer | Comprar um galão por uma nota verde na loja. A gasolina não sai em sorteios nem integra o saldo inicial. |
| R074 | Evolução | Equipar a máquina | Usar pelo caderno ou pela loja. O fertilizador ×4 custa 430.000 no nível 19 e o ×9 custa 720.000 no nível 36. Cada alvo consome um saco de adubo. |
| R075 | Evolução | Prever a passada | Mostrar quais canteiros válidos na área de 2 × 2 ou 3 × 3 serão atingidos. |
| R076 | Evolução | Arar em lote | Preparar só a terra rachada nessa área, sem criar canteiros nem apagar plantas. |
| R077 | Evolução | Colher em lote | Colher apenas cultivos maduros e íntegros, aplicando adubo e XP individualmente. |
| R078 | Evolução | Economizar gasolina | Uma passada válida usa um galão para quatro a nove alvos e preserva a máquina. |
| R079 | Evolução | Recusar trabalho vazio | Com menos de quatro alvos, sem máquina ou sem gasolina, preservar saldo, estoque e mapa. |
| R080 | Evolução | Conter a operação | Na borda, considerar só alvos do próprio terreno e rejeitar centro fora dele. |

### Progressão e prêmios

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R081 | Evolução | Calibrar os avanços | O primeiro salto custa 50 XP, o segundo 60 e o custo posterior segue a curva abaixo. |
| R082 | Evolução | Preservar veteranos | Migrar a fração de nível antigo sem conceder prêmios repetidos, respeitando o teto. |
| R083 | Evolução | Mostrar o avanço | A barra usa a distância entre os dois marcos atuais e mostra o nível atingido. |
| R084 | Evolução | Planejar o futuro | Exibir cartões no caderno com os 100 níveis, XP, chances e ofertas. Registrar os prêmios recebidos no histórico. |
| R085 | Evolução | Celebrar conquistas | Ao atingir um nível, apresentar o prêmio com animação e atualizar o saldo. |
| R086 | Evolução | Recompensar sempre | Em cada marco, creditar notas garantidas e sortear um presente de uma das três categorias. Gravar o resultado antes de exibi-lo. |
| R087 | Evolução | Somar saltos | Uma coleta que atravesse vários níveis entrega todos os prêmios devidos uma vez. |
| R088 | Evolução | Liberar cedo | Oferecer 52 dos 58 itens até o nível 30 e todos até o 45. |
| R089 | Evolução | Manter o interesse | Aumentar a chance de prêmio épico a cada nível, de 5% até 34,7%, sem bloquear atividades após o 60. |
| R090 | Evolução | Encerrar a trilha | No nível 100, continuar acumulando XP sem repetir recompensas ou indicar nível 101. |

### Vizinhança, persistência e integridade

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R091 | Base | Convidar alguém | Enviar convite a uma conta existente e exibir resposta na tábua de amigos. |
| R092 | Base | Visitar em tempo real | Após o aceite, abrir o terreno do amigo e acompanhar atualizações. |
| R093 | Base | Preservar a carteira | Durante uma visita, exibir o inventário e saldo do visitante no caderno pessoal. |
| R094 | Base | Compartilhar XP | Ao colher para um amigo, pagar a produção ao dono e o XP integral a ambos. |
| R095 | Evolução | Conter permissões | Recusar uso de máquina sobre fazenda alheia e manter a ajuda manual. |
| R096 | Base | Voltar para casa | Encerrar visita e voltar a operar o próprio terreno. |
| R097 | Base | Sincronizar abas | Propagar uma alteração confirmada às outras janelas da mesma fazenda. |
| R098 | Evolução | Evitar débito duplicado | Uma repetição do mesmo identificador de comando não pode cobrar outro pacote ou galão. |
| R099 | Evolução | Proteger os comandos | Validar item, saldo, nível, estoque e limites no servidor antes de aplicar o efeito. |
| R100 | Evolução | Isolar sessões | Rejeitar acessos sem sessão válida e pedidos de alteração de origem incompatível. |

## Economia e ritmo de retorno

A loja oferece 26 culturas. O mirtilo abre a partida e leva 20 minutos. A cenoura leva 16 horas e está disponível no nível 1. O milho leva 32 horas e é liberado no nível 2. As quatro faixas cobrem de 20 minutos a sete dias. A abóbora-gigante exige quatro dias. A semente mutante é uma compra avulsa por notas. A pitaya vem em pacotes de 15. A faixa Raras reúne essas duas sementes. O preço de colheita já inclui 2% a cada dez níveis de desbloqueio. Cada linha indica o valor integral da colheita e o XP por unidade.

| Cultura | Nível | Compra | Maturação | XP | Colher por (ouro) |
|---|---:|---|---:|---:|---:|
| Mirtilo | 1 | 2 ouro | 20 min | 4 | 7 |
| Milho | 2 | 4 ouro | 32 h | 3 | 191 |
| Cenoura | 1 | 2 ouro | 16 h | 2 | 98 |
| Feijão | 2 | 8 ouro | 12 h | 5 | 36 |
| Espinafre | 3 | 7 ouro | 8 h | 6 | 24 |
| Amendoim | 4 | 10 ouro | 20 h | 7 | 70 |
| Arroz | 10 | 12 ouro | 40 h | 8 | 93 |
| Morango | 8 | 15 ouro | 28 h | 9 | 176 |
| Melancia | 9 | 16 ouro | 36 h | 11 | 248 |
| Abacaxi | 9 | 18 ouro | 48 h | 12 | 380 |
| Maracujá | 10 | 22 ouro | 36 h | 18 | 319 |
| Melão | 11 | 20 ouro | 24 h | 16 | 249 |
| Girassol | 12 | 16 ouro | 24 h | 15 | 241 |
| Abóbora | 13 | 16 ouro | 18 h | 10 | 220 |
| Framboesa | 14 | 20 ouro | 48 h | 14 | 475 |
| Tulipa | 15 | 40 ouro | 48 h | 45 | 526 |
| Uva | 16 | 15 ouro | 12 h | 13 | 134 |
| Amora | 17 | 21 ouro | 60 h | 15 | 490 |
| Semente Mutante | 18 | 4 notas | 72 h | 80 | 2448 |
| Abóbora Gigante | 25 | 116 ouro | 96 h | 90 | 1316 |
| Copo de Leite | 28 | 28 ouro | 72 h | 38 | 778 |
| Lichia | 30 | 30 ouro | 72 h | 56 | 785 |
| Pitaya | 33 | 3 notas por 15 | 120 h | 22 | 1357 |
| Kiwi | 35 | 30 ouro | 84 h | 44 | 885 |
| Carambola | 40 | 42 ouro | 168 h | 68 | 1587 |
| Acerola | 45 | 35 ouro | 144 h | 23 | 1643 |

**Culturas longas.** A tulipa custa 40 moedas no nível 51 e paga 546 após dois dias. A abóbora gigante custa 116 moedas no nível 25 e paga 1.290 após quatro dias. A abóbora comum tem um bônus de 10% e a gigante, de 15% sobre o coeficiente sorteado.

A projeção diária usa a média de longo prazo por canteiro, com replantio imediato, sem tempo de caminhada, notas ganhas, prêmios ou gasolina. Para comparação, atribuímos três moedas de ouro a cada nota gasta. Os saldos nunca se convertem. A colheita de uma lichia com adubo paga 1.178 de ouro e 56 XP. O plantio custa 30 moedas. [Memória de cálculo](economia.md).

**Exemplo de mecanização.** Ao mirar um conjunto com quatro milhos maduros, três verdes e dois lotes rachados, a colheitadeira gasta um galão e paga 764 de ouro e 12 XP se os quatro estiverem sem adubo. A passagem seguinte do arador prepara seis lotes por outro galão. As três culturas em crescimento conservam seus prazos. Sem máquinas ou combustível, o trabalho manual continua gratuito.

## Plano de 100 níveis

**Sorteio de nível.** A coluna de chances indica Comum, Raro e Épico, nessa ordem. A cada avanço, o Comum perde 0,4 ponto percentual, o Raro ganha 0,1 e o Épico ganha 0,3. Cada faixa oferece quatro resultados equiprováveis. O servidor guarda o sorteio junto do avanço. Contas anteriores conservam seu estoque e começam o histórico na próxima subida.

**Comum** · Uma semente de espinafre, amendoim, arroz ou morango.

**Raro** · Duas sementes de abacaxi, duas de framboesa, uma bananeira ou um porco.

**Épico** · Quatro sementes de kiwi, quatro de acerola, um cavalo ou uma cerejeira.

O custo para sair do nível L é 2 × (25 + 5 × (L − 1) + ⌊(L − 1)² / 4⌋) + 4 × (A − 64) XP. A é a área de um terreno inicial de 8 × 8 com uma expansão de duas fileiras por cinco níveis, alternando os lados. O cálculo considera as expansões disponíveis, mesmo que o jogador ainda não as tenha comprado. O jogador recebe cinco notas ao começar e, a partir do nível 2, recebe o número do nível alcançado mais uma nota. A coluna de XP abaixo é acumulada desde o cadastro. O cadastro inclui o primeiro sorteio. O hífen indica que nesse marco o prêmio é o incentivo, com as ofertas anteriores ainda disponíveis. Uma semente recebida de presente pode ser usada antes da abertura de sua venda.

| Nível | XP total | Notas | Chances por faixa | Novas ofertas |
|---:|---:|---:|---|---|
| 1 | 0 | 5 | 70% / 25% / 5% | Mirtilo, Cenoura, Cerca de lascas, Caminho de pedras |
| 2 | 50 | 3 | 69,6% / 25,1% / 5,3% | Milho, Feijão, Fardo de feno |
| 3 | 110 | 4 | 69,2% / 25,2% / 5,6% | Espinafre, Galinha Leghorn Branca, Porquinho da grota, Poço de cantaria |
| 4 | 182 | 5 | 68,8% / 25,3% / 5,9% | Amendoim, Adubo |
| 5 | 266 | 6 | 68,4% / 25,4% / 6,2% | Galinha Caipira, Macieira da serra |
| 6 | 428 | 7 | 68% / 25,5% / 6,5% | Fogueira do arraial |
| 7 | 604 | 8 | 67,6% / 25,6% / 6,8% | Vaca Girolando, Bananeira do quintal |
| 8 | 796 | 9 | 67,2% / 25,7% / 7,1% | Morango, Mangueira |
| 9 | 1004 | 10 | 66,8% / 25,8% / 7,4% | Melancia, Vaca Nelore, Abacaxi |
| 10 | 1230 | 11 | 66,4% / 25,9% / 7,7% | Arroz, Boi Nelore, Maracujá |
| 11 | 1554 | 12 | 66% / 26% / 8% | Carneiro de lã clara, Melão |
| 12 | 1898 | 13 | 65,6% / 26,1% / 8,3% | Vaca Holandesa, Coqueiro, Girassol |
| 13 | 2262 | 14 | 65,2% / 26,2% / 8,6% | Abóbora, Cerejeira do terreiro |
| 14 | 2648 | 15 | 64,8% / 26,3% / 8,9% | Moinho da colina, Gasolina, Framboesa, Arador ×4 |
| 15 | 3056 | 16 | 64,4% / 26,4% / 9,2% | Celeiro do terreiro, Tulipa |
| 16 | 3568 | 17 | 64% / 26,5% / 9,5% | Uva |
| 17 | 4104 | 18 | 63,6% / 26,6% / 9,8% | Amora |
| 18 | 4666 | 19 | 63,2% / 26,7% / 10,1% | Cabana de taipa, Semente Mutante, Cajueiro |
| 19 | 5254 | 20 | 62,8% / 26,8% / 10,4% | Fertilizador ×4 |
| 20 | 5870 | 21 | 62,4% / 26,9% / 10,7% | Estábulo da baixada |
| 21 | 6610 | 22 | 62% / 27% / 11% | — |
| 22 | 7380 | 23 | 61,6% / 27,1% / 11,3% | Lagoa do brejo |
| 23 | 8180 | 24 | 61,2% / 27,2% / 11,6% | — |
| 24 | 9012 | 25 | 60,8% / 27,3% / 11,9% | Cajazeira, Colheitadeira ×4 |
| 25 | 9876 | 26 | 60,4% / 27,4% / 12,2% | Cavalo Mangalarga Marchador, Égua Mangalarga Marchador, Abóbora Gigante |
| 26 | 10870 | 27 | 60% / 27,5% / 12,5% | — |
| 27 | 11898 | 28 | 59,6% / 27,6% / 12,8% | — |
| 28 | 12962 | 29 | 59,2% / 27,7% / 13,1% | Goiabeira, Copo de Leite |
| 29 | 14062 | 30 | 58,8% / 27,8% / 13,4% | — |
| 30 | 15200 | 31 | 58,4% / 27,9% / 13,7% | Oficina do remendo, Lichia, Arador ×9 |
| 31 | 16488 | 32 | 58% / 28% / 14% | — |
| 32 | 17816 | 33 | 57,6% / 28,1% / 14,3% | — |
| 33 | 19184 | 34 | 57,2% / 28,2% / 14,6% | Pitaya |
| 34 | 20594 | 35 | 56,8% / 28,3% / 14,9% | — |
| 35 | 22046 | 36 | 56,4% / 28,4% / 15,2% | Kiwi |
| 36 | 23654 | 37 | 56% / 28,5% / 15,5% | Fertilizador ×9 |
| 37 | 25306 | 38 | 55,6% / 28,6% / 15,8% | — |
| 38 | 27004 | 39 | 55,2% / 28,7% / 16,1% | — |
| 39 | 28748 | 40 | 54,8% / 28,8% / 16,4% | — |
| 40 | 30540 | 41 | 54,4% / 28,9% / 16,7% | Carambola |
| 41 | 32508 | 42 | 54% / 29% / 17% | — |
| 42 | 34526 | 43 | 53,6% / 29,1% / 17,3% | Colheitadeira ×9 |
| 43 | 36594 | 44 | 53,2% / 29,2% / 17,6% | — |
| 44 | 38714 | 45 | 52,8% / 29,3% / 17,9% | — |
| 45 | 40886 | 46 | 52,4% / 29,4% / 18,2% | Acerola |
| 46 | 43240 | 47 | 52% / 29,5% / 18,5% | — |
| 47 | 45648 | 48 | 51,6% / 29,6% / 18,8% | — |
| 48 | 48112 | 49 | 51,2% / 29,7% / 19,1% | — |
| 49 | 50632 | 50 | 50,8% / 29,8% / 19,4% | — |
| 50 | 53210 | 51 | 50,4% / 29,9% / 19,7% | — |
| 51 | 55990 | 52 | 50% / 30% / 20% | — |
| 52 | 58830 | 53 | 49,6% / 30,1% / 20,3% | — |
| 53 | 61730 | 54 | 49,2% / 30,2% / 20,6% | — |
| 54 | 64692 | 55 | 48,8% / 30,3% / 20,9% | — |
| 55 | 67716 | 56 | 48,4% / 30,4% / 21,2% | — |
| 56 | 70948 | 57 | 48% / 30,5% / 21,5% | — |
| 57 | 74244 | 58 | 47,6% / 30,6% / 21,8% | — |
| 58 | 77606 | 59 | 47,2% / 30,7% / 22,1% | — |
| 59 | 81034 | 60 | 46,8% / 30,8% / 22,4% | — |
| 60 | 84530 | 61 | 46,4% / 30,9% / 22,7% | — |
| 61 | 88254 | 62 | 46% / 31% / 23% | — |
| 62 | 92048 | 63 | 45,6% / 31,1% / 23,3% | — |
| 63 | 95912 | 64 | 45,2% / 31,2% / 23,6% | — |
| 64 | 99848 | 65 | 44,8% / 31,3% / 23,9% | — |
| 65 | 103856 | 66 | 44,4% / 31,4% / 24,2% | — |
| 66 | 108098 | 67 | 44% / 31,5% / 24,5% | — |
| 67 | 112414 | 68 | 43,6% / 31,6% / 24,8% | — |
| 68 | 116806 | 69 | 43,2% / 31,7% / 25,1% | — |
| 69 | 121274 | 70 | 42,8% / 31,8% / 25,4% | — |
| 70 | 125820 | 71 | 42,4% / 31,9% / 25,7% | — |
| 71 | 130620 | 72 | 42% / 32% / 26% | — |
| 72 | 135500 | 73 | 41,6% / 32,1% / 26,3% | — |
| 73 | 140460 | 74 | 41,2% / 32,2% / 26,6% | — |
| 74 | 145502 | 75 | 40,8% / 32,3% / 26,9% | — |
| 75 | 150626 | 76 | 40,4% / 32,4% / 27,2% | — |
| 76 | 156010 | 77 | 40% / 32,5% / 27,5% | — |
| 77 | 161478 | 78 | 39,6% / 32,6% / 27,8% | — |
| 78 | 167032 | 79 | 39,2% / 32,7% / 28,1% | — |
| 79 | 172672 | 80 | 38,8% / 32,8% / 28,4% | — |
| 80 | 178400 | 81 | 38,4% / 32,9% / 28,7% | — |
| 81 | 184408 | 82 | 38% / 33% / 29% | — |
| 82 | 190506 | 83 | 37,6% / 33,1% / 29,3% | — |
| 83 | 196694 | 84 | 37,2% / 33,2% / 29,6% | — |
| 84 | 202974 | 85 | 36,8% / 33,3% / 29,9% | — |
| 85 | 209346 | 86 | 36,4% / 33,4% / 30,2% | — |
| 86 | 216004 | 87 | 36% / 33,5% / 30,5% | — |
| 87 | 222756 | 88 | 35,6% / 33,6% / 30,8% | — |
| 88 | 229604 | 89 | 35,2% / 33,7% / 31,1% | — |
| 89 | 236548 | 90 | 34,8% / 33,8% / 31,4% | — |
| 90 | 243590 | 91 | 34,4% / 33,9% / 31,7% | — |
| 91 | 250938 | 92 | 34% / 34% / 32% | — |
| 92 | 258386 | 93 | 33,6% / 34,1% / 32,3% | — |
| 93 | 265934 | 94 | 33,2% / 34,2% / 32,6% | — |
| 94 | 273584 | 95 | 32,8% / 34,3% / 32,9% | — |
| 95 | 281336 | 96 | 32,4% / 34,4% / 33,2% | — |
| 96 | 289400 | 97 | 32% / 34,5% / 33,5% | — |
| 97 | 297568 | 98 | 31,6% / 34,6% / 33,8% | — |
| 98 | 305842 | 99 | 31,2% / 34,7% / 34,1% | — |
| 99 | 314222 | 100 | 30,8% / 34,8% / 34,4% | — |
| 100 | 322710 | 101 | 30,4% / 34,9% / 34,7% | — |

## Roteiro de aceite

1. **Estreia e retomada** — registrar uma conta, colher, plantar três vezes e recarregar. Comparar saldos, fila e temporizadores com R001–R040.
2. **Economia** — simular as 26 culturas no mesmo relógio com e sem adubo. Testar saldo exato e insuficiente, compra repetida com o mesmo recibo e consumo da última semente em duas abas. Conferir R041–R070.
3. **Mecanização** — compor área heterogênea como no exemplo, repetir a ação em área vazia, na borda e em visita. Conferir saldo e prazos antes e depois, conforme R071–R080.
4. **Progressão** — conferir cada marco um XP antes e no valor exato, migrar uma conta antiga e simular uma coleta que atravesse níveis. Comparar o caderno com a tabela e com R081–R090.
5. **Cooperação e segurança** — usar duas contas e uma segunda aba. Confirmar autorização, atribuição de renda, sincronização e reenvio de comandos, conforme R091–R100. [Validação técnica](https://github.com/isGLanna/terreno-game/blob/main/docs/tecnica/validacao.md).
