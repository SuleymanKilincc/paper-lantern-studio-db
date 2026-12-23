-- Day 30 / step 1: write down which changes this database already has
CREATE TABLE schema_migrations (
    version    integer PRIMARY KEY,
    name       text    NOT NULL,
    applied_on date    NOT NULL DEFAULT CURRENT_DATE
);

INSERT INTO schema_migrations (version, name)
VALUES (0, 'everything built on days 1 to 29');

SELECT version, name FROM schema_migrations ORDER BY version;
