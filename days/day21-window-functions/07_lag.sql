-- Day 21 / step 7: LAG looks at the previous row; here, days between one hire and the next
SELECT full_name,
       hired_on,
       lag(full_name) OVER (ORDER BY hired_on, full_name) AS previous_hire,
       hired_on - lag(hired_on) OVER (ORDER BY hired_on, full_name) AS days_since_previous
FROM employees
WHERE hired_on >= DATE '2027-01-01'
ORDER BY hired_on, full_name;
