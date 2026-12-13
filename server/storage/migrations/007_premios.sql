-- O estoque anterior é preservado e não recebe sorteios retroativos.
CREATE FUNCTION valid_level_prizes(prizes jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT AS $body$
    WITH entries AS (
        SELECT prize, (prize->>'level')::integer AS lvl,
               lag((prize->>'level')::integer) OVER (ORDER BY ord) AS previous
        FROM jsonb_array_elements(prizes) WITH ORDINALITY items(prize,ord)
    )
    SELECT jsonb_array_length(prizes) <= 100 AND NOT EXISTS (
        SELECT FROM entries WHERE (
            jsonb_typeof(prize->'level')='number' AND lvl BETWEEN 1 AND 100
            AND (previous IS NULL OR previous < lvl)
            AND jsonb_typeof(prize->'tier')='number' AND (prize->>'tier')::integer BETWEEN 1 AND 3
            AND jsonb_typeof(prize->'item')='string' AND prize->>'item' NOT IN ('','gasolina')
            AND jsonb_typeof(prize->'quantity')='number' AND (prize->>'quantity')::integer>0
        ) IS NOT TRUE
    )
$body$;

ALTER TABLE farms ADD COLUMN level_prizes jsonb NOT NULL DEFAULT '[]'
    CONSTRAINT farms_level_prizes_check CHECK (valid_level_prizes(level_prizes));
