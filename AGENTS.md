# Minha Roça, Minha Vida

Leia também o AGENTS.md da área alterada. Use inglês simples no código, português nos comentários e português brasileiro nos textos ao jogador. Preserve os nomes serializados e os identificadores persistidos.

Mantenha as regras e os testes Go em `server/game/`, o acesso ao PostgreSQL em `server/storage/` e as projeções para a rede em `server/network/`. Registre as migrações em ordem no servidor do Terreno Games. A plataforma fornece sessão, servidor HTTP, componentes compartilhados e compilação integrada.

O cliente fica em `client/src/`. Siga `client/AGENTS.md`. Centralize dados de catálogo, contratos e validações em `shared/`. Use `assets/` para arquivos do jogo e `docs/art/` para referências e exportações. Consulte [a organização do projeto](docs/architecture/README.md) ao mover módulos.

Execute `npm test` e `go test ./...` na raiz do jogo. Para validar a integração, siga o [guia da plataforma](../Terreno%20Games/documentacao/integracao.md). Não copie o projeto para dentro da plataforma.
