-- Day 13 / step 1: what depends on what in playtests? (the counting test from Day 11)
SELECT count(*)                                  AS rows_in_the_table,
       count(DISTINCT (email, game_title))       AS key_pairs,
       count(DISTINCT email)                     AS testers,
       count(DISTINCT (email, tester_name))      AS email_name_pairs,
       count(DISTINCT (email, country))          AS email_country_pairs,
       count(DISTINCT country)                   AS countries,
       count(DISTINCT (country, currency))       AS country_currency_pairs
FROM playtests;
