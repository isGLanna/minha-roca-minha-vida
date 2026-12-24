# Desempenho da fazenda em 18/12/2026

## Onde a interface gasta tempo

Chrome 159.0.8154.107 em modo headless, V8 15.9.128.73, 1366 × 768, escala 1, sem limitação artificial de CPU. Cliente Vite de produção `index-BzkVwnqK.js` e `session-C8Mh_Esc.js`, conta nova por rodada, 12 canteiros. Servidor Go e PostgreSQL 19 locais em Docker. Nenhuma carga enviada à AWS.

Cada linha registra três rodadas, em milissegundos de trabalho da thread principal (CDP Performance, TaskDuration). As participações usam a soma dos 5.215 ms ativos. Tempos de espera, CPU de outras threads e duração do servidor não entram nesse denominador. As ações têm frequências escolhidas para o teste. Uma sessão com a loja fechada dará mais peso à movimentação.

| Cenário por rodada | Rodadas em ms | Média ativa | Média decorrida | Participação |
|---|---|---:|---:|---:|
| Abrir loja, alternar animais, árvores, insumos e sementes e abrir caderno, duas vezes | 464 / 398 / 575 | 479 | 1.109 | 27,56% |
| Oito comandos de direção espaçados em 325 ms | 350 / 340 / 266 | 319 | 2.685 | 18,33% |
| Duas colheitas em fila, incluindo caminhada e animação | 296 / 250 / 374 | 307 | 2.168 | 17,64% |
| Abrir a fazenda até sincronizar e aguardar 450 ms | 372 / 220 / 181 | 258 | 1.069 | 14,82% |
| 16 eventos de zoom alternado | 210 / 211 / 211 | 211 | 2.198 | 12,12% |
| Abrir e fechar oito cards de planta | 107 / 112 / 122 | 114 | 457 | 6,54% |
| Repouso durante cerca de três segundos | 56 / 54 / 46 | 52 | 3.060 | 2,99% |

A loja e o caderno consumiram em média 158 ms de layout e recálculo de estilos por rodada. Houve quatro tarefas longas de 62 a 93 ms nessa etapa. A primeira carga teve duração atípica e a automação adiciona sobrecarga. Para comparar versões, repetir o roteiro com o mesmo navegador e separar a primeira carga das demais.

## Onde investigar no código

Três outras rodadas usaram CDP Profiler a cada 400 µs e mapas de código-fonte gerados separadamente. Cada amostra foi atribuída uma vez ao quadro mais próximo dos dois pacotes da aplicação, inclusive quando a função invocada era nativa. Das 5.310 amostras atribuídas, os cinco arquivos abaixo somaram 62,35%. Amostras ociosas ou sem origem mapeável ficaram fora. As porcentagens desta tabela estimam a distribuição do trabalho no código e não devem ser somadas às da tabela de cenários.

