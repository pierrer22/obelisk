#!/usr/bin/env python3
"""Validate data/progression.json & data/advisor_catalog.json and generate JS/Markdown outputs."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
JSON_PATH = ROOT_DIR / "data" / "progression.json"
JS_PATH = ROOT_DIR / "data" / "progression.js"
ADVISOR_JSON_PATH = ROOT_DIR / "data" / "advisor_catalog.json"
ADVISOR_JS_PATH = ROOT_DIR / "data" / "advisor_catalog.js"
MD_PATH = ROOT_DIR / "PROGRESSION_CHECKLIST.md"

VALID_PRIORITIES = {"critical", "high", "recommended", "optional"}
VALID_AUTO_CHECK_TYPES = {
    "obelisk_gte", "world_gte", "drone_owned", "skill_owned",
    "statues_built_gte", "statues_gilded_gte", "statues_plat_gte",
    "black_hole_gte", "challenges_gte",
}
VALID_GEM_CHECK_TYPES = {
    "manual", "drone_count_gte", "drone_owned", "gem_upgrade_gte",
    "skill_owned", "pet_owned", "pet_skin_a_owned", "pet_quest_owned",
    "obelisk_gte", "world_gte", "statues_built_gte", "statues_gilded_gte", "statues_plat_gte",
    "star_level_gte", "idol_gte", "fishing_notice_gte", "vein_researched_gte",
}
VALID_ARCH_PHASES = {"early_fragments", "post_plat_gems", "ascension_1", "ascension_2"}


def slugify_heading(text: str) -> str:
    """Create a GitHub-flavored markdown anchor slug (preserving double hyphens from removed punctuation)."""
    slug = text.lower().strip()
    slug = re.sub(r"[^\w\s-]", "", slug)
    return slug.replace(" ", "-")


def validate_data(data: dict) -> list[str]:
    """Validate progression.json structure and return a list of error strings."""
    errors: list[str] = []

    for key in ("meta", "phases", "guides"):
        if key not in data:
            errors.append(f"Missing top-level key: {key}")
    if errors:
        return errors

    meta = data["meta"]
    for key in ("title", "wikiIndexUrl", "generatedAt", "maxObelisk", "categories"):
        if key not in meta:
            errors.append(f"Missing meta key: {key}")

    if not isinstance(meta.get("wikiIndexUrl"), str) or not meta["wikiIndexUrl"].startswith("https://"):
        errors.append("meta.wikiIndexUrl must start with https://")

    categories = meta.get("categories", [])
    if not isinstance(categories, list) or not categories:
        errors.append("meta.categories must be a non-empty list")
        return errors

    valid_categories: set[str] = set()
    for idx, cat in enumerate(categories):
        for key in ("id", "label", "color"):
            if key not in cat:
                errors.append(f"meta.categories[{idx}] missing key: {key}")
        if "id" in cat:
            if cat["id"] in valid_categories:
                errors.append(f"Duplicate category id: {cat['id']}")
            valid_categories.add(cat["id"])

    phase_ids: set[str] = set()
    item_ids: set[str] = set()
    guide_ids: set[str] = set()

    phases = data.get("phases", [])
    if not isinstance(phases, list) or not phases:
        errors.append("phases must be a non-empty list")

    for p_idx, phase in enumerate(phases):
        p_label = f"phases[{p_idx}] ({phase.get('id', '?')})"
        for key in ("id", "order", "title", "obeliskMin", "obeliskMax", "world", "summary", "focusNow", "avoid", "items"):
            if key not in phase:
                errors.append(f"{p_label} missing key: {key}")

        pid = phase.get("id")
        if pid in phase_ids:
            errors.append(f"Duplicate phase id: {pid}")
        elif isinstance(pid, str):
            phase_ids.add(pid)

        ob_min = phase.get("obeliskMin")
        ob_max = phase.get("obeliskMax")
        if not isinstance(ob_min, (int, float)) or not isinstance(ob_max, (int, float)):
            errors.append(f"{p_label} obeliskMin/obeliskMax must be numeric")
        elif ob_min > ob_max:
            errors.append(f"{p_label} obeliskMin ({ob_min}) > obeliskMax ({ob_max})")

        items = phase.get("items", [])
        if not isinstance(items, list) or not items:
            errors.append(f"{p_label} items must be a non-empty list")
            continue

        for i_idx, item in enumerate(items):
            i_label = f"{p_label}.items[{i_idx}] ({item.get('id', '?')})"
            for key in ("id", "title", "category", "priority", "obeliskRange", "details", "repeatable", "sourceTitle", "sourceUrl"):
                if key not in item:
                    errors.append(f"{i_label} missing key: {key}")

            iid = item.get("id")
            if iid in item_ids:
                errors.append(f"Duplicate item id: {iid}")
            elif isinstance(iid, str):
                item_ids.add(iid)

            if item.get("category") not in valid_categories:
                errors.append(f"{i_label} invalid category: {item.get('category')}")

            if item.get("priority") not in VALID_PRIORITIES:
                errors.append(f"{i_label} invalid priority: {item.get('priority')}")

            ob_range = item.get("obeliskRange")
            if (
                not isinstance(ob_range, list)
                or len(ob_range) != 2
                or not all(isinstance(v, (int, float)) for v in ob_range)
                or ob_range[0] > ob_range[1]
            ):
                errors.append(f"{i_label} obeliskRange must be [min, max] with min <= max")
            elif isinstance(ob_min, (int, float)) and isinstance(ob_max, (int, float)):
                if ob_range[0] < ob_min or ob_range[1] > ob_max:
                    errors.append(
                        f"{i_label} obeliskRange {ob_range} outside phase range [{ob_min}, {ob_max}]"
                    )

            src_url = item.get("sourceUrl", "")
            if not isinstance(src_url, str) or not src_url.startswith("https://"):
                errors.append(f"{i_label} sourceUrl must start with https://")

    guides = data.get("guides", [])
    if not isinstance(guides, list) or not guides:
        errors.append("guides must be a non-empty list")

    for g_idx, guide in enumerate(guides):
        g_label = f"guides[{g_idx}] ({guide.get('id', '?')})"
        for key in ("id", "title", "category", "summary", "sourceUrl", "sections"):
            if key not in guide:
                errors.append(f"{g_label} missing key: {key}")

        gid = guide.get("id")
        if gid in guide_ids:
            errors.append(f"Duplicate guide id: {gid}")
        elif isinstance(gid, str):
            guide_ids.add(gid)

        if guide.get("category") not in valid_categories:
            errors.append(f"{g_label} invalid category: {guide.get('category')}")

        src_url = guide.get("sourceUrl", "")
        if not isinstance(src_url, str) or not src_url.startswith("https://"):
            errors.append(f"{g_label} sourceUrl must start with https://")

        sections = guide.get("sections", [])
        if not isinstance(sections, list) or not sections:
            errors.append(f"{g_label} sections must be a non-empty list")
        else:
            for s_idx, sec in enumerate(sections):
                for key in ("heading", "obeliskNote", "bullets"):
                    if key not in sec:
                        errors.append(f"{g_label}.sections[{s_idx}] missing key: {key}")

    return errors


def format_ob_range(ob_min: int, ob_max: int) -> str:
    """Format an Obelisk range concisely."""
    return f"OB {ob_min}" if ob_min == ob_max else f"OB {ob_min}–{ob_max}"


def build_markdown(data: dict) -> str:
    """Render PROGRESSION_CHECKLIST.md from validated progression data."""
    meta = data["meta"]
    phases = sorted(data["phases"], key=lambda p: p["order"])
    guides = data["guides"]

    lines: list[str] = [
        f"# {meta['title']}",
        "",
        f"> Generated from [Idle Obelisk Miner Wiki Guides]({meta['wikiIndexUrl']}) (`{meta['generatedAt']}`, up to **OB {meta['maxObelisk']}+**).",
        "",
        "## Quick-Jump Table of Contents",
        "",
        "| Obelisk | World | Phase |",
        "| :--- | :--- | :--- |",
    ]

    for phase in phases:
        ob_label = format_ob_range(phase["obeliskMin"], phase["obeliskMax"])
        heading_text = f"{ob_label}: {phase['title']}"
        anchor = slugify_heading(heading_text)
        lines.append(f"| **{ob_label}** | {phase['world']} | [{phase['title']}](#{anchor}) |")

    lines.append("| **All** | Reference | [Strategy Reference Appendix](#strategy-reference-appendix) |")
    lines.append("")

    for phase in phases:
        ob_label = format_ob_range(phase["obeliskMin"], phase["obeliskMax"])
        lines.extend([
            f"## {ob_label}: {phase['title']}",
            "",
            f"*{phase['world']}* — {phase['summary']}",
            "",
            "**Focus Now:**",
        ])
        for bullet in phase["focusNow"]:
            lines.append(f"- {bullet}")
        lines.append("")

        if phase["avoid"]:
            lines.append("**Avoid / Common Traps:**")
            for trap in phase["avoid"]:
                lines.append(f"- {trap}")
            lines.append("")

        lines.append("**Checklist:**")
        for item in phase["items"]:
            item_ob = format_ob_range(item["obeliskRange"][0], item["obeliskRange"][1])
            lines.append(
                f"- [ ] **[{item['category']} | {item_ob}]** {item['title']} — "
                f"{item['details']} ([{item['sourceTitle']}]({item['sourceUrl']}))"
            )
        lines.append("")

    lines.extend([
        "---",
        "",
        "## Strategy Reference Appendix",
        "",
    ])

    for guide in guides:
        lines.extend([
            f"### {guide['title']}",
            "",
            f"*{guide['category']}* — {guide['summary']} ([Wiki]({guide['sourceUrl']}))",
            "",
        ])
        for sec in guide["sections"]:
            lines.append(f"#### {sec['heading']} ({sec['obeliskNote']})")
            lines.append("")
            for bullet in sec["bullets"]:
                lines.append(f"- {bullet}")
            lines.append("")

    return "\n".join(lines).rstrip() + "\n"


def collect_progression_item_ids(data: dict) -> set[str]:
    """Return all checklist item IDs from validated progression.json."""
    return {
        item["id"]
        for phase in data.get("phases", [])
        for item in phase.get("items", [])
        if isinstance(item.get("id"), str)
    }


def _check_contiguous_indexed_list(
    items: object,
    label: str,
    expected_len: int,
    index_key: str = "index",
    id_key: str | None = "id",
) -> list[str]:
    """Validate list length, contiguous 0..N-1 indices, and unique IDs."""
    errors: list[str] = []
    if not isinstance(items, list) or len(items) != expected_len:
        actual = len(items) if isinstance(items, list) else type(items).__name__
        errors.append(f"{label} must have length {expected_len} (got {actual})")
        return errors

    seen_ids: set[str] = set()
    for pos, entry in enumerate(items):
        if not isinstance(entry, dict):
            errors.append(f"{label}[{pos}] must be an object")
            continue
        if entry.get(index_key) != pos:
            errors.append(f"{label}[{pos}] expected {index_key}=={pos}, got {entry.get(index_key)}")
        if id_key is not None:
            eid = entry.get(id_key)
            if not isinstance(eid, str) or not eid:
                errors.append(f"{label}[{pos}] missing non-empty '{id_key}'")
            elif eid in seen_ids:
                errors.append(f"Duplicate {label} {id_key}: {eid}")
            else:
                seen_ids.add(eid)
    return errors


def validate_advisor_catalog(catalog: dict, valid_item_ids: set[str]) -> list[str]:
    """Validate advisor_catalog.json structure and cross-references."""
    errors: list[str] = []
    required_top = ("meta", "exportMappings", "gemPriority", "skillTree", "stargazing", "archaeology", "fishing")
    for key in required_top:
        if key not in catalog:
            errors.append(f"advisor_catalog missing top-level key: {key}")
    if errors:
        return errors

    for key in ("version", "generatedAt", "wikiVersionRef"):
        if not isinstance(catalog["meta"].get(key), str):
            errors.append(f"advisor_catalog.meta.{key} must be a string")

    em = catalog["exportMappings"]
    if not isinstance(em.get("drones"), list) or len(em["drones"]) != 11:
        errors.append("exportMappings.drones must have length 11")
    errors.extend(_check_contiguous_indexed_list(em.get("gemUpgrades"), "exportMappings.gemUpgrades", 6))
    errors.extend(_check_contiguous_indexed_list(em.get("pets"), "exportMappings.pets", 16))
    errors.extend(_check_contiguous_indexed_list(em.get("statues"), "exportMappings.statues", 9, id_key=None))
    if isinstance(em.get("statues"), list):
        for idx, st in enumerate(em["statues"]):
            if st.get("keyPrefix") != f"statue_{idx}":
                errors.append(f"exportMappings.statues[{idx}] keyPrefix must be statue_{idx}")

    rules = em.get("autoCheckRules", [])
    if not isinstance(rules, list) or not rules:
        errors.append("exportMappings.autoCheckRules must be a non-empty list")
    else:
        for idx, entry in enumerate(rules):
            iid = entry.get("itemId")
            if iid not in valid_item_ids:
                errors.append(f"exportMappings.autoCheckRules[{idx}] unknown itemId: {iid}")
            rule = entry.get("rule", {})
            if rule.get("type") not in VALID_AUTO_CHECK_TYPES:
                errors.append(f"exportMappings.autoCheckRules[{idx}] invalid rule.type: {rule.get('type')}")

    gp = catalog.get("gemPriority", [])
    if not isinstance(gp, list) or not gp:
        errors.append("gemPriority must be a non-empty list")
    else:
        gp_ids: set[str] = set()
        for idx, step in enumerate(gp):
            sid = step.get("id")
            if not isinstance(sid, str) or sid in gp_ids:
                errors.append(f"gemPriority[{idx}] invalid or duplicate id: {sid}")
            else:
                gp_ids.add(sid)
            if step.get("minObelisk", 0) > step.get("maxObelisk", -1):
                errors.append(f"gemPriority[{idx}] ({sid}) minObelisk > maxObelisk")
            if not isinstance(step.get("sourceUrl"), str) or not step["sourceUrl"].startswith("https://"):
                errors.append(f"gemPriority[{idx}] ({sid}) sourceUrl must start with https://")
            chk = step.get("check", {})
            if chk.get("type") not in VALID_GEM_CHECK_TYPES:
                errors.append(f"gemPriority[{idx}] ({sid}) invalid check.type: {chk.get('type')}")

    st = catalog["skillTree"]
    if not isinstance(st.get("sourceUrl"), str) or not st["sourceUrl"].startswith("https://"):
        errors.append("skillTree.sourceUrl must start with https://")
    nodes = st.get("nodes", [])
    errors.extend(_check_contiguous_indexed_list(nodes, "skillTree.nodes", 70))
    if isinstance(nodes, list):
        node_ids = {n.get("id") for n in nodes if isinstance(n, dict) and isinstance(n.get("id"), str)}
        for n in nodes:
            for pre in n.get("prereqs", []):
                if pre not in node_ids:
                    errors.append(f"skillTree.nodes[{n.get('index')}] unknown prereq: {pre}")
        for rec in st.get("recommendedOrder", []):
            if rec not in node_ids:
                errors.append(f"skillTree.recommendedOrder unknown node id: {rec}")
        rec_steps = st.get("recommendedSteps")
        if not isinstance(rec_steps, list) or not rec_steps:
            errors.append("skillTree.recommendedSteps must be a non-empty list")
        else:
            for idx, step in enumerate(rec_steps):
                if not isinstance(step, dict):
                    errors.append(f"skillTree.recommendedSteps[{idx}] must be an object")
                    continue
                sid = step.get("id")
                if sid not in node_ids:
                    errors.append(f"skillTree.recommendedSteps[{idx}] unknown node id: {sid}")
                tlvl = step.get("targetLevel")
                if not isinstance(tlvl, int) or tlvl < 1:
                    errors.append(f"skillTree.recommendedSteps[{idx}] ({sid}) targetLevel must be int >= 1")
                if not isinstance(step.get("note"), str) or not step["note"]:
                    errors.append(f"skillTree.recommendedSteps[{idx}] ({sid}) missing non-empty note")

    sg = catalog["stargazing"]
    if not isinstance(sg.get("sourceUrl"), str) or not sg["sourceUrl"].startswith("https://"):
        errors.append("stargazing.sourceUrl must start with https://")
    errors.extend(_check_contiguous_indexed_list(sg.get("stars"), "stargazing.stars", 23))
    errors.extend(_check_contiguous_indexed_list(sg.get("regularUpgrades"), "stargazing.regularUpgrades", 16))
    errors.extend(_check_contiguous_indexed_list(sg.get("superStarUpgrades"), "stargazing.superStarUpgrades", 22))

    arch = catalog["archaeology"]
    if not isinstance(arch.get("sourceUrl"), str) or not arch["sourceUrl"].startswith("https://"):
        errors.append("archaeology.sourceUrl must start with https://")
    arch_upgs = arch.get("upgrades", [])
    if not isinstance(arch_upgs, list) or not arch_upgs:
        errors.append("archaeology.upgrades must be a non-empty list")
    else:
        upg_ids: set[str] = set()
        for idx, u in enumerate(arch_upgs):
            uid = u.get("id")
            if not isinstance(uid, str) or uid in upg_ids:
                errors.append(f"archaeology.upgrades[{idx}] invalid or duplicate id: {uid}")
            else:
                upg_ids.add(uid)
            if u.get("phase") not in VALID_ARCH_PHASES:
                errors.append(f"archaeology.upgrades[{idx}] ({uid}) invalid phase: {u.get('phase')}")
            if u.get("fragmentType") not in ("Gems", "Common", "Rare", "Epic", "Legendary", "Mythic", "Divine"):
                errors.append(f"archaeology.upgrades[{idx}] ({uid}) invalid fragmentType: {u.get('fragmentType')}")
            max_lv = u.get("maxLevel")
            if not isinstance(max_lv, int) or isinstance(max_lv, bool) or max_lv < 1:
                errors.append(f"archaeology.upgrades[{idx}] ({uid}) maxLevel must be integer >= 1")
            if not isinstance(u.get("bonusPerLevel"), str) or not u.get("bonusPerLevel"):
                errors.append(f"archaeology.upgrades[{idx}] ({uid}) bonusPerLevel must be non-empty string")
            base_costs = u.get("baseCosts")
            custom_levels = u.get("customLevels")
            has_base = isinstance(base_costs, list) and len(base_costs) == 3
            has_custom = isinstance(custom_levels, list) and len(custom_levels) > 0
            if not (has_base or has_custom):
                errors.append(f"archaeology.upgrades[{idx}] ({uid}) must have 3-element baseCosts or non-empty customLevels")
    errors.extend(_check_contiguous_indexed_list(arch.get("idols"), "archaeology.idols", 37))
    arch_builds = arch.get("builds", [])
    if not isinstance(arch_builds, list) or not arch_builds:
        errors.append("archaeology.builds must be a non-empty list")
    else:
        build_ids: set[str] = set()
        for idx, b in enumerate(arch_builds):
            bid = b.get("id")
            if not isinstance(bid, str) or not bid or bid in build_ids:
                errors.append(f"archaeology.builds[{idx}] invalid or duplicate id: {bid}")
            else:
                build_ids.add(bid)
            if b.get("ascension") not in (0, 1, 2):
                errors.append(f"archaeology.builds[{idx}] ({bid}) invalid ascension: {b.get('ascension')}")
            if not isinstance(b.get("goal"), str) or not b["goal"]:
                errors.append(f"archaeology.builds[{idx}] ({bid}) missing goal")
            if not isinstance(b.get("name"), str) or not b["name"]:
                errors.append(f"archaeology.builds[{idx}] ({bid}) missing name")
            stats_list = b.get("stats")
            if not isinstance(stats_list, list) or not stats_list or not all(isinstance(s, str) and s for s in stats_list):
                errors.append(f"archaeology.builds[{idx}] ({bid}) stats must be a non-empty list of strings")
            if not isinstance(b.get("tip"), str) or not b["tip"]:
                errors.append(f"archaeology.builds[{idx}] ({bid}) missing tip")

    fish = catalog["fishing"]
    if not isinstance(fish.get("sourceUrl"), str) or not fish["sourceUrl"].startswith("https://"):
        errors.append("fishing.sourceUrl must start with https://")
    errors.extend(_check_contiguous_indexed_list(fish.get("docks"), "fishing.docks", 11, index_key="dock", id_key=None))
    errors.extend(_check_contiguous_indexed_list(fish.get("upgrades"), "fishing.upgrades", 18))
    errors.extend(_check_contiguous_indexed_list(fish.get("enhancements"), "fishing.enhancements", 15))
    errors.extend(_check_contiguous_indexed_list(fish.get("tributes"), "fishing.tributes", 11, id_key=None))
    errors.extend(_check_contiguous_indexed_list(fish.get("notices"), "fishing.notices", 23, id_key=None))
    if fish.get("poseidonIdolIndex") != 9:
        errors.append(f"fishing.poseidonIdolIndex must be 9 (got {fish.get('poseidonIdolIndex')})")

    obefish = fish.get("obefish")
    if not isinstance(obefish, dict):
        errors.append("fishing.obefish must be an object")
    else:
        if not isinstance(obefish.get("sourceSheet"), str) or not obefish["sourceSheet"]:
            errors.append("fishing.obefish.sourceSheet must be a non-empty string")
        dock_ticks = obefish.get("dockTicks")
        if not isinstance(dock_ticks, list) or len(dock_ticks) != 11 or not all(isinstance(t, int) for t in dock_ticks):
            errors.append("fishing.obefish.dockTicks must be a list of 11 integers")
        errors.extend(_check_contiguous_indexed_list(obefish.get("fish"), "fishing.obefish.fish", 44, index_key="index", id_key=None))
        upg_costs = obefish.get("upgradeLevelCosts")
        if not isinstance(upg_costs, dict):
            errors.append("fishing.obefish.upgradeLevelCosts must be an object")
        else:
            for k in (str(i) for i in range(18)):
                if not isinstance(upg_costs.get(k), list) or not upg_costs[k]:
                    errors.append(f"fishing.obefish.upgradeLevelCosts['{k}'] must be a non-empty list")
        enh_costs = obefish.get("enhanceGemCosts")
        if not isinstance(enh_costs, dict):
            errors.append("fishing.obefish.enhanceGemCosts must be an object")
        else:
            for k in (str(i) for i in range(15)):
                entry = enh_costs.get(k)
                if not isinstance(entry, dict) or not all(
                    req in entry for req in ("name", "base", "step", "maxLevel", "effectType", "perLevel")
                ):
                    errors.append(f"fishing.obefish.enhanceGemCosts['{k}'] must be a valid enhancement cost object")
        f_skills = obefish.get("fishingSkills")
        if not isinstance(f_skills, list) or len(f_skills) != 6:
            errors.append("fishing.obefish.fishingSkills must have length 6")
        elif isinstance(nodes, list):
            for idx, fs in enumerate(f_skills):
                if fs.get("skillId") not in node_ids:
                    errors.append(f"fishing.obefish.fishingSkills[{idx}] unknown skillId: {fs.get('skillId')}")

    codes = catalog.get("codes")
    if codes is not None:
        if not isinstance(codes, dict):
            errors.append("codes must be an object")
        else:
            if not isinstance(codes.get("sourceUrl"), str) or not codes["sourceUrl"].startswith("https://"):
                errors.append("codes.sourceUrl must start with https://")
            entries = codes.get("entries")
            if not isinstance(entries, list) or not entries:
                errors.append("codes.entries must be a non-empty list")
            else:
                seen_code_ids: set[str] = set()
                for idx, entry in enumerate(entries):
                    if not isinstance(entry, dict):
                        errors.append(f"codes.entries[{idx}] must be an object")
                        continue
                    cid = entry.get("id")
                    if not isinstance(cid, str) or not cid or cid in seen_code_ids:
                        errors.append(f"codes.entries[{idx}] invalid or duplicate id: {cid}")
                    else:
                        seen_code_ids.add(cid)
                    if not isinstance(entry.get("code"), str) or not entry.get("code"):
                        errors.append(f"codes.entries[{idx}] missing non-empty code")
                    if not isinstance(entry.get("reward"), str) or not entry.get("reward"):
                        errors.append(f"codes.entries[{idx}] missing non-empty reward")

    return errors


def main() -> int:
    if not JSON_PATH.exists():
        print(f"ERROR: Missing {JSON_PATH}", file=sys.stderr)
        return 1
    if not ADVISOR_JSON_PATH.exists():
        print(f"ERROR: Missing {ADVISOR_JSON_PATH}", file=sys.stderr)
        return 1

    with JSON_PATH.open("r", encoding="utf-8") as f:
        data = json.load(f)
    with ADVISOR_JSON_PATH.open("r", encoding="utf-8") as f:
        catalog = json.load(f)

    errors = validate_data(data)
    valid_item_ids = collect_progression_item_ids(data)
    errors.extend(validate_advisor_catalog(catalog, valid_item_ids))
    if errors:
        print("Validation failed:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    js_payload = f"window.IOM_DATA = {json.dumps(data, indent=2, ensure_ascii=False)};\n"
    JS_PATH.write_text(js_payload, encoding="utf-8")

    advisor_js_payload = f"window.IOM_ADVISOR_CATALOG = {json.dumps(catalog, indent=2, ensure_ascii=False)};\n"
    ADVISOR_JS_PATH.write_text(advisor_js_payload, encoding="utf-8")

    md_payload = build_markdown(data)
    MD_PATH.write_text(md_payload, encoding="utf-8")

    total_items = sum(len(p["items"]) for p in data["phases"])
    print(
        f"OK: validated {len(data['phases'])} phases, {total_items} items, "
        f"{len(data['guides'])} guides, and advisor_catalog "
        f"({len(catalog['gemPriority'])} gem steps, {len(catalog['skillTree']['nodes'])} skills, "
        f"{len(catalog['stargazing']['stars'])} stars, {len(catalog['archaeology']['idols'])} idols, "
        f"{len(catalog['fishing']['upgrades'])} fish upgrades) "
        f"-> wrote {JS_PATH.name}, {ADVISOR_JS_PATH.name}, and {MD_PATH.name}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
