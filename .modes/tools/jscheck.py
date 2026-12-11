#!/usr/bin/env python3
"""jscheck.py - lexer-based checks for the pipelines cleanup.

No regular expressions anywhere (project constraint). The scanner recognises
strings (' and " with backslash escapes), template literals (backtick, reported
as a warning because ES5 discipline forbids them), line comments, block
comments, identifiers, numbers and single-character punctuators.

Subcommands
  comments  FILE...                       comment tokens with lines
  decls     FILE                          top-level declarations (name, kind, line)
  closure   FILE lo-hi[,lo-hi...]         names declared in ranges; occurrences outside
  span      FILE lo hi                    exact text of a line span
  compare   FILE1 lo1 hi1 FILE2 lo2 hi2    equality of two line spans
  manifest  BOOTLOADER                    manifest rows (src, provides)
  drift     BOOTLOADER JSDIR             provides vs declarations, missing src

Exit codes: 0 = clean, 1 = finding, 2 = usage/IO error.
"""
import sys, os

PUNCT = "(){}[];,:.?!=<>+-*/%&|^~"


def tokenize(src):
    toks = []
    i, n, line = 0, len(src), 1
    while i < n:
        c = src[i]
        if c == "\n":
            line += 1
            i += 1
            continue
        if c in " \t\r":
            i += 1
            continue
        if c == "/" and i + 1 < n and src[i + 1] == "/":
            j = src.find("\n", i)
            if j == -1:
                j = n
            toks.append(("comment", src[i:j], line, "line"))
            i = j
            continue
        if c == "/" and i + 1 < n and src[i + 1] == "*":
            j = src.find("*/", i + 2)
            if j == -1:
                j = n - 2
            text = src[i:j + 2]
            toks.append(("comment", text, line, "block"))
            line += text.count("\n")
            i = j + 2
            continue
        if c in "'\"":
            q = c
            j = i + 1
            start = line
            buf = []
            while j < n:
                if src[j] == "\\" and j + 1 < n:
                    buf.append(src[j])
                    buf.append(src[j + 1])
                    if src[j + 1] == "\n":
                        line += 1
                    j += 2
                    continue
                if src[j] == q:
                    j += 1
                    break
                if src[j] == "\n":
                    line += 1
                buf.append(src[j])
                j += 1
            toks.append(("string", "".join(buf), start, q))
            i = j
            continue
        if c == "`":
            j = i + 1
            start = line
            buf = []
            while j < n:
                if src[j] == "\\" and j + 1 < n:
                    buf.append(src[j]); buf.append(src[j + 1]); j += 2
                    continue
                if src[j] == "`":
                    j += 1
                    break
                if src[j] == "\n":
                    line += 1
                buf.append(src[j]); j += 1
            toks.append(("template", "".join(buf), start, "`"))
            i = j
            continue
        if c.isdigit():
            j = i
            while j < n and (src[j].isalnum() or src[j] in "."):
                j += 1
            toks.append(("number", src[i:j], line, None))
            i = j
            continue
        if c.isalpha() or c in "_$":
            j = i
            while j < n and (src[j].isalnum() or src[j] in "_$"):
                j += 1
            toks.append(("ident", src[i:j], line, None))
            i = j
            continue
        toks.append(("punct", c, line, None))
        i += 1
    return toks


def read(path):
    with open(path, "r", encoding="utf-8", errors="replace") as fh:
        return fh.read()


def cmd_comments(paths):
    total_runs = total_lines = files = 0
    for p in paths:
        toks = tokenize(read(p))
        runs = 0
        prev_line = None
        for t in toks:
            if t[0] != "comment":
                continue
            if prev_line is None or t[2] > prev_line + 1:
                runs += 1
            prev_line = t[2] + t[1].count("\n")
            total_lines += t[1].count("\n") + 1
        if runs:
            files += 1
            print("%s  runs=%d" % (p, runs))
            for t in toks:
                if t[0] == "comment":
                    print("   %5d  %-5s %s" % (t[2], t[3], t[1].split("\n")[0][:90]))
        total_runs += runs
    print("TOTAL files_with_comments=%d runs=%d lines=%d" % (files, total_runs, total_lines))
    return 0 if total_runs == 0 else 1


