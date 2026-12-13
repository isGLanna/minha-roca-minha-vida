---
name: farm-client-code
description: Orienta estrutura do motor, ciclo de vida da partida, contratos com o servidor e testes do cliente da fazenda.
---

# Código do cliente

- `client/src/core/session.ts` coordena o carregamento inicial, a conexão e a saída da tela. `client/src/ui/screens/index.ts` monta a partida. Ao sair, remova ouvintes, animações, temporizadores e recursos de áudio criados pela partida.
- Coloque tipos e modelos em `src/entities/`. `src/engine/` coordena a cena e as estações. Em `src/systems/`, use `farming/` para cultivo e máquinas, `inventory/` para o catálogo, `navigation/` para trajetos, `construction/` para expansão e `interaction/` para ações e fila.

## Contratos e linguagem

Escreva módulos, identificadores e novos nomes técnicos em inglês simples. Use português nos comentários e textos ao jogador. Preserve os identificadores já gravados, campos JSON, nomes de culturas do catálogo e chaves de armazenamento local ao renomear símbolos.

Use os dados recebidos do servidor para saldos, experiência, estoque e prazos. A prévia de uma ação pode ser desenhada imediatamente. Só avance a fila após a confirmação do comando. Ao testar reconexão, confira o estado recuperado em duas abas e o isolamento de visitas.

## Recursos e validação

Use `client/` como diretório de trabalho para npm e Biome. Rode `npm test` para verificar navegação, integração com o catálogo e desempenho. Para validar a montagem no portal, execute `npm run check`, `npm run build` e `npm run test:e2e` em `Terreno Games/apps/frontend/`.
