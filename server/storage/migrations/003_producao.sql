ALTER TABLE farms ADD COLUMN products jsonb NOT NULL DEFAULT '{}';

CREATE FUNCTION valid_farm_products(stock jsonb, objects jsonb)
RETURNS boolean LANGUAGE sql IMMUTABLE STRICT SET timezone='UTC' AS $body$
    SELECT jsonb_typeof(stock)='object'
      AND NOT EXISTS (
        SELECT FROM jsonb_each(stock) goods WHERE
          (length(goods.key)>0 AND jsonb_typeof(goods.value)='number'
           AND (goods.value::text)::bigint>=0) IS NOT TRUE
      )
      AND NOT EXISTS (
        SELECT FROM jsonb_array_elements(objects) item
        CROSS JOIN LATERAL (SELECT item->'production' AS cycle) producer
        WHERE item ? 'production' AND (
          jsonb_typeof(cycle)='object'
          AND cycle ?& ARRAY['product','label','quantity','readyAt','cooldownSeconds','coins','xp']
          AND length(cycle->>'product')>0 AND length(cycle->>'label')>0
          AND jsonb_typeof(cycle->'readyAt')='string' AND isfinite((cycle->>'readyAt')::timestamptz)
          AND jsonb_typeof(cycle->'quantity')='number'
          AND (cycle->>'quantity')::bigint BETWEEN 1 AND (item->>'quantity')::bigint
          AND jsonb_typeof(cycle->'cooldownSeconds')='number' AND (cycle->>'cooldownSeconds')::bigint>0
          AND jsonb_typeof(cycle->'coins')='number' AND (cycle->>'coins')::bigint>=0
          AND jsonb_typeof(cycle->'xp')='number' AND (cycle->>'xp')::bigint>=0
        ) IS NOT TRUE
      )
$body$;

ALTER TABLE farms ADD CONSTRAINT farms_production_check
    CHECK (valid_farm_products(products,objects));
