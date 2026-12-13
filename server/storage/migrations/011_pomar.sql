-- A data e a recompensa da safra atual continuam garantidas.
-- O intervalo exibido anuncia a duração do próximo ciclo.
UPDATE farms AS f
SET objects = (
    SELECT jsonb_agg(
        CASE WHEN days IS NULL OR NOT (obj ? 'production') THEN obj
             ELSE jsonb_set(obj, '{production,cooldownSeconds}', to_jsonb(days * 86400)) END
        ORDER BY ord)
    FROM jsonb_array_elements(f.objects) WITH ORDINALITY AS trees(obj, ord)
    LEFT JOIN (VALUES ('macieira', 2), ('bananeira', 2), ('cerejeira', 3),
                      ('mangueira', 3), ('coqueiro', 4)) AS schedule(kind, days)
        ON obj->>'kind' = schedule.kind
)
WHERE jsonb_array_length(f.objects) > 0;

-- Lotes já plantados continuam colhíveis. Sementes guardadas viram mudas.
UPDATE farms
SET inventory = (inventory - 'goiaba') || jsonb_build_object('goiabeira',
    COALESCE((inventory->>'goiabeira')::bigint, 0) + (inventory->>'goiaba')::bigint)
WHERE inventory ? 'goiaba';
