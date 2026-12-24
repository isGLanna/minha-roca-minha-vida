undefinedTaioba, undefined |undefinedInhame, undefined |undefinedPimenta-malagueta, undefined |undefinedJiló, undefined |undefinedChuchu, undefined |undefinedMaxixe, undefined |undefinedMandioca, undefined |undefinedBatata-doce, undefined |undefinedQuiabo, undefined |undefinedCouve, undefined |# Minha Roça, Minha Vida • 100 requisitos e plano de evolução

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
| R017 | Base | Escolher direção | Acrescentar duas linhas na borda inferior esquerda ou duas colunas na inferior direita, a cada quatro níveis. Pague 1.000 moedas por quadrado novo ou use notas. A primeira faixa custa cinco notas e o preço em notas aumenta duas por compra. As margens junto ao rio permanecem fixas. |
| R018 | Base | Reorganizar a produção | Arrastar canteiro plantado sem alterar prazo, adubo ou estado da cultura. |
| R019 | Base | Mover bens | Conservar o ciclo ao mover um objeto. Até quatro árvores ocupam quadrantes independentes na mesma célula. |
| R020 | Base | Evitar sobreposição | Indicar destino inválido e manter posição original ao soltar em célula ocupada. |

### Trabalho manual e calendário de cultivo

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R021 | Base | Criar canteiro | Aplicar a pá numa célula livre dentro da fazenda para abrir solo plantável. |
| R022 | Base | Escolher a semente | A escolha de venda avulsa equipa o ponteiro sem diminuir o saldo. |
| R023 | Base | Planejar sequência | Listar cada ação em ordem e preservar as escolhas ao trocar de ferramenta. Permitir colher, arar, adubar e plantar no mesmo lote em sequência. |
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
| R032 | Base | Adubar um ciclo | Cada saco comprado por uma nota verde vai ao inventário. Usar 1 das 9 doses antes de plantar e preservar o estoque nas tentativas inválidas. |
| R033 | Base | Premiar o adubo | Colher 13 unidades em vez de 10, sem multiplicar XP. |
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
| R051 | Evolução | Abacaxi | No nível 9, cobrar 180 de ouro e amadurecer em 48 h. |
| R052 | Evolução | Framboesa | No nível 14, cobrar 200 de ouro e amadurecer em 48 h. |
| R053 | Evolução | Amora | No nível 17, cobrar 210 de ouro e amadurecer em 60 h. |
| R054 | Evolução | Melão | No nível 11, cobrar 200 de ouro e amadurecer em 24 h. |
| R055 | Evolução | Maracujá | No nível 10, cobrar 220 de ouro e amadurecer em 36 h. |
| R056 | Evolução | Acerola | No nível 45, cobrar 350 de ouro e amadurecer em 144 h. |
| R057 | Evolução | Goiaba | No nível 28, vender a goiabeira por 24 de ouro. Cada ciclo dura quatro dias. |
| R058 | Evolução | Kiwi | No nível 35, cobrar 300 de ouro e amadurecer em 84 h. |
| R059 | Evolução | Lichia | No nível 30, cobrar 300 moedas por plantio, com maturação em 72 h. |
| R060 | Evolução | Carambola | No nível 40, cobrar 420 moedas por plantio, com maturação em 168 h. |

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
| R070 | Evolução | Evitar cultura dominante | Comparar o lucro diário por canteiro sem recalcular a colheita ao mudar o preço da semente. |

### Máquinas e combustível

| ID | Escopo | Função | Como conferir |
|---|---|---|---|
| R071 | Evolução | Comprar arador | Comprar o arador ×4 no nível 14 por 600.000 de ouro ou o ×9 no nível 30 por 970.000. |
| R072 | Evolução | Comprar colheitadeira | Comprar a colheitadeira ×4 no nível 24 por 680.000 de ouro ou a ×9 no nível 42 por 1.050.000. |
| R073 | Evolução | Reabastecer | Comprar um galão por uma nota verde na loja. A gasolina não sai em sorteios nem integra o saldo inicial. |
| R074 | Evolução | Equipar a máquina | Usar pelo caderno ou pela loja. O fertilizador ×4 custa 430.000 no nível 19 e o ×9 custa 720.000 no nível 36. Cada canteiro vazio consome uma dose de adubo. |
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

