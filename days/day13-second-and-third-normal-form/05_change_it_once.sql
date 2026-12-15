-- Day 13 / step 5: a fact lives in one place, so a change is one UPDATE (then we undo it)
BEGIN;

UPDATE testers SET country = 'Germany' WHERE email = 'aylin.demir@example.org';

SELECT p.email, p.game_title, t.country, c.currency
FROM playtests AS p
JOIN testers   AS t ON t.email   = p.email
JOIN countries AS c ON c.country = t.country
WHERE p.email = 'aylin.demir@example.org'
ORDER BY p.game_title;

ROLLBACK;
