CREATE OR REPLACE FUNCTION farm_quarter(kind text) RETURNS boolean LANGUAGE sql IMMUTABLE STRICT AS $body$
    SELECT farm_tree(kind) OR kind IN (
        'galinha','galinha-branca','porco','carneiro','vaca','nelore','holandesa','boi','cavalo','egua',
        'pintinho','bezerro','potro','leitao','cordeiro')
$body$;

-- Mesma grade de 36 bits de terrain.Footprint. O zero indica posição inválida.
-- Cada linha tem seis bits. A coluna inicial fica no bit menos significativo.
CREATE FUNCTION farm_footprint(kind text, anchor integer) RETURNS bigint LANGUAGE sql IMMUTABLE STRICT AS $body$
    SELECT CASE
        WHEN NOT farm_quarter(kind) THEN CASE WHEN anchor=0 THEN (1::bigint<<36)-1 ELSE 0 END
        WHEN anchor BETWEEN 0 AND 3 THEN
            (7::bigint | (7::bigint<<6) | (7::bigint<<12)) << (3*(anchor%2) + 18*(anchor/2))
        WHEN anchor BETWEEN 4 AND 12 THEN
            CASE WHEN kind IN ('galinha','galinha-branca','pintinho','bezerro','potro','leitao','cordeiro')
                     THEN 3::bigint | (3::bigint<<6)
                 WHEN kind IN ('vaca','nelore','holandesa','boi','cavalo','egua') AND (anchor-4)%3 < 2
                     THEN 15::bigint | (15::bigint<<6)
                 ELSE 0 END << (2*((anchor-4)%3) + 12*((anchor-4)/3))
        ELSE 0
    END
$body$;

-- Objetos antigos sem slot usam o primeiro quadrante.
CREATE OR REPLACE FUNCTION valid_farm_layout(plots jsonb, objects jsonb, west integer, east integer, north integer, south integer)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT SET timezone='UTC' AS $body$
    WITH p AS MATERIALIZED (
        SELECT item,(item->>'col')::integer AS x,(item->>'row')::integer AS y
        FROM jsonb_array_elements(plots) AS cells(item)
    ), o AS MATERIALIZED (
        SELECT item,(item->>'col')::integer AS x,(item->>'row')::integer AS y,
            farm_footprint(item->>'kind', coalesce(item->>'slot','0')::integer) AS footprint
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
       AND NOT EXISTS (SELECT FROM o WHERE (
           (NOT (item ? 'slot') OR jsonb_typeof(item->'slot')='number')
           AND footprint>0
           AND (NOT farm_quarter(item->>'kind') OR
                (item->'blocking'=to_jsonb(farm_tree(item->>'kind')) AND item->>'quantity'='1'))
       ) IS NOT TRUE)
       -- Cada bit pode ser ocupado apenas uma vez.
       AND NOT EXISTS (SELECT FROM o GROUP BY x,y HAVING
           sum(bit_count(footprint::bit(36))) <> bit_count(bit_or(footprint)::bit(36)))
       AND NOT EXISTS (SELECT FROM o GROUP BY item->>'id' HAVING count(*)>1)
       AND NOT EXISTS (SELECT FROM p JOIN o USING (x,y) WHERE o.item->'blocking'='true')
$body$;
