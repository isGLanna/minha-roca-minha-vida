-- Remover canteiros pode deixar a grade vazia. Os IDs permanecem estáveis mesmo com lacunas.
CREATE OR REPLACE FUNCTION valid_farm_layout(plots jsonb, objects jsonb, west integer, east integer, north integer, south integer)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT SET timezone='UTC' AS $body$
    WITH p AS MATERIALIZED (
        SELECT item,(item->>'col')::integer AS x,(item->>'row')::integer AS y
        FROM jsonb_array_elements(plots) AS cells(item)
    ), o AS MATERIALIZED (
        SELECT item,(item->>'col')::integer AS x,(item->>'row')::integer AS y
        FROM jsonb_array_elements(objects) AS parts(item)
    )
    SELECT jsonb_array_length(plots) BETWEEN 0 AND (east-west+1)*(south-north+1)
       AND NOT EXISTS (SELECT FROM p WHERE (
           item ?& ARRAY['id','col','row','crop','plantedAt','readyAt','rotAt'] AND
           jsonb_typeof(item->'id')='number' AND (item->>'id')::bigint>=0 AND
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
       AND NOT EXISTS (SELECT FROM p GROUP BY item->>'id' HAVING count(*)>1)
       AND NOT EXISTS (SELECT FROM p GROUP BY x,y HAVING count(*)>1)
       AND NOT EXISTS (SELECT FROM o GROUP BY x,y HAVING count(*)>1)
       AND NOT EXISTS (SELECT FROM o GROUP BY item->>'id' HAVING count(*)>1)
       AND NOT EXISTS (SELECT FROM p JOIN o USING (x,y) WHERE o.item->'blocking'='true')
$body$;
