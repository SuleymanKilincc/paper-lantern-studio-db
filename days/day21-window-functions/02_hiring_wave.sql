-- Day 21 / step 2: eight newcomers, written with names and turned into ids by joins
WITH newcomers (full_name, hired_on, department_name, job_title, manager_name, salary) AS (
    VALUES
        ('Omar Haddad',    DATE '2027-02-01', 'Finance',     'Accountant',           'Ingrid Johansson', 4000),
        ('Zeynep Sahin',   DATE '2027-02-01', 'Production',  'Data Analyst',         'Amara Okafor',     3600),
        ('Nadia Rossi',    DATE '2027-02-08', 'Marketing',   'Marketing Specialist', 'Emre Aksoy',       3000),
        ('Burak Celik',    DATE '2027-02-15', 'Programming', 'Database Engineer',    'Emre Aksoy',       4400),
        ('Arjun Mehta',    DATE '2027-03-01', 'Programming', 'Programmer',           'Mateus Silva',     3000),
        ('Elena Popescu',  DATE '2027-03-01', 'Art',         'Artist',               'Hana Kim',         3300),
        ('Kofi Mensah',    DATE '2027-03-15', 'Audio',       'Sound Designer',       'Lucas Moreau',     3100),
        ('Sara Lindqvist', DATE '2027-03-15', 'QA',          'QA Tester',            'Priya Raman',      2300)
)
INSERT INTO employees (full_name, hired_on, department_id, job_id, manager_id, salary, work_email)
SELECT n.full_name, n.hired_on, d.department_id, j.job_id, m.employee_id, n.salary,
       lower(replace(n.full_name, ' ', '.')) || '@paperlantern.example'
FROM newcomers   AS n
JOIN departments AS d ON d.department_name = n.department_name
JOIN jobs        AS j ON j.job_title       = n.job_title
JOIN employees   AS m ON m.full_name       = n.manager_name
ORDER BY n.hired_on, n.full_name;

-- a join drops rows without a word (Day 14), so count: 15 before + 8 = 23
SELECT count(*) AS people, count(salary) AS known_salaries FROM employees;
