-- Day 21 / step 6: running totals

-- the quarterly report: hires per month, and the total so far
SELECT to_char(hired_on, 'YYYY-MM') AS month,
       count(*)                     AS hired,
       sum(count(*)) OVER (ORDER BY to_char(hired_on, 'YYYY-MM')) AS hired_so_far
FROM employees
WHERE hired_on >= DATE '2027-01-01' AND hired_on < DATE '2027-04-01'
GROUP BY to_char(hired_on, 'YYYY-MM')
ORDER BY month;

-- a surprise: rows with the same date are "peers" and get the same running count
SELECT full_name,
       hired_on,
       count(*) OVER (ORDER BY hired_on)              AS counted_by_date,
       count(*) OVER (ORDER BY hired_on, employee_id) AS counted_one_by_one
FROM employees
WHERE hired_on >= DATE '2027-01-01' AND hired_on < DATE '2027-02-01'
ORDER BY hired_on, employee_id;
