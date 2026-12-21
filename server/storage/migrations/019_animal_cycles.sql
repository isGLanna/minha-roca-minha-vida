-- A primeira coleta continua na data prometida, já com o novo pagamento.
-- O prazo mais longo só começa quando o animal reinicia a produção.
WITH rates(kind, hours, reward) AS (
    VALUES ('galinha', 24, 5), ('galinha-branca', 8, 6),
           ('porco', 12, 12), ('carneiro', 24, 10),
           ('vaca', 24, 10), ('nelore', 16, 11), ('holandesa', 12, 12),
           ('cavalo', 18, 15), ('egua', 16, 18)
)
UPDATE farms AS f
SET objects = (
    SELECT jsonb_agg(
        CASE WHEN hours IS NULL THEN obj ELSE
            jsonb_set(obj, '{production}', (obj->'production') || jsonb_build_object(
                'cooldownSeconds', hours * 3600,
                'coins', reward * (obj->'production'->>'quantity')::bigint
            ))
        END ORDER BY ord)
    FROM jsonb_array_elements(f.objects) WITH ORDINALITY AS entries(obj, ord)
    LEFT JOIN rates ON obj->>'kind' = rates.kind AND jsonb_typeof(obj->'production') = 'object'
)
WHERE EXISTS (
    SELECT FROM jsonb_array_elements(f.objects) AS entry(obj)
    JOIN rates ON obj->>'kind' = rates.kind AND jsonb_typeof(obj->'production') = 'object'
);
