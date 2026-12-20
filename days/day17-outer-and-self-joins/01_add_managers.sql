-- Day 17 / step 1: the studio grows managers. A manager is also an employee, so the column points back at employees.
ALTER TABLE employees
    ADD COLUMN manager_id INTEGER REFERENCES employees (employee_id)
    CONSTRAINT not_own_manager CHECK (manager_id <> employee_id);

-- Emre leads the studio, so his manager_id stays NULL
UPDATE employees SET manager_id = 1
WHERE full_name IN ('Marek Nowak', 'Hana Kim', 'Ingrid Johansson', 'Amara Okafor');

UPDATE employees SET manager_id = 1
WHERE full_name IN ('Kenji Watanabe', 'Mateus Silva', 'Mina Park', 'Priya Raman');

UPDATE employees SET manager_id = 2 WHERE full_name = 'Lucas Moreau';
UPDATE employees SET manager_id = 3 WHERE full_name IN ('Sofia Herrera', 'Deniz Yilmaz');
UPDATE employees SET manager_id = 7 WHERE full_name IN ('Tomas Novak', 'Chloe Martin', 'Yuki Tanaka');

SELECT employee_id, full_name, manager_id FROM employees ORDER BY employee_id;
