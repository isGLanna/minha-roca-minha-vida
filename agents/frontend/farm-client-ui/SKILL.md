---

name: farm-client-ui
description: Orienta componentes, renderização, recursos visuais e interação acessível no cliente da fazenda.
---

# Interface e estilo

- Mantenha telas como loja e caderno em `client/src/ui/screens/`, o painel de indicadores em `client/src/ui/hud/` e os demais componentes exclusivos da fazenda em `client/src/ui/components/`. Mantenha um único nível de componentes e o CSS específico junto de cada arquivo.
- Use a interface pública `@platform/components/index` para os controles compartilhados. Se outro jogo puder usar o controle sem receber tipos ou regras agrícolas, avalie a extração para a UI da plataforma. Reserve as categorias de Atomic Design para essa biblioteca.
- Em `client/src/rendering/`, mantenha a projeção do mundo em `camera/`, o cenário em `environment/`, os personagens em `characters/` e as animações em `effects/`. Concentre o WebSocket em `client/src/network/` e o áudio em `client/src/audio/`.

Conserve em [assets/](../../../assets/) as imagens consumidas pela partida e pela exportação de arte. Verifique referências em CSS, URLs relativas a `import.meta.url`, importações dinâmicas, scripts de exportação e testes antes de remover um arquivo. Registre autoria, licença e versões anteriores no acervo de arte em [docs/art/](../../../docs/art/).

Ao mudar caminhos, valide os módulos usados diretamente pelo Node e a compilação Vite. Ao alterar o terreno, teste a correspondência entre a célula desenhada e a selecionada com zoom e deslocamento. Para o pomar, confira os quatro quadrantes e a coleta independente. Para componentes, confira foco, Escape, teclado e toque em tela estreita.
