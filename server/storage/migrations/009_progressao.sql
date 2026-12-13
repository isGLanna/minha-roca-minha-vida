-- Todos os marcos dobraram. Preserva o nível e a fração concluída sem pagar prêmios novamente.
UPDATE farms SET xp = 2 * xp WHERE xp > 0;
