-- A etapa Go preserva as expansões e realoca apenas o que não couber na área inicial.
ALTER TABLE farms
    ALTER COLUMN min_col SET DEFAULT -2,
    ALTER COLUMN max_col SET DEFAULT 5,
    ALTER COLUMN min_row SET DEFAULT -2,
    ALTER COLUMN max_row SET DEFAULT 5,
    DROP CONSTRAINT farms_bounds_check,
    ADD CONSTRAINT farms_bounds_check CHECK (
        min_col <= -2 AND max_col >= 5 AND min_row <= -2 AND max_row >= 5 AND
        max_col::bigint-min_col+1 <= 64 AND max_row::bigint-min_row+1 <= 64 AND
        (max_col::bigint-min_col+1)%2 = 0 AND (max_row::bigint-min_row+1)%2 = 0
    ) NOT VALID;
