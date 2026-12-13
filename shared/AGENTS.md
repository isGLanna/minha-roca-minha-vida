# Catálogos, contratos e validação

- Em `catalogs/items.json`, preserve os IDs das ofertas gravadas. Confira moeda, preço, nível, quantidade por pacote, ciclo e recompensa com as regras do domínio. Atualize as referências do exportador de arte ao mover o arquivo.
- Em `contracts/`, mantenha as estruturas trocadas entre cliente e servidor. Prefira nomes Go em inglês e tags JSON explícitas. A ordem de serialização dos campos de comando afeta o resumo usado nos recibos. Antes de alterá-la, verifique o reenvio de um comando registrado pela versão anterior.
- Em `schemas/`, valide o formato e as opções aceitas para os dados de entrada. Teste valores ausentes em cadastros antigos e valores inválidos. Deixe decisões de saldo, disponibilidade e nível no domínio da fazenda.

Ao modificar uma mensagem, confira a leitura no cliente, a projeção de visita em `server/network/` e a integração na plataforma. A visita recebe somente os campos explicitamente públicos.
