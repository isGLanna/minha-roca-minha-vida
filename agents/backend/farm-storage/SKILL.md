---
name: farm-storage
description: Orienta transações, migrações PostgreSQL e compatibilidade dos dados agrícolas.
---

# Persistência da fazenda

Receba o contexto e a transação de quem coordena o comando. As operações em `farm.go` devem participar da mesma transação que reservou o recibo do jogador. Devolva erros ao chamador para que ele possa reverter a operação inteira. Evite abrir conexões ou confirmar transações dentro dessas funções.

Ao adicionar um campo persistido, confira juntos `Columns`, `Destinations`, `Insert` e `Save`. A ordem dos destinos precisa acompanhar a ordem das colunas. Cubra a leitura de contas existentes, a criação de uma nova fazenda e a recuperação dos dados após fechar a conexão.

Adicione SQL agrícola em `migrations/`, incorpore o arquivo em `schema.go` e registre a etapa no servidor da plataforma respeitando a numeração global. Preserve as migrações aplicadas. Se a transformação exigir uma regra em Go, mantenha a leitura e a gravação em `migration.go` e delegue ao domínio a transformação do estado.
