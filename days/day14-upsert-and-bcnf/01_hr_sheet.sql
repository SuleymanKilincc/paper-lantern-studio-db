-- Day 14 / step 1: HR's hiring list, exactly as it arrived (dates are day/month/year text)
CREATE TABLE hr_sheet (
    row_no      INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name   TEXT,
    job_title   TEXT,
    department  TEXT,
    start_date  TEXT,
    work_email  TEXT
);

INSERT INTO hr_sheet (full_name, job_title, department, start_date, work_email) VALUES
    ('Tomas Novak',     'QA Tester',     'QA',          '11/01/2027', 'tomas.novak@paperlantern.example'),
    (' Chloe Martin ',  'QA Tester',     'qa',          '11/01/2027', ' Chloe.Martin@PaperLantern.example'),
    ('Yuki Tanaka',     'QA Tester',     'QA',          '18/01/2027', 'yuki.tanaka@paperlantern.example'),
    ('Mina Park',       'Programmer',    'Programming', '18/01/2027', 'mina.park@paperlantern.example'),
    ('Kenji Watanabe',  'Programmer',    'Game Design', '01/10/2026', 'kenji@paperlantern.example'),
    ('Mateus Silva',    'Programmer',    'Programming', '01/12/2026', 'mateus@paperlantern.example'),
    ('Zoe Laurent',     'Producer',      'Legal',       '25/01/2027', 'zoe.laurent@paperlantern.example');

SELECT * FROM hr_sheet ORDER BY row_no;
