-- Mantém o nível e a fração já conquistada, arredondando para baixo no meio ponto.
-- Não altera prêmios nem aciona um novo sorteio.
UPDATE farms SET xp = xp + xp / 2 WHERE xp > 0;
