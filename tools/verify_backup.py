#!/usr/bin/env python3
"""Verifica que els fitxers d'un backup JSON són vàlids i que els recomptes coincideixen amb el MANIFEST.

Ús: python3 -I tools/verify_backup.py backups/20261221
"""
import json
import sys
from pathlib import Path


def main(carpeta: str) -> int:
    base = Path(carpeta)
    manifest = json.loads((base / "MANIFEST.json").read_text(encoding="utf-8"))
    errors = 0
    for taula, info in manifest["tables"].items():
        if info["rows"] == 0:
            continue
        fitxers = info.get("files", [f"{taula}.json"])
        total = 0
        for nom in fitxers:
            dades = json.loads((base / nom).read_text(encoding="utf-8"))
            if "sessions" in dades:  # format agrupat de workout_sets
                total += sum(len(s) for _, _, exs in dades["sessions"] for _, s in exs)
            else:
                total += len(dades["rows"])
        ok = total == info["rows"]
        errors += 0 if ok else 1
        print(f"{'OK ' if ok else 'ERR'} {taula}: {total}/{info['rows']}")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
