-- Day 29 / step 4: a GIN index lists, for every key and value, the rows that contain it
CREATE INDEX player_saves_save_idx ON player_saves USING gin (save);
ANALYZE player_saves;

EXPLAIN (COSTS OFF)
SELECT player_id FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';

SELECT player_id FROM player_saves
WHERE save @> '{"inventory": ["golden_key"]}'
ORDER BY player_id
LIMIT 5;