A loja oferece 40 culturas. O mirtilo abre a partida e leva 20 minutos. A cenoura leva 16 horas e está disponível no nível 1. O milho leva 32 horas e é liberado no nível 2. As quatro faixas cobrem de 20 minutos a sete dias. A abóbora-gigante exige quatro dias. A semente mutante é uma compra avulsa por notas. A pitaya vem em pacotes de 15. A faixa Raras reúne essas duas sementes. O preço de colheita já inclui 2% a cada dez níveis de desbloqueio. Aos 80% do ciclo, o dono pode encerrar a safra por metade das moedas e o mesmo XP. Cada linha indica o valor por unidade e o XP por canteiro.

| Cultura | Nível | Compra | Maturação | XP | Ouro por unidade |
|---|---:|---|---:|---:|---:|
| Mirtilo | 1 | 15 ouro | 20 min | 1 | 4 |
| Cenoura | 1 | 20 ouro | 16 h | 17 | 97 |
| Rabanete | 2 | 20 ouro | 1 h | 2 | 8 |
| Feijão | 2 | 80 ouro | 12 h | 13 | 72 |
| Milho | 2 | 40 ouro | 32 h | 28 | 189 |
| Alface | 3 | 30 ouro | 2 h | 3 | 16 |
| Trigo | 3 | 60 ouro | 6 h | 7 | 43 |
| Espinafre | 3 | 70 ouro | 8 h | 9 | 49 |
| Beterraba | 4 | 40 ouro | 3 h | 4 | 24 |
| Amendoim | 4 | 100 ouro | 20 h | 20 | 120 |
| Couve | 5 | 90 ouro | 4 h | 5 | 35 |
| Quiabo | 6 | 110 ouro | 6 h | 7 | 49 |
| Batata-doce | 7 | 130 ouro | 24 h | 22 | 168 |
| Morango | 8 | 150 ouro | 28 h | 25 | 170 |
| Mandioca | 8 | 150 ouro | 40 h | 33 | 289 |
| Melancia | 9 | 160 ouro | 36 h | 31 | 240 |
| Abacaxi | 9 | 180 ouro | 48 h | 39 | 335 |
| Maracujá | 10 | 220 ouro | 36 h | 38 | 251 |
| Arroz | 10 | 120 ouro | 40 h | 42 | 261 |
| Melão | 11 | 200 ouro | 24 h | 26 | 193 |
| Maxixe | 12 | 160 ouro | 12 h | 20 | 92 |
| Girassol | 12 | 160 ouro | 24 h | 27 | 179 |
| Abóbora | 13 | 160 ouro | 18 h | 21 | 154 |
| Chuchu | 14 | 180 ouro | 20 h | 25 | 148 |
| Framboesa | 14 | 200 ouro | 48 h | 50 | 348 |
| Tulipa | 15 | 400 ouro | 48 h | 47 | 398 |
| Uva | 16 | 150 ouro | 12 h | 19 | 103 |
| Jiló | 16 | 200 ouro | 16 h | 22 | 133 |
| Amora | 17 | 210 ouro | 60 h | 60 | 367 |
| Semente Mutante | 18 | 40 notas | 72 h | 97 | 930 |
| Pimenta-malagueta | 19 | 240 ouro | 30 h | 32 | 246 |
| Abóbora Gigante | 25 | 1160 ouro | 96 h | 113 | 860 |
| Inhame | 26 | 300 ouro | 72 h | 101 | 538 |
| Copo de Leite | 28 | 280 ouro | 72 h | 101 | 500 |
| Lichia | 30 | 300 ouro | 72 h | 100 | 540 |
| Taioba | 32 | 340 ouro | 48 h | 76 | 411 |
| Pitaya | 33 | 30 notas por 15 | 120 h | 135 | 1193 |
| Kiwi | 35 | 300 ouro | 84 h | 105 | 580 |
| Carambola | 40 | 420 ouro | 168 h | 192 | 1132 |
| Acerola | 45 | 350 ouro | 144 h | 146 | 1160 |

**Culturas longas.** A abóbora gigante rende 860 moedas por unidade após quatro dias.

A projeção diária usa a média de longo prazo por canteiro, com replantio imediato, sem tempo de caminhada, notas ganhas, prêmios ou gasolina. Para comparação, atribuímos três moedas de ouro a cada nota gasta. Os saldos nunca se convertem. A colheita de uma lichia com adubo paga 7.020 de ouro e 100 XP. O plantio custa 300 moedas. [Memória de cálculo](economia.md).

