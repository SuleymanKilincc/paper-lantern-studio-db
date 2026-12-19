-- Day 16 / step 5: one row per matching PAIR (joining on a shared game multiplies the rows)
SELECT count(*) AS people_on_moonlit_harbor FROM assignments WHERE game_id = 1;

SELECT count(*) AS bugs_in_moonlit_harbor FROM bugs WHERE game_id = 1;

SELECT count(*) AS pairs
FROM assignments AS a
JOIN bugs AS b ON b.game_id = a.game_id
WHERE a.game_id = 1;
