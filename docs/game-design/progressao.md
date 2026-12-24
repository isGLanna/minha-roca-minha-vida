# Progressão de nível

As dez primeiras passagens mantêm os custos originais. Para sair do nível L, use o custo histórico de referência C da coluna de 4 XP por quadrado e some o valor arredondado de C × máximo(0, L − 10) ÷ 445. A última passagem exige 20% a mais. A compra de terreno é independente desse cálculo e fica disponível nos níveis 4, 8, 12 e assim por diante.

| Nível | XP acumulado | Comum / Raro / Épico |
| ---: | ---: | --- |
| 1 | 0 | 68% / 26% / 6% |
| 4 | 182 | 66,3% / 26,4% / 7,3% |
| 8 | 796 | 64% / 26,9% / 9,1% |
| 10 | 1230 | 62,8% / 27,2% / 10% |
| 20 | 5925 | 57% / 28,6% / 14,4% |
| 50 | 56208 | 39,4% / 32,9% / 27,7% |
| 75 | 165306 | 24,8% / 36,4% / 38,8% |
| 100 | 367559 | 10% / 40% / 50% |

A migração 22 preserva o nível e converte a fração já percorrida para a nova faixa, arredondando para baixo. Quem já atingiu o nível 100 mantém o excedente. A atualização não sorteia presentes nem altera o estoque. A chance de raro é (260 + piso(140 × (L − 1) ÷ 99)) por mil e a de épico é (60 + piso(440 × (L − 1) ÷ 99)) por mil. A chance de comum é o restante.

## Referência histórica, antes da migração 22

O jogo usava **4 XP por quadrado adicional disponível** no custo de cada passagem. A primeira passagem exige 50 XP e a segunda, 60 XP. A partir do nível 5, uma fazenda pode ganhar mais 16 espaços com a primeira expansão. O custo de passar do nível 5 para o 6 sobe de 98 para 162 XP. A escolha de comprar ou adiar uma expansão não afeta a meta.

## Comparação de alternativas

XP acumulado para entrar em cada nível, considerando todos os avanços anteriores.

| Nível | Sem expansão | 64 XP por expansão | 4 XP por quadrado (histórica) | 6 XP por quadrado |
|---:|---:|---:|---:|---:|
| 2 | 50 | 50 | 50 | 50 |
| 5 | 266 | 266 | 266 | 266 |
| 6 | 364 | 428 | 428 | 460 |
| 7 | 476 | 604 | 604 | 668 |
| 8 | 604 | 796 | 796 | 892 |
| 10 | 910 | 1.230 | 1.230 | 1.390 |
| 20 | 3.710 | 5.630 | 5.870 | 6.950 |
| 30 | 9.360 | 14.160 | 15.200 | 18.120 |
| 50 | 33.210 | 47.610 | 53.210 | 63.210 |
| 60 | 53.410 | 74.530 | 84.530 | 100.090 |
| 75 | 96.866 | 130.466 | 150.626 | 177.506 |
| 100 | 212.710 | 273.510 | 322.710 | 377.710 |

1. **64 XP por expansão liberada.** É a opção mais leve. Cada expansão aumenta o custo da passagem pelo mesmo valor, embora as fileiras comportem mais plantas à medida que o terreno cresce.
2. **4 XP por quadrado adicional.** A antiga opção de referência acompanhava a área disponível. A meta inclui o potencial de produção sem exigir que o jogador cultive todo o terreno.
3. **6 XP por quadrado adicional.** Exige 50% a mais apenas na parcela de expansão. Pode fazer sentido se a mecanização e as colheitas curtas acelerarem demais os níveis finais. Pesa mais para quem prefere um pomar e culturas longas.

## Cálculo da passagem

Para sair do nível L, use i = L − 1 e n = ⌊L ÷ 5⌋. Calcule a área de referência alternando duas fileiras de um lado e duas do outro. A direção real escolhida pelo jogador permanece livre.

- Base = 2 × (25 + 5i + ⌊i² ÷ 4⌋)
- Área = (8 + 2⌊n ÷ 2⌋) × (8 + 2⌈n ÷ 2⌉)
- Custo em XP = base + 4 × (área − 64)

O custo por passagem cresce de forma quadrática, com degraus a cada cinco níveis. As metas são acumuladas por soma. O nível 100 encerra os desbloqueios. O jogador continua acumulando XP.

## Correção dos níveis

O servidor e o cliente usam a mesma tabela de 100 marcos. O maior marco menor ou igual ao XP salvo define o nível na fazenda, no caderno, na loja, nas visitas e na lista de amigos. Com 1.000 XP, por exemplo, o jogador está no nível 8 e precisa de mais 4 para chegar ao 9.

A atualização da curva não paga prêmios retroativos. As contas mantêm XP, saldos, terreno, itens e prêmios anteriores. Compras e novas expansões seguem o nível recalculado. Ao alcançar novamente um nível cujo prêmio já consta no histórico, não há segundo sorteio nem novo crédito de notas. Os presentes guardados ainda podem ser usados.

Para uma revisão futura, compare o tempo mediano entre níveis e a proporção de quadrados produtivos em cada faixa de cinco níveis. As opções desta comparação são simulações matemáticas.

[Tabela dos 100 níveis](100-requisitos.md#plano-de-100-níveis) · [Cálculo dos preços](economia.md) · [Implementação](../../server/game/levels.go)
