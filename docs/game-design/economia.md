# Economia do cultivo e da loja

Uma fazenda nova tem 40 moedas de ouro, 12 canteiros e duas safras maduras, milho e cenoura. No nível 1, a conta recebe cinco notas verdes e um presente sorteado. Os estoques de gasolina e adubo começam vazios. O jogador começa com zero XP e pode plantar milho e cenoura.

## Sementes e colheitas

O plantio usa primeiro uma unidade do estoque, inclusive uma semente recebida de presente antes do nível de compra. Sem estoque, a pitaya exige uma compra explícita de pacote. Para sementes avulsas, o servidor verifica o nível e desconta o preço indicado na moeda da cultura. A compra de uma semente avulsa ocorre no plantio. O jogador que escolheu usar uma semente de presente recebe um aviso se a unidade já tiver sido consumida.

Cada safra colhida a tempo paga o ouro e o XP da tabela. Se um amigo colher durante uma visita, o dono recebe a safra e ambos recebem o mesmo XP. Ajudar pode render um presente de nível ao visitante. Limpar uma planta apodrecida não rende moeda nem XP.

### Valor de colheita

Cinco das nove culturas da primeira faixa amadurecem entre 16 e 36 horas. Os ciclos mais longos preservam a receita e o XP por colheita, reduzindo o ganho diário de espinafre, feijão, amendoim e morango. O arroz do tier 2 cresce em solo comum por 40 horas e recebe o bônus do nível 10.

A referência de 200 moedas por canteiro ao dia orienta o balanceamento. O servidor mantém a base de colheita independente da compra. A cada dez níveis completos de desbloqueio da planta, aplique mais 2% sobre a base e arredonde ao inteiro mais próximo. O nível atual do fazendeiro não altera esse valor. O adubo entra por último.

| Cultura | Faixa | Nível | Compra | Duração | XP | Colheita em ouro |
|---|---|---:|---:|---:|---:|---:|
| Milho | 1 | 1 | 4 ouro | 32 h | 3 | 191 |
| Cenoura | 1 | 1 | 2 ouro | 16 h | 2 | 98 |
| Feijão | 1 | 2 | 8 ouro | 12 h | 5 | 36 |
| Espinafre | 1 | 2 | 7 ouro | 8 h | 6 | 20 |
| Mirtilo | 1 | 3 | 3 ouro | 20 min | 4 | 7 |
| Amendoim | 1 | 4 | 10 ouro | 20 h | 7 | 70 |
| Arroz | 2 | 10 | 12 ouro | 40 h | 8 | 93 |
| Morango | 1 | 8 | 15 ouro | 28 h | 9 | 176 |
| Melancia | 1 | 9 | 16 ouro | 36 h | 11 | 248 |
| Abacaxi | 1 | 9 | 18 ouro | 48 h | 12 | 380 |
| Maracujá | 2 | 10 | 22 ouro | 36 h | 18 | 319 |
| Melão | 2 | 11 | 20 ouro | 24 h | 16 | 249 |
| Girassol | 2 | 12 | 16 ouro | 24 h | 15 | 241 |
| Abóbora | 2 | 13 | 16 ouro | 18 h | 10 | 220 |
| Framboesa | 2 | 14 | 20 ouro | 48 h | 14 | 475 |
| Tulipa | 2 | 15 | 40 ouro | 48 h | 45 | 526 |
| Uva | 2 | 16 | 15 ouro | 12 h | 13 | 134 |
| Amora | 2 | 17 | 21 ouro | 60 h | 15 | 490 |
| Semente Mutante | Rara | 18 | 4 notas | 72 h | 80 | 2448 |
| Abóbora Gigante | 3 | 25 | 116 ouro | 96 h | 90 | 1316 |
| Copo de Leite | 3 | 28 | 28 ouro | 72 h | 38 | 778 |
| Lichia | 3 | 30 | 30 ouro | 72 h | 56 | 785 |
| Pitaya | Rara | 33 | 3 notas por 15 | 120 h | 22 | 1357 |
| Kiwi | 3 | 35 | 30 ouro | 84 h | 44 | 885 |
| Carambola | 3 | 40 | 42 ouro | 168 h | 68 | 1587 |
| Acerola | 3 | 45 | 35 ouro | 144 h | 23 | 1643 |

### Solo e adubo

Preparar a terra e limpar plantações perdidas são ações gratuitas. Cada dose de adubo custa uma nota verde e pode ser revendida por uma moeda de ouro. A compra coloca a dose no inventário. A aplicação consome uma unidade depois de validar o canteiro. É possível adubar uma vez por ciclo, na terra preparada ou durante o crescimento. O servidor recusa a aplicação se faltar adubo, se o canteiro estiver esgotado ou adubado ou se a cultura já tiver amadurecido. Nessas situações, o estoque permanece intacto. O servidor multiplica o ouro da colheita por 1,25 e arredonda para cima. No milho, o pagamento passa de 191 para 239 moedas. O XP permanece igual.

