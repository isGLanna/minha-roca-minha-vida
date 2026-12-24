# Revisão da interface da fazenda

24 de dezembro de 2026 · Cliente do jogo

Priorizamos dificuldades observáveis em tarefas frequentes, como encontrar sementes e distinguir os estados do solo. Sete subagentes trabalharam na implementação por área. Três revisores independentes questionaram a primeira versão. A integração incluiu o guia, a revisão dos estilos compartilhados e testes de navegador. As regras de produção, os preços e os dados das fazendas foram preservados.

## Antes e depois

No Edge com área de 390 × 844 px, o conteúdo do guia passou de 3.836 para 1.154 px de altura com as seções recolhidas. O espaço visível do painel continuou em 582 px. As imagens comparam o mesmo trecho do cultivo.

| Antes | Depois |
| --- | --- |
| ![Cinco fases na primeira linha e uma isolada](../art/interface-20261224/guide-before.png) | ![Seis fases com legendas maiores](../art/interface-20261224/guide-after.png) |

Outras capturas com uma conta local de teste

| Tela | Antes | Depois |
| --- | --- | --- |
| Fazenda | [Anterior](../art/interface-20261224/farm-before.png) | [Atual](../art/interface-20261224/farm-after.png) |
| Loja | [Anterior](../art/interface-20261224/shop-before.png) | [Atual](../art/interface-20261224/shop-after.png) |
| Sementeira | [Anterior](../art/interface-20261224/seedpicker-before.png) | [Atual](../art/interface-20261224/seedpicker-after.png) |
| Configurações | [Anterior](../art/interface-20261224/settings-before.png) | [Atual](../art/interface-20261224/settings-after.png) |

## As 20 mudanças

| Nº | Área | Dificuldade | Solução aplicada |
| --- | --- | --- | --- |
| 1 | Loja | Encontrar um item entre 78 ofertas | A busca por nome ignora acentos e maiúsculas. Digitar “feijao” encontra Feijão. |
| 2 | Loja | Identificar o que o nível atual permite | O filtro “Só liberados” funciona junto com categoria, grupo de sementes e busca. Ele considera o nível, independentemente do saldo. |
| 3 | Loja | Sair de uma busca sem resultados | A contagem acompanha os filtros. Uma ação limpa a busca e os filtros, recupera as ofertas e devolve o foco ao campo. |
| 4 | Loja | Entender por que uma compra está indisponível | O cartão diferencia bloqueio por nível de saldo insuficiente. A gasolina permite comparar notas e moedas. O valor que falta aparece nas ofertas comuns. |
| 5 | Sementeira | Encontrar sementes utilizáveis | Todas, Posso plantar e Em estoque mostram contagens. O filtro considera estoque, nível, saldo e exigência de pacote. |
| 6 | Perfil | Entender o progresso no celular | O nível ganhou uma porcentagem compacta. A descrição do perfil informa o XP acumulado e quanto falta para avançar. |
| 7 | Carteira | Ler o saldo em fundos claros | Contraste próprio para cada saldo, algarismos com largura fixa e quebra de linha quando a faixa fica estreita. |
| 8 | Controles | Reconhecer ações e fechar janelas | Tamanhos e legendas seguem a mesma escala na barra de ações, com destaque da ferramenta ativa. O × ganhou leitura e área de toque maiores. |
| 9 | Ficha da planta | Decidir se vale colher cedo | A ficha compara a metade disponível agora com o valor maduro e esclarece que o XP é igual. A prévia respeita o adubo e o arredondamento do jogo. |
| 10 | Alojamentos | Saber se cabe outro animal | Barra de ocupação, número de vagas livres e aviso de lotação. A leitura assistiva informa o total e as ocupadas. |
| 11 | Alojamentos | Conferir o resultado antes de recolher | A ficha soma moedas e XP dos ciclos prontos, destaca a pausa em 3/3 e desativa a coleta durante o envio. |
| 12 | Amigos | Localizar amigos e convites | A partir de dois cartões, a pesquisa por nome aceita variações de acento e caixa e anuncia os resultados. |
| 13 | Amigos | Navegar sem arrastar a lista | Setas, Home e End percorrem os cartões visíveis. Após enviar um presente, o foco continua na lista. Escape retorna ao botão Amigos. |
| 14 | Configurações | Distinguir botões de opções persistentes | Tela e Áudio têm grupos identificados. Cada interruptor tem foco visível e uma linha de toque de pelo menos 44 px. |
| 15 | Configurações | Confirmar volume e falhas de som | A porcentagem muda ao mover o controle. Se o navegador recusar o áudio, o jogo desfaz a ativação e explica a falha. |
| 16 | Guia | Consultar regras sem atravessar todo o texto | Os 25 tópicos foram agrupados em seis seções. As seis fases do cultivo vêm primeiro em duas linhas de três, com legendas maiores. |
| 17 | Guia | Comparar o rendimento das 40 culturas | Os títulos ordenam por cultura, duração, moedas ou XP. O seletor alterna moedas por unidade, por canteiro e com adubo. O XP continua por canteiro. |
| 18 | Terra arada | Distinguir o relevo dos sulcos | Luz, sombra lateral e pequenos torrões diferenciam fileiras sem interferir na posição da plantação. |
| 19 | Solo esgotado | Reconhecer onde usar a pá | Rachaduras e argila clara distinguem o solo esgotado do arado. O contorno de seleção mantém contraste na neve. |
| 20 | Caminhos | Evitar a repetição de um piso plano | Lajes com espessura, juntas, variações de tom e distribuição por coordenada evitam diagonais idênticas. |

