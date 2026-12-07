-- Day 6 / step 4: every job title gets exactly one row
CREATE TABLE jobs (
    job_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    job_title  VARCHAR(50) NOT NULL UNIQUE
);

INSERT INTO jobs (job_title) VALUES
    ('Programmer'),
    ('Game Designer'),
    ('Artist'),
    ('Sound Designer'),
    ('QA Lead'),
    ('Accountant'),
    ('Producer');

SELECT * FROM jobs ORDER BY job_id;