Mover o canteiro conserva o adubo e os prazos. Colher encerra o efeito do adubo e deixa o solo esgotado. É preciso arar o lote antes de plantar novamente. A limpeza de uma safra apodrecida também remove o adubo.

## Loja, inventário e prêmios

O [catálogo](../../shared/catalogs/items.json) tem 58 ofertas, 51 em ouro e sete em notas. São 26 sementes, cinco animais, oito árvores, seis construções, cinco decorações, dois insumos e seis máquinas.

A gasolina é adquirida exclusivamente na loja por uma nota verde e rende uma moeda de ouro na revenda. O arador prepara canteiros esgotados e a colheitadeira recolhe safras maduras. O fertilizador aplica um saco de adubo por alvo. Cada passada consome um galão. Os modelos ×4 trabalham em 2 × 2 e os modelos ×9 em 3 × 3. Com menos de quatro, o servidor preserva o combustível e todos os canteiros.

O preço de revenda é sempre em ouro e fica abaixo do custo equivalente de aquisição. O catálogo mostra o preço de uma unidade mesmo para itens recebidos gratuitamente. Peças iniciais da fazenda ficam fora do estoque vendável.

[Comparação das três curvas de progressão](progressao.md)

O [calendário com XP acumulado e prêmios](100-requisitos.md#plano-de-100-níveis) começa no cadastro e termina no nível 100, com 429.065 XP. Uma coleta que atravessa vários marcos paga os prêmios ainda não recebidos. Depois do nível 100 continua sendo possível ganhar XP. Cada nível concede notas garantidas e um sorteio entre três faixas de presentes. As probabilidades começam em 70%, 25% e 5% e variam em −0,4, +0,1 e +0,3 ponto percentual a cada nível. O servidor registra o prêmio recebido para que recarregar a tela preserve o resultado.

### Produção de animais e árvores

| Árvore | Nível | Compra em ouro | Ciclo | Ouro por coleta | XP |
|---|---:|---:|---:|---:|---:|
| Macieira | 5 | 14 | 2 dias | 3 | 1 |
| Bananeira | 7 | 7 | 2 dias | 3 | 1 |
| Mangueira | 8 | 18 | 3 dias | 4 | 2 |
| Coqueiro | 12 | 22 | 4 dias | 5 | 2 |
| Cerejeira | 13 | 9 | 3 dias | 4 | 2 |
| Cajueiro | 18 | 32 | 5 dias | 32 | 15 |
| Cajazeira | 24 | 44 | 6 dias | 44 | 18 |
| Goiabeira | 28 | 24 | 4 dias | 24 | 12 |

As três árvores iniciais já vêm com frutos. Após a primeira coleta, seguem os mesmos prazos das árvores compradas. Goiabas plantadas em canteiros antes da mudança permanecem até a colheita ou limpeza.

Árvores e animais entregam produtos que aparecem no caderno. O servidor credita produtos, ouro e XP e inicia o próximo ciclo. Uma macieira rende uma maçã, três moedas de ouro e um XP a cada dois dias. A galinha produz um ovo, duas moedas de ouro e um XP a cada 30 segundos. O lucro projetado para o primeiro dia de um produtor considera os ciclos completos e desconta uma única vez a compra do exemplar. [Regras por espécie](../../server/game/production.go)

### Leitura pelas telas

A loja usa `GET /api/shop` para obter os itens e prêmios. Os campos `level`, `price`, `currency` e `sellPrice` informam nível mínimo, preço, moeda e valor de revenda. Os campos `growSeconds`, `reward` e `xp` informam o tempo, o ouro e a experiência por ciclo. Em `GET /api/crops`, a sementeira consulta os mesmos valores e o preço no campo `cost`. A projeção diária fica restrita ao balanceamento interno e aos testes.

Uma mudança de preço afeta plantios pagos e compras futuras. Sementes já guardadas continuam disponíveis. A [regra do plantio](../../server/game/farm.go) fixa o prazo ao semear e aplica o valor de recompensa vigente ao colher.

## Pagamentos opcionais

As notas verdes vêm de prêmios de nível ou da compra de pacotes. O cadastro concede cinco e cada avanço concede cinco mais o número do novo nível. Em uma instalação com pagamento habilitado, o jogador também pode escolher **10 notas por R$ 2,49**, **25 por R$ 4,90**, **50 por R$ 8,90** ou **100 por R$ 15,90**. Concluir a compra no provedor inicia a confirmação pelo webhook. Uma conta com 8 verdes que adquira o pacote de 25 deve passar a 33 depois da confirmação, inclusive quando reabrir o jogo em outra sessão. [Operação dos pagamentos](https://github.com/isGLanna/terreno-game/blob/main/docs/tecnica/pagamentos.md)
