-- Day 2 / step 7: precision and scale
SELECT 1234.567::numeric(12,2) AS rounded_to_cents,
       12.5::numeric(12,2)     AS padded_with_zeros;
