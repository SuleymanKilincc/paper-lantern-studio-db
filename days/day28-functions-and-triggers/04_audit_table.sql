-- Day 28 / step 4: a place to write down every salary change
CREATE TABLE salary_audit (
    audit_id    integer       GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    employee_id integer       NOT NULL REFERENCES employees (employee_id),
    old_salary  numeric(10,2),
    new_salary  numeric(10,2),
    changed_by  text          NOT NULL DEFAULT current_user,
    changed_at  timestamptz   NOT NULL DEFAULT now()
);
