-- Day 13 / step 4: joining the three tables back must give exactly the rows we started with
SELECT count(*) AS rows_that_match
FROM playtests_before AS b
JOIN playtests AS p ON p.email = b.email AND p.game_title = b.game_title
JOIN testers   AS t ON t.email = p.email
JOIN countries AS c ON c.country = t.country
WHERE t.tester_name = b.tester_name
  AND t.country     = b.country
  AND c.currency    = b.currency;

DROP TABLE playtests_before;
