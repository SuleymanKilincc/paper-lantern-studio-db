-- Day 14 / step 2: add the job titles we do not know yet; skip the ones we do
INSERT INTO jobs (job_title)
SELECT DISTINCT trim(job_title) FROM hr_sheet
ON CONFLICT (job_title) DO NOTHING;

SELECT * FROM jobs ORDER BY job_title;
