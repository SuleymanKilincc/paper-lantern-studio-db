-- Day 15 / step 1: Ingrid hands over the monthly salaries (the three founders have not decided theirs yet)
ALTER TABLE employees ADD COLUMN salary NUMERIC(10,2) CONSTRAINT salary_positive CHECK (salary > 0);

UPDATE employees SET salary = 4200 WHERE full_name = 'Kenji Watanabe';
UPDATE employees SET salary = 3300 WHERE full_name = 'Sofia Herrera';
UPDATE employees SET salary = 3100 WHERE full_name = 'Lucas Moreau';
UPDATE employees SET salary = 3900 WHERE full_name = 'Priya Raman';
UPDATE employees SET salary = 4600 WHERE full_name = 'Ingrid Johansson';
UPDATE employees SET salary = 4800 WHERE full_name = 'Amara Okafor';
UPDATE employees SET salary = 3000 WHERE full_name = 'Mateus Silva';
UPDATE employees SET salary = 2900 WHERE full_name = 'Deniz Yilmaz';
UPDATE employees SET salary = 2200 WHERE full_name = 'Tomas Novak';
UPDATE employees SET salary = 2300 WHERE full_name = 'Chloe Martin';
UPDATE employees SET salary = 2200 WHERE full_name = 'Yuki Tanaka';
UPDATE employees SET salary = 2800 WHERE full_name = 'Mina Park';

SELECT employee_id, full_name, hired_on, salary FROM employees ORDER BY employee_id;
