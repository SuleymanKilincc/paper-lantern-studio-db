-- Day 2 / step 1: why money is never stored as a "float"
SELECT 0.1::double precision + 0.2::double precision                         AS float_sum,
       0.1::numeric + 0.2::numeric                                           AS numeric_sum,
       0.1::double precision + 0.2::double precision = 0.3::double precision AS float_is_exact,
       0.1::numeric + 0.2::numeric = 0.3::numeric                            AS numeric_is_exact;
