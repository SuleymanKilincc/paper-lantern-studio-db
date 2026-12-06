-- Day 4 / step 1: the problem: two rows that look exactly the same
INSERT INTO departments (department_name, floor, budget)
VALUES ('Art', 2, 180000.00);

SELECT * FROM departments WHERE department_name = 'Art';
