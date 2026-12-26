#!/usr/bin/env python3
"""Fails when the stone and the website disagree on numbers, ids or words."""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
store = (ROOT.parent / "src/lib/pimu-store.ts").read_text("utf-8")
content = (ROOT.parent / "src/lib/content.ts").read_text("utf-8")
practice = (ROOT / "core/practice.h").read_text("utf-8")
words = (ROOT / "core/words.h").read_text("utf-8")
problems = []


def same(what, stone, site):
    if stone != site:
        problems.append(f"{what}: stone {stone}, site {site}")


def site_list(name, number):
    body = re.search(rf"export const {name} = \[(.*?)\] as const", store, re.S)[1]
    return re.findall(rf'id: "(\w+)", {number}: (\d+)', body)


def ids(name):
    return re.findall(r'"(\w+)"', re.search(rf"{name}\[\w+\] = {{(.*?)}}", practice)[1])


def numbers(name):
    return re.findall(r"\d+", re.search(rf"{name}\[\w+\] = {{(.*?)}}", practice)[1])


habits, outfits, stages = site_list("HABITS", "points"), site_list("OUTFITS", "cost"), site_list("STAGES", "min")
same("habits", ids("kHabitId"), [h[0] for h in habits])
same("looks", list(zip(ids("kLookId"), numbers("kLookCost"))), outfits)
same("stages", list(zip(ids("kStageId"), numbers("kStageMin"))), stages)

blocks = re.search(r"kWords\[2\] = {(.*)};", words, re.S)[1]
said = re.findall(r'"([^"]*)"', blocks)
half = len(said) // 2
for lang, mine in (("tr", said[:half]), ("en", said[half:])):
    start = content.index(f"const {lang}: Dictionary")
    text = content[start:]

    def section(name):
        return re.search(rf"\n  {name}: {{(.*?)\n  }},", text, re.S)[1]

    n, m = len(habits), len(stages)
    same(f"{lang} habits", mine[:n], re.findall(r'title: "([^"]*)"', section("habits")))
    same(f"{lang} stages", mine[n : n + m], re.findall(r'name: "([^"]*)"', section("stages")))
    same(f"{lang} today", mine[n + m], re.search(r'practice: "([^"]*)"', section("companion"))[1])
    same(f"{lang} warmth", mine[n + m + 1], re.search(r'warmth: "([^"]*)"', section("stageUi"))[1])

print("\n".join(problems) or "stone and site agree")
sys.exit(bool(problems))
