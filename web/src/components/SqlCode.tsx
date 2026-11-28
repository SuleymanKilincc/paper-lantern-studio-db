// Very small SQL highlighter: comments, strings, numbers and keywords. Enough for lessons.

const KEYWORDS = new Set(
  `SELECT FROM WHERE INSERT INTO VALUES CREATE TABLE UPDATE SET DELETE ALTER ADD DROP COLUMN
   PRIMARY KEY FOREIGN REFERENCES NOT NULL UNIQUE CHECK DEFAULT CONSTRAINT AND OR AS ON USING
   JOIN LEFT RIGHT FULL INNER OUTER CROSS GROUP BY ORDER HAVING LIMIT OFFSET DISTINCT ASC DESC
   BEGIN COMMIT ROLLBACK SAVEPOINT TRANSACTION IN IS LIKE ILIKE BETWEEN EXISTS CASE WHEN THEN ELSE END
   UNION INTERSECT EXCEPT ALL WITH RECURSIVE OVER PARTITION VIEW INDEX TRIGGER FUNCTION RETURNS
   INTEGER INT BIGINT SMALLINT VARCHAR CHAR TEXT DATE TIMESTAMP BOOLEAN NUMERIC DECIMAL REAL
   SERIAL GENERATED ALWAYS IDENTITY TRUE FALSE`.split(/\s+/),
)

const TOKEN = /(--[^\n]*)|('(?:[^']|'')*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]+\b)/g

export function SqlCode({ code }: { code: string }) {
  const parts: JSX.Element[] = []
  let last = 0
  let i = 0
  for (const m of code.matchAll(TOKEN)) {
    const start = m.index ?? 0
    if (start > last) parts.push(<span key={i++}>{code.slice(last, start)}</span>)
    const [text, comment, str, num, word] = m
    const cls = comment
      ? 'text-stone-500 italic'
      : str
        ? 'text-emerald-200'
        : num
          ? 'text-violet-300'
          : word && KEYWORDS.has(word.toUpperCase())
            ? 'text-lantern-300'
            : 'text-stone-200'
    parts.push(
      <span key={i++} className={cls}>
        {text}
      </span>,
    )
    last = start + text.length
  }
  if (last < code.length) parts.push(<span key={i++}>{code.slice(last)}</span>)
  return <>{parts}</>
}
