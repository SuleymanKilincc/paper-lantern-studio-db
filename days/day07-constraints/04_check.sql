-- Day 7 / step 4: some values must make sense
ALTER TABLE departments ADD CONSTRAINT floor_exists CHECK (floor BETWEEN 1 AND 3);
ALTER TABLE departments ADD CONSTRAINT budget_not_negative CHECK (budget >= 0);

SELECT department_name, floor, budget FROM departments ORDER BY department_id;
