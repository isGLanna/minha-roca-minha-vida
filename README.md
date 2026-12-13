# Minha Roça, Minha Vida

Jogo web de fazenda do Terreno Game. Este repositório contém as regras de cultivo, terreno, produção e progressão, o cliente do jogo, a arte e os testes da fazenda.

## Executar

A fazenda usa a autenticação, o servidor HTTP e o banco do [Terreno Game](https://github.com/isGLanna/terreno-game). Mantenha os projetos em pastas vizinhas com os nomes abaixo.

```powershell
git clone https://github.com/isGLanna/terreno-game.git "Terreno Games"
git clone https://github.com/isGLanna/minha-roca-minha-vida.git "Minha Roça, Minha Vida"
cd "Terreno Games"
docker compose up --build -d
```

Abra [Minha fazenda](http://127.0.0.1:8187/#fazenda). Consulte o [plano AWS](https://github.com/isGLanna/terreno-game/blob/main/documentacao/aws.md) para a implantação da versão integrada.

Para validar o jogo localmente, execute `npm test` em `client/` e `go test ./...` em cada um dos módulos `server/` e `shared/`. O cliente integrado é compilado em `Terreno Games/apps/frontend/`.

- [Organização do projeto](docs/architecture/README.md)
- [Manual do jogador](MANUAL.md)
- [Planejamento e progressão](docs/game-design/README.md)
- [Arte e procedência dos recursos](docs/art/README.md)
- [Integração e testes](https://github.com/isGLanna/terreno-game/blob/main/documentacao/integracao.md)

Cada commit deve somar até 1.000 linhas de texto adicionadas e removidas. Capturas e recortes de pesquisa sobre Mini Fazenda ficam no workspace original. As notas de pesquisa estão em `docs/development/referencia-mini-fazenda/`.
