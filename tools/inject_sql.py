"""Replace {{sql:NAME.sql}} placeholders in a day's READMEs with the file's exact content as a code block.
Usage: python tools/inject_sql.py days/dayNN-name   (README placeholders look like {{sql:01_step.sql}})
Copying by script (never retyping) keeps the lesson text and the .sql files identical; the site build checks it too.
"""
import re
import sys

folder = sys.argv[1]
for readme in ("README.md", "README.tr.md"):
    path = folder + "/" + readme
    text = open(path, encoding="utf8").read()

    def sub(m):
        name = m.group(1)
        body = open(folder + "/" + name, encoding="utf8").read().replace("\r\n", "\n").rstrip("\n")
        return "```sql\n-- file: " + name + "\n" + body + "\n```"

    new, n = re.subn(r"\{\{sql:([^}]+)\}\}", sub, text)
    open(path, "w", encoding="utf8", newline="").write(new)
    print(readme, "blocks injected:", n)
