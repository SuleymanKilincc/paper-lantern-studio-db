-- Day 4 / step 5: new rows get their number automatically
INSERT INTO departments (department_name, floor, budget)
VALUES ('Production', 1, 70000.00)
RETURNING department_id, department_name;
