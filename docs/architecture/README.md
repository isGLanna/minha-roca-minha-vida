# Organização do jogo

A plataforma carrega a partida por `client/src/core/session.js`. Esse módulo liga o cliente à sessão da plataforma e controla a entrada e a saída do jogo.

| Diretório | Responsabilidade |
| --- | --- |
| client/src | Motor, sistemas de interação, renderização, áudio, rede e interface |
| server/game | Regras e testes Go por domínio |
| server/storage | Persistência e migrações agrícolas |
| server/network | Dados do jogo expostos pela rede |
| shared | Contratos, validação e catálogo de itens |
| assets | Arquivos consumidos pelo jogo e fontes visuais associadas |
| tools | Geração, exportação e validação de recursos |
| docs | Arquitetura, design do jogo, acervo artístico e material de desenvolvimento |

A simulação confirma as mudanças no servidor. O cliente usa as respostas para atualizar a partida. Preserve os identificadores do catálogo e os campos de rede ao mover tipos.

Os desenhos procedurais ficam em `client/src/rendering/`. Guarde imagens e sons usados diretamente na partida na categoria correspondente de `assets/`. As prévias da [galeria](../art/galeria.html) ficam em documentação. Consulte a [oficina](../art/oficina.md) para regenerá-las.

## Verificação

Em `client/`, execute `npm test` para navegação do cliente, integração com o catálogo e medição de trajetos. Essa pasta reúne o [manifesto npm](../../client/package.json) e a [configuração do Biome](../../client/biome.json).

Execute `go test ./...` separadamente em [server/](../../server/go.mod) e [shared/](../../shared/go.mod). O módulo `terreno/farm/server` usa contratos e dados de `terreno/farm/shared` e os utilitários da plataforma em `terreno/apps/backend`. Mantenha os testes unitários Go junto ao pacote que exercitam.

Em `Terreno Games/apps/frontend/`, execute `npm run check`, `npm test`, `npm run build` e `npm run test:e2e`. O Playwright usa os cenários de `tests/e2e/` do jogo e a configuração da plataforma. Consulte o [guia integrado](../../../Terreno%20Games/documentacao/integracao.md) para o ambiente de banco e navegador.
