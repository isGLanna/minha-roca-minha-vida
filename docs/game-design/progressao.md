# Progressão por capacidade da fazenda

O jogo usa **4 XP por quadrado adicional disponível** no custo de cada passagem. As quatro primeiras passagens ficam iguais. A partir do nível 5, uma fazenda pode ganhar mais 16 espaços com a primeira expansão. O custo de passar do nível 5 para o 6 sobe de 147 para 211 XP. A escolha de comprar ou adiar uma expansão não afeta a meta.

## Comparação de alternativas

XP acumulado para entrar em cada nível, considerando todos os avanços anteriores.

| Nível | Anterior | 64 XP por expansão | 4 XP por quadrado (ativa) | 6 XP por quadrado |
|---:|---:|---:|---:|---:|
| 2 | 75 | 75 | 75 | 75 |
| 5 | 399 | 399 | 399 | 399 |
| 6 | 546 | 610 | 610 | 642 |
| 7 | 714 | 842 | 842 | 906 |
| 8 | 906 | 1.098 | 1.098 | 1.194 |
| 10 | 1.365 | 1.685 | 1.685 | 1.845 |
| 20 | 5.565 | 7.485 | 7.725 | 8.805 |
| 30 | 14.040 | 18.840 | 19.880 | 22.800 |
| 50 | 49.815 | 64.215 | 69.815 | 79.815 |
| 60 | 80.115 | 101.235 | 111.235 | 126.795 |
| 75 | 145.299 | 178.899 | 199.059 | 225.939 |
| 100 | 319.065 | 379.865 | 429.065 | 484.065 |

1. **64 XP por expansão liberada.** É a opção mais leve. Cada expansão aumenta o custo da passagem pelo mesmo valor, embora as fileiras comportem mais plantas à medida que o terreno cresce.
2. **4 XP por quadrado adicional.** A opção adotada acompanha a área disponível. O ganho de quatro pontos equivale a uma colheita de mirtilo por novo espaço. A meta inclui o potencial de produção sem exigir que o jogador cultive todo o terreno.
3. **6 XP por quadrado adicional.** Exige 50% a mais apenas na parcela de expansão. Pode fazer sentido se a mecanização e as colheitas curtas acelerarem demais os níveis finais. Pesa mais para quem prefere um pomar e culturas longas.

## Cálculo da passagem

Para sair do nível L, use i = L − 1 e n = ⌊L ÷ 5⌋. Calcule a área de referência alternando duas fileiras de um lado e duas do outro. A direção real escolhida pelo jogador permanece livre.

- Base = 3 × (25 + 5i + ⌊i² ÷ 4⌋)
- Área = (8 + 2⌊n ÷ 2⌋) × (8 + 2⌈n ÷ 2⌉)
- Custo em XP = base + 4 × (área − 64)

O custo por passagem cresce de forma quadrática, com degraus a cada cinco níveis. As metas são acumuladas por soma. O nível 100 encerra os desbloqueios. O jogador continua acumulando XP.

## Correção dos níveis

O servidor e o cliente usam a mesma tabela de 100 marcos. O maior marco menor ou igual ao XP salvo define o nível na fazenda, no caderno, na loja, nas visitas e na lista de amigos. Com 1.000 XP, por exemplo, o jogador está no nível 7 e precisa de mais 98 para chegar ao 8.

As contas mantêm XP, saldos, terreno, itens e prêmios anteriores. Compras e novas expansões seguem o nível recalculado. Ao alcançar novamente um nível cujo prêmio já consta no histórico, não há segundo sorteio nem novo crédito de notas. Os presentes guardados ainda podem ser usados.

Para uma revisão futura, compare o tempo mediano entre níveis e a proporção de quadrados produtivos em cada faixa de cinco níveis. As opções desta comparação são simulações matemáticas.

[Tabela dos 100 níveis](100-requisitos.md#plano-de-100-níveis) · [Cálculo dos preços](economia.md) · [Implementação](../../server/game/levels.go)
