# Integração da fazenda com o Terreno Games

O executável do Terreno Games chama a função `Setup` deste pacote. Ela registra rotas de cultivo, visitas e pagamentos, provisiona a fazenda inicial e encerra conexões quando a sessão é revogada.

Mantenha o domínio em `server/game/` e o acesso ao estado agrícola em `server/storage/`. A plataforma controla identidade, sessões, catálogo e publicação dos jogos.

O registro em `migrations.go` preserva a sequência histórica do banco compartilhado. A primeira versão combina as tabelas de conta da plataforma com as tabelas iniciais da fazenda. A versão 15 inclui o registro do jogo no catálogo.

Execute `go test ./integration/platform` em `server/` para verificar a extensão. Com `ROCA_TEST_DATABASE_URL` configurado para um PostgreSQL de teste, a suíte também exercita criação e migração de fazendas, visitas e pagamentos.
