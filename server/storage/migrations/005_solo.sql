-- Só novas fazendas começam em 10 × 9. Os limites salvos não são reescritos.
ALTER TABLE farms
    ALTER COLUMN min_col SET DEFAULT -3,
    ALTER COLUMN max_col SET DEFAULT 6,
    ALTER COLUMN min_row SET DEFAULT -3,
    ALTER COLUMN max_row SET DEFAULT 5,
    DROP CONSTRAINT farms_bounds_check,
    ADD CONSTRAINT farms_bounds_check CHECK (
        min_col <= -3 AND max_col >= 6 AND min_row <= -3 AND max_row >= 5 AND
        max_col::bigint-min_col+1 <= 64 AND max_row::bigint-min_row+1 <= 64
    );

-- Registros legados sem os dois campos equivalem a solo preparado sem adubo.
CREATE FUNCTION valid_farm_soil(plots jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT AS $body$
    SELECT NOT EXISTS (
        SELECT FROM jsonb_array_elements(plots) p
        WHERE (p ? 'fertilized' AND jsonb_typeof(p->'fertilized') <> 'boolean')
           OR (p ? 'needsTilling' AND jsonb_typeof(p->'needsTilling') <> 'boolean')
           OR (p->'needsTilling' = 'true' AND (p->'crop' <> 'null' OR p->'fertilized' = 'true'))
    )
$body$;

ALTER TABLE farms ADD CONSTRAINT farms_soil_check CHECK (valid_farm_soil(plots));
