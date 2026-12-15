-- Day 14 / step 3: new people are inserted, people we already have are updated (an "upsert")
INSERT INTO employees (full_name, hired_on, department_id, job_id, work_email)
SELECT trim(h.full_name),
       to_date(trim(h.start_date), 'DD/MM/YYYY'),
       d.department_id,
       j.job_id,
       lower(trim(h.work_email))
FROM hr_sheet AS h
JOIN departments AS d ON lower(d.department_name) = lower(trim(h.department))
JOIN jobs        AS j ON j.job_title = trim(h.job_title)
ON CONFLICT (work_email) DO UPDATE
    SET department_id = EXCLUDED.department_id,
        job_id        = EXCLUDED.job_id
RETURNING full_name, department_id, job_id;
