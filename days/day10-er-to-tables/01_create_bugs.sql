-- Day 10 / step 1: the drawing becomes a table. Every pointer is named after its role.
CREATE TABLE bugs (
    bug_id       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title        VARCHAR(120) NOT NULL,
    severity     VARCHAR(10) NOT NULL
        CONSTRAINT severity_known CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    status       VARCHAR(10) NOT NULL DEFAULT 'open'
        CONSTRAINT status_known CHECK (status IN ('open', 'fixed', 'wont_fix')),
    reported_on  DATE NOT NULL DEFAULT CURRENT_DATE,
    game_id      INTEGER NOT NULL REFERENCES games (game_id),
    reported_by  INTEGER NOT NULL REFERENCES employees (employee_id),
    assigned_to  INTEGER REFERENCES employees (employee_id)
);
