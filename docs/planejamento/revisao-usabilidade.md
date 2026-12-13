# Revisão de usabilidade da fazenda

As dez análises abaixo tratam de recursos existentes. A verificação funcional usa contas descartáveis. O roteiro preserva os saldos das contas de jogo.

| Área | Ajuste e modo de conferir |
|---|---|
| Acessibilidade do perfil | O botão anuncia “Personalizar personagem”. Inspecionar o nome na árvore de acessibilidade. |
| Toque | O × guarda a ferramenta sem limpar a fila. Esc interrompe os trabalhos. Conferir a diferença com duas tarefas pendentes. |
| Fila | A lista mantém a rolagem ao receber atualizações. Rolar até o fim de uma fila longa antes de acrescentar outra ação. |
| Loja | Quando o saldo não cobre a compra, o cartão e o nome acessível mostram quanto falta e em qual moeda. |
| Histórico | O registro novo guarda as notas realmente pagas. Prêmios antigos sem esse valor exibem o item e a faixa, sem recalcular o pagamento. |
| Teclado | O primeiro canteiro visível aceita Tab mesmo quando o lote original de ID zero foi removido. |
| Objetos | A ficha permite guardar objetos e pede confirmação para produtores. O caderno recoloca em posição automática. Uma melhoria futura é permitir escolher o destino antes de recolocar. |
| Guia | A orientação diferencia arrastar, que mantém o ciclo, de guardar e recolocar, que reinicia a produção. |
| Amigos | A lista permite repetir a consulta após erro de conexão. Verificar que o endereço digitado permanece no formulário. |
| Câmera | Com uma ferramenta ativa, deslocar a seleção pelas setas depois de usar o zoom. O cursor deve continuar visível, sem redefinir a escala. |

## Referências de inspeção

A revisão consultou a documentação do [Playwright MCP](https://github.com/microsoft/playwright-mcp) para avaliar a navegação por nomes acessíveis e a do [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp) para examinar a câmera durante o zoom. A sessão não disponibilizava os dois servidores MCP. A inspeção local utilizou Playwright e o protocolo de depuração do Chrome diretamente. A amostra de zoom não permite concluir que haja um gargalo de desempenho.

Os testes de navegador ficam em [testes](../../frontend/tests). Para os valores de progressão, comparar a [tabela dos 100 níveis](100-requisitos.md#plano-de-100-níveis) com a lista de recompensas devolvida pela loja.
