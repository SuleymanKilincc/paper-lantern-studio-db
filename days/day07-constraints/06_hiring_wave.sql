-- Day 7 / step 6: hiring wave 1, with the list corrected
-- (9 = Production, 2 = Programming, 7 = Art; jobs: 7 = Producer, 1 = Programmer, 3 = Artist)
INSERT INTO employees (full_name, work_email, hired_on, department_id, job_id) VALUES
    ('Amara Okafor', 'amara@paperlantern.example',  '2026-12-01', 9, 7),
    ('Mateus Silva', 'mateus@paperlantern.example', '2026-12-01', 2, 1),
    ('Deniz Yilmaz', 'deniz@paperlantern.example',  '2026-12-01', 7, 3);

SELECT e.full_name, j.job_title, d.department_name, e.hired_on
FROM employees AS e
JOIN departments AS d ON d.department_id = e.department_id
JOIN jobs AS j ON j.job_id = e.job_id
ORDER BY e.employee_id;
