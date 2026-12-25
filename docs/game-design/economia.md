# Economia do cultivo e da loja

Uma fazenda nova tem 40 moedas de ouro, 12 canteiros e duas safras maduras, mirtilo e cenoura. No nível 1, a conta recebe cinco notas verdes e um presente sorteado. Os estoques de gasolina e adubo começam vazios. O jogador começa com zero XP e pode plantar mirtilo e cenoura. O milho é liberado no nível 2. O primeiro canteiro tem mirtilo pronto. A primeira colheita dá 40 moedas e 1 XP.

## Sementes e colheitas

O plantio usa primeiro uma unidade do estoque, inclusive uma semente recebida de presente antes do nível de compra. Sem estoque, a pitaya exige uma compra explícita de pacote. Para sementes avulsas, o servidor verifica o nível e desconta o preço indicado na moeda da cultura. A compra de uma semente avulsa ocorre no plantio. O jogador que escolheu usar uma semente de presente recebe um aviso se a unidade já tiver sido consumida.

Cada safra colhida a tempo paga o ouro por unidade multiplicado por 10 ou 13 e o XP uma única vez. Se um amigo colher durante uma visita, o dono recebe a safra e ambos recebem o mesmo XP. Ajudar pode render um presente de nível ao visitante. Limpar uma planta apodrecida não rende moeda nem XP.

### Preços e XP em vigor

A [regra de variação](../../server/game/economy/crops.go) usa o identificador de cada cultura com sorteios independentes para preço e XP. O catálogo JSON guarda as referências. A loja e o plantio usam os valores finais calculados pelo servidor. Abaixo de 100, o preço varia até 5 na moeda da oferta. A partir de 100, varia até 7. O ajuste dá um passo em direção ao múltiplo de cinco mais próximo, respeitando a faixa. A pitaya é vendida em pacotes de 15.

O XP varia até 15% por safra, com limite inteiro e piso de 1. O pagamento de venda por unidade é calculado antes da variação de preço. O lucro diário por canteiro considera 10 unidades por safra e replantio imediato, com uma nota equivalente a três moedas para comparação.

