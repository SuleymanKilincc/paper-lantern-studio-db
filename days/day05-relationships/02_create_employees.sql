-- Day 5 / step 2: a table of people; department_id must exist in departments
CREATE TABLE employees (
    employee_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name      VARCHAR(100),
    job_title      VARCHAR(50),
    hired_on       DATE,
    department_id  INTEGER REFERENCES departments (department_id)
);
