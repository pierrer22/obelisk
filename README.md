# Idle Obelisk Miner — Progression Checklist

**Live App:** [https://pierrer22.github.io/obelisk/](https://pierrer22.github.io/obelisk/) | **Last Meta Sync:** `2026-12-31` (Post-Plat Dio 5 rush, Starfish Quest Skin, Fishing look-ahead ROI, Arch Next Upgrade Modeler)

Interactive web checklist and standalone Markdown guide synthesized from the [Idle Obelisk Miner Wiki Guides](https://shminer.miraheze.org/wiki/Guides) (covering **OB 0 through OB 70+** across Worlds 1–4).

## Opening the Interactive Web App

You can use the checklist offline in any modern browser:

1. **Direct file open:** Open `index.html` directly in your browser (it loads `data/progression.js` via `window.IOM_DATA`, so no server is required).
2. **Mobile / Home Screen:** Layout is optimized for phones (`360px–430px`) with a slide-out navigation sidebar + thumb-friendly floating `☰` jump button (quick access to all 3 views, all 9 Advisor cards in your custom order, and save/theme actions), swipeable tabs/chips, sticky tab navigation, and bottom-sheet save import — open [https://pierrer22.github.io/obelisk/](https://pierrer22.github.io/obelisk/) and use **Add to Home Screen** if desired.
3. **Local HTTP server (optional):**
   ```bash
   python3 -m http.server 8000
   ```
   Then open [http://localhost:8000](http://localhost:8000) in your browser.

Progress, current Obelisk level, imported ExportStats snapshots, and theme preferences are saved automatically in browser `localStorage`.

**Undo:** every manual check-off (Mark Owned, `✓ Done`, `+1 Lv`, card `↺ Reset`) shows an **Undo** button in the toast for 8 seconds. The header **Reset** button is permanent, so use **Export** first.

## ExportStats JSON Import & Next Steps Advisor

You can import your in-game **ExportStats** JSON (from the in-game Settings -> Export Stats button) directly into the web app to power the **Next Steps Advisor** and automatic checklist completion:

1. **Import Save:** Paste your ExportStats JSON or upload a `.json` file in the **Import ExportStats** panel.
2. **Auto-Checked Progress:** Imported stats automatically update your Obelisk level, normalize temporary export buffs (`3x Fish Tick`, `5x Fish Ticks`, `2x Star Spawn`, `10x Bomb`, `2x Ore`) for accurate sustained ETAs, and auto-check matching checklist milestones (`autoCheckRules` in `data/advisor_catalog.json`).
3. **Next Steps Advisor:** View personalized recommendations (with 1-click upgrade check-off `✓ Done` / `✓ +1 Lv` that recalculates stats live and resets cleanly on fresh `ExportStats` import, plus links to Checkbox-verified companion calculators & simulators) across:
   - **Ultimate Next Step** banner (summarizes all advisor domains and automatically breaks multi-step guide entries down to the exact next immediate sub-step)
   - **Best Floor to Farm** (exact V3.4.5 Ore & Vein floor optimizer across all 132 floors, 86 ores, and 21 veins: Void Drone yes/no, BoP vs Transmuter Bomb recommendation, Veinmorpher inputs, estimated Veins/hr, ranked floors with negative-modifier & 1-shot flags, and tailored Drone Loadout with 1-click **⚡ Apply Loadout**)
   - **Contract Loadout Optimizer** (given a Contract Points budget and build goal — Veins & Stars, Ore & Bars, Obelisk Push, Gem / Bomb, or Balanced — computes the cost-benefit optimal W1–W4 upgrade allocation respecting OB/World gates, sequential Lv 1 unlock prerequisites, `contract_cap_increase`, and `contract_upgrade_cost_reduction` from your save)
   - **Rearrangeable Cards** (drag the `⋮⋮` header handle or use `↑`/`↓` buttons to reorder any Advisor card; order persists in `localStorage` and JSON backups, with a one-click `↺ Reset order` button)
   - **Manual Inputs (Not in ExportStats JSON)** panel near the top of the Advisor consolidating **Skill Points Owned**, **Poly Cards**, **Current Gems**, **Claiming Mode**, Bomb Card toggles, configurable **Lootbug Gem Buys** chips (2x Ore, 10x Bomb, 2x Speed, Relic/Item Chests, 3x Veins, Cherry +100, 2x Stars, Auto-Catch, Arch Secs, Fish Ticks with `None`/`Ore+10x`/`All` presets), **Fueled Drones** chips with inline Fuel Grade overrides (`None`/`Elixir`/`Elixir+Void`/`↺ From Save` presets; delta-normalized live scaling for `Bear`, `Frogger`, `Elixir`, `Chain`, `Void`, and `Minotaur`, always-on 2x Game Speed, and game-speed-scaled fuel burn), Plat Strat inputs (when active), and quick-jump buttons for manual checklists (Card Gilds, Codes, Arch Upgrades)
   - **Gem Spending Priority** (always-on **Gem Income** breakdown covering Freebies, Free Lootbugs, Gem Bombs, Drone Fuel, Lootbug Spend, Net/day & Net/hr, and next-purchase ETA; Tier 1–5 roadmap aligned to the Post-OB37 V1.5 checklist: prioritizes W3-unlock steps pre-OB42, automatically jumps briefly to the W3 Quick Dip at OB42+ / World 3 unlock before resuming remaining OB37–42 steps, automatically injects 1-click **Vein Research** unlock steps, includes progression-gated & active **Wiki Codes** with 1-click Copy, a **Misc Cards** drawer (free obtainable Misc Cards as unlocked + trivial-to-Polychrome cards worth gilding at 1,500 Gems each), plus Plat Strat budget with exact `Battery ↔ D20 ↔ Cherry` feedback solver, Poly `3x` bomb card toggles, dynamic reserve window, and live goal-completion stat boosts)
   - **Next Obelisk Pickaxe Plan** (exact OB HP/Armor calculation with combat item toggles, always-on with-items readiness check for `Rock Cake`, `Primal Meat`, and `Hamburger` that automatically promotes beating the next Obelisk to the **Ultimate Next Step**, and greedy Pickaxe/Armor upgrade roadmap)
   - **Skill Tree** (persistent **Skill Points Owned** input deducting `1 SP = 125 Gems` across Skill Tree, Gem Priority, Plat Strat, Obelisk Plan, and Fishing; recommended S-tier, milestone & multi-level Fishing interleaving order via `recommendedSteps`)
   - **Construct** (Vein Research & 2x Spawn with automatic blocker promotion and 1-click check-off, World 1 / 3 / 4 Statues with per-statue breakdown, and World 2 / 3 / 4 Monuments)
   - **Stargazing** (Combined section: **Best Star to Farm** with live clear-speed & marginal impact scoring across all 23 stars, clickable cap links jumping straight to **Cap-Raising Super Star Upgrades** `SS [5, 6, 7, 10, 11]` + **Starfish Quest Skin** toggle with `rank + 1` Capricorn/Ophiuchus cap, **Upcoming Stars** table with 1-click **Unlock**, plus 16 Regular Upgrades with exact Vein totals & Super Star hold amounts and 22 Super Star Upgrades)
   - **Archaeology** (Level-by-level individual upgrade order across Ascension 0–2 with exact per-level Fragment/Gem costs, A0 gem priority `Fragment Gain → Max Stamina → Arch Exp`, inline **Arch Lv** input matching the exact recommended stat build, per-currency & `All Frags` / `Gems` filters, 1-click `✓ Lv k` check-off and level stepper, next best upgrade & idol per fragment rarity, all 37 Idols, and a dedicated **Arch Simulator** tab with offline Rust/WASM combat sim, **Simple Run Simulation** one-click 3-build suite [Highest Floor active tap + manual quake, Balanced Frags/1k s AFK auto over unlocked rarities, Speed Δ ≥ 0 AFK auto], live 24-slot snake playback, 4-phase stat optimizer with **Highest Floor** & **Balanced Frags/1k s** deltas, **📊 Model Next Upgrades** stat-normalized paired sim for Next Skill Point & Next Fragment Upgrade ranked by gain per fragment, Weighted Fragments objective, all 28 external bonus rows, 95% CIs, and zero CDN/CORS requirements)
   - **Fishing** (Best Dock to Farm + unlocked dock comparison, W3 Debuff Removal Notice #15 look-ahead ROI guard that only blocks smaller same-fish upgrades when spending delays a larger gain or T1 dock unlock, all 23 Tier 1 & Tier 2 Notice Upgrades, 11 Docks, 18 Upgrades, 15 Enhancements, 11 Tributes, Poseidon Idol criteria, and `obefish` V2.0.6 fish/cost tables)
   - **Arcanist (OB70+)** (unlock readiness checklist, spells incl. Blue Giant, mana regen/capacity upgrades, cast rotation)
   - **Drones & Coal** (post-Dio-5 Drone tab priority, Generator milestones Lv 16 / 20 / 22→30, live fueled drone grades)
   - **Black Hole (OB60+)** (level-by-level milestone tracker for BH7/12/14/15/18/19)
   - **Divine Relics** (base `1/25,000` vs target `1/12k–15k` reroll readiness & post-10 Divine priorities)
   - **Events & Gifts** (persistent OB60 Gift Hold reminder + Post-V2.2.61 Wave 50/100 budget boon guide)

## Using `PROGRESSION_CHECKLIST.md`

[PROGRESSION_CHECKLIST.md](PROGRESSION_CHECKLIST.md) is a standalone GitHub-flavored Markdown version of the full checklist:
- Use the **Quick-Jump Table of Contents** at the top to jump straight to your current Obelisk range.
- Each phase lists **Focus Now** priorities, **Avoid / Common Traps** warnings, and `- [ ]` checklist items tagged with `[Category | OB Range]` and source wiki links.
- Check the **Strategy Reference Appendix** at the bottom for condensed summaries of all 17 guides (Progression, Gem Spending, Cards & Secret Misc Cards, Platinize Statues, Cherry Bomb, Grainbow, Full & DerSucher Archaeology, Events post-V2.2.61 + OB60 Gift Hold, PC Play, ExportStats, Post-OB37 Plat Strat Roadmap, Let's Go Fishing, Arcanist, Drone & Coal, Black Hole, and Divine Relic Reroll).

## Rebuilding Outputs

`data/progression.json` and `data/advisor_catalog.json` are the single sources of truth. After editing either JSON file, validate the schemas and regenerate `data/progression.js`, `data/advisor_catalog.js`, and `PROGRESSION_CHECKLIST.md` using Python 3 (standard library only):

```bash
python3 scripts/build_outputs.py
```

The script validates all required keys, unique IDs, contiguous indices, category/priority values, numeric Obelisk ranges, `autoCheckRules` references against `data/progression.json`, and `https://` source URLs before writing outputs.

### Rebuilding the Offline Rust/WASM Archaeology Simulator

The Archaeology card embeds a zero-dependency Rust/WASM combat simulator and 3-phase stat optimizer (`arch-sim-rs/` -> `arch_sim_wasm.js` base64 wrapper so `file://` and GitHub Pages both work offline with zero `fetch()` CORS errors). After editing `arch-sim-rs/`, rebuild with:

```bash
bash scripts/build_arch_sim.sh
```
