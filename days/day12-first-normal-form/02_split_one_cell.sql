-- Day 12 / step 2: split a cell into pieces. The brackets show what each piece really contains.
SELECT row_no,
       tester_name,
       '[' || piece || ']' AS piece_as_typed,
       '[' || trim(piece) || ']' AS piece_trimmed
FROM tester_sheet, unnest(string_to_array(games, ',')) AS piece
ORDER BY row_no, piece;
