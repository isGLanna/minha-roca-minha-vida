-- Nos giros ímpares o retângulo cobre quatro linhas de dois bits.
CREATE FUNCTION farm_footprint(kind text, anchor integer, rotation integer)
RETURNS bigint LANGUAGE sql IMMUTABLE STRICT AS $body$
 SELECT CASE WHEN anchor >= 4 AND rotation % 2 <> 0
      AND kind IN ('vaca','nelore','holandesa','boi','cavalo','egua')
    THEN CASE WHEN anchor <= 9 THEN
      (3::bigint | (3::bigint<<6) | (3::bigint<<12) | (3::bigint<<18))
      << (2*((anchor-4)%3) + 12*((anchor-4)/3))
      ELSE 0 END
    ELSE farm_footprint(kind, anchor) END
$body$;

-- Em mapas antigos só o desenho girava. Se a nova área não couber,
-- conserve a ocupação original apenas no quadrado em conflito.
WITH parts AS (
 SELECT user_id, item, ord, item->>'col' AS x, item->>'row' AS y,
     farm_footprint(item->>'kind', coalesce(item->>'slot','0')::integer,
         coalesce(item->>'rotation','0')::integer) AS area
 FROM farms CROSS JOIN LATERAL jsonb_array_elements(objects) WITH ORDINALITY AS obj(item,ord)
 WHERE objects @> '[{"rotation":1}]' OR objects @> '[{"rotation":3}]'
), conflicts AS (
 SELECT user_id,x,y FROM parts GROUP BY user_id,x,y
 HAVING min(area)=0 OR sum(bit_count(area::bit(36)))<>bit_count(bit_or(area)::bit(36))
), fixed AS (
 SELECT p.user_id,jsonb_agg(CASE WHEN c.user_id IS NOT NULL
    AND item->>'kind' IN ('vaca','nelore','holandesa','boi','cavalo','egua')
    AND (item->>'slot')::integer>=4 AND item->>'rotation' IN ('1','3')
    THEN jsonb_set(item,'{rotation}',to_jsonb((item->>'rotation')::integer-1))
    ELSE item END ORDER BY ord) AS objects
 FROM parts p LEFT JOIN conflicts c USING(user_id,x,y)
 GROUP BY p.user_id HAVING count(c.user_id)>0
)
UPDATE farms f SET objects=fixed.objects FROM fixed WHERE f.user_id=fixed.user_id;

CREATE OR REPLACE FUNCTION valid_farm_layout(plots jsonb, objects jsonb, west integer, east integer, north integer, south integer)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT SET timezone='UTC' AS $body$
    WITH p AS MATERIALIZED (
        SELECT item,(item->>'col')::integer AS x,(item->>'row')::integer AS y
        FROM jsonb_array_elements(plots) AS cells(item)
    ), o AS MATERIALIZED (
        SELECT item,(item->>'col')::integer AS x,(item->>'row')::integer AS y,
            farm_footprint(item->>'kind', coalesce(item->>'slot','0')::integer, coalesce(item->>'rotation','0')::integer) AS footprint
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
