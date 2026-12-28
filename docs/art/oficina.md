# Oficina da roça

[Galeria interativa](galeria.html) · [Pacote de arte e áudio](oficina.zip) · [Mapa da prancha](catalogo.json) · [História e tutorial](vo-zefa.md) · [Comparativo com a MiniFazenda](../development/referencia-mini-fazenda/comparativo-visual.md)

[Ver as 15 ilustrações de animais](animais.png). A revisão de dezembro de 2026 usa desenhos vetoriais originais em Canvas e conserva a versão anterior no histórico do projeto.

![Prancha de produtos, animais, construções e ferramentas](catalogo.png)

![Plantas no canteiro, produtos da feira e detalhe da cenoura](horta-brasileira.png)

Os desenhos da horta são originais do projeto. Os módulos [raízes e folhas](../../client/src/rendering/environment/brazilianRoots.ts) e [hortaliças de fruto](../../client/src/rendering/environment/brazilianGarden.ts) geram as imagens em Canvas. A cenoura mostra só o topo da raiz no canteiro e fica inteira na banca. As versões anteriores estão no histórico do projeto.

## Identidade e escala

A loja é uma banca de madeira com papel de embrulho. No campo, o telhado de barro do estábulo, a mangueira e o coqueiro situam a propriedade. Dentro do Guia, o avental amarelo e o lenço de bolinhas identificam Jandira mesmo quando o retrato é pequeno.

| Decisão | Como reproduzir |
| --- | --- |
| Traço | Coordenadas locais de 100 × 100. Linha café `#55341f` ou verde profundo no pomar, espessura usual de 2 a 3,2 unidades. Terminações e junções redondas |
| Luz | Brilho curto no alto à esquerda, meio-tom dominante e sombra para baixo e à direita. Céu claro no metal e reflexos amarelos nos frutos |
| Cor | Papel `#fff7dc`, cedro `#a45d2a`, aba ativa `#ffc535`, gramado `#a9d764`, terra `#b66430` e fundo de guia `#fff8de` |
| Apoio | Pés e troncos em torno de (50,90). Frente de edifícios ajustada à inclinação de 32/77. Curral e cerca assentados pelo centro do piso. A sombra de contato é aplicada no mapa |
| Miniatura | O alimento colhido identifica a oferta. O caule inteiro identifica a planta madura. A fechadura ocupa o canto e a exigência de nível aparece em texto |
| Execução | As silhuetas de objetos são desenhadas uma vez por estado e reutilizadas na caminhada. A loja, as fichas e o caderno compartilham os modelos. O cursor e o recorte do rio são independentes |

## O que o ZIP contém

Somam-se **340 arquivos**. São exportações de uso, incluindo variações de cor, fases compartilhadas, modelos novos e desenhos que o projeto já possuía. A quantidade de arquivos não corresponde à quantidade de desenhos inéditos.

| Pasta | Quantidade | Conteúdo |
| --- | ---: | --- |
| [loja](oficina/loja) | 86 | 80 ofertas, cinco filhotes exclusivos do inventário e a ilustração anterior da goiaba |
| [plantas](oficina/plantas) | 185 | 36 culturas e a goiaba de arquivo, cada uma em cinco fases. [Ver as trepadeiras](trepadeiras.png) |
| [campo](oficina/campo) | 13 | Seis pares de estados do pomar e o curral. Algumas frutíferas também aparecem na loja |
| [retratos](oficina/retratos) | 27 | Variações do personagem preexistente em três tons de pele, roupas e acessórios |
| [bilhetes](oficina/bilhetes) | 7 | Ilustrações botânicas dos bilhetes. Não são novas ofertas |
| [ferramentas](oficina/ferramentas) | 18 | Dez controles e oito desenhos de coleta e limpeza em SVG. [Conferir os gestos](coleta-e-cultivo.png) |
| [sons](oficina/sons) | 10 | WAV mono PCM de 16 bits a 44,1 kHz. Ativar, abrir, andar, arar, plantar, adubar, colher, comprar, pronto e nível |
| [vo-zefa.webp](oficina/vo-zefa.webp) | 1 | Retrato transparente que o jogo carrega |

Os 318 PNGs têm 144 × 144 px. Os desenhos do pacote podem ser reutilizados sem o servidor. A [prancha de loja](catalogo.png) separada é uma malha 8 × 11 com as 85 ofertas atuais. O arquivo [JSON](catalogo.json) usa coordenadas em pixels a partir do canto superior esquerdo.

A captura do usuário e seus [49 recortes](../development/referencia-mini-fazenda/materiais/recortes) ficam apenas no acervo de comparação. As bases coloridas dos botões do jogo são do pacote CC0 de Kenney. Os créditos históricos continuam em [procedência](procedencia.md) e [HUD](hud/README.md).

## Equipe e arquivos editáveis

Nove agentes de três modelos trabalharam em lotes separados. A integração central cuidou do terreno, da loja, da interface de áudio, da personagem, das falas, do ritmo dos bilhetes, das exportações e da validação conjunta.