| Cultura | Moeda | Compra anterior → atual | XP anterior → atual | XP/dia | Lucro/dia por canteiro |
| --- | --- | ---: | ---: | ---: | ---: |
| Mirtilo | Ouro | 15 → 11 | 1 → 1 | 72,00 | 2088,00 |
| Milho | Ouro | 40 → 39 | 28 → 27 | 20,25 | 1388,25 |
| Cenoura | Ouro | 20 → 19 | 17 → 19 | 28,50 | 1426,50 |
| Feijão | Ouro | 80 → 76 | 13 → 12 | 24,00 | 1288,00 |
| Espinafre | Ouro | 70 → 65 | 9 → 10 | 30,00 | 1275,00 |
| Amendoim | Ouro | 100 → 95 | 20 → 22 | 26,40 | 1326,00 |
| Trigo | Ouro | 60 → 65 | 7 → 8 | 32,00 | 1460,00 |
| Arroz | Ouro | 120 → 125 | 42 → 43 | 25,80 | 1491,00 |
| Morango | Ouro | 150 → 156 | 25 → 23 | 19,71 | 1323,43 |
| Abóbora | Ouro | 160 → 161 | 21 → 23 | 30,67 | 1838,67 |
| Melancia | Ouro | 160 → 154 | 31 → 32 | 21,33 | 1497,33 |
| Uva | Ouro | 150 → 151 | 19 → 20 | 40,00 | 1758,00 |
| Pitaya | Notas | 30 → 26 | 135 → 125 | 25,00 | 2384,96 |
| Abacaxi | Ouro | 180 → 175 | 39 → 37 | 18,50 | 1587,50 |
| Framboesa | Ouro | 200 → 194 | 50 → 45 | 22,50 | 1643,00 |
| Semente Mutante | Notas | 40 → 45 | 97 → 93 | 31,00 | 3055,00 |
| Amora | Ouro | 210 → 211 | 60 → 51 | 20,40 | 1383,60 |
| Melão | Ouro | 200 → 195 | 26 → 23 | 23,00 | 1735,00 |
| Maracujá | Ouro | 220 → 221 | 38 → 42 | 28,00 | 1526,00 |
| Acerola | Ouro | 350 → 356 | 146 → 163 | 27,17 | 1874,00 |
| Tulipa | Ouro | 400 → 406 | 47 → 48 | 24,00 | 1787,00 |
| Kiwi | Ouro | 300 → 294 | 105 → 90 | 25,71 | 1573,14 |
| Abóbora Gigante | Ouro | 1160 → 1165 | 113 → 128 | 32,00 | 1858,75 |
| Lichia | Ouro | 300 → 295 | 100 → 87 | 29,00 | 1701,67 |
| Carambola | Ouro | 420 → 416 | 192 → 193 | 27,57 | 1557,71 |
| Girassol | Ouro | 160 → 156 | 27 → 28 | 28,00 | 1634,00 |
| Copo de Leite | Ouro | 280 → 285 | 101 → 95 | 31,67 | 1571,67 |
| Couve | Ouro | 90 → 91 | 5 → 5 | 30,00 | 1554,00 |
| Quiabo | Ouro | 110 → 116 | 7 → 8 | 32,00 | 1496,00 |
| Batata-doce | Ouro | 130 → 125 | 22 → 23 | 23,00 | 1555,00 |
| Mandioca | Ouro | 150 → 144 | 33 → 34 | 20,40 | 1647,60 |
| Maxixe | Ouro | 160 → 155 | 20 → 17 | 34,00 | 1530,00 |
| Chuchu | Ouro | 180 → 174 | 25 → 24 | 28,80 | 1567,20 |
| Jiló | Ouro | 200 → 205 | 22 → 21 | 31,50 | 1687,50 |
| Pimenta-malagueta | Ouro | 240 → 236 | 32 → 33 | 26,40 | 1779,20 |
| Inhame | Ouro | 300 → 301 | 101 → 94 | 31,33 | 1693,00 |
| Taioba | Ouro | 340 → 335 | 76 → 84 | 42,00 | 1887,50 |
| Rabanete | Ouro | 20 → 25 | 2 → 2 | 48,00 | 1320,00 |
| Alface | Ouro | 30 → 31 | 3 → 3 | 36,00 | 1548,00 |
| Beterraba | Ouro | 40 → 35 | 4 → 4 | 32,00 | 1640,00 |

### Referências antes da variação de preço e XP

O lucro de referência é de **150 moedas líquidas por dia por unidade**. Um canteiro rende 10 unidades maduras sem adubo. A tabela usa o custo de uma semente, replantio imediato e a duração completa, inclusive para ciclos de vários dias. Veja também a [distribuição de XP por cultura](xp-plantas.md).

1. Ordene as culturas dentro do tier pela margem diária anterior por unidade, da menor à maior. Use a posição a partir de zero dividida pelo número de intervalos para interpolar entre os limites. A ordem fica registrada em [economy.go](../../server/game/economy.go). Uma espécie muito lucrativa influencia apenas sua posição na lista.
2. Some a variação estável do identificador, de −1,5 a +1,5 ponto percentual, e limite a taxa à faixa do tier. As faixas são −20% a +5% no primeiro, −10% a +15% no segundo, −5% a +20% no terceiro e +50% a +100% nas raras. A [regra de cálculo](../../server/game/economy/crops.go) usa FNV-1a de 32 bits para manter o valor igual entre sessões.
3. Sobre a base, some 2% por dez níveis completos de desbloqueio e 5% × (4 − log₁₀ dos minutos, arredondado ao inteiro mais próximo), com piso de zero para o bônus de tempo. O mirtilo de 20 minutos recebe 15%. Só a base comum fica entre 120 e 180. As raras partem de 225 a 300.
4. Multiplique a meta diária pelo ciclo em dias. Some um décimo do custo por semente e arredonde o pagamento unitário para a moeda inteira mais próxima. Uma nota equivale a três moedas somente para essa conta. Na pitaya, divida o custo do pacote por 15 antes de distribuir entre as 10 unidades.
5. Para conferir a última coluna, use (pagamento por unidade − custo da semente ÷ 10) × 86.400 ÷ segundos. A diferença entre a meta e a margem efetiva decorre do arredondamento. Com adubo são 13 unidades e o custo adicional é 1/9 do saco por canteiro. A colheita precoce paga metade do total, arredondado para baixo, e preserva o XP.

