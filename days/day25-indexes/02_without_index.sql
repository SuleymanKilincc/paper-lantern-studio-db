-- Day 25 / step 2: how would the database find one player? Ask for the plan.
EXPLAIN (COSTS OFF)
SELECT * FROM play_sessions WHERE player_id = 4242;
