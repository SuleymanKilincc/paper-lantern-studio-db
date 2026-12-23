-- Day 29 / step 6: the leaderboard: the top five by coins
SELECT rank() OVER (ORDER BY (s.save ->> 'coins')::integer DESC) AS place,
       s.player_id,
       p.country,
       (s.save ->> 'coins')::integer AS coins
FROM player_saves AS s
JOIN players AS p ON p.player_id = s.player_id
ORDER BY place, s.player_id
LIMIT 5;
