# Organização do jogo

A plataforma carrega a partida por `client/src/core/session.ts`. Esse módulo liga o cliente à sessão da plataforma e controla a entrada e a saída do jogo.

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

## Abertura, camadas e recursos sob demanda

A página da plataforma importa a [abertura](../../client/src/ui/screens/loading.ts) em paralelo com a sessão. A barra dura pelo menos um segundo a partir do primeiro quadro. A animação é uma indicação de preparação, sem estimativa de bytes transferidos. Aguarda a montagem do jogo e, para a conexão iniciada com uma conta, o primeiro estado do servidor. Após oito segundos de espera pelo socket, o jogador pode acompanhar a reconexão no HUD. A troca de rota cancela a abertura.

O [motor](../../client/src/engine/scene.ts) controla a simulação visual. O [renderizador](../../client/src/rendering/scene/renderer.ts) mantém o fundo separado das entidades ordenadas por profundidade. Cada cena possui um [cache de texturas](../../client/src/rendering/scene/tile-cache.ts) limitado a 48 entradas de 320 × 168. A chave do solo considera a identidade visual do canteiro, preparo, adubação e destaque. A do piso usa a semente que define a disposição das pedras. A estação invalida o conjunto. Plantas, animais e personagens continuam independentes. A rota mantém sua geometria enquanto o próximo passo permanece o mesmo.

Os [painéis](../../client/src/ui/components/panels.ts) coordenam importações sob demanda e descartam pedidos superados por outro clique ou pela saída da partida. O módulo que abre o painel deve observar seu ciclo de vida. Use o sinal do painel para desconectar observadores ao fechar. O catálogo é necessário para as regras iniciais de nível e pode ser consultado antes da abertura da loja.

## Verificação

Para mudanças de desempenho, siga o [protocolo Colheita 1.0](../../tests/performance/README.md) e registre as duas versões no [histórico](../../tests/performance/HISTORY.md).

Em `client/`, execute `npm test` para navegação do cliente, integração com o catálogo e medição de trajetos. Essa pasta reúne o [manifesto npm](../../client/package.json) e a [configuração do Biome](../../client/biome.json).

Execute `go test ./...` separadamente em [server/](../../server/go.mod) e [shared/](../../shared/go.mod). O módulo `terreno/farm/server` usa contratos e dados de `terreno/farm/shared` e os utilitários da plataforma em `terreno/apps/backend`. Mantenha os testes unitários Go junto ao pacote que exercitam.

Em `Terreno Games/apps/frontend/`, execute `npm run check`, `npm test`, `npm run build` e `npm run test:e2e`. O Playwright usa os cenários de `tests/e2e/` do jogo e a configuração da plataforma. Consulte o [guia integrado](../../../Terreno%20Games/documentacao/integracao.md) para o ambiente de banco e navegador.
