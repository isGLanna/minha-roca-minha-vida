# Minha Roça, Minha Vida

Leia também o AGENTS.md da área alterada. Use inglês simples no código, português nos comentários e português brasileiro nos textos ao jogador. Preserve os nomes serializados e os identificadores persistidos.

Mantenha as regras e os testes Go em `server/game/`, o acesso ao PostgreSQL em `server/storage/` e as projeções para a rede em `server/network/`. Registre as migrações em ordem no servidor do Terreno Games. A plataforma fornece sessão, servidor HTTP, componentes compartilhados e compilação integrada.

O cliente fica em `client/src/`. Consulte os índices de agentes do [cliente](client/agents/AGENTS.md) e do [servidor](server/agents/AGENTS.md). Centralize dados de catálogo, contratos e validações em `shared/`. Use `assets/` para arquivos do jogo e `docs/art/` para referências e exportações. Consulte [a organização do projeto](docs/architecture/README.md) ao mover módulos.

Execute `npm test` em `client/`, onde ficam o manifesto npm e a configuração do Biome. Execute `go test ./...` em `server/` e repita em `shared/`. Os módulos Go são `terreno/farm/server` e `terreno/farm/shared`. Para validar a integração, siga o [guia da plataforma](../Terreno%20Games/documentacao/integracao.md). Não copie o projeto para dentro da plataforma.
