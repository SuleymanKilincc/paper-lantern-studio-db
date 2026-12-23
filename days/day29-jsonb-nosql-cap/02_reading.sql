-- Day 29 / step 2: -> gives JSON, ->> gives text; missing keys give NULL
SELECT player_id,
       save -> 'level'                 AS level_json,
       (save ->> 'coins')::integer     AS coins,
       save -> 'inventory' ->> 0       AS first_item,
       save -> 'settings' ->> 'language' AS language,
       save ->> 'kite_colour'          AS kite_colour
FROM player_saves
WHERE player_id IN (7, 42)
ORDER BY player_id;
