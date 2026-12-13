# Front-end de Minha Roça, Minha Vida

## Onde implementar

- `src/core/session.js` coordena o carregamento inicial, a conexão e a saída da tela. `src/ui/screens/index.js` monta a partida. Ao sair, remova ouvintes, animações, temporizadores e recursos de áudio criados pela partida.
- Mantenha telas como loja e caderno em `src/ui/screens/`, o painel de indicadores em `src/ui/hud/` e os demais componentes exclusivos da fazenda em `src/ui/components/`. Mantenha um único nível de componentes e o CSS específico junto de cada arquivo.
- Use a interface pública `@platform/components/index.js` para os controles compartilhados. Se outro jogo puder usar o controle sem receber tipos ou regras agrícolas, avalie a extração para a UI da plataforma. Reserve as categorias de Atomic Design para essa biblioteca.
- Coloque tipos e modelos em `src/entities/`. `src/engine/` coordena a cena e as estações. Em `src/systems/`, use `farming/` para cultivo e máquinas, `inventory/` para o catálogo, `navigation/` para trajetos, `construction/` para expansão e `interaction/` para ações e fila.
- Em `src/rendering/`, mantenha a projeção do mundo em `camera/`, o cenário em `environment/`, os personagens em `characters/` e as animações em `effects/`. Concentre o WebSocket em `src/network/` e o áudio em `src/audio/`.

## Contratos e linguagem

Escreva módulos, identificadores e novos nomes técnicos em inglês simples. Use português nos comentários e textos ao jogador. Preserve os identificadores já gravados, campos JSON, nomes de culturas do catálogo e chaves de armazenamento local ao renomear símbolos.

Use os dados recebidos do servidor para saldos, experiência, estoque e prazos. A prévia de uma ação pode ser desenhada imediatamente. Só avance a fila após a confirmação do comando. Ao testar reconexão, confira o estado recuperado em duas abas e o isolamento de visitas.

## Recursos e validação

Use `client/` como diretório de trabalho para npm e Biome. Rode `npm test` para verificar navegação, integração com o catálogo e desempenho. Para validar a montagem no portal, execute `npm run check`, `npm run build` e `npm run test:e2e` em `Terreno Games/apps/frontend/`.

Conserve em `../assets/` as imagens consumidas pela partida e pela exportação de arte. Verifique referências em CSS, URLs relativas a `import.meta.url`, importações dinâmicas, scripts de exportação e testes antes de remover um arquivo. Registre autoria, licença e versões anteriores no acervo de arte em `../docs/art/`.

Ao mudar caminhos, valide os módulos usados diretamente pelo Node e a compilação Vite. Ao alterar o terreno, teste a correspondência entre a célula desenhada e a selecionada com zoom e deslocamento. Para o pomar, confira os quatro quadrantes e a coleta independente. Para componentes, confira foco, Escape, teclado e toque em tela estreita.
