"""Set the published date of every guide in a HOLD batch, in the GUIDES list only.

Usage: python3 tools/release_dates.py t7 2026-12-05
Matches only GUIDES entries (path, title, description, date, ...), never TIP_GUIDES or other maps.
"""
import re, sys

batch, date = sys.argv[1], sys.argv[2]
p = "build.py"
s = open(p, encoding="utf-8").read()
paths = re.findall(r'"(/guides/[^"]+)"', re.search(r'"' + re.escape(batch) + r'": \[(.*?)\]', s, re.S).group(1))
for g in paths:
    rx = re.compile(r'(\n    \("' + re.escape(g) + r'", "[^\n]*\n\s+"[^\n]*\n\s+")(2026-\d\d-\d\d|20\d\d-\d\d-\d\d)(")')
    ms = list(rx.finditer(s))
    assert len(ms) == 1, (g, len(ms))
    print(g, ms[0].group(2), "->", date)
    s = rx.sub(lambda m: m.group(1) + date + m.group(3), s)
open(p, "w", encoding="utf-8").write(s)
