ALTER TABLE farms DROP CONSTRAINT farms_plots_check;
ALTER TABLE farms
    ADD COLUMN min_col integer NOT NULL DEFAULT -4,
    ADD COLUMN max_col integer NOT NULL DEFAULT 7,
    ADD COLUMN min_row integer NOT NULL DEFAULT -4,
    ADD COLUMN max_row integer NOT NULL DEFAULT 6,
    ADD COLUMN objects jsonb NOT NULL DEFAULT '[]',
    ADD CONSTRAINT farms_bounds_check CHECK (
        min_col <= -4 AND max_col >= 7 AND min_row <= -4 AND max_row >= 6 AND
        max_col::bigint-min_col+1 <= 64 AND max_row::bigint-min_row+1 <= 64
    );

CREATE FUNCTION valid_farm_layout(plots jsonb, objects jsonb, west integer, east integer, north integer, south integer)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT SET timezone='UTC' AS $body$
    WITH p AS MATERIALIZED (
        SELECT item,ord,(item->>'col')::integer AS x,(item->>'row')::integer AS y
        FROM jsonb_array_elements(plots) WITH ORDINALITY AS cells(item,ord)
    ), o AS MATERIALIZED (
        SELECT item,(item->>'col')::integer AS x,(item->>'row')::integer AS y
        FROM jsonb_array_elements(objects) AS parts(item)
    )
    SELECT jsonb_array_length(plots) BETWEEN 12 AND (east-west+1)*(south-north+1)
       AND NOT EXISTS (SELECT FROM p WHERE (
           item ?& ARRAY['id','col','row','crop','plantedAt','readyAt','rotAt'] AND
           jsonb_typeof(item->'id')='number' AND (item->>'id')::integer=ord-1 AND
           jsonb_typeof(item->'col')='number' AND jsonb_typeof(item->'row')='number' AND
           x BETWEEN west AND east AND y BETWEEN north AND south AND (
             (item->'crop'='null' AND item->'plantedAt'='null' AND item->'readyAt'='null' AND item->'rotAt'='null')
             OR (jsonb_typeof(item->'crop')='string' AND length(item->>'crop')>0 AND
                 (item->>'plantedAt')::timestamptz < (item->>'readyAt')::timestamptz AND
                 (item->>'readyAt')::timestamptz < (item->>'rotAt')::timestamptz)
           )) IS NOT TRUE)
       AND NOT EXISTS (SELECT FROM o WHERE (
           item ?& ARRAY['id','kind','col','row','blocking','quantity'] AND
           length(item->>'id')>0 AND length(item->>'kind')>0 AND
           jsonb_typeof(item->'col')='number' AND jsonb_typeof(item->'row')='number' AND
           jsonb_typeof(item->'blocking')='boolean' AND
           jsonb_typeof(item->'quantity')='number' AND (item->>'quantity')::bigint>=1 AND
           x BETWEEN west AND east AND y BETWEEN north AND south) IS NOT TRUE)
       AND NOT EXISTS (SELECT FROM p GROUP BY x,y HAVING count(*)>1)
       AND NOT EXISTS (SELECT FROM o GROUP BY x,y HAVING count(*)>1)
       AND NOT EXISTS (SELECT FROM o GROUP BY item->>'id' HAVING count(*)>1)
       AND NOT EXISTS (SELECT FROM p JOIN o USING (x,y) WHERE o.item->'blocking'='true')
$body$;

-- A etapa Go converte datas e posições v1 antes de validar as linhas existentes.
ALTER TABLE farms ADD CONSTRAINT farms_layout_check
    CHECK(valid_farm_layout(plots,objects,min_col,max_col,min_row,max_row)) NOT VALID;
