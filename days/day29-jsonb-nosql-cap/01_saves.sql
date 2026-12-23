-- Day 29 / step 1: one save file per player, stored as a JSON document
CREATE TABLE player_saves (
    player_id integer PRIMARY KEY REFERENCES players (player_id),
    save      jsonb   NOT NULL CHECK (jsonb_typeof(save) = 'object')
);

INSERT INTO player_saves (player_id, save)
SELECT n,
       jsonb_build_object(
           'level', 1 + (n * 7) % 40,
           'coins', (n * 137) % 5000,
           'inventory', CASE WHEN n % 500 = 42 THEN jsonb_build_array('lantern', 'map', 'golden_key')
                             WHEN n % 3 = 0 THEN jsonb_build_array('lantern', 'map')
                             ELSE jsonb_build_array('lantern') END,
           'settings', jsonb_build_object('language', CASE WHEN n % 4 = 0 THEN 'tr' ELSE 'en' END)
       )
       -- only some saves have this key: a document needs no fixed columns
       || CASE WHEN n % 1000 = 7 THEN jsonb_build_object('kite_colour', 'red') ELSE '{}'::jsonb END
FROM generate_series(1, 20000) AS n;

ANALYZE player_saves;

SELECT count(*) AS saves FROM player_saves;
