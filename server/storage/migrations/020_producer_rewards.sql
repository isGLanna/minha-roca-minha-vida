-- Atualiza só o pagamento. Preserva o prazo em andamento e a ordem no terreno.
WITH rates(kind, reward) AS (
    VALUES ('macieira', 80),
           ('bananeira', 88),
           ('mangueira', 144),
           ('coqueiro', 208),
           ('cerejeira', 165),
           ('cajueiro', 290),
           ('cajazeira', 379),
           ('goiabeira', 266),
           ('galinha', 18),
           ('galinha-branca', 10),
           ('porco', 23),
           ('vaca', 64),
           ('nelore', 48),
           ('holandesa', 40),
           ('carneiro', 54),
           ('cavalo', 66),
           ('egua', 64)
)
UPDATE farms AS f
SET objects = (
    SELECT jsonb_agg(
        CASE WHEN reward IS NULL THEN obj ELSE
            jsonb_set(obj, '{production,coins}', to_jsonb(reward * (obj->'production'->>'quantity')::bigint))
        END ORDER BY ord)
    FROM jsonb_array_elements(f.objects) WITH ORDINALITY AS entries(obj, ord)
    LEFT JOIN rates ON obj->>'kind' = rates.kind AND jsonb_typeof(obj->'production') = 'object'
)
WHERE EXISTS (
    SELECT FROM jsonb_array_elements(f.objects) AS entry(obj)
    JOIN rates ON obj->>'kind' = rates.kind AND jsonb_typeof(obj->'production') = 'object'
);
