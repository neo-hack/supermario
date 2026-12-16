#!/usr/bin/env python3
"""Compare normalized runner IDs, optionally applying one-to-one renames."""
import argparse
from pathlib import Path
import sys


def read_rows(path, width):
    rows = {}
    for number, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.strip():
            continue
        fields = [field.strip() for field in line.split("\t")]
        if len(fields) != width or not all(fields):
            raise ValueError(f"{path}:{number} expected {width} nonempty field(s)")
        if fields[0] in rows:
            raise ValueError(f"{path}:{number} duplicate ID {fields[0]!r}")
        rows[fields[0]] = fields[-1]
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("before", type=Path, help="expected IDs, one per line")
    parser.add_argument("after", type=Path, help="observed IDs, one per line")
    parser.add_argument("--moves", type=Path, help="old and new ID per line, tab-separated")
    args = parser.parse_args()
    try:
        before = set(read_rows(args.before, 1))
        after = set(read_rows(args.after, 1))
        moves = read_rows(args.moves, 2) if args.moves else {}
    except (OSError, ValueError) as error:
        parser.error(str(error))
    if not before:
        parser.error("empty expected inventory")
    unknown = moves.keys() - before
    if unknown:
        parser.error(f"unknown source IDs {sorted(unknown)}")
    expected = {moves.get(case, case) for case in before}
    if len(expected) != len(before):
        parser.error("multiple cases map to the same destination")
    if expected != after:
        for case in sorted(expected - after):
            print(f"missing  {case}", file=sys.stderr)
        for case in sorted(after - expected):
            print(f"unexpected  {case}", file=sys.stderr)
        return 1
    print(f"Matched {len(before)} test IDs")
    return 0


if __name__ == "__main__":
    sys.exit(main())
