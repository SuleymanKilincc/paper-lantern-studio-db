-- Day 16 / step 4: a row without a partner does not appear in an INNER JOIN
SELECT count(*) AS people FROM employees;

SELECT count(DISTINCT e.employee_id) AS people_with_a_game
FROM employees AS e
JOIN assignments AS a ON a.employee_id = e.employee_id;
