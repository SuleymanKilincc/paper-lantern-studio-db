-- Day 29 / step 3: who owns the golden key? @> means "contains"
EXPLAIN (COSTS OFF)
SELECT player_id FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';

SELECT count(*) AS owners FROM player_saves WHERE save @> '{"inventory": ["golden_key"]}';
