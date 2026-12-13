# Convites por e-mail no Terreiro

Na barra Amigos, o jogador pode convidar outro jogador já cadastrado. O convite aparece no jogo imediatamente. A mensagem de e-mail usa os nomes das duas contas e o endereço público do Terreiro. Cada novo convite confirmado gera uma tentativa de envio. Um pedido duplicado enquanto o convite está pendente não gera outro e-mail.

## Configuração

Defina as variáveis no ambiente de execução do Compose antes de iniciar o servidor. Mantenha as credenciais fora do repositório.

| Variável | Valor |
|---|---|
| PUBLIC_ORIGIN | Origem HTTPS da plataforma, sem caminho, como `https://jogos.example.org` |
| SMTP_HOST | Servidor de envio do provedor |
| SMTP_PORT | 587 para STARTTLS ou 465 para TLS implícito |
| SMTP_FROM | Endereço de remetente autorizado pelo provedor |
| SMTP_USER | Conta de autenticação SMTP PLAIN |
| SMTP_PASSWORD | Senha de aplicativo ou credencial SMTP |

Sem SMTP_HOST, o envio externo fica desativado. O servidor exige TLS, verifica o certificado e limita o envio a oito segundos. O campo `delivery` da resposta de convite indica `sent` quando o provedor aceitou a mensagem, `failed` na falha de configuração ou envio e `disabled` quando o envio está desativado. A aceitação pelo provedor não garante a entrega na caixa de entrada. Em todos esses casos o destinatário pode responder pelo jogo.

O teste `TestConvitesEVisita` usa um remetente simulado. A suíte Playwright desativa o SMTP no Compose de teste.
