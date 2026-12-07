-- Day 5 / step 3: the founders and the first hires
-- (2 = Programming, 3 = Game Design, 7 = Art, 1 = Audio, 6 = QA, 5 = Finance)
INSERT INTO employees (full_name, job_title, hired_on, department_id) VALUES
    ('Emre Aksoy',       'Programmer',     '2026-01-15', 2),
    ('Marek Nowak',      'Game Designer',  '2026-01-15', 3),
    ('Hana Kim',         'Artist',         '2026-01-15', 7),
    ('Kenji Watanabe',   'Programer',      '2026-10-01', 2),
    ('Sofia Herrera',    'Artist',         '2026-10-12', 7),
    ('Lucas Moreau',     'Sound Designer', '2026-11-02', 1),
    ('Priya Raman',      'QA Lead',        '2026-11-09', 6),
    ('Ingrid Johansson', 'Accountant',     '2026-11-16', 5);

SELECT * FROM employees ORDER BY employee_id;
