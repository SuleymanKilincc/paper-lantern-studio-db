-- Day 10 / step 5: try the rules inside a transaction (then we undo everything)
BEGIN;

SELECT 'before' AS moment, (SELECT count(*) FROM assignments) AS assignments, (SELECT count(*) FROM bugs) AS bugs;

-- A game is cancelled: its assignments and its bugs go with it (CASCADE).
DELETE FROM games WHERE title = 'Paper Kites';
SELECT 'game deleted' AS moment, (SELECT count(*) FROM assignments) AS assignments, (SELECT count(*) FROM bugs) AS bugs;

-- An artist leaves: the bug stays, but nobody owns it any more (SET NULL).
DELETE FROM employees WHERE full_name = 'Deniz Yilmaz';
SELECT title, assigned_to FROM bugs WHERE title = 'Blurry texture on the harbor sign';

ROLLBACK;
