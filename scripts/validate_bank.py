# -*- coding: utf-8 -*-
"""Validate generated SKB bank JSON files (schema, uniqueness, option balance, no empty fields)."""
import json
import os
from collections import Counter

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BANK_DIR = os.path.join(BASE, "public", "bank")

VALID_LABELS = {"A", "B", "C", "D", "E"}
REQUIRED_Q_KEYS = {
    "id", "package_id", "number_in_package", "category", "competency",
    "subcompetency", "indicator", "type", "difficulty", "question",
    "options", "correct_answer", "explanation", "source_basis", "reference_note", "status",
}

def main():
    with open(os.path.join(BANK_DIR, "manifest.json"), encoding="utf-8") as f:
        manifest = json.load(f)

    assert manifest["totalPackages"] == len(manifest["packages"]) == 3
    seen_ids = set()
    seen_stems = set()
    keys = Counter()
    diffs = Counter()
    comps = Counter()
    total = 0

    for pkg_meta in manifest["packages"]:
        p_path = os.path.join(BASE, "public", pkg_meta["file"])
        assert os.path.exists(p_path), f"Missing package file: {p_path}"
        with open(p_path, encoding="utf-8") as f:
            pkg = json.load(f)
        assert pkg["id"] == pkg_meta["id"]
        assert len(pkg["questions"]) == pkg_meta["totalQuestions"] == 100
        for idx, q in enumerate(pkg["questions"], start=1):
            missing = REQUIRED_Q_KEYS - set(q.keys())
            assert not missing, f"{q.get('id')} missing keys: {missing}"
            assert q["number_in_package"] == idx
            assert q["id"] not in seen_ids, f"Dup ID {q['id']}"
            seen_ids.add(q["id"])
            stem = q["question"]["content"][0]["value"].strip()
            assert len(stem) >= 20, f"Stem too short: {q['id']}"
            stem_k = stem.lower()
            assert stem_k not in seen_stems, f"Dup stem: {q['id']}"
            seen_stems.add(stem_k)
            assert len(q["options"]) == 5, f"{q['id']} != 5 options"
            opt_ids = [o["id"] for o in q["options"]]
            assert opt_ids == ["A", "B", "C", "D", "E"], f"{q['id']} bad opt order {opt_ids}"
            opt_texts = [o["content"][0]["value"].strip() for o in q["options"]]
            assert all(opt_texts) and len(set(opt_texts)) == 5, f"{q['id']} duplicate/empty option"
            assert q["correct_answer"] in VALID_LABELS
            assert len(q["explanation"]["content"][0]["value"].strip()) >= 20
            assert q["reference_note"].strip()
            keys[q["correct_answer"]] += 1
            diffs[q["difficulty"]] += 1
            comps[q["competency"]] += 1
            total += 1

    assert total == manifest["totalQuestions"] == 300
    assert all(40 <= keys[k] <= 80 for k in VALID_LABELS), f"Imbalanced keys: {dict(keys)}"

    with open(os.path.join(BANK_DIR, "flashcards.json"), encoding="utf-8") as f:
        fcs = json.load(f)
    assert len(fcs) == 60
    assert len({fc["id"] for fc in fcs}) == 60
    assert all(fc["front"].strip() and fc["back"].strip() for fc in fcs)

    print("VALIDATION PASSED")
    print(f"Total questions: {total} | Packages: {len(manifest['packages'])} | Flashcards: {len(fcs)}")
    print("Competencies:", dict(comps))
    print("Difficulty:", dict(diffs))
    print("Answer keys:", dict(sorted(keys.items())))


if __name__ == "__main__":
    main()
