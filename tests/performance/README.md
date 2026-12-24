# Colheita 1.0

Referência de desempenho do cliente de Minha Roça, Minha Vida. A medida principal é o trabalho da thread principal durante um roteiro fixo. Use o [histórico](HISTORY.md) para comparar versões. A pontuação não mede a GPU, o uso total de CPU do computador, a capacidade do servidor nem a taxa de quadros.

## Ambiente de referência

- Usar os dois repositórios vizinhos com as dependências da plataforma em `Terreno Games/apps/frontend`. Usar Node 26 com suporte à execução de TypeScript, Chrome estável e Docker Compose. Registrar versões e máquina quando mudarem.
- Manter o computador ligado à tomada, o mesmo perfil de energia, navegador sem limitação artificial, monitor e escala. Fechar tarefas pesadas e não rodar testes simultâneos.
- O [executor](harvest.ts) prepara a compilação Vite de produção e o PostgreSQL local em volumes exclusivos. As portas locais 18936 e 18937 devem estar livres para o par. O script remove os projetos temporários ao encerrar. Não apontar para a AWS nem para a base de desenvolvimento.
- Cinco rodadas em contextos limpos do mesmo Chrome headless, viewport 1366 × 768, escala 1, animações habilitadas. Uma conta nova por rodada, sem alterações no saldo ou no mapa. O cadastro fica fora da medição. A primeira rodada também entra no histórico.
- Preservar a mesma versão do servidor e catálogo ao comparar mudanças de cliente. Não usar uma imagem de referência de origem desconhecida.

## Como repetir

Para uma execução isolada, na pasta `client/`, use `npm run benchmark -- v1-20261219-a`. Escolha um identificador inédito em minúsculas, números e hífens. O relatório JSON fica em `tests/performance/`. Arquivos existentes são preservados.

Para uma comparação antes/depois, guarde uma imagem local da versão de referência **antes** de mudar o código. Na pasta do Terreno Games execute em PowerShell, com os dois projetos na versão inicial:

```powershell
docker compose -p colheita-referencia -f compose.yaml build platform
docker tag colheita-referencia-platform colheita:referencia
```

Depois das alterações, na pasta `client/` da fazenda, execute:

```powershell
$env:HARVEST_BASELINE = "colheita:referencia"
try {
  npm run benchmark -- v1-20261219-b
} finally {
  Remove-Item Env:HARVEST_BASELINE
}
```

O executor alterna a ordem dos pares (AB, BA, AB, BA, AB). A referência usa o sufixo `-base`. Avaliar o par completo, incluindo eventuais regressões. Registrar as duas linhas no histórico com a versão ou identificador do arquivo JS, data, pontuação, custo e observações. Não substituir uma rodada lenta por outra mais rápida. Se o equipamento ou o Chrome mudar, medir a referência novamente.

## Roteiro imutável

| Etapa | Operação                                                                                                                               |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- |
| load  | Entrar em #fazenda, aguardar sincronização, saída da abertura e canteiro 0 visível. Aguardar mais 150 ms para estabilizar.             |
| idle  | Manter a página aberta por 3.050 ms.                                                                                                   |
| walk  | Focar o campo. Usar esquerda, baixo, direita e cima duas vezes, com 325 ms entre comandos.                                             |
| zoom  | No ponto (655, 370), aplicar 16 eventos de roda, dois de −120 e dois de +120 por ciclo, com 90 ms de intervalo e mais 200 ms no final. |
| cards | Abrir e fechar oito fichas, alternando os canteiros 0 e 1.                                                                             |
| shop  | Duas vezes abrir a loja, selecionar animais, árvores, insumos e sementes, fechar, abrir o caderno e fechar.                            |
| work  | Colher os canteiros 0 e 1 pelo botão direito, aguardar fila vazia e os dois solos esgotados, mais 400 ms.                              |

O percurso mede a rota de caminhada na fazenda inicial. A decoração de pedras é validada por teste de navegador separado. O roteiro não representa uma fazenda lotada ou um celular.

## Cálculo

O Chrome DevTools Protocol fornece as diferenças de `Performance.getMetrics` em milissegundos arredondados. Cada etapa registra `active` (TaskDuration), `elapsed` (Timestamp), `script` (ScriptDuration) e `layout` (LayoutDuration + RecalcStyleDuration). Não somar script e layout ao tempo ativo. O campo `bytes` soma decodedBodySize dos recursos com /assets/ ao final da abertura, antes de usar os painéis. É volume descomprimido.

1. Calcular a mediana das cinco medições de `active` de cada etapa.
2. Somar as sete medianas em milissegundos para obter o custo total T.
3. Calcular **pontos = arredondar(2.000.000 / T)**. Quanto maior, melhor. Dois segundos ativos equivalem a 1.000 pontos. A escala é uma convenção do projeto.
4. Divulgar tanto a variação de pontos quanto a economia de tempo, respectivamente 100 × (pontos novos / antigos − 1) e 100 × (1 − T novo / antigo). Mostrar também a mediana de `load.elapsed` e dos bytes. A espera passiva da abertura conta no tempo percebido. O trabalho de animação entra no custo ativo.

Se mudar o roteiro, o número de rodadas ou a fórmula, criar uma nova versão e coletar outra referência. Com cinco amostras, tratar diferenças pequenas e resultados com muita dispersão como indícios. Validar também `npm test` do cliente e os testes de abertura, loja, fila, visita, caminhada e caminho no Playwright da plataforma.
