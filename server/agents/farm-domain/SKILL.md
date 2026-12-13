---
name: farm-domain
description: Orienta regras, estado persistido e testes de domínio da fazenda em Go.
---

# Regras da fazenda

## Domínio

O pacote `farm` em `server/game` coordena as mudanças de estado do jogador. Mantenha sua suíte executável com `go test -count=1 ./game/...` em `server/`, no módulo `terreno/farm/server`, sem rede, banco ou navegador. Receba o instante de referência como argumento. Use os tipos de erro e os geradores de identificadores compartilhados da plataforma.

Separe os cálculos por assunto. Em `farming`, mantenha prazos e estágios. Use `economy` para bônus, `progression` para XP e probabilidades, `inventory` para consumo de estoque, `production` para ciclos de animais e árvores, `machines` para áreas de trabalho e `terrain` para limites e expansão. Cada subpacote recebe só os dados necessários e pode ser usado sem importar o pacote pai.

Go exige que os métodos de um tipo sejam declarados no pacote que o define. Mantenha os métodos de `Farm` e `Plot` no pacote principal do domínio quando precisarem coordenar várias regras. Ao extrair um cálculo, passe valores e devolva o resultado para o agregado aplicar. Evite ciclos de importação e cópias do modelo de estado.

Faça a validação completa antes de debitar, remover itens ou alterar o terreno. Confira capacidade, ocupação, nível, moeda, estoque e prazos conforme a operação. Uma rejeição conserva o estado. Um comando bem-sucedido incrementa a versão uma vez. Compartilhe o cálculo de colheita entre ações manuais e máquinas.

## Catálogo e compatibilidade

Confira `shared/catalogs/items.json`, a economia, os ciclos e as projeções de `catalog.go` em conjunto. Use IDs estáveis para preservar cultivos, objetos e recibos antigos. Mantenha os nomes internos em inglês e use tags JSON explícitas para as chaves existentes. Valide como uma conta antiga recupera seu progresso quando uma oferta sai da loja.

## Testes

Coloque o teste de cada regra junto ao arquivo correspondente. Inclua limites temporais, estado antes e depois da rejeição, saldo exato e comportamento de estoque. Na integração com a plataforma, cubra reenvio, concorrência, recuperação da sessão e persistência após reabrir o banco. Mantenha os cenários SQL no pacote do servidor.
