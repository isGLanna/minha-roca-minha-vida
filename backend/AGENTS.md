# Regras da fazenda

## Domínio

Organize os arquivos por regra, como cultivo, máquinas, inventário e níveis. Mantenha o pacote testável com `go test -count=1 ./farm/backend` sem rede, banco ou navegador. Receba o instante de referência como argumento. Use os tipos de erro e os geradores de identificadores compartilhados da plataforma.

Faça a validação completa antes de debitar, remover itens ou alterar o terreno. Confira capacidade, ocupação, nível, moeda, estoque e prazos conforme a operação. Uma rejeição conserva o estado. Um comando bem-sucedido incrementa a versão uma vez. Compartilhe o cálculo de colheita entre ações manuais e máquinas.

## Catálogo e compatibilidade

Confira `catalogo/itens.json`, a economia, os ciclos e as projeções de `catalog.go` em conjunto. Use IDs estáveis para preservar cultivos, objetos e recibos antigos. Mantenha os nomes internos em inglês e use tags JSON explícitas para as chaves existentes. Valide como uma conta antiga recupera seu progresso quando uma oferta sai da loja.

## Testes

Coloque o teste de cada regra junto ao arquivo correspondente. Inclua limites temporais, estado antes e depois da rejeição, saldo exato e comportamento de estoque. Na integração com a plataforma, cubra reenvio, concorrência, recuperação da sessão e persistência após reabrir o banco. Mantenha os cenários SQL no pacote do servidor.