O mirtilo passou de 20 para 15 moedas por semente para aproximar a margem diária da meta com pagamento inteiro. São 40 moedas brutas e 25 líquidas por canteiro em 20 minutos. A cenoura custa 20 e rende 970 ou 1.261 com adubo.

| Cultura | Tier | Nível | Ciclo | Compra | XP | Pagamento unitário anterior → novo | Lucro/dia anterior | Base/dia | Bônus | Lucro/dia novo |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Espinafre | 1 | 3 | 8 h | 70 | 9 | 24 → 49 | 51,00 | 120,00 | +5% | 126,00 |
| Feijão | 1 | 2 | 12 h | 80 | 13 | 36 → 72 | 56,00 | 121,53 | +5% | 128,00 |
| Amendoim | 1 | 4 | 20 h | 100 | 20 | 70 → 120 | 72,00 | 125,98 | +5% | 132,00 |
| Morango | 1 | 8 | 28 h | 150 | 25 | 176 → 170 | 138,00 | 126,55 | +5% | 132,86 |
| Milho | 1 | 2 | 32 h | 40 | 28 | 191 → 189 | 140,25 | 131,90 | +5% | 138,75 |
| Cenoura | 1 | 1 | 16 h | 20 | 17 | 98 → 97 | 144,00 | 135,76 | +5% | 142,50 |
| Trigo | 1 | 3 | 6 h | 60 | 7 | 43 → 43 | 148,00 | 139,08 | +5% | 148,00 |
| Melancia | 1 | 9 | 36 h | 160 | 31 | 248 → 240 | 154,67 | 142,08 | +5% | 149,33 |
| Couve | 1 | 5 | 4 h | 90 | 5 | 35 → 35 | 156,00 | 140,95 | +10% | 156,00 |
| Quiabo | 1 | 6 | 6 h | 110 | 7 | 53 → 49 | 168,00 | 143,95 | +5% | 152,00 |
| Batata-doce | 1 | 7 | 24 h | 130 | 22 | 193 → 168 | 180,00 | 147,33 | +5% | 155,00 |
| Abacaxi | 1 | 9 | 48 h | 180 | 39 | 380 → 335 | 181,00 | 150,86 | +5% | 158,50 |
| Mandioca | 1 | 8 | 40 h | 150 | 33 | 335 → 289 | 192,00 | 156,30 | +5% | 164,40 |
| Mirtilo | 1 | 1 | 20 min | 15 | 1 | 7 → 4 | 360,00 | 156,16 | +15% | 180,00 |
| Amora | 2 | 17 | 60 h | 210 | 60 | 490 → 367 | 187,60 | 135,60 | +2% | 138,40 |
| Arroz | 2 | 10 | 40 h | 120 | 42 | 332 → 261 | 192,00 | 139,76 | +7% | 149,40 |
| Maracujá | 2 | 10 | 36 h | 220 | 38 | 319 → 251 | 198,00 | 142,99 | +7% | 152,67 |
| Maxixe | 2 | 12 | 12 h | 160 | 20 | 118 → 92 | 204,00 | 142,84 | +7% | 152,00 |
| Chuchu | 2 | 14 | 20 h | 180 | 25 | 198 → 148 | 216,00 | 146,24 | +7% | 156,00 |
| Girassol | 2 | 12 | 24 h | 160 | 27 | 241 → 179 | 225,00 | 152,47 | +7% | 163,00 |
| Framboesa | 2 | 14 | 48 h | 200 | 50 | 475 → 348 | 227,50 | 153,36 | +7% | 164,00 |
| Jiló | 2 | 16 | 16 h | 200 | 22 | 172 → 133 | 228,00 | 158,75 | +7% | 169,50 |
| Melão | 2 | 11 | 24 h | 200 | 26 | 249 → 193 | 229,00 | 161,56 | +7% | 173,00 |
| Uva | 2 | 16 | 12 h | 150 | 19 | 134 → 103 | 238,00 | 164,47 | +7% | 176,00 |
| Pimenta-malagueta | 2 | 19 | 30 h | 240 | 32 | 324 → 246 | 240,00 | 165,77 | +7% | 177,60 |
| Tulipa | 2 | 15 | 48 h | 400 | 47 | 526 → 398 | 243,00 | 167,14 | +7% | 179,00 |
| Abóbora | 2 | 13 | 18 h | 160 | 21 | 220 → 154 | 272,00 | 171,98 | +7% | 184,00 |
| Carambola | 3 | 40 | 168 h | 420 | 192 | 1587 → 1132 | 220,71 | 144,18 | +8% | 155,71 |
| Kiwi | 3 | 35 | 84 h | 300 | 105 | 885 → 580 | 244,29 | 148,32 | +6% | 157,14 |
| Copo de Leite | 3 | 28 | 72 h | 280 | 101 | 778 → 500 | 250,00 | 151,43 | +4% | 157,33 |
| Lichia | 3 | 30 | 72 h | 300 | 100 | 785 → 540 | 251,67 | 160,25 | +6% | 170,00 |
| Inhame | 3 | 26 | 72 h | 300 | 101 | 786 → 538 | 252,00 | 162,97 | +4% | 169,33 |
| Taioba | 3 | 32 | 48 h | 340 | 76 | 562 → 411 | 264,00 | 169,65 | +11% | 188,50 |
| Acerola | 3 | 45 | 144 h | 350 | 146 | 1643 → 1160 | 268,00 | 173,61 | +8% | 187,50 |
| Abóbora Gigante | 3 | 25 | 96 h | 1160 | 113 | 1316 → 860 | 300,00 | 178,87 | +4% | 186,00 |
| Pitaya | Rara | 33 | 120 h | 30 notas / 15 | 135 | 1357 → 1193 | 271,28 | 225,00 | +6% | 238,48 |
| Semente Mutante | Rara | 18 | 72 h | 40 notas | 97 | 2448 → 930 | 812,00 | 300,00 | +2% | 306,00 |

