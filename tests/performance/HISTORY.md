# Histórico do benchmark Colheita

[Protocolo e fórmula](README.md) · [Executor](harvest.ts)

## Série 1.0 de 18/12/2026 (horário de Brasília)

Chrome 159.0.8154.110, Windows, Node 26.13.1, compilação de produção local. Cada arquivo contém as cinco rodadas e a data UTC. Quanto maior a pontuação, melhor. A abertura inclui os 150 ms de estabilização do teste. Os bytes são de recursos iniciais descomprimidos.

| Versão                                      | Entrada        | Pontos | Trabalho total (ms) | Abertura percebida (ms) |  Bytes |
| ------------------------------------------- | -------------- | -----: | ------------------: | ----------------------: | -----: |
| [Referência isolada](v1-before.json)        | index-BzkVwnqK |   1745 |                1146 |                     346 | 592808 |
| [Protótipo isolado](v1-after.json)          | index-JiL1-zDu |   1437 |                1392 |                    1712 | 555507 |
| [Referência alternada](v1-paired-base.json) | index-BzkVwnqK |   1428 |                1401 |                     386 | 592808 |
| [Versão final alternada](v1-paired.json)    | index-Bfb-zN0C |   1778 |                1125 |                    1701 | 555942 |

A primeira tentativa isolada perdeu desempenho. A revisão seguinte reduziu as alterações repetidas no HUD e nos atributos da cena e passou a animação da barra para o CSS. As referências isolada e alternada usam a mesma versão do jogo. A diferença entre elas mostra a sensibilidade à carga da máquina. Para estimar a mudança, use as duas últimas linhas, que alternam as versões no mesmo navegador.

### Resultado alternado

| Cenário        | Mediana anterior (ms) | Mediana final (ms) | Variação de trabalho |
| -------------- | --------------------: | -----------------: | -------------------: |
| Abertura       |                   176 |                231 |                31,3% |
| Repouso        |                    43 |                 35 |               -18,6% |
| Caminhada      |                   280 |                171 |               -38,9% |
| Zoom           |                   186 |                175 |                -5,9% |
| Fichas         |                    95 |                 83 |               -12,6% |
| Loja e caderno |                   371 |                257 |               -30,7% |
| Colheitas      |                   250 |                173 |               -30,8% |

A pontuação variou 24,5%. O tempo de trabalho variou -19,7% no conjunto e -27,0% após a abertura. O volume inicial variou -6,2%. A diferença no tempo percebido de abertura foi de 1315 ms, incluindo o segundo mínimo de exibição solicitado.

A carga inicial ainda inclui regras, catálogo e elementos necessários à partida. As imagens das ofertas só são desenhadas ao aparecerem. O custo da primeira abertura de cada painel entra na respectiva etapa do teste. Não extrapolar esses resultados locais para todas as máquinas ou redes.

## Coleta, animais e pomar em 22/12/2026

Chrome 159.0.8154.113, Windows e Node 26.13.1. Cinco pares alternados no mesmo navegador. A referência foi compilada antes das alterações locais da fazenda sobre `15280b3`. A versão revisada inclui a validação de cores RGB no servidor e quatro descrições novas no catálogo. Os valores da economia foram mantidos.

| Versão                                  | Pontos | Trabalho total (ms) | Abertura percebida (ms) |  Bytes |
| --------------------------------------- | -----: | ------------------: | ----------------------: | -----: |
| [Referência](v1-art-20261222-base.json) |   1757 |                1138 |                    1677 | 560640 |
| [Revisão](v1-art-20261222.json)         |   1695 |                1180 |                    1674 | 568429 |

A pontuação caiu 3,5% e o trabalho total aumentou 3,7%. A caminhada passou de 192 para 211 ms, a loja de 281 para 304 ms e a colheita de 170 para 193 ms. Os recursos iniciais cresceram 1,4%. A diferença de 3 ms na abertura ficou dentro da variação entre rodadas.

### Desenho dos animais

O roteiro da fazenda inicial não mede um rebanho em movimento. Em um ensaio separado, o Chrome desenhou 100 quadros das dez variantes de bovinos, equinos e suínos em uma grade de 5 × 2, com células de 100 × 100 pixels. O Canvas usou `willReadFrequently` e uma leitura de um pixel por quadro. Depois de um aquecimento por versão, foram medidos sete pares em ordem alternada com as mesmas poses temporais. Os valores abaixo representam milissegundos por mil desenhos.

| Desenho  | Rodadas                                               | Mediana |
| -------- | ----------------------------------------------------- | ------: |
| Original | 225,8 · 208,9 · 225,5 · 210,5 · 217,0 · 232,4 · 229,0 |   225,5 |
| Revisado | 173,6 · 160,7 · 146,8 · 165,2 · 152,5 · 149,2 · 184,2 |   160,7 |

O tempo mediano diminuiu 28,7% com as texturas já em memória. A medição abrange apenas o desenho em Canvas. A primeira geração das texturas e o restante da cena ficam fora desse ensaio.

## Música, atalhos e veículos em 22/12/2026

