BEGIN;
-- Day 30 / step 2: migration 1: players get a status. All of it happens, or none of it.
ALTER TABLE players ADD COLUMN status text;

UPDATE players SET status = 'active';

ALTER TABLE players ALTER COLUMN status SET NOT NULL;
ALTER TABLE players ALTER COLUMN status SET DEFAULT 'active';
ALTER TABLE players ADD CONSTRAINT players_status_check CHECK (status IN ('active', 'closed'));

INSERT INTO schema_migrations (version, name) VALUES (1, 'players get a status');
COMMIT;

SELECT version, name FROM schema_migrations ORDER BY version;
