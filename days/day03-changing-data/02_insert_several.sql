-- Day 3 / step 2: several rows in one INSERT
INSERT INTO departments (department_name, floor, budget) VALUES
    ('Marketing', 1, 90000.00),
    ('Finance',   1, 60000.00);

SELECT * FROM departments;