def top_level_decls(src):
    toks = tokenize(src)
    depth = 0
    decls = []
    i = 0
    while i < len(toks):
        kind, val, line, _ = toks[i]
        if kind == "punct":
            if val in "{([":
                depth += 1
            elif val in "})]":
                depth -= 1
        if kind == "ident" and depth == 0 and val in ("function", "var"):
            j = i + 1
            # skip whitespace-only tokens already skipped; next ident is the name
            while j < len(toks) and toks[j][0] != "ident":
                j += 1
            if j < len(toks):
                decls.append((toks[j][1], val, line))
        i += 1
    return decls


def cmd_decls(path):
    for name, kind, line in top_level_decls(read(path)):
        print("%-40s %-8s %d" % (name, kind, line))
    return 0


def parse_ranges(text):
    out = []
    for part in text.split(","):
        part = part.strip()
        if "-" in part:
            lo, hi = part.split("-", 1)
            out.append((int(lo), int(hi)))
        else:
            v = int(part)
            out.append((v, v))
    return out


def in_ranges(line, ranges):
    for lo, hi in ranges:
        if lo <= line <= hi:
            return True
    return False


def cmd_closure(path, ranges_text):
    src = read(path)
    ranges = parse_ranges(ranges_text)
    toks = tokenize(src)
    declared = {}
    depth = 0
    for i, t in enumerate(toks):
        if t[0] == "punct" and t[1] in "{([":
            depth += 1
        elif t[0] == "punct" and t[1] in "})]":
            depth -= 1
        elif t[0] == "ident" and depth == 0 and t[1] in ("function", "var"):
            j = i + 1
            while j < len(toks) and toks[j][0] != "ident":
                j += 1
            if j < len(toks):
                declared[toks[j][1]] = t[2]
    inside = [n for n, ln in declared.items() if in_ranges(ln, ranges)]
    leaked = []
    for name in inside:
        for t in toks:
            if t[0] == "ident" and t[1] == name and not in_ranges(t[2], ranges):
                leaked.append((name, t[2]))
    print("ranges=%s declared_inside=%d" % (ranges_text, len(inside)))
    print("declared: " + " ".join(sorted(inside)))
    if leaked:
        print("LEAKED_REFERENCES=%d" % len(leaked))
        for name, line in leaked:
            print("   %s -> line %d" % (name, line))
        return 1
    print("LEAKED_REFERENCES=0")
    return 0


def span_text(path, lo, hi):
    lines = read(path).split("\n")
    return "\n".join(lines[lo - 1:hi])


def cmd_span(path, lo, hi):
    print(span_text(path, int(lo), int(hi)))
    return 0


def norm(text):
    return "\n".join(l.rstrip() for l in text.split("\n"))


def cmd_compare(f1, lo1, hi1, f2, lo2, hi2):
    a = norm(span_text(f1, int(lo1), int(hi1)))
    b = norm(span_text(f2, int(lo2), int(hi2)))
    if a == b:
        print("IDENTICAL %s:%s-%s == %s:%s-%s" % (f1, lo1, hi1, f2, lo2, hi2))
        return 0
    print("DIFFERENT %s:%s-%s vs %s:%s-%s" % (f1, lo1, hi1, f2, lo2, hi2))
    al = a.split("\n")
    bl = b.split("\n")
    for k in range(max(len(al), len(bl))):
        x = al[k] if k < len(al) else "<none>"
        y = bl[k] if k < len(bl) else "<none>"
        if x != y:
            print("  [%d] A: %s" % (k, x))
            print("      B: %s" % y)
    return 1


