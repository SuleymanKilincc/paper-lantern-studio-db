-- Day 21 / step 1: hiring wave 3 brings three job titles the studio did not have
INSERT INTO jobs (job_title)
VALUES ('Data Analyst'), ('Database Engineer'), ('Marketing Specialist')
ON CONFLICT (job_title) DO NOTHING;

SELECT job_title FROM jobs ORDER BY job_title;