| Agente | Modelo | Fonte |
| --- | --- | --- |
| Horta | GPT-6.3 Astra | [10 produtos](../../client/src/rendering/environment/vegetables.ts) |
| Frutas | GPT-6.3 Astra | [15 produtos](../../client/src/rendering/environment/fruitPlants.ts) |
| Bichos | GPT-6.2 Astra | [15 animais](../../client/src/rendering/characters/animals.ts) |
| Edifícios | GPT-6.2 Astra | [6 construções](../../client/src/rendering/environment/buildings.ts) |
| Pomar | GPT-6.2 Sol | [6 árvores, com e sem frutos](../../client/src/rendering/environment/orchard.ts) |
| Adornos | GPT-6.3 Astra | [7 desenhos de cenário e insumos](../../client/src/rendering/environment/decorations.ts) |
| Ícones | GPT-6.2 Astra | [8 pictogramas](../../client/src/ui/hud/icons.ts) |
| Botânica | GPT-6.3 Astra | [6 motivos originais e um lírio acrescentado na revisão](../../client/src/rendering/environment/botany.ts) |
| Sons | GPT-6.2 Sol | [11 efeitos por síntese](../../client/src/audio/sound.ts) |

## Música e controles

![Atalhos do campo](atalhos.png)

Os desenhos de baú e presente são originais do projeto. Os [seis veículos](veiculos.png) combinam sombras de contato, reflexos no metal e detalhes dos pneus para sugerir volume. O jogo reutiliza as texturas nas prévias.

[Canto do Pomar](../../assets/audio/orchard.ogg) é a trilha da partida. A composição original em ré maior tem 48 compassos em 4/4, a 80 bpm. O assobio apresenta o tema, a sanfona responde e a viola volta à melodia depois de um trecho com teclado e pássaros. Plantar e colher retomam as primeiras notas. A [versão para ouvir em MP3](canto-do-pomar.mp3) fica fora do pacote do jogo.

O [gerador estéreo](../../tools/generators/orchard.ts) cria os timbres sem amostras externas e prolonga as notas e reflexões sobre o início do ciclo. A faixa é carregada sob demanda e fica separada dos efeitos do ZIP. A composição anterior [Varanda de manhã](../../assets/audio/meadow.ogg) permanece no acervo com seu [gerador](../../tools/generators/meadow.ts).

Para gerar o áudio na raiz do jogo com Node e FFmpeg, execute os comandos abaixo.

```powershell
node tools/generators/orchard.ts "$env:TEMP/roca-orchard.wav"
ffmpeg -i "$env:TEMP/roca-orchard.wav" -c:a libvorbis -q:a 3 -metadata "title=Canto do Pomar" assets/audio/orchard.ogg
ffmpeg -i "$env:TEMP/roca-orchard.wav" -c:a libmp3lame -b:a 160k -metadata "title=Canto do Pomar" docs/art/canto-do-pomar.mp3
```

## Produção e reprodução

O áudio é opcional e começa desligado. A integração Web Audio usa um gesto do jogador para iniciar. Limita a sobreposição e associa efeitos de trabalho à confirmação da ação. A seleção por arraste toca uma nota por canteiro em ré maior pentatônico, que sobe e desce conforme a passada cresce. Esse efeito entra no ZIP na próxima exportação. A palha e a terra usam ruído filtrado, a colheita usa cordas curtas e a passagem de nível inclui fole. As amostras podem variar um pouco entre exportações devido ao ruído.

Em `Terreno Games/apps/frontend/`, com as dependências instaladas e o Chrome disponível, execute `node "../../../Minha Roça, Minha Vida/tools/exporters/export-art.ts"`. O [exportador](../../tools/exporters/export-art.ts) usa o Vite local e Chrome sem janela para chamar os módulos do jogo, validar pixels e amplitudes e exportar os arquivos soltos. Os retângulos do anexo são verificados contra o SHA-256 do arquivo fornecido e exportados à parte. Para refazer as capturas e a prancha com Docker, use as variáveis de ambiente `ROCA_PRANCHAS=1`, `ROCA_BROWSER_CHANNEL=chrome` e execute `npm run test:e2e -- art.spec.ts`. A galeria usa os caminhos relativos do repositório.

## Retrato da avó

Gerado com a ferramenta integrada ImageGen, com transparência. O [PNG original](../../assets/characters/grandmother.png) foi preservado. A [versão WebP usada na interface](../../assets/characters/grandmother.webp) tem 256 px de largura. O texto de geração foi o seguinte.

> Original 2D game character portrait sprite on fully transparent background. Square. One single bust only of Vó Jandira, a kind, capable, clever 72-year-old smallholder grandmother from rural Brazil. Cartoon children's book illustration, designed to read at tiny size. Face occupies most of canvas, front, with a very slight turn to the viewer's right. Warm medium brown skin, round rosy cheeks, happy dark brown open eyes with two catchlights, endearing smile, two little expressive smile wrinkles at each eye, small oval wire spectacles low on her nose, silver curly hair up in a bun tied with a red kerchief with tiny white polka dots, teal cotton blouse and golden yellow apron straps. Very strong clean warm dark umber outlines, tapered hand-inked linework with crisp edges, sunny highlights from upper left, rich flat colors with one cel shade, subtle paper grain inside the shapes. Professional cozy farming game mascot. Rounded bust silhouette including shoulders and whole bun inside frame, a small transparent margin on all sides. No hands, no objects, no frame, no background, no writing or text, no drop shadow, no border or white sticker edge.
