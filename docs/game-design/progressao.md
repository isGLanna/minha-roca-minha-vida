# Progressão por capacidade da fazenda

O jogo usa **4 XP por quadrado adicional disponível** no custo de cada passagem. A primeira passagem exige 50 XP e a segunda, 60 XP. A partir do nível 5, uma fazenda pode ganhar mais 16 espaços com a primeira expansão. O custo de passar do nível 5 para o 6 sobe de 98 para 162 XP. A escolha de comprar ou adiar uma expansão não afeta a meta.

## Comparação de alternativas

XP acumulado para entrar em cada nível, considerando todos os avanços anteriores.

| Nível | Sem expansão | 64 XP por expansão | 4 XP por quadrado (ativa) | 6 XP por quadrado |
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
2. **4 XP por quadrado adicional.** A opção adotada acompanha a área disponível. O ganho de quatro pontos equivale a uma colheita de mirtilo por novo espaço. A meta inclui o potencial de produção sem exigir que o jogador cultive todo o terreno.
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
