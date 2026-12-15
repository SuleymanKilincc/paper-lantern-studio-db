-- Day 13 / step 3: country decides currency, and country is not the key, so it gets its own table (third normal form)
CREATE TABLE countries (
    country   VARCHAR(50) PRIMARY KEY,
    currency  CHAR(3)     NOT NULL
);

INSERT INTO countries (country, currency)
SELECT DISTINCT country, currency FROM testers;

ALTER TABLE testers ADD FOREIGN KEY (country) REFERENCES countries (country);
ALTER TABLE testers DROP COLUMN currency;

SELECT * FROM countries ORDER BY country;
SELECT * FROM testers ORDER BY email;
