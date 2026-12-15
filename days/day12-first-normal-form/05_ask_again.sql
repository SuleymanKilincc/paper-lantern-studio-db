-- Day 12 / step 5: questions that were hard on the sheet are now one exact line each

-- Who tests on a tablet? (no LIKE '%tablet%', no guessing)
SELECT email FROM tester_devices WHERE device = 'tablet' ORDER BY email;

-- How many tester and game pairs do we have, and how many separate testers?
SELECT count(*) AS tester_game_pairs, count(DISTINCT email) AS testers FROM playtests;
