-- Day 10 / step 2: Priya's first bug list
INSERT INTO bugs (title, severity, game_id, reported_by, assigned_to) VALUES
    ('Ship sinks through the pier',        'high',     1, 7, 11),  -- Priya -> Mateus
    ('Save file corrupts on exit',         'critical', 1, 7,  1),  -- Priya -> Emre
    ('Typo in the credits',                'low',      1, 3, NULL),-- Hana  -> nobody yet
    ('Blurry texture on the harbor sign',  'medium',   1, 7, 12),  -- Priya -> Deniz
    ('Kite string clips through walls',    'medium',   2, 7,  4),  -- Priya -> Kenji
    ('Menu music loops twice',             'low',      2, 7,  6),  -- Priya -> Lucas
    ('Kite will not leave the ground',     'high',     2, 3,  1);  -- Hana  -> Emre

UPDATE bugs SET status = 'fixed' WHERE title = 'Typo in the credits';

SELECT bug_id, title, severity, status, game_id, reported_by, assigned_to
FROM bugs
ORDER BY bug_id;
