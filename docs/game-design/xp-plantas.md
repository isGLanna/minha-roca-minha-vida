# XP por canteiro

Consulte os [valores atuais das 40 culturas](economia.md#preços-e-xp-em-vigor). A variação final de até 15% é aplicada sobre o XP de referência abaixo.

## Referência de cultivo com 40 opções

O XP é concedido uma vez por safra, inclusive com adubo. A referência diária é 20 XP no tier 1, 22 no tier 2 e 24 no tier 3 e nas raras. O [cálculo](../../server/game/progression/crops.go) ordena as culturas por lucro líquido do canteiro e aplica a compensação de até 45% com variação estável de ±15%. O fator de frequência passou da raiz cúbica para a potência 0,18 do número de safras diárias, com mínimo de 1. O multiplicador combinado tem teto de 3,6. O catálogo mantém os valores inteiros validados por TestCropXPBalance.

A comparação usa safras completas e replantio imediato. Para culturas de vários dias, XP/dia é uma média. O mirtilo permanece em 1 XP por safra, o mínimo inteiro positivo. As 37 culturas anteriores tiveram redução entre 32,26% e 61,54%. A colheita precoce aos 80% do ciclo conserva o XP.

| Cultura | Tier | Ciclo | XP antes | XP de referência | Redução | XP/dia antes | XP/dia de referência |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mirtilo | 1 | 20 min | 2 | 1 | 50% | 144 | 72 |
| Rabanete | 1 | 1 h | Nova | 2 | — | — | 48 |
| Alface | 1 | 2 h | Nova | 3 | — | — | 36 |
| Beterraba | 1 | 3 h | Nova | 4 | — | — | 32 |
| Couve | 1 | 4 h | 13 | 5 | 61,54% | 78 | 30 |
| Trigo | 1 | 6 h | 17 | 7 | 58,82% | 68 | 28 |
| Quiabo | 1 | 6 h | 16 | 7 | 56,25% | 64 | 28 |
| Espinafre | 1 | 8 h | 19 | 9 | 52,63% | 57 | 27 |
| Feijão | 1 | 12 h | 25 | 13 | 48% | 50 | 26 |
| Cenoura | 1 | 16 h | 29 | 17 | 41,38% | 43,5 | 25,5 |
| Amendoim | 1 | 20 h | 32 | 20 | 37,5% | 38,4 | 24 |
| Batata-doce | 1 | 24 h | 35 | 22 | 37,14% | 35 | 22 |
| Morango | 1 | 28 h | 38 | 25 | 34,21% | 32,57 | 21,43 |
| Milho | 1 | 32 h | 43 | 28 | 34,88% | 32,25 | 21 |
| Melancia | 1 | 36 h | 48 | 31 | 35,42% | 32 | 20,67 |
| Mandioca | 1 | 40 h | 50 | 33 | 34% | 30 | 19,8 |
| Abacaxi | 1 | 48 h | 60 | 39 | 35% | 30 | 19,5 |
| Uva | 2 | 12 h | 32 | 19 | 40,63% | 64 | 38 |
| Maxixe | 2 | 12 h | 33 | 20 | 39,39% | 66 | 40 |
| Jiló | 2 | 16 h | 36 | 22 | 38,89% | 54 | 33 |
| Abóbora | 2 | 18 h | 33 | 21 | 36,36% | 44 | 28 |
| Chuchu | 2 | 20 h | 39 | 25 | 35,9% | 46,8 | 30 |
| Melão | 2 | 24 h | 39 | 26 | 33,33% | 39 | 26 |
| Girassol | 2 | 24 h | 40 | 27 | 32,5% | 40 | 27 |
| Pimenta-malagueta | 2 | 30 h | 48 | 32 | 33,33% | 38,4 | 25,6 |
| Maracujá | 2 | 36 h | 57 | 38 | 33,33% | 38 | 25,33 |
| Arroz | 2 | 40 h | 62 | 42 | 32,26% | 37,2 | 25,2 |
| Framboesa | 2 | 48 h | 74 | 50 | 32,43% | 37 | 25 |
| Tulipa | 2 | 48 h | 70 | 47 | 32,86% | 35 | 23,5 |
| Amora | 2 | 60 h | 89 | 60 | 32,58% | 35,6 | 24 |
| Taioba | 3 | 48 h | 114 | 76 | 33,33% | 57 | 38 |
| Lichia | 3 | 72 h | 150 | 100 | 33,33% | 50 | 33,33 |
| Copo de Leite | 3 | 72 h | 152 | 101 | 33,55% | 50,67 | 33,67 |
| Inhame | 3 | 72 h | 151 | 101 | 33,11% | 50,33 | 33,67 |
| Kiwi | 3 | 84 h | 157 | 105 | 33,12% | 44,86 | 30 |
| Abóbora Gigante | 3 | 96 h | 169 | 113 | 33,14% | 42,25 | 28,25 |
| Acerola | 3 | 144 h | 220 | 146 | 33,64% | 36,67 | 24,33 |
| Carambola | 3 | 168 h | 288 | 192 | 33,33% | 41,14 | 27,43 |
| Semente Mutante | Rara | 72 h | 146 | 97 | 33,56% | 48,67 | 32,33 |
| Pitaya | Rara | 120 h | 203 | 135 | 33,5% | 40,6 | 27 |

## Histórico da versão com 37 culturas

<details>
<summary>Calibração anterior</summary>



**Pontuação** é o XP médio por canteiro em 24 horas. O número maior favorece quem quer subir de nível. A média pressupõe replantio imediato, sem tempo perdido. Um cultivo de sete dias só paga ao colher, mesmo que a tabela atribua a cada dia um sétimo da recompensa. O XP não depende do adubo. A colheita precoce aos 80% mantém o XP e pode elevar o ritmo em 25%.

O lucro é o total recebido pelas dez unidades maduras sem adubo, menos a semente. Para as raras, uma nota equivale a três moedas apenas na comparação. A pitaya divide o custo do pacote por 15. As [recompensas financeiras](economia.md) continuam iguais.

## Comparativo das 37 culturas

| Tier | Cultura | Ciclo | Lucro por campo | XP por colheita antes → agora | Pontos por dia antes → agora | XP nas primeiras 24 h agora |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 1 | Mirtilo | 20 min | 25 | 1 → 2 | 72 → 144 | 144 |
| 1 | Couve | 4 h | 260 | 2 → 13 | 12 → 78 | 78 |
| 1 | Trigo | 6 h | 370 | 3 → 17 | 12 → 68 | 68 |
| 1 | Quiabo | 6 h | 380 | 4 → 16 | 16 → 64 | 64 |
| 1 | Espinafre | 8 h | 420 | 5 → 19 | 15 → 57 | 57 |
| 1 | Feijão | 12 h | 640 | 5 → 25 | 10 → 50 | 50 |
| 1 | Cenoura | 16 h | 950 | 5 → 29 | 7,5 → 43,5 | 29 |
| 1 | Amendoim | 20 h | 1.100 | 8 → 32 | 9,6 → 38,4 | 32 |
| 1 | Batata-doce | 24 h | 1.550 | 11 → 35 | 11 → 35 | 35 |
| 1 | Morango | 28 h | 1.550 | 11 → 38 | 9,43 → 32,57 | 0 |
| 1 | Milho | 32 h | 1.850 | 10 → 43 | 7,5 → 32,25 | 0 |
| 1 | Melancia | 36 h | 2.240 | 14 → 48 | 9,33 → 32 | 0 |
| 1 | Mandioca | 40 h | 2.740 | 16 → 50 | 9,6 → 30 | 0 |
| 1 | Abacaxi | 48 h | 3.170 | 17 → 60 | 8,5 → 30 | 0 |
| 2 | Maxixe | 12 h | 760 | 9 → 33 | 18 → 66 | 66 |
| 2 | Uva | 12 h | 880 | 11 → 32 | 22 → 64 | 64 |
| 2 | Jiló | 16 h | 1.130 | 12 → 36 | 18 → 54 | 36 |
| 2 | Chuchu | 20 h | 1.300 | 15 → 39 | 18 → 46,8 | 39 |
| 2 | Abóbora | 18 h | 1.380 | 11 → 33 | 14,67 → 44 | 33 |
| 2 | Girassol | 24 h | 1.630 | 15 → 40 | 15 → 40 | 40 |
| 2 | Melão | 24 h | 1.730 | 15 → 39 | 15 → 39 | 39 |
| 2 | Pimenta-malagueta | 30 h | 2.220 | 22 → 48 | 17,6 → 38,4 | 0 |
| 2 | Maracujá | 36 h | 2.290 | 21 → 57 | 14 → 38 | 0 |
| 2 | Arroz | 40 h | 2.490 | 18 → 62 | 10,8 → 37,2 | 0 |
| 2 | Framboesa | 48 h | 3.280 | 23 → 74 | 11,5 → 37 | 0 |
| 2 | Amora | 60 h | 3.460 | 28 → 89 | 11,2 → 35,6 | 0 |
| 2 | Tulipa | 48 h | 3.580 | 39 → 70 | 19,5 → 35 | 0 |
| 3 | Taioba | 48 h | 3.770 | 40 → 114 | 20 → 57 | 0 |
| 3 | Copo de Leite | 72 h | 4.720 | 51 → 152 | 17 → 50,67 | 0 |
| 3 | Inhame | 72 h | 5.080 | 56 → 151 | 18,67 → 50,33 | 0 |
| 3 | Lichia | 72 h | 5.100 | 61 → 150 | 20,33 → 50 | 0 |
| 3 | Kiwi | 84 h | 5.500 | 59 → 157 | 16,86 → 44,86 | 0 |
| 3 | Abóbora Gigante | 96 h | 7.440 | 88 → 169 | 22 → 42,25 | 0 |
| 3 | Carambola | 168 h | 10.900 | 111 → 288 | 15,86 → 41,14 | 0 |
| 3 | Acerola | 144 h | 11.250 | 98 → 220 | 16,33 → 36,67 | 0 |
| Rara | Semente Mutante | 72 h | 9.180 | 82 → 146 | 27,33 → 48,67 | 0 |
| Rara | Pitaya | 120 h | 11.924 | 103 → 203 | 20,6 → 40,6 | 0 |

## Calibração

1. Ordenar cada tier pelo lucro líquido de uma colheita em um canteiro. Em empates, usar o ciclo mais curto e depois o identificador. A posição relativa `r` vai de 0 a 1, dividindo o índice a partir de zero por `n − 1`. Empates usam a primeira posição do grupo.
2. O peso inicial é `(1 + 0,45 × (1 − r)) × (1 + v)`. A variação fixa `v` vai de −15% a +15%, em passos de 0,1 ponto percentual. Usa `(FNV-1a32("xp:" + id) % 301 − 150) / 1000`. Distribuir os pesos do maior para o menor na ordem do primeiro passo, preservando a vantagem de quem rende menos ouro.
3. Para um ciclo de `d` dias, calcular `fator = limitar(peso × raiz cúbica(máximo(1, 1/d)), 1, 5)`. A raiz cúbica recompensa replantios frequentes sem multiplicar o XP diretamente pelo número de colheitas.
4. Usar 30 XP/dia de referência, 33 no tier 2 e 36 no tier 3 e nas raras. A referência de 30 permite pagar 2 XP pelo mirtilo em 20 minutos, ou 144 em 72 safras, abaixo do teto de 150. O multiplicador das raras segue o tier 3 por escolha de projeto.
5. Arredondar `referência × fator × d` para o XP inteiro da safra. Para a pontuação diária não subir com o lucro, limitar a safra a `piso(XP anterior na lista × segundos atuais / segundos anteriores)`, com mínimo de 1 XP. Dividir o resultado por `d` para obter a pontuação diária.

A mediana de XP por dia passou de 15 para 42,25. As duas colheitas iniciais de mirtilo e cenoura somam 31 XP, ante 6. O nível 2 continua exigindo 50 XP. Como a recompensa é inteira, pode haver empates, por exemplo mandioca e abacaxi. O mirtilo lidera também no ouro diário do tier 1 se o jogador completar 72 ciclos. O custo dessa vantagem é a frequência de replantio.

O [cálculo em Go](../../server/game/progression/crops.go) valida os valores do [catálogo](../../shared/catalogs/items.json) no teste `TestCropXPBalance`. Execute `go test ./game -run TestCropXPBalance` em `server/` depois de mudar preço, prazo ou tier. O servidor lê o XP fixo do catálogo. A variação não é sorteada novamente a cada colheita.

## Histórico anterior a este ajuste

<details>
<summary>Comparação das duas versões anteriores</summary>

### Distribuição em 24 horas

Cada cultura tem o mesmo peso nas médias. Os valores representam XP por canteiro em 24 horas de cultivo contínuo, com colheita na maturação e replantio imediato. O XP é pago uma vez por colheita, tanto para 10 unidades quanto para 13 com adubo. Árvores e animais têm ciclos próprios e ficam fora da análise.

| Grupo | Culturas | Faixa anterior | Mediana anterior | Média anterior | Faixa nova | Mediana nova | Média nova |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Tier 1 | 14 | 2,25–288,00 | 9,20 | 30,94 | 7,50–72,00 | 9,80 | 14,96 |
| Tier 2 | 13 | 4,80–26,00 | 16,00 | 15,63 | 10,80–22,00 | 15,00 | 15,79 |
| Tier 3 | 8 | 3,83–22,50 | 14,67 | 14,45 | 15,86–22,00 | 17,83 | 18,38 |
| Raras | 2 | 4,40–26,67 | 15,53 | 15,53 | 20,60–27,33 | 23,97 | 23,97 |
| Todas | 37 | 2,25–288,00 | 13,33 | 21,16 | 7,50–72,00 | 15,00 | 16,48 |

O mirtilo permitia 72 safras diárias de 4 XP. Com 1 XP por safra, ainda lidera o rendimento diário. Esse é o menor pagamento inteiro positivo em um ciclo de 20 minutos. As outras 13 culturas do primeiro tier ficam entre 7,50 e 16 XP/dia. A fazenda inicial conserva os 6 XP das duas primeiras colheitas maduras somadas, com 1 do mirtilo e 5 da cenoura.

### Como ler os valores

- **XP/dia** é a média de longo prazo, calculada por `xp × 86400 / growSeconds`. Uma safra de 48 horas contribui com metade de seu XP nessa média diária.
- **XP nas primeiras 24 h** conta apenas as safras maduras desde o plantio no instante zero, inclusive no fim da 24ª hora. O cálculo é `xp × piso(86400 / growSeconds)`. Uma safra de 48 horas dá zero XP nesse primeiro dia.
- Os valores seguem a ordem **anterior → novo**. A colheita precoce aos 80% do ciclo conserva o XP e pode elevar a taxa de longo prazo em 25%. A tabela usa a duração completa e desconsidera deslocamentos, pausas e perdas.

| Grupo | Cultura | Nível | Ciclo | XP por safra | XP/dia | XP nas primeiras 24 h |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Tier 1 | Cenoura | 1 | 16 h | 2 → 5 | 3,00 → 7,50 | 2 → 5 |
| Tier 1 | Mirtilo | 1 | 20 min | 4 → 1 | 288,00 → 72,00 | 288 → 72 |
| Tier 1 | Feijão | 2 | 12 h | 5 → 5 | 10,00 → 10,00 | 10 → 10 |
| Tier 1 | Milho | 2 | 32 h | 3 → 10 | 2,25 → 7,50 | 0 → 0 |
| Tier 1 | Espinafre | 3 | 8 h | 6 → 5 | 18,00 → 15,00 | 18 → 15 |
| Tier 1 | Trigo | 3 | 6 h | 4 → 3 | 16,00 → 12,00 | 16 → 12 |
| Tier 1 | Amendoim | 4 | 20 h | 7 → 8 | 8,40 → 9,60 | 7 → 8 |
| Tier 1 | Couve | 5 | 4 h | 4 → 2 | 24,00 → 12,00 | 24 → 12 |
| Tier 1 | Quiabo | 6 | 6 h | 6 → 4 | 24,00 → 16,00 | 24 → 16 |
| Tier 1 | Batata-doce | 7 | 24 h | 10 → 11 | 10,00 → 11,00 | 10 → 11 |
| Tier 1 | Mandioca | 8 | 40 h | 14 → 16 | 8,40 → 9,60 | 0 → 0 |
| Tier 1 | Morango | 8 | 28 h | 9 → 11 | 7,71 → 9,43 | 0 → 0 |
| Tier 1 | Abacaxi | 9 | 48 h | 12 → 17 | 6,00 → 8,50 | 0 → 0 |
| Tier 1 | Melancia | 9 | 36 h | 11 → 14 | 7,33 → 9,33 | 0 → 0 |
| Tier 2 | Arroz | 10 | 40 h | 8 → 18 | 4,80 → 10,80 | 0 → 0 |
| Tier 2 | Maracujá | 10 | 36 h | 18 → 21 | 12,00 → 14,00 | 0 → 0 |
| Tier 2 | Melão | 11 | 24 h | 16 → 15 | 16,00 → 15,00 | 16 → 15 |
| Tier 2 | Girassol | 12 | 24 h | 15 → 15 | 15,00 → 15,00 | 15 → 15 |
| Tier 2 | Maxixe | 12 | 12 h | 11 → 9 | 22,00 → 18,00 | 22 → 18 |
| Tier 2 | Abóbora | 13 | 18 h | 10 → 11 | 13,33 → 14,67 | 10 → 11 |
| Tier 2 | Chuchu | 14 | 20 h | 16 → 15 | 19,20 → 18,00 | 16 → 15 |
| Tier 2 | Framboesa | 14 | 48 h | 14 → 23 | 7,00 → 11,50 | 0 → 0 |
| Tier 2 | Tulipa | 15 | 48 h | 45 → 39 | 22,50 → 19,50 | 0 → 0 |
| Tier 2 | Jiló | 16 | 16 h | 14 → 12 | 21,00 → 18,00 | 14 → 12 |
| Tier 2 | Uva | 16 | 12 h | 13 → 11 | 26,00 → 22,00 | 26 → 22 |
| Tier 2 | Amora | 17 | 60 h | 15 → 28 | 6,00 → 11,20 | 0 → 0 |
| Tier 2 | Pimenta-malagueta | 19 | 30 h | 23 → 22 | 18,40 → 17,60 | 0 → 0 |
| Tier 3 | Abóbora Gigante | 25 | 96 h | 90 → 88 | 22,50 → 22,00 | 0 → 0 |
| Tier 3 | Inhame | 26 | 72 h | 50 → 56 | 16,67 → 18,67 | 0 → 0 |
| Tier 3 | Copo de Leite | 28 | 72 h | 38 → 51 | 12,67 → 17,00 | 0 → 0 |
| Tier 3 | Lichia | 30 | 72 h | 56 → 61 | 18,67 → 20,33 | 0 → 0 |
| Tier 3 | Taioba | 32 | 48 h | 38 → 40 | 19,00 → 20,00 | 0 → 0 |
| Tier 3 | Kiwi | 35 | 84 h | 44 → 59 | 12,57 → 16,86 | 0 → 0 |
| Tier 3 | Carambola | 40 | 168 h | 68 → 111 | 9,71 → 15,86 | 0 → 0 |
| Tier 3 | Acerola | 45 | 144 h | 23 → 98 | 3,83 → 16,33 | 0 → 0 |
| Raras | Semente Mutante | 18 | 72 h | 80 → 82 | 26,67 → 27,33 | 0 → 0 |
| Raras | Pitaya | 33 | 120 h | 22 → 103 | 4,40 → 20,60 | 0 → 0 |

### Como reproduzir o ajuste

Os valores inteiros já estão no campo `xp` do [catálogo de itens](../../shared/catalogs/items.json). Para reproduzir a calibragem, use sempre o XP anterior da tabela. Reaplicar a fórmula aos valores novos deslocaria o resultado a cada atualização.

1. Calcule a referência diária `R = base + 0,15 × nível de desbloqueio`. As bases escolhidas para os tiers 1, 2, 3 e raras são 10, 14, 17 e 24 XP/dia. O nível usado é o da cultura.
2. Limite a média diária anterior ao intervalo `[0,4 × R, 1,6 × R]`, obtendo `A`. A média `(R + A) / 2` mantém parte da diferença histórica e restringe os extremos a 30% da referência antes da variação e do arredondamento.
3. Calcule `u` dividindo por 255 o primeiro byte do SHA-256 do identificador `id` da cultura codificado em UTF-8. O fator `0,97 + 0,06 × u` varia em até 3% para cada cultura e se mantém igual entre jogadores e safras.
4. Para cada ciclo, use `máximo(1, arredondar((R + A) / 2 × (0,97 + 0,06 × u) × growSeconds / 86400))`. Arredonde ao inteiro mais próximo, com empates para cima. A duração e a quantidade de unidades colhidas permanecem as mesmas. Os bônus financeiros são independentes do XP.

</details>

</details>