## O que os revisores exigiram

- **Arte e desempenho.** O primeiro desenho repetia pedras na diagonal e escondia a seleção na argila e na neve. A revisão ajustou a distribuição e o contraste. A verificação em três níveis de zoom cobriu 6.000 combinações de coordenadas. O teste isolado do desenho confirmou o limite de 48 texturas por estação e a reutilização no quadro seguinte.
- **Celular.** A sementeira e a loja compartilhavam um seletor CSS. Em 568 × 320 px, o tutorial com a pá selecionada cobria o perfil. A correção separou os estilos, reposicionou a dica e liberou espaço para os resultados da loja. A revisão repetiu a navegação com toque simulado em 320 × 568, 390 × 844, 480 × 320, 568 × 320 e 844 × 390 px.
- **Usabilidade e acessibilidade.** O controle de som permanecia ligado após a recusa do áudio. A lista de amigos perdia o foco ao enviar presentes com latência. Os dois casos foram reproduzidos e corrigidos. A revisão usou dados sociais simulados com 300 ms de atraso. A tabela do guia também passou a manter juntos números e unidades de tempo.

![Canteiros arados, esgotados, adubados, plantados e caminhos nas quatro estações, com e sem seleção](../art/interface-20261224/soil.png)

## Como conferir

Os [testes de usabilidade](../../tests/e2e/usability.spec.ts) exercitam busca, filtros, colheita precoce e rendimento em 320 px. Os [testes de amigos](../../tests/e2e/friends.spec.ts) usam uma lista simulada para conferir teclado e busca. O [fluxo da fazenda](../../tests/e2e/farm.spec.ts) inclui a coleta no galinheiro com o servidor e o banco locais.

O catálogo atual contém 78 ofertas, 72 em moedas e seis em notas. As verificações de moeda usam o catálogo da partida. Os roteiros de caminho e de mudança de direção usam espaços livres, pois o curral inicial já ocupa o quadrado à esquerda. A verificação de mudança de direção ainda compara a posição antes e depois do comando no mesmo quadro.

## Resultado dos testes

Passaram 34 testes do cliente, 19 da plataforma e os testes Go de server e shared. O build e a verificação estática passaram. Dos 41 cenários da fazenda no Edge, 33 passaram em paralelo. Os oito restantes passaram em série após o limite de cadastros do servidor local interromper a criação simultânea de contas. Para reproduzir, use o executor padrão com um trabalhador.

O Colheita 1.0 passou de 1.815 para 1.847 pontos. O trabalho ativo caiu 1,7%, a abertura mediana aumentou 10 ms e os recursos iniciais descomprimidos aumentaram 8.187 bytes. A variação entre rodadas não permite afirmar que houve ganho de velocidade.

O [histórico do Colheita 1.0](../../tests/performance/HISTORY.md) registra o custo do roteiro em navegador. Os ensaios foram locais. A simulação de toque em navegador de computador não mede o desempenho de um celular físico.
