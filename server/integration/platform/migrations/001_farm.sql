CREATE TABLE farms (
    user_id uuid PRIMARY KEY REFERENCES users,
    coins bigint NOT NULL CHECK (coins >= 0),
    green_coins bigint NOT NULL CHECK (green_coins >= 0),
    xp bigint NOT NULL CHECK (xp >= 0),
    version bigint NOT NULL CHECK (version >= 1),
    plots jsonb NOT NULL CHECK (jsonb_array_length(plots) = 12),
    avatar jsonb NOT NULL,
    inventory jsonb NOT NULL CHECK (jsonb_typeof(inventory) = 'object')
);
CREATE TABLE farm_commands (
    user_id uuid NOT NULL REFERENCES users,
    request_id text NOT NULL,
    digest text NOT NULL,
    PRIMARY KEY (user_id, request_id)
);
CREATE TABLE payment_credits (
    provider text NOT NULL,
    payment_id text NOT NULL,
    user_id uuid NOT NULL REFERENCES users,
    amount bigint NOT NULL CHECK (amount > 0),
    PRIMARY KEY (provider, payment_id)
);
CREATE INDEX payment_credits_user_idx ON payment_credits (user_id);
CREATE TABLE legacy_user_ids (
    legacy_id text PRIMARY KEY,
    user_id uuid UNIQUE NOT NULL REFERENCES users
);
CREATE TABLE legacy_imports (
    source text PRIMARY KEY,
    digest text NOT NULL,
    completed_at timestamptz NOT NULL DEFAULT now()
);
