# O saquinho azul

![Vó Jandira de óculos, lenço vermelho e avental amarelo](oficina/vo-zefa.webp)

**Jandira é sua avó.** Ela mora perto do rio e ainda guarda sementes na lata de café. Resolveu passar a lida para você. Tem o hábito de desenhar no canto dos bilhetes e de contar uma história pelo meio. A voz é de quem está ali junto, com frases curtas e sem caricatura de sotaque.

## A primeira safra

| Quando | Fala |
| --- | --- |
| Abertura | Agora é você que vai tocar a vida na roça. |
| Entrada como visitante | Entre pra começar. |
| Planta madura | Pra colher, clique com o direito ou segure o toque. |
| Terra esgotada | Pegue a pá e are a terra rachada. |
| Canteiro vazio | Escolha a semente em Plantar. Toque na terra arada. |
| Planta perdida | Use a pá pra tirar a planta seca. |
| Só há plantas crescendo | Agora é dar tempo ao tempo. A planta vai crescer. |
| Ao concluir | É isso, meu bem! Vou deixar bilhetes no Guia. |

As dicas não interrompem a caminhada. O balão reage às ações confirmadas, inclusive se a primeira ação for plantar. O jogador pode dispensar a avó pelo × e usar **Guia de cultivo → Rever dicas no campo**. Quem já tem XP e não possui registro local começa sem o balão. A fala de abertura permanece no Guia.

## Lembranças guardadas

**Contém o desfecho.** Quando a enchente isolou as duas margens, uma vizinha salvou o milho de Jandira. A família aprendeu que quem recebe uma semente pode cuidar da próxima casa. Anos depois, uma neta aparece com uma lata vazia. O último grão é seu.

| Nível mínimo | Bilhete |
| --- | --- |
| 2 | No fundo da lata de café, achei um saquinho azul. |
| 4 | Tem doze grãos de milho dentro. E uma data. |
| 7 | Foi o ano em que o rio levou a ponte. |
| 10 | A chuva entrou no paiol. Perdi a semente toda. |
| 14 | Naquela manhã, ouvi um assobio do outro lado. |
| 19 | Era a Nair. Trazia uma lata na cabeça. |
| 25 | Cruzou de canoa. O milho chegou sequinho. |
| 32 | Perguntei quanto devia. Ela pediu uma espiga. |
| 40 | Guardei a mais bonita. Nair nem quis. |
| 49 | “É pra próxima casa que precisar”, ela disse. |
| 59 | De casa em casa, esse milho rodou o vale. |
| 70 | Ontem, a neta da Nair bateu aqui no portão. |
| 82 | Quer começar uma horta. Trouxe uma lata vazia. |
| 93 | Pus onze grãos na lata. Sobrou um pra você. |
| 100 | Quando der espiga, meu bem, você escolhe a próxima casa. |

O envelope na bússola avisa que há algo novo. Abra **Guia de cultivo → O saquinho azul → Ler bilhete da vó**. O primeiro aparece a partir do nível 2. Para o próximo, o jogo espera o nível correspondente e pelo menos 72 horas desde a leitura anterior. Mesmo uma conta de nível 100 leva no mínimo 42 dias para percorrer os 15 bilhetes. Reler o que já chegou é livre.

Os bilhetes não dão XP, não expiram e não exigem virar amigo de alguém, comprar ou doar sementes. O último convite fica na ficção. As sete ilustrações que os acompanham são soja, pimentões, pimenta, lírio, prótea, alcachofra e linho azul. Os seis primeiros motivos também aparecem na [captura de referência](../development/referencia-mini-fazenda/materiais/loja-enviada.png).

O [roteiro executável](../../client/src/ui/components/grandmother.ts) usa a diferença entre o relógio do servidor e o do navegador. O progresso de leitura e as dicas ficam no armazenamento local por conta, sem alterar o salvamento da fazenda. Limpar o navegador ou trocar de dispositivo pode reiniciar as lembranças. Sons ficam em uma preferência local separada.