Rabanete, alface e beterraba têm ciclos de 1, 2 e 3 horas. Suas posições de referência são 25%, 50% e 75% da faixa do primeiro tier. O prazo após a maturação é o maior entre 12 horas e um ciclo completo.

[Ver os canteiros e os produtos da feira](../art/horta-brasileira.png)

### Solo e adubo

Cada saco custa uma nota verde e contém 9 doses. Só sacos inteiros podem ser revendidos. Aplique uma dose antes do plantio em um canteiro preparado e vazio. Aplicações inválidas preservam o estoque. Remover um canteiro adubado restitui uma dose. O rendimento passa de 10 para 13 unidades, sem alterar o XP nem o prazo.

Colher encerra o efeito do adubo e deixa o solo esgotado. É preciso arar o lote antes de plantar novamente. A limpeza de uma safra apodrecida também remove o adubo.

## Loja, inventário e prêmios

O [catálogo](../../shared/catalogs/items.json) tem 85 ofertas, 79 com preço principal em ouro e seis em notas. São 40 sementes, dez animais, oito árvores, oito construções, cinco decorações, dois insumos e doze máquinas.

O adubo é liberado no nível 4 e a gasolina no nível 14. A gasolina é adquirida exclusivamente na loja por uma nota verde ou 350 moedas e rende uma moeda de ouro na revenda. O arador prepara canteiros esgotados e a colheitadeira recolhe safras maduras. O fertilizador aplica uma dose de adubo por canteiro vazio. Cada passada consome um galão. O cultivador prepara e semeia em uma passada, consumindo uma semente por alvo. Cada família oferece áreas de 2×2, 3×3 e 4×4. A capacidade máxima é de 4, 9 e 16 canteiros, respectivamente. Com menos de quatro, o servidor preserva o combustível e todos os canteiros.

