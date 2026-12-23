-- Day 29 / step 5: change one key; the row is still rewritten as a whole
UPDATE player_saves
SET save = jsonb_set(save, '{level}', to_jsonb((save ->> 'level')::integer + 1))
WHERE player_id = 42;

UPDATE player_saves
SET save = save || '{"kite_colour": "blue"}'
WHERE player_id = 42;

SELECT jsonb_pretty(save) AS save FROM player_saves WHERE player_id = 42;