**Exemplo de mecanização.** Ao mirar um conjunto com quatro milhos maduros, três verdes e dois lotes rachados, a colheitadeira gasta um galão e paga 7.560 de ouro e 112 XP se os quatro estiverem sem adubo. A passagem seguinte do arador prepara seis lotes por outro galão. As três culturas em crescimento conservam seus prazos. Sem máquinas ou combustível, o trabalho manual continua gratuito.

## Plano de 100 níveis

**Sorteio de nível.** A coluna de chances indica Comum, Raro e Épico, nessa ordem. Do primeiro ao último nível, a chance de presente raro sobe de 26% para 40% e a de épico, de 6% para 50%. Cada faixa oferece quatro resultados equiprováveis. O servidor guarda o sorteio junto do avanço. Contas anteriores conservam seu estoque e começam o histórico na próxima subida.

**Comum** · Uma semente de espinafre, amendoim, arroz ou morango.

**Raro** · Duas sementes de abacaxi, duas de framboesa, uma bananeira ou um porco.

**Épico** · Quatro sementes de kiwi, quatro de acerola, um cavalo ou uma cerejeira.

O início mantém a curva original de XP. A partir da passagem do nível 11 para o 12, o acréscimo sobe gradualmente até 20% na última passagem. Uma nova expansão é liberada a cada quatro níveis. O jogador recebe cinco notas ao começar e, a partir do nível 2, recebe o número do nível alcançado mais uma nota. A coluna de XP abaixo é acumulada desde o cadastro. O cadastro inclui o primeiro sorteio. O hífen indica que nesse marco o prêmio é o incentivo, com as ofertas anteriores ainda disponíveis. Uma semente recebida de presente pode ser usada antes da abertura de sua venda.

