---

name: farm-client-code
description: Orienta estrutura do motor, ciclo de vida da partida, contratos com o servidor e testes do cliente da fazenda.
---

# Código do cliente

- `client/src/core/session.ts` coordena o carregamento inicial, a conexão e a saída da tela. `client/src/ui/screens/index.ts` monta a partida. Ao sair, remova ouvintes, animações, temporizadores e recursos de áudio criados pela partida.
- Coloque tipos e modelos em `client/src/entities/`. `client/src/engine/` coordena a cena e as estações. Em `client/src/systems/`, use `farming/` para cultivo e máquinas, `inventory/` para o catálogo, `navigation/` para trajetos, `construction/` para expansão e `interaction/` para ações e fila.

## Cena e controles

- Mantenha [engine/scene.ts](../../../client/src/engine/scene.ts) como ponto de montagem e coordenação da cena. Ao desmontar, libere a fila, os frames pendentes, os ouvintes e o observador de tamanho.
- Coloque gestos, teclado e ponteiro em [scene/input.ts](../../../client/src/engine/scene/input.ts). Mantenha o enquadramento e o zoom em [FarmCamera](../../../client/src/rendering/camera/farm-camera.ts).
- Coloque o desenho e o cache dos quadros em [renderer.ts](../../../client/src/rendering/scene/renderer.ts). Os alvos de teclado e os rótulos para leitores de tela ficam em [farm-targets.ts](../../../client/src/ui/components/farm-targets.ts).
- Altere a fila em [orders.ts](../../../client/src/systems/interaction/orders.ts). Preserve a confirmação do servidor e o descarte de ordens cujo alvo mudou.

## Contratos e linguagem

Escreva módulos, identificadores e novos nomes técnicos em inglês simples. Use português nos comentários e textos ao jogador. Preserve os identificadores já gravados, campos JSON, nomes de culturas do catálogo e chaves de armazenamento local ao renomear símbolos.

Use os dados recebidos do servidor para saldos, experiência, estoque e prazos. A prévia de uma ação pode ser desenhada imediatamente. Só avance a fila após a confirmação do comando. Ao testar reconexão, confira o estado recuperado em duas abas e o isolamento de visitas.

## Recursos e validação

- Para comparar mudanças de renderização ou carregamento use o [benchmark Colheita](../../../tests/performance/README.md). Preserve as medições anteriores e registre resultados, inclusive regressões, no [histórico](../../../tests/performance/HISTORY.md).
- Mantenha módulos opcionais fora da entrada da partida. Compartilhe os componentes pequenos diretamente para evitar carregar uma tela inteira por uma dependência indireta. Vincule os observadores ao ciclo de vida do painel.

Use `client/` como diretório de trabalho para npm e Biome. Rode `npm test` para verificar navegação, integração com o catálogo e desempenho. Para validar a montagem no portal, execute `npm run check`, `npm run build` e `npm run test:e2e` em `Terreno Games/apps/frontend/`.
