-- Day 25 / step 8: indexes are not free: they take space, and every write must update them
SELECT pg_size_pretty(pg_relation_size('play_sessions')) AS the_table;

SELECT indexrelname AS index_name,
       pg_size_pretty(pg_relation_size(indexrelid)) AS size
FROM pg_stat_user_indexes
WHERE relname = 'play_sessions'
ORDER BY indexrelname;
