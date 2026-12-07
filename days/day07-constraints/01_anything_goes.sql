-- Day 7 / step 1: what does the database accept today? (then we undo it)
BEGIN;
INSERT INTO departments (department_name, floor, budget) VALUES
    (NULL,  -4, -500.00),
    ('Art',  2,    0.00);

SELECT * FROM departments ORDER BY department_id;

ROLLBACK;