| Arquivo | Amostras | Parcela | Ação sugerida |
|---|---:|---:|---|
| [renderer.ts](../../client/src/rendering/scene/renderer.ts#L148) | 1.092 | 20,56% | Em paint, atualizar atributos DOM apenas quando mudarem e separar camadas estáticas das móveis sem perder a ordem de profundidade. O fundo já possui cache. |
| [market.ts](../../client/src/ui/screens/market.ts#L91) | 678 | 12,77% | Em select, agrupar mudanças de visibilidade e de aria-pressed antes de ler dimensões. Medir após layout e limitar a montagem de ofertas invisíveis. |
| [world.ts](../../client/src/rendering/camera/world.ts#L122) | 669 | 12,60% | Reutilizar os desenhos de objetos e formas repetidas em diferentes quadros. |
| [soil.ts](../../client/src/rendering/environment/soil.ts#L42) | 541 | 10,19% | Testar cache dos sulcos e detalhes que permanecem iguais durante a caminhada. |
| [creek.ts](../../client/src/rendering/environment/creek.ts#L23) | 331 | 6,23% | Reutilizar pedras e vegetação durante o zoom e redesenhar ao estabilizar a escala. |

Loja e desenho de mundo ficaram praticamente empatados. O perfil não distingue com segurança diferenças de poucos décimos de ponto.

## Servidor e persistência

Três rodadas com 25 aquecimentos por operação, sem concorrência. Foram 600 leituras e 600 compras de adubo por rodada pelo método [Farm](../../server/integration/platform/farm_store.go), com comandos únicos e PostgreSQL descartável. A compra inclui sessão, bloqueio, recibo, aplicação, gravação e confirmação. Cada microteste isolado executou 5.000 operações por rodada.

| Medida | Média das três médias | Intervalo do p95 entre rodadas |
|---|---:|---:|
| Compra persistida | 3,256 ms | 3,90–4,68 ms |
| Leitura da fazenda | 0,404 ms | 0,50–0,54 ms |
| Decodificar JSON da fazenda | 47,8 µs | 57,0–97,9 µs |
| Codificar JSON da fazenda | 18,4 µs | 26,4–32,9 µs |
| Aplicar compra em memória | 0,76 µs | 0,94–1,22 µs |

O custo da compra está em grande parte fora da regra em memória. O teste não separou cada consulta do custo de comunicação e commit. Preservar transações e idempotência. Se houver demora em produção, medir por etapa e registrar esperas por bloqueio antes de mudar SQL. Seis confirmações de colheita no WebSocket local levaram 8, 9, 15, 23, 28 e 57 ms entre envio e resposta observados pelo Playwright. Essa latência inclui agendamento e processamento do cliente.

## V8, Canvas e WebAssembly

O navegador testado usa [V8](https://v8.dev/) para executar o JavaScript compilado do TypeScript. O jogo desenha com Canvas 2D. O backend Go roda como binário nativo. Não há módulo Wasm no cliente analisado. [WebAssembly](https://developer.mozilla.org/en-US/docs/WebAssembly/Guides/Concepts) também roda no V8 e pode receber funções de cálculo intensivo. A migração não elimina custos de layout, pintura ou comunicação com o servidor.

O teste de [navegação](../../tests/performance/navigation.test.ts) em Node 26.13.1 mediu 1,69 ms por rota em 30 travessias diagonais de uma grade 64 × 64 vazia. Não representa um mapa cheio de obstáculos. Antes de migrar, testar rotas simultâneas, fazendas densas, aparelhos móveis e visitas concorrentes. Só comparar um núcleo em Wasm ou Worker se o cálculo aparecer entre os custos dominantes, incluindo transferência de dados e inicialização na comparação.

## Experimento de cache no cliente

Uma compilação temporária alternou o desenho vetorial original com o reaproveitamento de um canvas de 320 × 168 por combinação de estação, canteiro, preparo, adubação e destaque. Cinco caminhadas por grupo na mesma aba, oito comandos por caminhada, cerca de 2,67 s cada.

| Modo | Trabalho da thread principal (ms) | Script (ms) | Média de chamadas de animação |
|---|---|---|---:|
| Original | 284, 243, 288, 272, 308 | 165, 134, 147, 144, 157 | 161,8 |
| Com cache | 254, 264, 274, 256, 259 | 127, 120, 127, 116, 118 | 161,0 |

O tempo médio de script caiu de 149,4 para 121,6 ms (18,6%) e o de tarefas de 279,0 para 261,4 ms (6,3%). A cadência de requestAnimationFrame permaneceu próxima de 60 Hz nos dois grupos. A variação do tempo total entre rodadas se sobrepõe. Este teste pequeno indica economia de processamento, sem demonstrar aumento de FPS.

O protótipo não foi incorporado ao jogo. Uma textura RGBA de 320 × 168 ocupa cerca de 210 KiB antes de custos extras. Limitar as entradas a canteiros visíveis, descartar versões antigas e comparar a nitidez em diferentes escalas, estações e densidades de tela antes de adotar. Uma alternativa de menor memória é guardar apenas as bases compartilhadas e sobrepor os detalhes individuais.
