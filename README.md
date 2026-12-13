# Minha Roça, Minha Vida

Jogo web de fazenda do Terreno Game. Este repositório contém as regras de cultivo, terreno, produção e progressão, o cliente do jogo, a arte e os testes da fazenda.

## Executar

A fazenda usa a autenticação, o servidor HTTP e o banco do [Terreno Game](https://github.com/isGLanna/terreno-game). O repositório da plataforma fixa a versão da fazenda em `farm/`:

```powershell
git clone --recurse-submodules https://github.com/isGLanna/terreno-game.git
cd terreno-game
docker compose up --build -d
```

Abra [Minha fazenda](http://127.0.0.1:8187/#fazenda). Consulte o [plano AWS](https://github.com/isGLanna/terreno-game/blob/main/documentacao/aws.md) para a implantação da versão integrada.

- [Manual do jogador](MANUAL.md)
- [Planejamento e progressão](docs/planejamento/README.md)
- [Arte e procedência dos recursos](docs/arte/README.md)
- [Integração e testes](https://github.com/isGLanna/terreno-game/blob/main/documentacao/integracao.md)

Cada commit deve somar até 1.000 linhas de texto adicionadas e removidas. Capturas e recortes de pesquisa sobre Mini Fazenda ficam no workspace original. As notas de pesquisa estão em `docs/referencia-mini-fazenda/`.
