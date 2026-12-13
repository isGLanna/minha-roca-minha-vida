# Planejamento de Minha Roça, Minha Vida

Minha Roça, Minha Vida é um jogo de cultivo para navegador. O jogador escolhe o que plantar, prepara novos lotes e decide qual borda ampliar. As culturas têm cinco fases e uma janela de colheita. O portal Terreiro reúne catálogo e conta. Cada pessoa começa com 12 canteiros em um terreno expansível, duas moedas e quatro sementes disponíveis para plantio pago. A loja oferece 48 itens. A gasolina comprada na loja abastece o arador e a colheitadeira.

| Documento | Decisão que ele orienta |
| --- | --- |
| [100 requisitos e 100 níveis](100-requisitos.md) | Quais funções preservar, como conferir a entrega e o que cada nível oferece |
| [Design do jogo e jornadas](design-do-jogo.md) | O que a pessoa faz na primeira visita, na primeira colheita e quando retorna |
| [Economia do cultivo](economia.md) | Como comparar duas moedas, comprar ou consumir sementes e conferir tempo, XP e saldos ao fim de uma sessão |
| [Plano de produção](plano-de-producao.md) | Em que ordem construir e validar cada incremento, quais frentes podem trabalhar juntas e quando liberar uma versão |
| [Pesquisa sobre Mini Fazenda](../development/referencia-mini-fazenda/README.md) | Quais padrões de jogo aparecem nas fontes, quais têm confirmação parcial e como aproveitá-los |
| [Direção de arte](../art/README.md) | Como manter personagens, edifícios e controles legíveis na identidade visual do novo jogo |

## Escopo por marco

| Marco | Conteúdo | Evidência de conclusão |
| --- | --- | --- |
| Corte jogável local | Conta, caminhada, 12 lotes iniciais, expansão pela esquerda e direita inferiores, pá, adubo, 25 culturas, mecanização, loja, inventário, presentes de nível, dois saldos, XP, visitas cooperativas e sincronização entre abas | A conta prepara terreno, cultiva, colhe ou limpa e recupera os novos limites, objetos e lotes ao entrar novamente |
| Pagamentos integrados, ativação por ambiente | Checkout em BRL e crédito por webhook no PostgreSQL | O ensaio em sandbox deve confirmar o valor, o crédito único, a conciliação após reconexão e o cancelamento. [Guia de ativação](https://github.com/isGLanna/terreno-game/blob/main/docs/tecnica/pagamentos.md) |
| Piloto operável, planejado | Instalação com HTTPS, cópia e restauração do banco, observação de erros, recuperação de conta e teste de uso em aparelhos reais | Equipe consegue restaurar o piloto e explicar ou corrigir uma falha observada |
| Primeira expansão de fazenda, proposta | Encomendas e uma nova interação em um edifício, após medir a repetição do ciclo existente | Uma pessoa reconhece o prédio, entende o pedido e recebe cada recompensa uma vez |
| Evolução do catálogo, condicional | Outro jogo com entrada própria e progresso isolado | Ambos usam a mesma conta e cada jogo retoma seu próprio estado |

O corte jogável fixa as regras documentadas a seguir. Os marcos posteriores têm critérios de entrada e saída no plano de produção. O prazo de lançamento e o número pretendido de jogadores simultâneos continuam em aberto.
