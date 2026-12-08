-- Day 9 / step 6: one-to-one, a foreign key that is also UNIQUE
CREATE TABLE parking_spaces (
    space_code   VARCHAR(5) PRIMARY KEY,
    employee_id  INTEGER UNIQUE REFERENCES employees (employee_id)
);

INSERT INTO parking_spaces (space_code, employee_id) VALUES
    ('P1', 1),      -- Emre
    ('P2', 3),      -- Hana
    ('P3', NULL);   -- free

SELECT p.space_code, e.full_name
FROM parking_spaces AS p
LEFT JOIN employees AS e ON e.employee_id = p.employee_id
ORDER BY p.space_code;
