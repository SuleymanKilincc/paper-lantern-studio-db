"""Bookkeeping when a day is finished.

Usage: python tools/day_docs.py N "<English table row>" "<Turkish table row>"

- inserts the row for day N after day N-1 in README.md and README.tr.md
- flips day N in ROADMAP.md from ⏳ to ✅
Line endings (LF or CRLF) of each file are preserved.
"""
import io
import os
import sys

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..") + os.sep
n = int(sys.argv[1])
en_row = sys.argv[2]
tr_row = sys.argv[3]


def edit(name, fn):
    s = io.open(root + name, encoding="utf8", newline="").read()
    nl = "\r\n" if "\r\n" in s else "\n"
    lines = s.split(nl)
    fn(lines)
    io.open(root + name, "w", encoding="utf8", newline="").write(nl.join(lines))


def after(prev, row):
    def fn(lines):
        i = next(k for k, l in enumerate(lines) if l.startswith("| %d |" % prev))
        assert not lines[i + 1].startswith("| %d |" % (prev + 1)), "row already there"
        lines.insert(i + 1, row)
    return fn


edit("README.md", after(n - 1, en_row))
edit("README.tr.md", after(n - 1, tr_row))


def roadmap(lines):
    k = next(i for i, l in enumerate(lines) if l.startswith("| %d |" % n))
    assert lines[k].endswith("⏳ |"), "day already marked written"
    lines[k] = lines[k][: -len("⏳ |")] + "✅ |"


edit("ROADMAP.md", roadmap)
print("ok")
