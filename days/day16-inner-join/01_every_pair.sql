-- Day 16 / step 1: a join starts from EVERY possible pair of rows, then keeps the ones that match

-- all combinations of people, games and assignment rows (15 x 2 x 9)
SELECT count(*) AS all_combinations
FROM employees CROSS JOIN games CROSS JOIN assignments;

-- keep only the combinations where the numbers agree
SELECT count(*) AS true_pairs
FROM employees AS e CROSS JOIN games AS g CROSS JOIN assignments AS a
WHERE a.employee_id = e.employee_id
  AND a.game_id     = g.game_id;
