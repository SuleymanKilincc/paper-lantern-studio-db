-- Day 4 / step 3: give every row an identity of its own
ALTER TABLE departments
    ADD COLUMN department_id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY;

SELECT department_id, department_name, floor, budget
FROM departments
ORDER BY department_id;
