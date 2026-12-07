-- Day 8 / step 1: which things do we keep records about?
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