[Ensaio isolado](v1-music-20261222.json) em cinco rodadas com Chrome 159.0.8154.113, Windows e Node 26.13.1. A entrada index-Bx-0dQRT marcou 2.068 pontos, com 967 ms de trabalho total, mediana de abertura de 1.651 ms e 575.904 bytes iniciais. A trilha estava desativada, como em qualquer conta nova. O ensaio não mede o custo da decodificação do áudio nem representa um rebanho ativo. Não houve referência alternada nesta execução.

## Personagem em 22/12/2026

[Ensaio local](v1-farmer-20261222.json) em cinco rodadas com Chrome 159.0.8154.113, Windows e Node 26.13.1. A compilação completa index-CJ5FMiVQ marcou 789 pontos, com 2.534 ms de trabalho total, mediana de abertura de 1.400 ms e 575.432 bytes iniciais. A versão publicada apenas com o personagem e a coleta usa outra compilação.

Em relação ao ensaio de música, a pontuação caiu 61,8% e o trabalho aumentou 162,0%. A abertura percebida caiu 251 ms. O aumento do trabalho atingiu todas as etapas, inclusive o repouso. As medições do jogo completo foram independentes, sem alternância.

Em uma verificação separada do desenho da caminhada, o Chrome alternou a ordem entre a versão do Git e a nova em sete pares após aquecimento. Cada rodada desenhou mil quadros em Canvas 2D com leitura de um pixel a cada vinte quadros. Tempos em milissegundos.

| Desenho  | Rodadas                                 | Mediana |
| -------- | --------------------------------------- | ------: |
| Original | 108 · 249 · 441 · 373 · 187 · 358 · 179 |     249 |
| Revisado | 551 · 156 · 255 · 158 · 259 · 159 · 317 |     255 |

A dispersão impede atribuir ao desenho a diferença observada no jogo completo.

## Gestos e rotação em 22/12/2026

[Ensaio local de cinco rodadas](v1-rotation-20261222.json) no Chrome 159.0.8154.113. A versão com gestos e novas vistas marcou 1.487 pontos e 1.345 ms de trabalho total. A mediana de abertura foi de 1.689 ms e a de tamanho inicial foi de 588.775 bytes. Em relação ao ensaio anterior do personagem, a pontuação subiu 88,5% e o trabalho caiu 46,9%. A abertura demorou 289 ms a mais e o tamanho aumentou 13.343 bytes. As execuções foram independentes, sem referência alternada. O roteiro não mede a rotação de todas as peças em sequência.

## Moinho e construções em 22/12/2026

[Ensaio de cinco rodadas](v1-mill-20261222.json) no Chrome 159.0.8154.113. A versão com o estábulo inicial de dois quadrados marcou 1.832 pontos, com 1.092 ms de trabalho total, mediana de abertura de 1.677 ms e 590.940 bytes iniciais. A pontuação subiu 23,2% e o trabalho caiu 18,8% em relação ao ensaio anterior. As execuções foram independentes. A conta nova não possui moinho, portanto o resultado não mede o custo da hélice em movimento. O teste de navegador com moinho verifica o giro e a pausa com movimento reduzido.

## Horta brasileira em 22/12/2026

[Cinco rodadas no Chrome 159.0.8154.113](v1-horta-20261222.json) com 36 sementes e 73 ofertas. A pontuação foi de 1.319 pontos e o trabalho total chegou a 1.516 ms. Em relação ao ensaio do moinho, o trabalho subiu 38,8% e a pontuação caiu 28%. A abertura mediana passou de 1.677 para 1.645 ms e a transferência inicial aumentou 14.186 bytes, chegando a 605.126 bytes. A etapa da feira passou de 249 para 325 ms. As medições foram independentes e o catálogo mudou. O resultado não isola o custo dos desenhos. A conta nova mostra a cenoura, mas não tem canteiros maduros das dez novas espécies.

## Interface, fichas e texturas de 24/12/2026

Chrome 159.0.8154.113 em Windows, Node 26.13.1 no executor e compilação de produção local. Cinco pares alternados no mesmo equipamento, com as mesmas 78 ofertas. A comparação usa a imagem local anterior às [20 mudanças de interface](../../docs/development/revisao-interface.md).

| Versão                                   | Entrada           | Pontos | Trabalho total (ms) | Abertura percebida (ms) |   Bytes |
| ---------------------------------------- | ----------------- | -----: | ------------------: | ----------------------: | ------: |
| [Antes](v1-20261224-interface-base.json) | index-CdwP_gS0.js |  1.815 |               1.102 |                   1.667 | 627.378 |
| [Depois](v1-20261224-interface.json)     | index-DX6tMiwv.js |  1.847 |               1.083 |                   1.677 | 635.565 |

A pontuação subiu 1,8% e o trabalho ativo caiu 1,7%. O zoom passou de 176 para 168 ms. As medianas de fichas (93 ms), loja (285 ms) e trabalho na lavoura (179 ms) permaneceram iguais. A abertura mediana demorou 10 ms a mais e o conteúdo inicial descomprimido aumentou 8.187 bytes (1,3%).

A primeira abertura da referência levou 2.373 ms e foi mantida. A dispersão entre rodadas impede concluir que o jogo ficou mais rápido. O roteiro não mede o tempo que um jogador leva para localizar uma oferta, navegar na lista de amigos ou comparar culturas.
