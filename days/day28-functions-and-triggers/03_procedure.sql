-- Day 28 / step 3: a procedure does something, with the rules built in
CREATE PROCEDURE give_raise(p_employee_id integer, p_percent numeric)
LANGUAGE plpgsql
AS $$
BEGIN
    IF p_percent IS NULL OR p_percent <= 0 OR p_percent > 30 THEN
        RAISE EXCEPTION 'raise must be between 0 and 30 percent, got %', p_percent;
    END IF;

    UPDATE employees
    SET salary = round(salary * (1 + p_percent / 100), 2)
    WHERE employee_id = p_employee_id AND salary IS NOT NULL;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'no employee % with a recorded salary', p_employee_id;
    END IF;
END
$$;

CALL give_raise(4, 5);

SELECT full_name, salary FROM employees WHERE employee_id = 4;
