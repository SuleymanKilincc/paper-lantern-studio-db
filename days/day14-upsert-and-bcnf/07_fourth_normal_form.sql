-- Day 14 / step 7 (bonus): what one table for games AND devices would look like
SELECT p.email, p.game_title, d.device
FROM playtests AS p
JOIN tester_devices AS d ON d.email = p.email
ORDER BY p.email, p.game_title, d.device;
