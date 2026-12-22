-- Day 24 / step 1: hiring wave 4: 200 people, built from 20 first names x 10 roles
WITH first_names AS (
    SELECT name, (n - 1)::integer AS f
    FROM unnest(ARRAY['Ada', 'Bora', 'Cem', 'Dario', 'Ewa', 'Finn', 'Gia', 'Hugo', 'Ines', 'Jonas',
                      'Kira', 'Liam', 'Maja', 'Nico', 'Olga', 'Pavel', 'Rana', 'Sami', 'Timo', 'Uma'])
         WITH ORDINALITY AS t(name, n)
),
roles (l, last_name, department_name, job_title, manager_name, base_salary) AS (
    VALUES (0, 'Akin',    'QA',          'QA Tester',            'Priya Raman',    2200),
           (1, 'Berg',    'QA',          'QA Tester',            'Priya Raman',    2200),
           (2, 'Costa',   'QA',          'QA Tester',            'Priya Raman',    2200),
           (3, 'Dubois',  'Programming', 'Programmer',           'Mateus Silva',   2900),
           (4, 'Eriksen', 'Programming', 'Programmer',           'Mateus Silva',   2900),
           (5, 'Fischer', 'Art',         'Artist',               'Hana Kim',       2800),
           (6, 'Gomez',   'Art',         'Artist',               'Hana Kim',       2800),
           (7, 'Haas',    'Game Design', 'Game Designer',        'Kenji Watanabe', 3100),
           (8, 'Ito',     'Audio',       'Sound Designer',       'Lucas Moreau',   2700),
           (9, 'Jansen',  'Marketing',   'Marketing Specialist', 'Nadia Rossi',    2700)
)
INSERT INTO employees (full_name, hired_on, department_id, job_id, manager_id, salary, work_email)
SELECT fn.name || ' ' || r.last_name,
       DATE '2027-04-05' + (fn.f % 4) * 7,
       d.department_id, j.job_id, m.employee_id,
       r.base_salary + (fn.f % 5) * 100,
       lower(fn.name || '.' || r.last_name) || '@paperlantern.example'
FROM first_names AS fn
CROSS JOIN roles AS r
JOIN departments AS d ON d.department_name = r.department_name
JOIN jobs        AS j ON j.job_title       = r.job_title
JOIN employees   AS m ON m.full_name       = r.manager_name
ORDER BY fn.f, r.l;

-- 23 before + 200 = 223
SELECT count(*) AS people FROM employees;
