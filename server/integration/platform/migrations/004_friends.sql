CREATE TABLE friendships (
    sender_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
    recipient_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
    accepted boolean NOT NULL DEFAULT false,
    PRIMARY KEY (sender_id, recipient_id),
    CHECK (sender_id <> recipient_id)
);
CREATE INDEX friendships_recipient_idx ON friendships (recipient_id);
-- A direção identifica quem pode responder. Não há dois convites para o mesmo par.
CREATE UNIQUE INDEX friendships_pair_idx ON friendships
    (least(sender_id, recipient_id), greatest(sender_id, recipient_id));
