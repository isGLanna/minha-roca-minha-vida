# Ativar a compra de moedas verdes

A loja da fazenda usa moedas do jogo para comprar itens. O Checkout hospedado pela Stripe oferece uma segunda operação, a compra opcional de **moedas verdes em reais**. Cada colheita também rende uma verde. Com as credenciais de pagamento ausentes, cultivo e compras com saldo do jogo continuam disponíveis.

| ID enviado pelo cliente | Quantidade | Preço exibido | Valor cobrado em centavos de BRL |
| --- | ---: | ---: | ---: |
| `folha-10` | 10 verdes | R$ 2,49 | 249 |
| `folha-25` | 25 verdes | R$ 4,90 | 490 |
| `folha-50` | 50 verdes | R$ 8,90 | 890 |
| `folha-100` | 100 verdes | R$ 15,90 | 1590 |

O pacote antigo de 90 notas permanece válido apenas para confirmação de pagamentos já iniciados.

## Configuração do serviço

| Variável | Valor a fornecer ao processo Go |
| --- | --- |
| `STRIPE_SECRET_KEY` | Chave secreta do ambiente Stripe escolhido, por exemplo a chave de teste da própria conta. Ela cria a Checkout Session |
| `STRIPE_WEBHOOK_SECRET` | Segredo de assinatura `whsec_…` do destino configurado. Para o encaminhamento local, use o segredo apresentado por aquela execução da Stripe CLI |
| `PUBLIC_ORIGIN` | Origem externa que o navegador usa para voltar ao jogo, com esquema, host e porta quando aplicável. Exemplo local com Compose: `http://127.0.0.1:8187`. Em ambiente público, use HTTPS |

Injete as três variáveis no ambiente do serviço via terminal de desenvolvimento ou gerenciador de segredos da hospedagem. O frontend só precisa dos preços publicados e da URL da sessão hospedada. Ao alterar os valores, recrie o serviço para que ele leia a nova configuração. Consulte o [Compose](https://github.com/isGLanna/terreno-game/blob/dev/compose.yaml) para a porta externa e o [guia do servidor](https://github.com/isGLanna/terreno-game/blob/dev/docs/tecnica/servidor.md) para as configurações do Go.

## Ensaio local sem cobrança real

1. Em um ambiente de teste da Stripe, obtenha a chave secreta desse ambiente. Autentique a CLI da Stripe na mesma conta com `stripe login`.
2. Em outro terminal, encaminhe os dois tipos de evento para a API da aplicação local com o comando abaixo. Deixe o encaminhamento ativo durante o teste. Use o segredo de assinatura exibido pela CLI para `STRIPE_WEBHOOK_SECRET`. [Encaminhamento de eventos pela Stripe CLI](https://docs.stripe.com/stripe-cli/use-cli)

   ```powershell
   stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded --forward-to http://127.0.0.1:8187/api/payments/stripe
   ```

3. Configure as três variáveis no ambiente que lança o Compose. Na raiz, execute `docker compose -f compose.yaml up --build -d`. Se a porta local for diferente, ajuste a origem e o destino do encaminhamento juntos.
4. Abra [a oferta publicada pelo Go](http://127.0.0.1:8187/api/green-coins). O campo `enabled` deve ser verdadeiro e os valores publicados devem corresponder à tabela. Esse campo confirma a presença da configuração. A compra de teste exercita também a validade das credenciais e a entrega do evento.
5. Entre em uma conta descartável, anote o saldo verde, escolha um dos pacotes e conclua a compra no Checkout com um instrumento de teste. O jogo envia o ID de pacote ao Go, que cria a sessão com o UUID dessa conta. [Instrumentos de pagamento de teste](https://docs.stripe.com/testing)
6. Confira a entrega do evento, o novo saldo e a atualização da segunda aba. Para o pacote menor, uma conta com 5 verdes passa a 30. Cancele uma segunda tentativa antes do pagamento e confira que o saldo permanece em 30. Ao repetir a entrega de um pagamento já processado, o total deve continuar em 30.

## Destino para um ambiente público

Na configuração de eventos da própria conta Stripe, cadastre **POST `https://<dominio-do-jogo>/api/payments/stripe`** como destino para `checkout.session.completed` e `checkout.session.async_payment_succeeded`. Use o segredo daquele destino e a chave do mesmo ambiente. Configure a origem pública HTTPS e faça o proxy encaminhar o corpo original e o cabeçalho `Stripe-Signature`. A verificação da assinatura depende dos bytes exatos recebidos. [Assinatura e entrega de webhooks](https://docs.stripe.com/webhooks/signature)

No servidor, um pagamento elegível precisa estar pago, em BRL, no ambiente e no valor do pacote associado ao jogador. Uma transação grava o crédito e a concessão de verdes. A chave de deduplicação usa o provedor e o ID da sessão de Checkout, cobrindo notificações diferentes sobre a mesma sessão. O retorno do navegador serve para reabrir a fazenda. A pessoa pode fechar a aba e ainda receber o saldo quando a notificação chegar. [Processamento de pedidos no Checkout](https://docs.stripe.com/checkout/fulfillment.md?ui=full-page) · [Implementação](../../server/integration/platform/payments.go)

Se o saldo ainda não chegar, consulte primeiro a entrega no painel do provedor e a resposta HTTP. Uma rejeição de assinatura pede conferência do segredo daquele destino e do corpo original. Depois compare sessão, ambiente, moeda, valor e pacote. Ao restabelecer o serviço, reenvie a entrega pela Stripe e confira o registro em `payment_credits` e o saldo da conta. O [registro de validação](https://github.com/isGLanna/terreno-game/blob/dev/docs/tecnica/validacao.md) indica quais etapas foram verificadas nesta entrega.