O preço de revenda é sempre em ouro e fica abaixo do custo equivalente de aquisição. O catálogo mostra o preço de uma unidade mesmo para itens recebidos gratuitamente. Peças iniciais da fazenda ficam fora do estoque vendável.

[Curva atual de XP e comparação histórica](progressao.md)

O [calendário com XP acumulado e prêmios](100-requisitos.md#plano-de-100-níveis) começa no cadastro e termina no nível 100, com 367.559 XP. Uma coleta que atravessa vários marcos paga os prêmios ainda não recebidos. Depois do nível 100 continua sendo possível ganhar XP. Cada nível concede notas garantidas e um sorteio entre três faixas de presentes. As chances de presente comum, raro e épico começam em 68%, 26% e 6%. No nível 100 chegam a 10%, 40% e 50%. O servidor registra o prêmio recebido para que recarregar a tela preserve o resultado.

### Produção de animais e árvores

As árvores se pagam em cerca de 7 a 10 dias. O boi custa 3.600 moedas e participa da reprodução. Os animais alojados acumulam no máximo três ciclos. Cada quadrado do abrigo comporta nove adultos.

| Árvore | Nível | Compra em ouro | Ciclo | Ouro por coleta | XP |
|---|---:|---:|---:|---:|---:|
| Macieira | 5 | 14 | 2 dias | 80 | 1 |
| Bananeira | 7 | 7 | 2 dias | 88 | 1 |
| Mangueira | 8 | 392 | 3 dias | 144 | 2 |
| Coqueiro | 12 | 424 | 4 dias | 208 | 2 |
| Cerejeira | 13 | 9 | 3 dias | 165 | 2 |
| Cajueiro | 18 | 580 | 5 dias | 290 | 15 |
| Cajazeira | 24 | 570 | 6 dias | 379 | 18 |
| Goiabeira | 28 | 532 | 4 dias | 266 | 12 |

As três árvores iniciais já vêm com frutos. Após a primeira coleta, seguem os mesmos prazos das árvores compradas. Goiabas plantadas em canteiros antes da mudança permanecem até a colheita ou limpeza.

Árvores e animais entregam produtos que aparecem no caderno. O servidor credita produtos, ouro e XP e inicia o próximo ciclo. Uma macieira rende uma maçã, 80 moedas de ouro e um XP a cada dois dias. A galinha caipira produz um ovo a cada 24 horas e a branca a cada 8 horas. Os ciclos já iniciados preservam a recompensa e a hora de coleta. A nova recompensa entra no ciclo seguinte. O lucro projetado para o primeiro dia de um produtor considera os ciclos completos e desconta uma única vez a compra do exemplar. [Regras por espécie](../../server/game/production/rules.go)

#### Comparação do lucro acumulado por quadrado

A referência sem adubo é de 150 moedas por unidade × 10 unidades = 1.500 moedas líquidas por dia por canteiro. As colunas de dias mostram o primeiro fechamento diário em que o rebanho alcança essa renda acumulada. Cada cenário considera nove adultos comprados por quadrado, coleta pontual e ciclos inteiros. O espaço livre no curral ou estábulo inicial dispensa a compra da construção. Um curral adicional custa 38.000 moedas, ou 9.500 por quadrado.

| Animal | Compra | Ciclo | Ouro por coleta | Média diária individual | Dias com abrigo existente | Abrigo de referência | Dias com abrigo novo |
|---|---:|---:|---:|---:|---:|---|---:|
| Galinha Caipira | 2380 | 24 h | 280 | 280 | 21 | Galinheiro | 29 |
| Galinha Leghorn Branca | 3100 | 8 h | 100 | 300 | 24 | Galinheiro | 30 |
| Porquinho da grota | 3000 | 12 h | 153 | 306 | 22 | Celeiro | 30 |
| Vaca Girolando | 3500 | 24 h | 312 | 312 | 25 | Celeiro | 33 |
| Carneiro de lã clara | 3300 | 24 h | 318 | 318 | 22 | Celeiro | 30 |
| Vaca Nelore | 4000 | 16 h | 220 | 330 | 26 | Celeiro | 32 |
| Vaca Holandesa | 4800 | 12 h | 175 | 350 | 27 | Celeiro | 33 |
| Cavalo Mangalarga Marchador | 4300 | 18 h | 270 | 360 | 24 | Estábulo | 30 |
| Égua Mangalarga Marchador | 5500 | 16 h | 250 | 375 | 27 | Estábulo | 34 |

Lucro por quadrado no dia D = 9 × (ciclos completos até D × recompensa − preço do animal) − preço do abrigo dividido por sua área. O galinheiro custa 7.500 por um quadrado, o celeiro 21.000 por dois e o estábulo 27.000 por dois. O poço passa a 1.800. O boi Nelore é reprodutor e não gera coleta direta.

Exemplo com nove caipiras e galinheiro novo. O investimento é 28.920 e a receita é 2.520 por dia. No dia 28 sobram 41.640 contra 42.000 do canteiro. No dia 29 sobram 44.160 contra 43.500. A igualdade de lucro acumulado acontece depois da recuperação do investimento.

Os prazos mudam com vagas vazias, pausas após três ciclos acumulados, presentes e filhotes. Fora das instalações cabem nove aves, quatro porcos ou carneiros e três bovinos ou equinos por quadrado. Com essa densidade menor, os mamíferos soltos não alcançam a meta por área. A referência usa um canteiro médio, sem simular uma cultura específica.

### Criação de animais

Mantenha os animais no terreno. Cada vaca com um boi ou égua com um cavalo tem seu próprio prazo de 7 a 14 dias. Galinhas, porcos e carneiros formam pares da mesma espécie. A cria nasce no inventário e atinge a fase adulta em 2 a 7 dias, inclusive fora do jogo. Os prazos são atualizados ao abrir a fazenda ou executar uma ação. Ausências longas não acumulam várias ninhadas por par.

O bezerro herda a raça da mãe, o potro vira cavalo e o pintinho herda a cor da primeira galinha do par. Leitões viram porcos e cordeiros viram carneiros. Uma cria no terreno permanece nele se houver espaço para o adulto. Caso contrário, volta ao inventário. O caderno usa a lista `youngItems` do catálogo para reconhecer filhotes sem oferecer compra ou revenda.

### Leitura pelas telas

A loja usa `GET /api/shop` para obter os itens e prêmios. Os campos `level`, `price`, `currency` e `sellPrice` informam nível mínimo, preço, moeda e valor de revenda. Os campos `growSeconds`, `reward` e `xp` informam o tempo, o ouro por unidade de cultivo e a experiência por ciclo. Em `GET /api/crops`, a sementeira consulta os mesmos valores e o preço no campo `cost`. A projeção diária fica restrita ao balanceamento interno e aos testes.

Uma mudança de preço afeta plantios pagos e compras futuras. Sementes já guardadas continuam disponíveis. A [regra do plantio](../../server/game/farm.go) fixa o prazo ao semear e aplica o valor de recompensa vigente ao colher.

## Pagamentos opcionais

As notas verdes vêm de prêmios de nível ou da compra de pacotes. O cadastro concede cinco e cada avanço concede um mais o número do novo nível. Em uma instalação com pagamento habilitado, o jogador também pode escolher **10 notas por R$ 2,49**, **25 por R$ 4,90**, **50 por R$ 8,90** ou **100 por R$ 15,90**. Concluir a compra no provedor inicia a confirmação pelo webhook. Uma conta com 8 verdes que adquira o pacote de 25 deve passar a 33 depois da confirmação, inclusive quando reabrir o jogo em outra sessão. [Operação dos pagamentos](../architecture/pagamentos.md)
