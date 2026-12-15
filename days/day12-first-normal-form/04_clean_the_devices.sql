-- Day 12 / step 4: the devices are a second, independent list, so they get their own table
CREATE TABLE tester_devices (
    email   VARCHAR(100) NOT NULL,
    device  VARCHAR(10)  NOT NULL
        CONSTRAINT device_known CHECK (device IN ('phone', 'tablet', 'pc', 'switch')),
    PRIMARY KEY (email, device)
);

INSERT INTO tester_devices (email, device)
SELECT DISTINCT lower(trim(s.email)),
       lower(trim(piece))
FROM tester_sheet AS s, unnest(string_to_array(s.devices, ',')) AS piece;

SELECT * FROM tester_devices ORDER BY email, device;
