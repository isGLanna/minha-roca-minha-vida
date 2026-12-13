# Front-end de Minha Roça, Minha Vida

## Onde implementar

- `pages/farm/index.js` monta a partida. Use `session.js` para coordenar o carregamento inicial, a conexão e a saída da tela. Ao sair, remova ouvintes, animações, temporizadores e recursos de áudio criados pela partida.
- `pages/farm/components/` é uma lista plana de componentes exclusivos da fazenda. Coloque aqui a loja, o caderno, os controles da partida e outros painéis que conhecem o estado agrícola. Mantenha o CSS específico junto do componente.
- Use a interface pública `@platform/ui/index.js` para os controles compartilhados. Se outro jogo puder usar o controle sem receber tipos ou regras agrícolas, avalie a extração para a UI da plataforma. Reserve as categorias de Atomic Design para essa biblioteca.
- Mantenha a navegação, os ciclos, a fila e os cálculos de interação em `engine/`. Separe as transformações de câmera, o desenho no canvas e os efeitos visuais em `rendering/`. Concentre WebSocket e áudio em `services/`.

## Contratos e linguagem

Escreva módulos, identificadores e novos nomes técnicos em inglês simples. Use português nos comentários e textos ao jogador. Preserve os identificadores já gravados, campos JSON, nomes de culturas do catálogo e chaves de armazenamento local ao renomear símbolos.

Use os dados recebidos do servidor para saldos, experiência, estoque e prazos. A prévia de uma ação pode ser desenhada imediatamente. Só avance a fila após a confirmação do comando. Ao testar reconexão, confira o estado recuperado em duas abas e o isolamento de visitas.

## Recursos e validação

Conserve em `assets/` as imagens consumidas pela partida e pela exportação de arte. Verifique referências em CSS, URLs relativas a `import.meta.url`, importações dinâmicas, scripts de exportação e testes antes de remover um arquivo. Registre autoria, licença e versões anteriores no acervo de arte em `farm/docs/arte/`.

Ao mudar caminhos, valide os módulos usados diretamente pelo Node e a compilação Vite. Ao alterar o terreno, teste a correspondência entre a célula desenhada e a selecionada com zoom e deslocamento. Para o pomar, confira os quatro quadrantes e a coleta independente. Para componentes, confira foco, Escape, teclado e toque em tela estreita.
