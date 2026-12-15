-- Day 12 / step 1: the play-testers' sign-up sheet, exactly as it arrived (everything is text)
CREATE TABLE tester_sheet (
    row_no       INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    tester_name  TEXT,
    email        TEXT,
    country      TEXT,
    currency     TEXT,
    games        TEXT,
    devices      TEXT
);

INSERT INTO tester_sheet (tester_name, email, country, currency, games, devices) VALUES
    ('Aylin Demir',     'aylin.demir@example.org',     'Turkey',  'TRY', 'Moonlit Harbor, Paper Kites', 'phone, tablet'),
    ('Noah Becker',     ' Noah.Becker@Example.org ',   'Germany', 'EUR', 'Moonlit Harbor',              'pc'),
    ('Sakura Ito',      'sakura.ito@example.org',      'Japan',   'JPY', 'Paper Kites',                 'switch,phone'),
    ('Diego Fernandez', 'diego.fernandez@example.org', 'Spain',   'EUR', 'Moonlit Harbor,Paper Kites',  'pc, phone'),
    ('Lars Olsen',      'lars.olsen@example.org',      'Norway',  'NOK', 'Paper Kites',                 'PC'),
    ('Elif Kaya',       'elif.kaya@example.org',       'Turkey',  'TRY', 'Moonlit Harbor',              'phone'),
    ('Elif Kaya',       'ELIF.KAYA@example.org ',      'Turkey',  'try', 'Paper Kites, Moonlit Harbor', 'phone, Tablet');

SELECT * FROM tester_sheet ORDER BY row_no;
