-- Day 9 / step 4: who works on what
INSERT INTO assignments (game_id, employee_id, hours_per_week) VALUES
    (1,  1, 20),   -- Moonlit Harbor: Emre
    (1,  2, 15),   --                 Marek
    (1,  3, 10),   --                 Hana
    (1,  7, 15),   --                 Priya
    (1, 11, 30),   --                 Mateus
    (2,  2, 20),   -- Paper Kites:    Marek
    (2,  3, 20),   --                 Hana
    (2,  4, 35),   --                 Kenji
    (2,  5, 30);   --                 Sofia

SELECT * FROM assignments ORDER BY game_id, employee_id;
