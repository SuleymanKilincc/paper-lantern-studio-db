-- Day 13 / step 2: everything that depends on email alone leaves for its own table (second normal form)
CREATE TABLE playtests_before AS SELECT * FROM playtests;   -- a safety copy, to prove nothing is lost

CREATE TABLE testers (
    email        VARCHAR(100) PRIMARY KEY,
    tester_name  VARCHAR(100) NOT NULL,
    country      VARCHAR(50)  NOT NULL,
    currency     CHAR(3)      NOT NULL
);

INSERT INTO testers (email, tester_name, country, currency)
SELECT DISTINCT email, tester_name, country, currency FROM playtests;

ALTER TABLE playtests      ADD FOREIGN KEY (email) REFERENCES testers (email);
ALTER TABLE tester_devices ADD FOREIGN KEY (email) REFERENCES testers (email);
ALTER TABLE playtests DROP COLUMN tester_name, DROP COLUMN country, DROP COLUMN currency;

SELECT * FROM testers ORDER BY email;
SELECT * FROM playtests ORDER BY email, game_title;