| Nível | XP total | Notas | Chances por faixa | Novas ofertas |
|---:|---:|---:|---|---|
| 1 | 0 | 5 | 68% / 26% / 6% | Mirtilo, Cenoura, Cerca de lascas, Caminho de pedras |
| 2 | 50 | 3 | 67,5% / 26,1% / 6,4% | Milho, Feijão, Fardo de feno |
| 3 | 110 | 4 | 67% / 26,2% / 6,8% | Espinafre, Galinha Leghorn Branca, Porquinho da grota, Poço de cantaria |
| 4 | 182 | 5 | 66,3% / 26,4% / 7,3% | Amendoim, Adubo |
| 5 | 266 | 6 | 65,8% / 26,5% / 7,7% | Couve, Galinha Caipira, Macieira da serra |
| 6 | 428 | 7 | 65,1% / 26,7% / 8,2% | Quiabo, Fogueira do arraial |
| 7 | 604 | 8 | 64,6% / 26,8% / 8,6% | Batata-doce, Vaca Girolando, Bananeira do quintal |
| 8 | 796 | 9 | 64% / 26,9% / 9,1% | Mandioca, Morango, Mangueira |
| 9 | 1004 | 10 | 63,4% / 27,1% / 9,5% | Melancia, Vaca Nelore, Abacaxi |
| 10 | 1230 | 11 | 62,8% / 27,2% / 10% | Arroz, Boi Nelore, Maracujá |
| 11 | 1554 | 12 | 62,2% / 27,4% / 10,4% | Carneiro de lã clara, Melão |
| 12 | 1899 | 13 | 61,7% / 27,5% / 10,8% | Maxixe, Vaca Holandesa, Coqueiro, Girassol |
| 13 | 2265 | 14 | 61,1% / 27,6% / 11,3% | Abóbora, Cerejeira do terreiro |
| 14 | 2654 | 15 | 60,5% / 27,8% / 11,7% | Chuchu, Moinho da colina, Gasolina, Framboesa, Arador ×4 |
| 15 | 3066 | 16 | 59,9% / 27,9% / 12,2% | Celeiro do terreiro, Tulipa |
| 16 | 3584 | 17 | 59,3% / 28,1% / 12,6% | Jiló, Uva |
| 17 | 4127 | 18 | 58,7% / 28,2% / 13,1% | Amora |
| 18 | 4698 | 19 | 58,1% / 28,4% / 13,5% | Cabana de taipa, Semente Mutante, Cajueiro |
| 19 | 5297 | 20 | 57,5% / 28,5% / 14% | Pimenta-malagueta, Fertilizador ×4 |
| 20 | 5925 | 21 | 57% / 28,6% / 14,4% | Estábulo da baixada |
| 21 | 6682 | 22 | 56,4% / 28,8% / 14,8% | — |
| 22 | 7471 | 23 | 55,8% / 28,9% / 15,3% | Lagoa do brejo |
| 23 | 8293 | 24 | 55,2% / 29,1% / 15,7% | — |
| 24 | 9149 | 25 | 54,6% / 29,2% / 16,2% | Cajazeira, Colheitadeira ×4 |
| 25 | 10040 | 26 | 54,1% / 29,3% / 16,6% | Cavalo Mangalarga Marchador, Égua Mangalarga Marchador, Abóbora Gigante |
| 26 | 11068 | 27 | 53,4% / 29,5% / 17,1% | Inhame |
| 27 | 12133 | 28 | 52,9% / 29,6% / 17,5% | — |
| 28 | 13238 | 29 | 52,2% / 29,8% / 18% | Goiabeira, Copo de Leite |
| 29 | 14382 | 30 | 51,7% / 29,9% / 18,4% | — |
| 30 | 15569 | 31 | 51,1% / 30,1% / 18,8% | Oficina do remendo, Lichia, Arador ×9 |
| 31 | 16915 | 32 | 50,5% / 30,2% / 19,3% | — |
| 32 | 18306 | 33 | 50% / 30,3% / 19,7% | Taioba |
| 33 | 19742 | 34 | 49,3% / 30,5% / 20,2% | Pitaya |
| 34 | 21225 | 35 | 48,8% / 30,6% / 20,6% | — |
| 35 | 22755 | 36 | 48,1% / 30,8% / 21,1% | Kiwi |
| 36 | 24453 | 37 | 47,6% / 30,9% / 21,5% | Fertilizador ×9 |
| 37 | 26202 | 38 | 47% / 31% / 22% | — |
| 38 | 28003 | 39 | 46,4% / 31,2% / 22,4% | — |
| 39 | 29857 | 40 | 45,9% / 31,3% / 22,8% | — |
| 40 | 31766 | 41 | 45,2% / 31,5% / 23,3% | Carambola |
| 41 | 33867 | 42 | 44,7% / 31,6% / 23,7% | — |
| 42 | 36026 | 43 | 44,1% / 31,7% / 24,2% | Colheitadeira ×9 |
| 43 | 38243 | 44 | 43,5% / 31,9% / 24,6% | — |
| 44 | 40520 | 45 | 42,9% / 32% / 25,1% | — |
| 45 | 42858 | 46 | 42,3% / 32,2% / 25,5% | Acerola |
| 46 | 45397 | 47 | 41,7% / 32,3% / 26% | — |
| 47 | 48000 | 48 | 41,1% / 32,5% / 26,4% | — |
| 48 | 50669 | 49 | 40,6% / 32,6% / 26,8% | — |
| 49 | 53404 | 50 | 40% / 32,7% / 27,3% | — |
| 50 | 56208 | 51 | 39,4% / 32,9% / 27,7% | — |
| 51 | 59238 | 52 | 38,8% / 33% / 28,2% | — |
| 52 | 62340 | 53 | 38,2% / 33,2% / 28,6% | — |
| 53 | 65514 | 54 | 37,6% / 33,3% / 29,1% | — |
| 54 | 68762 | 55 | 37,1% / 33,4% / 29,5% | — |
| 55 | 72085 | 56 | 36,4% / 33,6% / 30% | — |
| 56 | 75644 | 57 | 35,9% / 33,7% / 30,4% | — |
| 57 | 79281 | 58 | 35,3% / 33,9% / 30,8% | — |
| 58 | 82998 | 59 | 34,7% / 34% / 31,3% | — |
| 59 | 86796 | 60 | 34,1% / 34,2% / 31,7% | — |
| 60 | 90677 | 61 | 33,5% / 34,3% / 32,2% | — |
| 61 | 94819 | 62 | 33% / 34,4% / 32,6% | — |
| 62 | 99048 | 63 | 32,3% / 34,6% / 33,1% | — |
| 63 | 103364 | 64 | 31,8% / 34,7% / 33,5% | — |
| 64 | 107769 | 65 | 31,1% / 34,9% / 34% | — |
| 65 | 112263 | 66 | 30,6% / 35% / 34,4% | — |
| 66 | 117029 | 67 | 30,1% / 35,1% / 34,8% | — |
| 67 | 121888 | 68 | 29,4% / 35,3% / 35,3% | — |
| 68 | 126843 | 69 | 28,9% / 35,4% / 35,7% | — |
| 69 | 131893 | 70 | 28,2% / 35,6% / 36,2% | — |
| 70 | 137042 | 71 | 27,7% / 35,7% / 36,6% | — |
| 71 | 142489 | 72 | 27,1% / 35,8% / 37,1% | — |
| 72 | 148038 | 73 | 26,5% / 36% / 37,5% | — |
| 73 | 153689 | 74 | 25,9% / 36,1% / 38% | — |
| 74 | 159445 | 75 | 25,3% / 36,3% / 38,4% | — |
| 75 | 165306 | 76 | 24,8% / 36,4% / 38,8% | — |
| 76 | 171476 | 77 | 24,1% / 36,6% / 39,3% | — |
| 77 | 177755 | 78 | 23,6% / 36,7% / 39,7% | — |
| 78 | 184145 | 79 | 23% / 36,8% / 40,2% | — |
| 79 | 190647 | 80 | 22,4% / 37% / 40,6% | — |
| 80 | 197263 | 81 | 21,8% / 37,1% / 41,1% | — |
| 81 | 204216 | 82 | 21,2% / 37,3% / 41,5% | — |
| 82 | 211287 | 83 | 20,6% / 37,4% / 42% | — |
| 83 | 218476 | 84 | 20,1% / 37,5% / 42,4% | — |
| 84 | 225786 | 85 | 19,5% / 37,7% / 42,8% | — |
| 85 | 233218 | 86 | 18,9% / 37,8% / 43,3% | — |
| 86 | 240998 | 87 | 18,3% / 38% / 43,7% | — |
| 87 | 248903 | 88 | 17,7% / 38,1% / 44,2% | — |
| 88 | 256936 | 89 | 17,1% / 38,3% / 44,6% | — |
| 89 | 265097 | 90 | 16,5% / 38,4% / 45,1% | — |
| 90 | 273389 | 91 | 16% / 38,5% / 45,5% | — |
| 91 | 282058 | 92 | 15,3% / 38,7% / 46% | — |
| 92 | 290862 | 93 | 14,8% / 38,8% / 46,4% | — |
| 93 | 299801 | 94 | 14,2% / 39% / 46,8% | — |
| 94 | 308878 | 95 | 13,6% / 39,1% / 47,3% | — |
| 95 | 318093 | 96 | 13,1% / 39,2% / 47,7% | — |
| 96 | 327697 | 97 | 12,4% / 39,4% / 48,2% | — |
| 97 | 337444 | 98 | 11,9% / 39,5% / 48,6% | — |
| 98 | 347336 | 99 | 11,2% / 39,7% / 49,1% | — |
| 99 | 357373 | 100 | 10,7% / 39,8% / 49,5% | — |
| 100 | 367559 | 101 | 10% / 40% / 50% | — |

## Roteiro de aceite

1. **Estreia e retomada** — registrar uma conta, colher, plantar três vezes e recarregar. Comparar saldos, fila e temporizadores com R001–R040.
2. **Economia** — simular as 37 culturas no mesmo relógio com e sem adubo. Testar saldo exato e insuficiente, compra repetida com o mesmo recibo e consumo da última semente em duas abas. Conferir R041–R070.
3. **Mecanização** — compor área heterogênea como no exemplo, repetir a ação em área vazia, na borda e em visita. Conferir saldo e prazos antes e depois, conforme R071–R080.
4. **Progressão** — conferir cada marco um XP antes e no valor exato, migrar uma conta antiga e simular uma coleta que atravesse níveis. Comparar o caderno com a tabela e com R081–R090.
5. **Cooperação e segurança** — usar duas contas e uma segunda aba. Confirmar autorização, atribuição de renda, sincronização e reenvio de comandos, conforme R091–R100. [Validação técnica](https://github.com/isGLanna/terreno-game/blob/main/docs/tecnica/validacao.md).
