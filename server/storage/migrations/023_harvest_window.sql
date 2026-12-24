-- Amplia a janela de safras válidas sem reviver as que já apodreceram.
WITH active AS (
  SELECT user_id, ord, item,
         (item->>'rotAt')::timestamptz AS expires,
         (item->>'readyAt')::timestamptz + greatest(
           interval '12 hours',
           (item->>'readyAt')::timestamptz - (item->>'plantedAt')::timestamptz
         ) AS deadline
  FROM farms CROSS JOIN LATERAL jsonb_array_elements(plots) WITH ORDINALITY AS p(item, ord)
), adjusted AS (
  SELECT user_id, jsonb_agg(
    CASE WHEN expires > now() AND deadline > expires
         THEN jsonb_set(item, '{rotAt}', to_jsonb(deadline))
         ELSE item END ORDER BY ord
  ) AS plots
  FROM active GROUP BY user_id
  HAVING bool_or(expires > now() AND deadline > expires)
)
UPDATE farms f SET plots = a.plots FROM adjusted a WHERE f.user_id = a.user_id;
