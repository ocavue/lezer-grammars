"""Count word frequencies in text files."""
from __future__ import annotations

import sys
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path


@dataclass
class Report:
    path: Path
    counts: Counter[str] = field(default_factory=Counter)

    @property
    def total(self) -> int:
        return sum(self.counts.values())

    def top(self, limit: int = 3) -> list[tuple[str, int]]:
        return self.counts.most_common(limit)


def read_report(path: Path) -> Report:
    report = Report(path)
    with path.open(encoding="utf-8") as file:
        for line in file:
            report.counts.update(word.lower() for word in line.split() if word.isalpha())
    return report


async def main(paths: list[str]) -> None:
    for name in paths:
        try:
            report = read_report(Path(name))
        except FileNotFoundError as error:
            print(f"skip {name}: {error}", file=sys.stderr)
            continue
        print(f"{report.path.name}: {report.total} words, top {report.top()!r}")


if __name__ == "__main__":
    import asyncio

    asyncio.run(main(sys.argv[1:] or ["README.md"]))