def parse_manifest(path):
    toks = tokenize(read(path))
    rows = []
    cur = None
    i = 0
    while i < len(toks):
        t = toks[i]
        if t[0] == "ident" and t[1] == "src" and i + 2 < len(toks) and toks[i + 1][1] == ":":
            if toks[i + 2][0] == "string":
                if cur is not None:
                    rows.append(cur)
                cur = {"src": toks[i + 2][1], "provides": []}
                i += 3
                continue
        if cur is not None and t[0] == "ident" and t[1] == "provides" and toks[i + 1][1] == ":":
            j = i + 2
            if j < len(toks) and toks[j][0] == "punct" and toks[j][1] == "[":
                j += 1
                while j < len(toks) and not (toks[j][0] == "punct" and toks[j][1] == "]"):
                    if toks[j][0] == "string":
                        cur["provides"].append(toks[j][1])
                    j += 1
                i = j + 1
                continue
        i += 1
    if cur is not None:
        rows.append(cur)
    return rows


def cmd_manifest(path):
    rows = parse_manifest(path)
    print("rows=%d" % len(rows))
    for idx, r in enumerate(rows, 1):
        print("%2d %-42s %d names" % (idx, r["src"], len(r["provides"])))
    return 0


def cmd_drift(boot, jsdir):
    rows = parse_manifest(boot)
    missing_src = 0
    drift = 0
    for idx, r in enumerate(rows, 1):
        path = os.path.join(jsdir, r["src"])
        if not os.path.exists(path):
            print("MISSING  row %2d  %s" % (idx, r["src"]))
            missing_src += 1
            continue
        decl = set(n for n, k, l in top_level_decls(read(path)))
        claimed = set(r["provides"])
        absent = sorted(claimed - decl)
        unclaimed = sorted(decl - claimed)
        if absent:
            drift += 1
            print("DRIFT    row %2d  %s  provides-not-declared: %s" % (idx, r["src"], " ".join(absent)))
        if unclaimed:
            print("UNCLAIM  row %2d  %s  declared-not-claimed: %s" % (idx, r["src"], " ".join(unclaimed)))
    print("TOTAL rows=%d missing_src=%d drift_rows=%d" % (len(rows), missing_src, drift))
    return 1 if (missing_src or drift) else 0


def cmd_cmpdecls(f1, f2):
    a = dict((n, l) for n, k, l in top_level_decls(read(f1)))
    b = dict((n, l) for n, k, l in top_level_decls(read(f2)))
    only_a = sorted(set(a) - set(b))
    only_b = sorted(set(b) - set(a))
    both = sorted(set(a) & set(b))
    print("%s decls=%d   %s decls=%d   shared=%d" % (f1, len(a), f2, len(b), len(both)))
    print("only_in_first=%d %s" % (len(only_a), " ".join(only_a)))
    print("only_in_second=%d %s" % (len(only_b), " ".join(only_b)))
    print("shared=" + " ".join(both))
    return 0


def cmd_refs(pattern, paths):
    hits = 0
    for p in paths:
        for t in tokenize(read(p)):
            if t[0] in ("ident", "string") and pattern in t[1]:
                print("%s:%d %-7s %s" % (p, t[2], t[0], t[1][:90]))
                hits += 1
    print("HITS=%d" % hits)
    return 1 if hits else 0


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    cmd = argv[1]
    try:
        if cmd == "comments":
            return cmd_comments(argv[2:])
        if cmd == "decls":
            return cmd_decls(argv[2])
        if cmd == "closure":
            return cmd_closure(argv[2], argv[3])
        if cmd == "span":
            return cmd_span(argv[2], argv[3], argv[4])
        if cmd == "compare":
            return cmd_compare(*argv[2:8])
        if cmd == "cmpdecls":
            return cmd_cmpdecls(argv[2], argv[3])
        if cmd == "refs":
            return cmd_refs(argv[2], argv[3:])
        if cmd == "manifest":
            return cmd_manifest(argv[2])
        if cmd == "drift":
            return cmd_drift(argv[2], argv[3])
    except (IndexError, ValueError) as exc:
        print("usage error: %s" % exc)
        return 2
    print("unknown subcommand: %s" % cmd)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
