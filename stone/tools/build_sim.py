#!/usr/bin/env python3
"""Compiles the stone for the browser into one page: ../public/stone-sim.html.

    pip install ziglang && python3 tools/build_sim.py
"""
import base64
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT.parent
store = (SITE / "src/lib/pimu-store.ts").read_text("utf-8")
content = (SITE / "src/lib/content.ts").read_text("utf-8")


def pairs(name, number):
    body = re.search(rf"export const {name} = \[(.*?)\] as const", store, re.S)[1]
    return [[i, int(n)] for i, n in re.findall(rf'id: "(\w+)", {number}: (\d+)', body)]


def words(lang):
    text = content[content.index(f"const {lang}: Dictionary"):]

    def section(name, field):
        body = re.search(rf"\n  {name}: {{(.*?)\n  }},", text, re.S)[1]
        return dict(re.findall(rf'(\w+): {{\s*{field}: "([^"]*)"', body))

    one = lambda name, key: re.search(rf'\n  {name}: {{.*?\n    {key}: "([^"]*)"', text, re.S)[1]
    return {"habits": section("habits", "title"), "looks": section("outfits", "title"), "stages": section("stages", "name"),
            "today": one("companion", "practice"), "warmth": one("stageUi", "warmth")}


site = {"habits": pairs("HABITS", "points"), "looks": pairs("OUTFITS", "cost"), "stages": pairs("STAGES", "min"),
        "tr": words("tr"), "en": words("en")}

with tempfile.TemporaryDirectory() as tmp:
    out = Path(tmp) / "stone.wasm"
    subprocess.run([sys.executable, "-m", "ziglang", "c++", "-target", "wasm32-wasi", "-mexec-model=reactor", "-std=c++17", "-Oz", "-s",
                    "-fno-exceptions", "-I", str(ROOT / "core"), str(ROOT / "sim/bridge.cpp"),
                    *map(str, sorted((ROOT / "core").glob("*.cpp"))), "-o", str(out)], check=True)
    wasm = out.read_bytes()

page = (ROOT / "sim/page.html").read_text("utf-8")
page = page.replace("__WASM__", base64.b64encode(wasm).decode()).replace("__SITE__", json.dumps(site, ensure_ascii=False))
target = SITE / "public/stone-sim.html"
target.write_text(page, "utf-8")
print(target.name, len(page) // 1024, "KB, firmware", len(wasm) // 1024, "KB")
