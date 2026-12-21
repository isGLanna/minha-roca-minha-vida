-- Contas anteriores não têm registros de crescimento no caderno.
ALTER TABLE farms ADD COLUMN young_animals jsonb NOT NULL DEFAULT '[]'::jsonb
    CHECK (jsonb_typeof(young_animals) = 'array');
