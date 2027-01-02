(() => {
  'use strict';

  const SIM_STORAGE_KEY = 'iom_arch_sim_cfg_v1';
  const SCHEMA_VERSION = 1;
  const STATE_LEN = 672;
  const OUT_LEN = 1400;
  const OPT_OUT_LEN = 64;
  const TRACE_LEN = 41752;
  const TRACE_MAX_FLOORS = 64;
  const TRACE_MAX_EVENTS = 1600;

  const STAT_NAMES = ['Str', 'Agi', 'Per', 'Int', 'Luck', 'Div', 'Corr'];
  const STAT_FULL_NAMES = ['Strength', 'Agility', 'Perception', 'Intellect', 'Luck', 'Divinity', 'Corruption'];
  const BASE_STAT_CAPS = [50, 50, 25, 25, 25, 10, 10];
  const FRAG_NAMES = ['Dirt', 'Common', 'Rare', 'Epic', 'Legendary', 'Mythic', 'Divine'];
  const BLOCK_NAMES = [
    'dirt1', 'com1', 'rare1', 'epic1', 'leg1', 'myth1', 'div1',
    'dirt2', 'com2', 'rare2', 'epic2', 'leg2', 'myth2', 'div2',
    'dirt3', 'com3', 'rare3', 'epic3', 'leg3', 'myth3', 'div3',
    'dirt4', 'com4', 'rare4', 'epic4', 'leg4', 'myth4', 'div4',
  ];

  const BLOCK_LABELS = [
    'Dirt T1', 'Common T1', 'Rare T1', 'Epic T1', 'Legendary T1', 'Mythic T1', 'Divine T1',
    'Dirt T2', 'Common T2', 'Rare T2', 'Epic T2', 'Legendary T2', 'Mythic T2', 'Divine T2',
    'Dirt T3', 'Common T3', 'Rare T3', 'Epic T3', 'Legendary T3', 'Mythic T3', 'Divine T3',
    'Dirt T4', 'Common T4', 'Rare T4', 'Epic T4', 'Legendary T4', 'Mythic T4', 'Divine T4',
  ];

  const CARD_LEVEL_LABELS = ['None', 'Base', 'Gilded', 'Poly', 'Infernal'];

  // Exact INFERNAL_BASES from arch-sim-rs/src/constants.rs:129-138
  const INFERNAL_BASES = [
    0.1, 0.06, 0.05, 0.3, 0.04, 0.013, 0.1,
    0.12, 0.07, 20.0, 0.04, 0.05, 0.008, 0.0125,
    0.08, 0.08, 0.4, 0.05, 40.0, 0.007, 1.0,
    0.1, 0.015, 0.08, 0.1, 20.0, 0.01, 0.005,
  ];

  const INTERNAL_UPGRADE_GROUPS = [
    { id: 'gem', title: 'Gem Upgrades (dynamic cap: min(max, Arch Lv + 4))', minAsc: 0 },
    { id: 'a0', title: 'Ascension 0 Fragment Upgrades', minAsc: 0 },
    { id: 'a1', title: 'Ascension 1 Upgrades (active at A1+)', minAsc: 1 },
    { id: 'a2', title: 'Ascension 2 Upgrades (active at A2+)', minAsc: 2 },
  ];

  const OPT_TARGETS = [
    { id: 0, key: 'highest_floor', label: 'Highest Floor' },
    { id: 1, key: 'xp_per_min', label: 'XP / min' },
    { id: 2, key: 'blocks_per_min', label: 'Blocks / min' },
    { id: 3, key: 'speed_pool_delta_per_min', label: 'Speed Sustain (Δ/min)' },
    { id: 4, key: 'frag_0_per_min', label: 'Dirt Frags / 1k s' },
    { id: 5, key: 'frag_1_per_min', label: 'Common Frags / 1k s' },
    { id: 6, key: 'frag_2_per_min', label: 'Rare Frags / 1k s' },
    { id: 7, key: 'frag_3_per_min', label: 'Epic Frags / 1k s' },
    { id: 8, key: 'frag_4_per_min', label: 'Legendary Frags / 1k s' },
    { id: 9, key: 'frag_5_per_min', label: 'Mythic Frags / 1k s' },
    { id: 10, key: 'frag_6_per_min', label: 'Divine Frags / 1k s' },
    { id: 11, key: 'card_base_ev', label: 'Card EV — Base' },
    { id: 12, key: 'card_poly_ev', label: 'Card EV — Poly' },
    { id: 13, key: 'card_inf_ev', label: 'Card EV — Infernal' },
    { id: 14, key: 'card_total_ev', label: 'Card EV — Total' },
    { id: 15, key: 'weighted_frags', label: 'Weighted Fragments (Custom)' },
    { id: 16, key: 'all_round', label: 'All-Round (Weighted Frags + XP)' },
  ];

  const FRAG_WEIGHT_PRESETS = [
    { id: 'mythic_focus', label: 'Mythic Focus', weights: [0, 0, 0, 0.15, 0.35, 1.0, 0] },
    { id: 'balanced_elm', label: 'Balanced (E/L/M)', weights: [0, 0, 0, 0.5, 0.75, 1.0, 0] },
    { id: 'leg_epic', label: 'Legendary + Epic', weights: [0, 0, 0, 0.5, 1.0, 0, 0] },
    { id: 'divine_push', label: 'Divine Push', weights: [0, 0, 0, 0, 0.15, 0.4, 1.0] },
    { id: 'clear', label: 'Clear', weights: [0, 0, 0, 0, 0, 0, 0] },
  ];

  const EXTERNAL_GROUPS = [
    { id: 'infernal', title: 'Infernal Multiplier (Idol, Star, Statues, Quest & Challenge)' },
    { id: 'fragments', title: 'Fragments, XP & Economy (Idol, Pet, Tribute & Challenge)' },
    { id: 'abilities', title: 'Skills, Bundles & Misc Card' },
    { id: 'unused', title: 'Unused / Legacy Slots (ignored by WASM engine)' },
  ];

  // ALL 28 external bonus rows (0..27) verified against arch-sim-rs/src/player.rs
  // AND public game EXTERNAL_DEF names from iom-arch-optimizer-web.
  const EXTERNAL_DEFS = [
    // Unused / legacy reserved rows
    {
      row: 0,
      name: 'Reserved Slot 0',
      category: 'unused',
      inputType: 'number',
      formulaHint: 'Not used in combat engine',
      source: 'Legacy',
      where: 'Unused — safe to leave at 0',
      computeEffect: () => 'No effect',
    },
    {
      row: 1,
      name: 'Reserved Slot 1',
      category: 'unused',
      inputType: 'number',
      formulaHint: 'Not used in combat engine',
      source: 'Legacy',
      where: 'Unused — safe to leave at 0',
      computeEffect: () => 'No effect',
    },
    {
      row: 2,
      name: 'Reserved Slot 2',
      category: 'unused',
      inputType: 'number',
      formulaHint: 'Not used in combat engine',
      source: 'Legacy',
      where: 'Unused — safe to leave at 0',
      computeEffect: () => 'No effect',
    },
    {
      row: 3,
      name: 'Reserved Slot 3',
      category: 'unused',
      inputType: 'number',
      formulaHint: 'Not used in combat engine',
      source: 'Legacy',
      where: 'Unused — safe to leave at 0',
      computeEffect: () => 'No effect',
    },
    // Fragments, XP & Economy
    {
      row: 4,
      name: 'Hestia Idol (Fragment Gain)',
      category: 'fragments',
      inputType: 'number',
      max: 3000,
      autoSyncKey: 'hestia',
      formulaHint: '+0.01% per level (active at Ascension 1+)',
      source: 'Idol #24 — Hestia (Common)',
      where: 'Where: Archaeology → Idols → Hestia',
      computeEffect: (lv, cfg) =>
        cfg && cfg.ascension >= 1
          ? `+${(lv * 0.01).toFixed(2)}% Frags`
          : 'Locked (Asc 1+)',
    },
    {
      row: 5,
      name: 'Axolotl Pet Quest Rank',
      category: 'fragments',
      inputType: 'number',
      max: 11,
      formulaHint: '+3% × (rank + 1) multiplicative Fragment Gain (0 = base owned)',
      source: 'Pet — Axolotl Quest Rank',
      where: 'Where: Pets → Axolotl → Quest Rank (0–11)',
      computeEffect: (lv) => `+${((1 + lv) * 3).toFixed(0)}% Frags`,
    },
    {
      row: 6,
      name: 'Dino Pet Quest Rank (Slot A)',
      category: 'unused',
      inputType: 'number',
      max: 11,
      formulaHint: 'Not used in current WASM engine',
      source: 'Pet — Dino Quest Rank',
      where: 'Where: Pets → Dino → Quest Rank (ignored by engine)',
      computeEffect: () => 'No effect',
    },
    {
      row: 7,
      name: 'Dino Pet Quest Rank (Slot B)',
      category: 'unused',
      inputType: 'number',
      max: 11,
      formulaHint: 'Not used in current WASM engine',
      source: 'Pet — Dino Quest Rank',
      where: 'Where: Pets → Dino → Quest Rank (ignored by engine)',
      computeEffect: () => 'No effect',
    },
    {
      row: 8,
      name: 'Geoduck Tribute (Mythic Chests)',
      category: 'fragments',
      inputType: 'number',
      max: 9999,
      formulaHint: '+0.25%/chest (capped at 50% pre-Asc2, 75% at Asc2+)',
      source: 'Fishing Tribute — Geoduck',
      where: 'Where: Fishing → Tributes → Geoduck; enter Mythic Chests from Relic menu top',
      computeEffect: (lv, cfg) => {
        const capPct =
          cfg && cfg.ascension >= 2
            ? 75
            : Math.round(((cfg && cfg.preAsc1GeoduckCapBps) || 5000) / 100);
        const eff = Math.min(lv * 0.25, capPct);
        return `+${eff.toFixed(2)}% Frags${lv * 0.25 > capPct ? ' (cap)' : ''}`;
      },
    },
    // Abilities & Crosshair
    {
      row: 9,
      name: 'Avada Keda- Skill (Charges & Duration)',
      category: 'abilities',
      inputType: 'toggle',
      formulaHint: '+5 Enrage charges, Flurry duration & Quake attacks',
      source: 'Skill Tree — Avada Keda-',
      where: 'Where: Skill Tree → Avada Keda- (toggle ON if purchased)',
      computeEffect: (lv) => (lv > 0 ? `+${lv * 5} charges/dur` : 'OFF'),
    },
    {
      row: 10,
      name: 'Avada Keda- Skill (Cooldown Reduction)',
      category: 'abilities',
      inputType: 'toggle',
      formulaHint: '−10s base cooldown on Enrage, Flurry & Quake',
      source: 'Skill Tree — Avada Keda-',
      where: 'Where: Skill Tree → Avada Keda- (toggle ON if purchased)',
      computeEffect: (lv) => (lv > 0 ? `−${lv * 10}s CD` : 'OFF'),
    },
    {
      row: 11,
      name: 'Avada Keda- Skill (Insta-Charge)',
      category: 'abilities',
      inputType: 'toggle',
      formulaHint: '+3% chance to instantly recharge abilities',
      source: 'Skill Tree — Avada Keda-',
      where: 'Where: Skill Tree → Avada Keda- (toggle ON if purchased)',
      computeEffect: (lv) => (lv > 0 ? `+${(lv * 3).toFixed(0)}% insta` : 'OFF'),
    },
    // Floor Scaling (Block Bonker Skill)
    {
      row: 12,
      name: 'Block Bonker Skill (Damage Scaling)',
      category: 'scaling',
      inputType: 'toggle',
      formulaHint: '+1% × min(Max Floor, 100) Damage multiplier',
      source: 'Skill Tree — Block Bonker',
      where: 'Where: Skill Tree → Block Bonker (toggle ON if purchased)',
      computeEffect: (lv, cfg) => {
        if (lv <= 0) return 'OFF';
        const fl = Math.min(100, Math.max(0, (cfg && cfg.currentMaxFloor) || 0));
        return `+${(lv * fl).toFixed(0)}% Dmg`;
      },
    },
    {
      row: 13,
      name: 'Block Bonker Skill (Stamina Scaling)',
      category: 'scaling',
      inputType: 'toggle',
      formulaHint: '+1% × min(Max Floor, 100) Max Stamina multiplier',
      source: 'Skill Tree — Block Bonker',
      where: 'Where: Skill Tree → Block Bonker (toggle ON if purchased)',
      computeEffect: (lv, cfg) => {
        if (lv <= 0) return 'OFF';
        const fl = Math.min(100, Math.max(0, (cfg && cfg.currentMaxFloor) || 0));
        return `+${(lv * fl).toFixed(0)}% Sta`;
      },
    },
    // Speed / Frag / XP / Crosshair / Loot
    {
      row: 14,
      name: 'Block Bonker Skill (Speed Mod Gain)',
      category: 'fragments',
      inputType: 'toggle',
      formulaHint: '+15s added to Speed Mod pool gain (before All Mod Mults)',
      source: 'Skill Tree — Block Bonker',
      where: 'Where: Skill Tree → Block Bonker (toggle ON if purchased)',
      computeEffect: (lv) => (lv > 0 ? `+${lv * 15}s Speed` : 'OFF'),
    },
    {
      row: 15,
      name: 'Archaeology Bundle (Fragment Gain)',
      category: 'fragments',
      inputType: 'toggle',
      formulaHint: '×1.25 Fragment Gain multiplier when owned',
      source: 'Store Bundle — Archaeology',
      where: 'Where: Store → Bundles → Archaeology Bundle',
      computeEffect: (lv) => (lv > 0 ? '×1.25 Frags' : 'OFF (1.00×)'),
    },
    {
      row: 16,
      name: 'Ascension Bundle (XP Gain)',
      category: 'fragments',
      inputType: 'toggle',
      formulaHint: '×1.15 Archaeology XP Gain multiplier when owned',
      source: 'Store Bundle — Ascension',
      where: 'Where: Store → Bundles → Ascension Bundle',
      computeEffect: (lv) => (lv > 0 ? '×1.15 XP' : 'OFF (1.00×)'),
    },
    {
      row: 17,
      name: 'Ascension Bundle (Crosshair Auto-Tap)',
      category: 'abilities',
      inputType: 'toggle',
      formulaHint: '+5% AFK crosshair auto-tap chance',
      source: 'Store Bundle — Ascension',
      where: 'Where: Store → Bundles → Ascension Bundle',
      computeEffect: (lv) => (lv > 0 ? '+5% auto-tap' : 'OFF'),
    },
    {
      row: 18,
      name: 'Ascension Bundle (Loot Mod Chance)',
      category: 'fragments',
      inputType: 'toggle',
      formulaHint: '+2% Loot Modifier spawn chance',
      source: 'Store Bundle — Ascension',
      where: 'Where: Store → Bundles → Ascension Bundle',
      computeEffect: (lv) => (lv > 0 ? '+2% Loot ch' : 'OFF'),
    },
    {
      row: 19,
      name: 'Ascension Bundle (Gold Crosshair)',
      category: 'abilities',
      inputType: 'toggle',
      formulaHint: '+2% Golden Crosshair spawn chance',
      source: 'Store Bundle — Ascension',
      where: 'Where: Store → Bundles → Ascension Bundle',
      computeEffect: (lv) => (lv > 0 ? '+2% Gold ch' : 'OFF'),
    },
    {
      row: 20,
      name: 'Arch Ability Misc Card',
      category: 'abilities',
      inputType: 'select',
      max: 4,
      options: [
        { value: 0, label: '0 · None (0% CD)' },
        { value: 1, label: '1 · Base (−3% CD)' },
        { value: 2, label: '2 · Gilded (−6% CD)' },
        { value: 3, label: '3 · Polychrome (−10% CD)' },
        { value: 4, label: '4 · Infernal (custom CD)' },
      ],
      formulaHint: 'Reduces Enrage, Flurry & Quake cooldowns (4 uses Arch Ability Inf CD)',
      source: 'Misc Card — Arch Ability Card',
      where: 'Where: Cards → Misc Cards → Arch Ability Card',
      computeEffect: (lv, cfg) => {
        if (lv === 0) return '0% CD';
        if (lv === 1) return '−3% CD';
        if (lv === 2) return '−6% CD';
        if (lv === 3) return '−10% CD';
        const custom = Number((cfg && cfg.archAbilityInfernalBonus) || 0) * 100;
        return `${custom >= 0 ? '+' : ''}${custom.toFixed(1)}% CD (Infernal)`;
      },
    },
    // Infernal Multiplier + DC14
    {
      row: 21,
      name: 'Hades Idol (Infernal Bonus)',
      category: 'infernal',
      inputType: 'number',
      max: 6666,
      highlight: true,
      autoSyncKey: 'hades',
      formulaHint: '+0.0045%/lv Infernal Card Multiplier (Asc 1+, synced w/ Drawer 4)',
      source: 'Idol #34 — Hades (Divine)',
      where: 'Where: Archaeology → Idols → Hades',
      computeEffect: (lv, cfg) => {
        const effLv = Math.max(lv, Number((cfg && cfg.hadesIdolLevel) || 0));
        return cfg && cfg.ascension >= 1
          ? `+${(effLv * 0.0045).toFixed(3)}% Infernal`
          : 'Locked (Asc 1+)';
      },
    },
    {
      row: 22,
      name: 'Lynx Star (Infernal Bonus)',
      category: 'infernal',
      inputType: 'number',
      max: 48,
      highlight: true,
      autoSyncKey: 'lynx',
      formulaHint: '+0.25%/lv Infernal Card Multiplier',
      source: 'Star #19 — Lynx (W4)',
      where: 'Where: Stargazing → Stars → Lynx',
      computeEffect: (lv) => `+${(lv * 0.25).toFixed(2)}% Infernal`,
    },
    {
      row: 23,
      name: 'Kromak Statue Unlocked',
      category: 'infernal',
      inputType: 'toggle',
      highlight: true,
      formulaHint: 'Toggle ON to activate World 4 Statues Gilded Infernal bonus (Row 24)',
      source: 'Statue — Kromak (World 4)',
      where: 'Where: Construct → World 4 Statues → Kromak Statue',
      computeEffect: (lv) => (lv > 0 ? 'ON (enables Row 24)' : 'OFF'),
    },
    {
      row: 24,
      name: 'World 4 Statues Gilded',
      category: 'infernal',
      inputType: 'number',
      max: 9,
      highlight: true,
      formulaHint: '+1%/gilded statue Infernal Card Multiplier (requires Kromak R23 ON)',
      source: 'Statues — World 4 Gilded',
      where: 'Where: Construct → World 4 Statues (count gilded 0–9)',
      computeEffect: (lv, cfg) => {
        const kromakOn = cfg && cfg.externalLevels && Number(cfg.externalLevels[23]) > 0;
        if (!kromakOn) return lv > 0 ? 'Inactive (turn R23 ON)' : 'Off';
        return `+${lv}% Infernal`;
      },
    },
    {
      row: 25,
      name: 'World Quest 22',
      category: 'infernal',
      inputType: 'toggle',
      highlight: true,
      formulaHint: 'Toggle ON when completed: ×1.02 (+2%) Infernal Card Multiplier',
      source: 'World Quest #22',
      where: 'Where: Quests → World Quests → #22',
      computeEffect: (lv) => (lv > 0 ? '×1.02 (+2% Infernal)' : 'OFF'),
    },
    {
      row: 26,
      name: 'Divine Challenge 14',
      category: 'fragments',
      inputType: 'toggle',
      highlight: true,
      formulaHint: 'Toggle ON when completed: ×1.10 (+10%) Fragment Gain Multiplier',
      source: 'Divine Challenge #14',
      where: 'Where: Challenges → Divine Challenges → #14',
      computeEffect: (lv) => (lv > 0 ? '×1.10 (+10% Frags)' : 'OFF'),
    },
    {
      row: 27,
      name: 'Divine Challenge 17',
      category: 'infernal',
      inputType: 'toggle',
      highlight: true,
      formulaHint: 'Toggle ON when completed: ×1.05 (+5%) Infernal Card Multiplier',
      source: 'Divine Challenge #17',
      where: 'Where: Challenges → Divine Challenges → #17',
      computeEffect: (lv) => (lv > 0 ? '×1.05 (+5% Infernal)' : 'OFF'),
    },
  ];

  // ALL 51 active internal upgrade rows (0..55) matching constants.rs INTERNAL_UPGRADE_CAPS
  // and 51/51 mapped 1-to-1 to data/advisor_catalog.json archaeology.upgrades IDs.
  // `minFloor` matches exact stageUnlock values from data/advisor_catalog.json & game constants.
  const INTERNAL_UPGRADE_DEFS = [
    // Gem upgrades (dynamic cap = min(max, arch_level + 4))
    { row: 3, group: 'gem', minFloor: 0, dynamicCap: true, name: 'Gem: Max Stamina & Sta Mod Ch', max: 50, catalogId: 'gem-max-stamina' },
    { row: 4, group: 'gem', minFloor: 0, dynamicCap: true, name: 'Gem: Arch Exp Gain & Exp Mod Ch', max: 25, catalogId: 'gem-arch-exp' },
    { row: 5, group: 'gem', minFloor: 0, dynamicCap: true, name: 'Gem: Fragment Gain & Loot Mod Ch', max: 25, catalogId: 'gem-fragment-gain' },
    // Ascension 0 upgrades
    { row: 8, group: 'a0', minFloor: 0, name: 'Unlock New Ability', max: 3, catalogId: 'a0-unlock-ability' },
    { row: 9, group: 'a0', minFloor: 0, name: 'Flat Damage (+1/lv)', max: 25, catalogId: 'a0-flat-dmg-1' },
    { row: 10, group: 'a0', minFloor: 2, name: 'Armor Penetration (+1/lv)', max: 25, catalogId: 'a0-armor-pen-1' },
    { row: 11, group: 'a0', minFloor: 3, name: 'Archaeology Exp Gain (+2%/lv)', max: 25, catalogId: 'a0-exp-gain-1' },
    { row: 13, group: 'a0', minFloor: 4, name: 'Crit Chance & Crit Damage', max: 25, catalogId: 'a0-crit-1' },
    { row: 14, group: 'a0', minFloor: 5, name: 'Max Stamina & Sta Mod Ch', max: 20, catalogId: 'a0-stam-1' },
    { row: 15, group: 'a0', minFloor: 6, name: 'Flat Damage (+2/lv)', max: 20, catalogId: 'a0-flat-dmg-2' },
    { row: 16, group: 'a0', minFloor: 6, name: 'Loot Mod Gain (+0.30×/lv)', max: 10, catalogId: 'a0-loot-mod-1' },
    { row: 18, group: 'a0', minFloor: 7, name: 'Enrage Damage/Crit Dmg & Cooldown', max: 15, catalogId: 'a0-enrage' },
    { row: 20, group: 'a0', minFloor: 9, name: 'Flat Dmg & Super Crit Chance', max: 25, catalogId: 'a0-flat-dmg-super-crit' },
    { row: 21, group: 'a0', minFloor: 10, name: 'Exp Gain & Fragment Gain', max: 20, catalogId: 'a0-exp-frag-gain' },
    { row: 22, group: 'a0', minFloor: 11, name: 'Flurry Sta Gain & Cooldown', max: 10, catalogId: 'a0-flurry' },
    { row: 23, group: 'a0', minFloor: 12, name: 'Max Sta & Sta Mod Gain', max: 5, catalogId: 'a0-max-stam-mod-gain' },
    { row: 25, group: 'a0', minFloor: 13, name: 'Strength Buff: Flat Dmg & Dmg %', max: 5, catalogId: 'a0-strength-buff' },
    { row: 26, group: 'a0', minFloor: 15, name: 'Agility Buff: Max Sta & Mod Ch', max: 5, catalogId: 'a0-agility-buff' },
    { row: 28, group: 'a0', minFloor: 17, name: 'Exp Gain & Max Stamina %', max: 15, catalogId: 'a0-exp-max-stam-pct' },
    { row: 29, group: 'a0', minFloor: 18, name: 'Armor Pen & Ability Cooldowns', max: 10, catalogId: 'a0-armor-pen-cd' },
    { row: 30, group: 'a0', minFloor: 20, name: 'Crit Dmg & Super Crit Dmg', max: 20, catalogId: 'a0-crit-super-crit-dmg' },
    { row: 31, group: 'a0', minFloor: 20, name: 'Quake Attacks & Cooldown', max: 10, catalogId: 'a0-quake' },
    { row: 33, group: 'a0', minFloor: 22, name: 'Perception Buff: Mod Ch & Armor Pen', max: 5, catalogId: 'a0-perception-buff' },
    { row: 35, group: 'a0', minFloor: 24, name: 'Intellect Buff: Exp Gain & Exp Mod Ch', max: 5, catalogId: 'a0-intellect-buff' },
    { row: 36, group: 'a0', minFloor: 26, name: 'Damage Up & Armor Pen', max: 20, catalogId: 'a0-dmg-armor-pen' },
    { row: 37, group: 'a0', minFloor: 28, name: 'Super Crit & Ultra Crit Chance', max: 20, catalogId: 'a0-super-ultra-crit' },
    { row: 38, group: 'a0', minFloor: 30, name: 'Exp Mod Gain & Chance', max: 20, catalogId: 'a0-exp-mod' },
    { row: 39, group: 'a0', minFloor: 32, name: 'Ability Insta Ch & Max Sta', max: 20, catalogId: 'a0-instacharge-stam' },
    { row: 41, group: 'a0', minFloor: 34, inputType: 'toggle', name: 'Polychrome Arch Card Bonus (+15%)', max: 1, catalogId: 'a0-poly-arch-card' },
    { row: 42, group: 'a0', minFloor: 36, inputType: 'toggle', name: 'Fragment Gain Mult (×1.25)', max: 1, catalogId: 'a0-frag-gain-x125' },
    { row: 43, group: 'a0', minFloor: 38, inputType: 'toggle', name: 'Stamina Mod Gain (+2)', max: 1, catalogId: 'a0-stam-mod-gain-2' },
    { row: 44, group: 'a0', minFloor: 40, inputType: 'toggle', name: 'All Mod Chances (+1.50%)', max: 1, catalogId: 'a0-all-mod-chances' },
    { row: 45, group: 'a0', minFloor: 42, inputType: 'toggle', name: 'Exp Gain (2×) & Stat Caps (+5)', max: 1, catalogId: 'a0-exp-stat-caps' },
    // Ascension 1 upgrades (locked pre-A1 per player.rs:163)
    { row: 12, group: 'a1', minAsc: 1, minFloor: 4, name: 'Stat Points (+1/lv)', max: 5, catalogId: 'a1-stat-points' },
    { row: 17, group: 'a1', minAsc: 1, minFloor: 7, name: 'Crosshair Fairies & Armor Pen', max: 15, catalogId: 'a1-crosshair-fairies' },
    { row: 24, group: 'a1', minAsc: 1, minFloor: 12, name: 'All Mod Chances (+0.02%/lv)', max: 30, catalogId: 'a1-all-mod-chances' },
    { row: 32, group: 'a1', minAsc: 1, minFloor: 21, name: 'Flat Dmg & Enrage CD (GM quirk)', max: 5, catalogId: 'a1-flat-dmg-enrage' },
    { row: 40, group: 'a1', minAsc: 1, minFloor: 33, name: 'Ultra Crit Dmg & Sta Mod Ch', max: 20, catalogId: 'a1-ultra-crit-stam' },
    { row: 47, group: 'a1', minAsc: 1, minFloor: 50, inputType: 'toggle', name: 'Strength Buff: Dmg & Crit Dmg', max: 1, catalogId: 'a1-strength-buff' },
    { row: 48, group: 'a1', minAsc: 1, minFloor: 55, name: 'Gold Crosshair Ch & Auto-Tap Ch', max: 5, catalogId: 'a1-gold-crosshair' },
    { row: 49, group: 'a1', minAsc: 1, minFloor: 60, name: 'Flat Dmg & Ultra Crit Chance', max: 5, catalogId: 'a1-flat-dmg-ultra' },
    { row: 50, group: 'a1', minAsc: 1, minFloor: 65, name: 'Ability Insta Ch & Sta Mod Ch', max: 25, catalogId: 'a1-instacharge-stam' },
    { row: 51, group: 'a1', minAsc: 1, minFloor: 70, name: 'Dmg Up & Arch Exp Gain', max: 5, catalogId: 'a1-dmg-exp' },
    { row: 53, group: 'a1', minAsc: 1, minFloor: 85, name: 'Super Crit Dmg & Exp Mod Gain', max: 40, catalogId: 'a1-super-crit-exp' },
    { row: 54, group: 'a1', minAsc: 1, minFloor: 90, name: 'Max Sta & Crosshair Auto-Tap Ch', max: 50, catalogId: 'a1-max-stam-crosshair' },
    // Ascension 2 upgrades (locked pre-A2 per player.rs:168)
    { row: 19, group: 'a2', minAsc: 2, minFloor: 8, name: 'Gleaming Floor Chance (+0.10%/lv)', max: 30, catalogId: 'a2-gleaming-chance' },
    { row: 27, group: 'a2', minAsc: 2, minFloor: 16, name: 'Ability Fairy & Loot Mod Gain', max: 30, catalogId: 'a2-ability-fairy' },
    { row: 34, group: 'a2', minAsc: 2, minFloor: 23, name: 'Buff Divinity: All Div Stats (+0.20/lv)', max: 5, catalogId: 'a2-buff-divinity' },
    { row: 46, group: 'a2', minAsc: 2, minFloor: 45, name: 'Gleaming Floor Multi (+3%/lv)', max: 30, catalogId: 'a2-gleaming-multi' },
    { row: 52, group: 'a2', minAsc: 2, minFloor: 72, name: 'Corruption Buff: Damage & All Mod Multipliers', max: 10, catalogId: 'a2-corruption-buff' },
    { row: 55, group: 'a2', minAsc: 2, minFloor: 92, name: 'All Mod Multipliers (+2%/lv)', max: 10, catalogId: 'a2-all-mod-multis' },
  ];

  // Runtime WASM instance cache
  let wasmInstance = null;
  let wasmExports = null;
  let wasmMemory = null;
  let wasmVersion = null;
  let wasmLoadError = null;
  let wasmLoadPromise = null;

  function decodeBase64ToBytes(b64) {
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      const buf = Buffer.from(b64, 'base64');
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
    }
    const binary = atob(b64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  async function loadArchSimWasm() {
    if (wasmExports) return { ok: true, version: wasmVersion, exports: wasmExports };
    if (wasmLoadPromise) return wasmLoadPromise;

    wasmLoadPromise = (async () => {
      try {
        const b64 =
          (typeof window !== 'undefined' && window.IOM_ARCH_SIM_WASM_B64) ||
          (typeof globalThis !== 'undefined' && globalThis.IOM_ARCH_SIM_WASM_B64) ||
          null;
        if (!b64 || typeof b64 !== 'string') {
          throw new Error('arch_sim_wasm.js not loaded (missing IOM_ARCH_SIM_WASM_B64)');
        }
        const bytes = decodeBase64ToBytes(b64);
        const { instance } = await WebAssembly.instantiate(bytes, {});
        const exp = instance.exports;
        const required = [
          'memory',
          'arch_version',
          'arch_state_ptr',
          'arch_state_len',
          'arch_out_ptr',
          'arch_out_len',
          'arch_opt_out_ptr',
          'arch_opt_out_len',
          'arch_calc_stats',
          'arch_run_sim',
          'arch_optimize_stats',
        ];
        for (const fn of required) {
          if (!(fn in exp)) {
            throw new Error(`WASM missing required export: ${fn}`);
          }
        }
        if (exp.arch_state_len() !== STATE_LEN) {
          throw new Error(`State buffer size mismatch: got ${exp.arch_state_len()}, expected ${STATE_LEN}`);
        }
        if (exp.arch_out_len() !== OUT_LEN) {
          throw new Error(`Output buffer size mismatch: got ${exp.arch_out_len()}, expected ${OUT_LEN}`);
        }
        if (exp.arch_opt_out_len() !== OPT_OUT_LEN) {
          throw new Error(`Opt output buffer size mismatch: got ${exp.arch_opt_out_len()}, expected ${OPT_OUT_LEN}`);
        }
        wasmInstance = instance;
        wasmExports = exp;
        wasmMemory = exp.memory;
        wasmVersion = exp.arch_version();
        wasmLoadError = null;
        return { ok: true, version: wasmVersion, exports: wasmExports };
      } catch (err) {
        wasmLoadError = err instanceof Error ? err.message : String(err);
        wasmLoadPromise = null;
        return { ok: false, error: wasmLoadError };
      }
    })();

    return wasmLoadPromise;
  }

  function isArchSimLoaded() {
    return Boolean(wasmExports);
  }

  function getArchSimError() {
    return wasmLoadError;
  }

  function getArchSimVersion() {
    return wasmVersion;
  }

  function createEmptyConfig() {
    return {
      ascension: 0, // 0, 1, or 2
      archLevel: 10,
      currentMaxFloor: 20,
      hadesIdolLevel: 0,
      totalInfernalCards: 0,
      startingSpeedPool: 0,
      runs: 1000,
      seed: 1337,
      afkAutoTap: true,
      gmQuirksEnabled: true,
      fixedSkillTickOrder: true,
      holdQuakeFullFloor: false,
      optRandomSeedPerEval: true,
      cardEvUnownedOnly: false,
      optRequirePosSpeedDelta: false,
      optTarget: 1, // default XP/min
      optRunsPerEval: 100,
      archAbilityInfernalBonus: 0,
      atkSpd: 1.0,
      crosshairInterval: 3.5,
      maxFloorCap: 1000,
      maxIterations: 2000000,
      preAsc1GeoduckCapBps: 5000,
      optTotalPoints: 0, // 0 -> sum(baseStats)
      baseStats: [10, 10, 5, 5, 5, 0, 0],
      optMinStats: [0, 0, 0, 0, 0, 0, 0],
      optMaxStats: [0, 0, 0, 0, 0, 0, 0],
      upgradeLevels: new Array(56).fill(0),
      externalLevels: new Array(28).fill(0),
      cards: new Array(28).fill(0),
      fragWeights: [0, 0, 0, 0.15, 0.35, 1.0, 0], // Default: Mythic Focus
    };
  }

  function normalizeConfig(raw) {
    const base = createEmptyConfig();
    if (!raw || typeof raw !== 'object') return base;

    const asc = Math.max(0, Math.min(2, Math.floor(Number(raw.ascension) || 0)));
    base.ascension = asc;
    base.archLevel = Math.max(0, Math.floor(Number(raw.archLevel) || 0));
    base.currentMaxFloor = Math.max(1, Math.floor(Number(raw.currentMaxFloor) || 1));
    base.hadesIdolLevel = Math.max(0, Math.floor(Number(raw.hadesIdolLevel) || 0));
    base.totalInfernalCards = Math.max(0, Math.floor(Number(raw.totalInfernalCards) || 0));
    base.startingSpeedPool = Math.max(0, Math.floor(Number(raw.startingSpeedPool) || 0));
    base.runs = Math.max(10, Math.min(20000, Math.floor(Number(raw.runs) || 1000)));
    base.seed = Math.max(0, Math.floor(Number(raw.seed) || 0));
    base.afkAutoTap = raw.afkAutoTap !== false;
    base.gmQuirksEnabled = raw.gmQuirksEnabled !== false;
    base.fixedSkillTickOrder = raw.fixedSkillTickOrder !== false;
    base.holdQuakeFullFloor = Boolean(raw.holdQuakeFullFloor);
    base.optRandomSeedPerEval = raw.optRandomSeedPerEval !== false;
    base.cardEvUnownedOnly = Boolean(raw.cardEvUnownedOnly);
    base.optRequirePosSpeedDelta = Boolean(raw.optRequirePosSpeedDelta);
    base.optTarget = Math.max(0, Math.min(16, Math.floor(Number(raw.optTarget) || 0)));
    base.optRunsPerEval = Math.max(1, Math.min(255, Math.floor(Number(raw.optRunsPerEval) || 100)));
    base.archAbilityInfernalBonus = Number.isFinite(Number(raw.archAbilityInfernalBonus))
      ? Math.max(0, Number(raw.archAbilityInfernalBonus))
      : 0;
    base.atkSpd = Number.isFinite(Number(raw.atkSpd)) && Number(raw.atkSpd) > 0 ? Number(raw.atkSpd) : 1.0;
    base.crosshairInterval =
      Number.isFinite(Number(raw.crosshairInterval)) && Number(raw.crosshairInterval) > 0
        ? Number(raw.crosshairInterval)
        : 3.5;
    base.maxFloorCap = Math.max(50, Math.min(5000, Math.floor(Number(raw.maxFloorCap) || 1000)));
    base.maxIterations = Math.max(10000, Math.min(20000000, Math.floor(Number(raw.maxIterations) || 2000000)));
    base.preAsc1GeoduckCapBps = Math.max(0, Math.min(10000, Math.floor(Number(raw.preAsc1GeoduckCapBps) || 5000)));
    base.optTotalPoints = Math.max(0, Math.floor(Number(raw.optTotalPoints) || 0));

    if (Array.isArray(raw.baseStats)) {
      for (let i = 0; i < 7; i += 1) {
        base.baseStats[i] = Math.max(0, Math.floor(Number(raw.baseStats[i]) || 0));
      }
    }
    if (Array.isArray(raw.optMinStats)) {
      for (let i = 0; i < 7; i += 1) {
        base.optMinStats[i] = Math.max(0, Math.floor(Number(raw.optMinStats[i]) || 0));
      }
    }
    if (Array.isArray(raw.optMaxStats)) {
      for (let i = 0; i < 7; i += 1) {
        base.optMaxStats[i] = Math.max(0, Math.floor(Number(raw.optMaxStats[i]) || 0));
      }
    }
    if (Array.isArray(raw.upgradeLevels)) {
      for (let i = 0; i < 56; i += 1) {
        base.upgradeLevels[i] = Math.max(0, Math.floor(Number(raw.upgradeLevels[i]) || 0));
      }
    }
    if (Array.isArray(raw.externalLevels)) {
      for (let i = 0; i < 28; i += 1) {
        base.externalLevels[i] = Math.floor(Number(raw.externalLevels[i]) || 0);
      }
    }
    if (Array.isArray(raw.cards)) {
      for (let i = 0; i < 28; i += 1) {
        base.cards[i] = Math.max(0, Math.min(4, Math.floor(Number(raw.cards[i]) || 0)));
      }
    }
    if (Array.isArray(raw.fragWeights)) {
      for (let i = 0; i < 7; i += 1) {
        const w = Number(raw.fragWeights[i]);
        base.fragWeights[i] = Number.isFinite(w) && w > 0 ? w : 0;
      }
    }
    return base;
  }

  function buildExternalUiItems() {
    const byRow = new Map(EXTERNAL_DEFS.map((d) => [d.row, d]));
    const single = (row) => {
      const d = byRow.get(row);
      return {
        ...d,
        rows: [row],
        rowLabel: `R${row}`,
      };
    };
    return [
      // Infernal Multiplier
      single(21), // Hades Idol
      single(22), // Lynx Star
      single(23), // Kromak Statue Unlocked
      single(24), // World 4 Statues Gilded
      single(25), // World Quest 22
      single(27), // Divine Challenge 17
      // Fragments, XP & Economy
      single(4),  // Hestia Idol
      single(5),  // Axolotl Pet Quest Rank
      single(8),  // Geoduck Tribute
      single(26), // Divine Challenge 14
      // Skills, Bundles & Misc Card (merged 1-toggle-per-unlock!)
      {
        row: 9,
        rows: [9, 10, 11],
        rowLabel: 'R9–R11',
        name: 'Avada Keda- Skill',
        category: 'abilities',
        inputType: 'toggle',
        formulaHint: '+5 charges/dur · −10s CD · +3% insta-charge (sets R9, R10 & R11)',
        source: 'Skill Tree — Avada Keda-',
        where: 'Where: Skill Tree → Avada Keda- (toggle ON if purchased)',
        computeEffect: (lv) => (lv > 0 ? '+5 chg/dur · −10s CD · +3% insta' : 'OFF'),
      },
      {
        row: 12,
        rows: [12, 13, 14],
        rowLabel: 'R12–R14',
        name: 'Block Bonker Skill',
        category: 'abilities',
        inputType: 'toggle',
        formulaHint: '+1%×min(Floor,100) Dmg & Sta · +15s Speed Mod gain (sets R12, R13 & R14)',
        source: 'Skill Tree — Block Bonker',
        where: 'Where: Skill Tree → Block Bonker (toggle ON if purchased)',
        computeEffect: (lv, cfg) => {
          if (lv <= 0) return 'OFF';
          const fl = Math.min(100, Math.max(0, (cfg && cfg.currentMaxFloor) || 0));
          return `+${fl}% Dmg & Sta · +15s Speed`;
        },
      },
      {
        row: 15,
        rows: [15],
        rowLabel: 'R15',
        name: 'Archaeology Bundle',
        category: 'fragments',
        inputType: 'toggle',
        formulaHint: '×1.25 Fragment Gain multiplier when owned',
        source: 'Store Bundle — Archaeology',
        where: 'Where: Store → Bundles → Archaeology Bundle',
        computeEffect: (lv) => (lv > 0 ? '×1.25 Frags' : 'OFF (1.00×)'),
      },
      {
        row: 16,
        rows: [16, 17, 18, 19],
        rowLabel: 'R16–R19',
        name: 'Ascension Bundle',
        category: 'abilities',
        inputType: 'toggle',
        formulaHint: '×1.15 XP · +5% auto-tap · +2% Loot ch · +2% Gold ch (sets R16–R19)',
        source: 'Store Bundle — Ascension',
        where: 'Where: Store → Bundles → Ascension Bundle',
        computeEffect: (lv) => (lv > 0 ? '×1.15 XP · +5% tap · +2% Loot/Gold' : 'OFF'),
      },
      single(20), // Arch Ability Misc Card
      // Unused / Legacy
      single(0),
      single(1),
      single(2),
      single(3),
      single(6),
      single(7),
    ];
  }

  function detectExternalSaveSources(appCtx) {
    const found = {};
    if (!appCtx || typeof appCtx !== 'object') return found;

    const manualState = appCtx.manualState || {};
    const lo = (manualState.levelOverrides && typeof manualState.levelOverrides === 'object')
      ? manualState.levelOverrides
      : {};
    const archIdolsLo = (lo.archIdols && typeof lo.archIdols === 'object') ? lo.archIdols : {};
    const statsLower = (appCtx.exportStats && appCtx.exportStats.snapshotLower) ||
      appCtx.statsLower ||
      null;

    // Hestia Idol (#24) -> row 4 & Hades Idol (#34) -> row 21 + cfg.hadesIdolLevel
    const idolsArr = statsLower && Array.isArray(statsLower.idols_array) ? statsLower.idols_array : [];
    const catalogIdols =
      (appCtx.catalog && appCtx.catalog.archaeology && Array.isArray(appCtx.catalog.archaeology.idols))
        ? appCtx.catalog.archaeology.idols
        : [];
    const hestiaEntry = catalogIdols.find((x) => /hestia/i.test(String(x.name || x.id || '')));
    const hestiaIdx = hestiaEntry ? hestiaEntry.index : 24;
    const hestiaOverride = archIdolsLo[String(hestiaIdx)] !== undefined ? archIdolsLo[String(hestiaIdx)] : archIdolsLo[hestiaIdx];
    const hestiaRaw = hestiaOverride !== undefined ? hestiaOverride : idolsArr[hestiaIdx];
    if (hestiaRaw !== undefined && Number.isFinite(Number(hestiaRaw))) {
      found[4] = Math.max(0, Math.min(3000, Math.floor(Number(hestiaRaw))));
    }

    const hadesEntry = catalogIdols.find((x) => /hades/i.test(String(x.name || x.id || '')));
    const hadesIdx = hadesEntry ? hadesEntry.index : 34;
    const hadesOverride = archIdolsLo[String(hadesIdx)] !== undefined ? archIdolsLo[String(hadesIdx)] : archIdolsLo[hadesIdx];
    const hadesRaw = hadesOverride !== undefined ? hadesOverride : idolsArr[hadesIdx];
    if (hadesRaw !== undefined && Number.isFinite(Number(hadesRaw))) {
      found[21] = Math.max(0, Math.min(6666, Math.floor(Number(hadesRaw))));
    }

    // Lynx Star (#19) -> row 22
    const starArr = statsLower && Array.isArray(statsLower.stars_star_level_array) ? statsLower.stars_star_level_array : [];
    const catalogStars =
      (appCtx.catalog && appCtx.catalog.stargazing && Array.isArray(appCtx.catalog.stargazing.stars))
        ? appCtx.catalog.stargazing.stars
        : [];
    const lynxEntry = catalogStars.find((x) => /lynx/i.test(String(x.name || x.id || '')));
    const lynxIdx = lynxEntry ? lynxEntry.index : 19;
    const lynxRaw = starArr[lynxIdx];
    if (lynxRaw !== undefined && Number.isFinite(Number(lynxRaw))) {
      found[22] = Math.max(0, Math.min(48, Math.floor(Number(lynxRaw))));
    }

    return found;
  }

  function buildDefaultArchStateFromApp(appCtx) {
    const cfg = createEmptyConfig();
    if (!appCtx || typeof appCtx !== 'object') return cfg;

    const archRec = appCtx.archRec || {};
    const manualState = appCtx.manualState || {};
    const lo = (manualState.levelOverrides && typeof manualState.levelOverrides === 'object')
      ? manualState.levelOverrides
      : {};
    const archUpgradesLo = (lo.archUpgrades && typeof lo.archUpgrades === 'object') ? lo.archUpgrades : {};

    // Ascension tier
    const asc = Number.isFinite(Number(archRec.activeAscension))
      ? Number(archRec.activeAscension)
      : Number.isFinite(Number(archRec.detectedAscension))
      ? Number(archRec.detectedAscension)
      : 0;
    cfg.ascension = Math.max(0, Math.min(2, Math.floor(asc)));

    // Sync mapped internal upgrades from Obelisk checklist overrides
    for (const def of INTERNAL_UPGRADE_DEFS) {
      if (def.catalogId && archUpgradesLo[def.catalogId] !== undefined) {
        const val = Math.max(0, Math.min(def.max, Math.floor(Number(archUpgradesLo[def.catalogId]) || 0)));
        cfg.upgradeLevels[def.row] = val;
      }
    }

    // Rough archLevel & maxFloor seed from Obelisk level if no save config exists
    const ob = Number(appCtx.obeliskLevel) || 30;
    cfg.archLevel = Math.max(1, Math.min(200, Math.floor((ob - 20) * 1.2)));
    cfg.currentMaxFloor = cfg.ascension >= 2 ? 120 : cfg.ascension >= 1 ? 65 : 25;

    // Auto-sync known external bonuses from ExportStats / overrides (Hestia, Hades & Lynx)
    const extSources = detectExternalSaveSources(appCtx);
    if (extSources[4] !== undefined) {
      cfg.externalLevels[4] = extSources[4];
    }
    if (extSources[21] !== undefined) {
      cfg.hadesIdolLevel = extSources[21];
      cfg.externalLevels[21] = extSources[21];
    }
    if (extSources[22] !== undefined) {
      cfg.externalLevels[22] = extSources[22];
    }

    // Reasonable starter stats per ascension
    if (cfg.ascension === 0) {
      cfg.baseStats = [12, 10, 5, 5, 5, 0, 0];
    } else if (cfg.ascension === 1) {
      cfg.baseStats = [20, 18, 12, 10, 10, 3, 0];
    } else {
      cfg.baseStats = [35, 30, 20, 18, 18, 8, 6];
    }

    return cfg;
  }

  function loadArchSimConfig(fallbackCtx) {
    try {
      const raw = localStorage.getItem(SIM_STORAGE_KEY);
      if (raw) {
        return normalizeConfig(JSON.parse(raw));
      }
    } catch {
      // Ignore malformed storage
    }
    return buildDefaultArchStateFromApp(fallbackCtx);
  }

  function saveArchSimConfig(cfg) {
    try {
      localStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(normalizeConfig(cfg)));
    } catch {
      // Ignore storage quota errors
    }
  }

  function clearArchSimConfig() {
    try {
      localStorage.removeItem(SIM_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }

  function packState(view, cfg) {
    // Zero entire buffer first
    for (let i = 0; i < STATE_LEN; i += 1) {
      view.setUint8(i, 0);
    }
    const asc = Math.max(0, Math.min(2, Math.floor(Number(cfg.ascension) || 0)));
    view.setUint8(0, SCHEMA_VERSION);
    view.setUint8(1, asc >= 1 ? 1 : 0);
    view.setUint8(2, asc >= 2 ? 1 : 0);
    view.setUint8(3, cfg.afkAutoTap ? 1 : 0);
    view.setUint8(4, cfg.gmQuirksEnabled ? 1 : 0);
    view.setUint8(5, cfg.fixedSkillTickOrder ? 1 : 0);
    view.setUint8(6, Math.max(0, Math.min(16, Math.floor(Number(cfg.optTarget) || 0))));
    view.setUint8(7, Math.max(0, Math.min(255, Math.floor(Number(cfg.optRunsPerEval) || 0))));

    view.setUint32(8, Math.max(0, Math.floor(Number(cfg.archLevel) || 0)), true);
    view.setUint32(12, Math.max(1, Math.floor(Number(cfg.currentMaxFloor) || 1)), true);
    view.setUint32(16, Math.max(0, Math.floor(Number(cfg.hadesIdolLevel) || 0)), true);
    view.setUint32(20, Math.max(0, Math.floor(Number(cfg.totalInfernalCards) || 0)), true);
    view.setUint32(24, Math.max(0, Math.floor(Number(cfg.startingSpeedPool) || 0)), true);
    view.setUint32(28, Math.max(0, Math.floor(Number(cfg.runs) || 0)), true);

    view.setFloat64(32, Number(cfg.archAbilityInfernalBonus) || 0, true);
    view.setFloat64(40, Number(cfg.atkSpd) > 0 ? Number(cfg.atkSpd) : 1.0, true);
    view.setFloat64(48, Number(cfg.crosshairInterval) > 0 ? Number(cfg.crosshairInterval) : 3.5, true);

    // seed as u64 (little-endian)
    const seedNum = BigInt(Math.max(0, Math.floor(Number(cfg.seed) || 0)));
    view.setBigUint64(56, seedNum, true);

    view.setUint32(64, Math.max(0, Math.floor(Number(cfg.maxFloorCap) || 0)), true);
    view.setUint32(68, Math.max(0, Math.floor(Number(cfg.maxIterations) || 0)), true);
    view.setUint32(72, Math.max(0, Math.floor(Number(cfg.preAsc1GeoduckCapBps) || 0)), true);
    view.setUint32(76, Math.max(0, Math.floor(Number(cfg.optTotalPoints) || 0)), true);

    for (let i = 0; i < 7; i += 1) {
      view.setUint32(80 + i * 4, Math.max(0, Math.floor(Number(cfg.baseStats[i]) || 0)), true);
      view.setUint32(108 + i * 4, Math.max(0, Math.floor(Number(cfg.optMinStats[i]) || 0)), true);
      view.setUint32(136 + i * 4, Math.max(0, Math.floor(Number(cfg.optMaxStats[i]) || 0)), true);
    }
    for (let i = 0; i < 56; i += 1) {
      view.setUint32(164 + i * 4, Math.max(0, Math.floor(Number(cfg.upgradeLevels[i]) || 0)), true);
    }
    for (let i = 0; i < 28; i += 1) {
      // Signed i32 — Rust engine clamps negative levels to >= 0 cleanly
      view.setInt32(388 + i * 4, Math.floor(Number(cfg.externalLevels[i]) || 0), true);
    }
    for (let i = 0; i < 28; i += 1) {
      view.setUint32(500 + i * 4, Math.max(0, Math.floor(Number(cfg.cards[i]) || 0)), true);
    }
    const simFlags =
      (cfg.holdQuakeFullFloor ? 1 : 0) |
      (cfg.optRandomSeedPerEval ? 2 : 0) |
      (cfg.cardEvUnownedOnly ? 4 : 0) |
      (cfg.optRequirePosSpeedDelta ? 8 : 0);
    view.setUint32(612, simFlags, true);
    const weights = Array.isArray(cfg.fragWeights) ? cfg.fragWeights : [0, 0, 0, 0.15, 0.35, 1.0, 0];
    for (let i = 0; i < 7; i += 1) {
      const w = Number(weights[i]);
      view.setFloat64(616 + i * 8, Number.isFinite(w) && w > 0 ? w : 0, true);
    }
  }

  function readStatSummary(view, offset) {
    return {
      mean: view.getFloat64(offset, true),
      stddev: view.getFloat64(offset + 8, true),
      ci95Half: view.getFloat64(offset + 16, true),
      p10: view.getFloat64(offset + 24, true),
      p50: view.getFloat64(offset + 32, true),
      p90: view.getFloat64(offset + 40, true),
    };
  }

  function unpackSimOutput(view) {
    const schemaVersion = view.getUint8(0);
    const flags = view.getUint8(1);
    const runsCompleted = view.getUint32(4, true);
    const highestFloorMax = view.getUint32(8, true);
    const highestFloorMin = view.getUint32(12, true);

    const s = [];
    for (let i = 0; i < 36; i += 1) {
      s.push(view.getFloat64(16 + i * 8, true));
    }

    const derived = {
      maxSta: s[0],
      damage: s[1],
      enragedDamage: s[2],
      armorPen: s[3],
      critCh: s[4],
      critDmg: s[5],
      enrCritDmg: s[6],
      superCh: s[7],
      superDmg: s[8],
      ultraCh: s[9],
      ultraDmg: s[10],
      expMult: s[11],
      fragMult: s[12],
      infMult: s[13],
      expModCh: s[14],
      expModGain: s[15],
      lootModCh: s[16],
      lootModGain: s[17],
      spdModCh: s[18],
      spdModGain: s[19],
      staModCh: s[20],
      staModGain: s[21],
      gleamCh: s[22],
      gleamMult: s[23],
      instaCh: s[24],
      autoTap: s[25],
      goldChCh: s[26],
      goldChMult: s[27],
      enrCharges: s[28],
      enrCd: s[29],
      flurryDur: s[30],
      flurryCd: s[31],
      flurrySta: s[32],
      quakeAtks: s[33],
      quakeCd: s[34],
      geoduckBonus: s[35],
    };

    const highestFloor = readStatSummary(view, 304);
    const xpPerMin = readStatSummary(view, 352);
    const blocksPerMin = readStatSummary(view, 400);
    const runTimeSec = readStatSummary(view, 448);
    const speedPoolDeltaPerMin = readStatSummary(view, 496);
    const staminaWastePct = readStatSummary(view, 544);

    const fragPerMinMean = [];
    const fragPerMinP50 = [];
    for (let i = 0; i < 7; i += 1) {
      fragPerMinMean.push(view.getFloat64(592 + i * 8, true));
      fragPerMinP50.push(view.getFloat64(648 + i * 8, true));
    }

    const cardEv = {
      basePerMin: view.getFloat64(704, true),
      polyPerMin: view.getFloat64(712, true),
      infPerMin: view.getFloat64(720, true),
    };
    cardEv.totalPerMin = cardEv.basePerMin + cardEv.polyPerMin + cardEv.infPerMin;

    const telKeys = [
      'meleeDmg', 'quakeDmg', 'crosshairDmg', 'overkillDmg',
      'stamSpent', 'stamRefFlurry', 'stamRefMods', 'stamWasted',
      'crosshairSpawns', 'enrageCasts', 'flurryCasts', 'quakeCasts',
    ];
    const telemetry = {};
    for (let i = 0; i < telKeys.length; i += 1) {
      telemetry[telKeys[i]] = view.getFloat64(728 + i * 8, true);
    }

    const meleeHitCounts = [
      view.getFloat64(824, true),
      view.getFloat64(832, true),
      view.getFloat64(840, true),
      view.getFloat64(848, true),
    ];
    const quakeHitCounts = [
      view.getFloat64(856, true),
      view.getFloat64(864, true),
      view.getFloat64(872, true),
      view.getFloat64(880, true),
    ];
    const divTierKills = [
      view.getFloat64(888, true),
      view.getFloat64(896, true),
      view.getFloat64(904, true),
      view.getFloat64(912, true),
    ];
    const divTierFrags = [
      view.getFloat64(920, true),
      view.getFloat64(928, true),
      view.getFloat64(936, true),
      view.getFloat64(944, true),
    ];

    const specificBlocksMined = [];
    const specificBlocksFrags = [];
    for (let i = 0; i < 28; i += 1) {
      specificBlocksMined.push(view.getFloat64(952 + i * 8, true));
      specificBlocksFrags.push(view.getFloat64(1176 + i * 8, true));
    }

    return {
      schemaVersion,
      hitFloorCap: Boolean(flags & 1),
      hitIterCap: Boolean(flags & 2),
      statsOnly: Boolean(flags & 4),
      runsCompleted,
      highestFloorMax,
      highestFloorMin,
      derived,
      highestFloor,
      xpPerMin,
      blocksPerMin,
      runTimeSec,
      speedPoolDeltaPerMin,
      staminaWastePct,
      fragPerMinMean,
      fragPerMinP50,
      cardEv,
      telemetry,
      meleeHitCounts,
      quakeHitCounts,
      divTierKills,
      divTierFrags,
      specificBlocksMined,
      specificBlocksFrags,
    };
  }

  function unpackOptOutput(view) {
    const schemaVersion = view.getUint8(0);
    const target = view.getUint8(1);
    const phaseReached = view.getUint8(2);
    const evaluations = view.getUint32(4, true);
    const bestStats = [];
    for (let i = 0; i < 7; i += 1) {
      bestStats.push(view.getUint32(8 + i * 4, true));
    }
    const baselineScore = view.getFloat64(40, true);
    const bestScore = view.getFloat64(48, true);
    const improvementPct = view.getFloat64(56, true);
    return {
      schemaVersion,
      target,
      phaseReached,
      evaluations,
      bestStats,
      baselineScore,
      bestScore,
      improvementPct,
    };
  }

  function nowMs() {
    return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
  }

  function ensureLoadedSync() {
    if (!wasmExports) {
      throw new Error(wasmLoadError || 'WASM engine not initialized yet. Call loadArchSimWasm() first.');
    }
  }

  function calcArchStats(rawCfg) {
    ensureLoadedSync();
    const cfg = normalizeConfig(rawCfg);
    const statePtr = wasmExports.arch_state_ptr();
    const outPtr = wasmExports.arch_out_ptr();
    const stateView = new DataView(wasmMemory.buffer, statePtr, STATE_LEN);
    packState(stateView, cfg);
    const t0 = nowMs();
    const rc = wasmExports.arch_calc_stats();
    const elapsedMs = nowMs() - t0;
    if (rc !== 0) {
      throw new Error(`arch_calc_stats failed with code ${rc}`);
    }
    const outView = new DataView(wasmMemory.buffer, outPtr, OUT_LEN);
    return { ...unpackSimOutput(outView), elapsedMs };
  }

  function runArchSim(rawCfg) {
    ensureLoadedSync();
    const cfg = normalizeConfig(rawCfg);
    const statePtr = wasmExports.arch_state_ptr();
    const outPtr = wasmExports.arch_out_ptr();
    const stateView = new DataView(wasmMemory.buffer, statePtr, STATE_LEN);
    packState(stateView, cfg);
    const t0 = nowMs();
    const rc = wasmExports.arch_run_sim();
    const elapsedMs = nowMs() - t0;
    if (rc !== 0) {
      throw new Error(`arch_run_sim failed with code ${rc}`);
    }
    const outView = new DataView(wasmMemory.buffer, outPtr, OUT_LEN);
    return { ...unpackSimOutput(outView), elapsedMs };
  }

  function optimizeArchStats(rawCfg, target, budgetPts) {
    ensureLoadedSync();
    const cfg = normalizeConfig(rawCfg);
    if (target !== undefined && target !== null) {
      cfg.optTarget = Math.max(0, Math.min(16, Math.floor(Number(target) || 0)));
    }
    if (budgetPts !== undefined && budgetPts !== null && Number(budgetPts) > 0) {
      cfg.optTotalPoints = Math.floor(Number(budgetPts));
    }
    if (cfg.optRandomSeedPerEval) {
      if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
        const buf = new Uint32Array(1);
        crypto.getRandomValues(buf);
        cfg.seed = buf[0];
      } else {
        cfg.seed = Math.floor(Math.random() * 0xffffffff);
      }
    }
    const statePtr = wasmExports.arch_state_ptr();
    const outPtr = wasmExports.arch_out_ptr();
    const optOutPtr = wasmExports.arch_opt_out_ptr();
    const stateView = new DataView(wasmMemory.buffer, statePtr, STATE_LEN);
    packState(stateView, cfg);
    const t0 = nowMs();
    const rc = wasmExports.arch_optimize_stats();
    const elapsedMs = nowMs() - t0;
    if (rc !== 0) {
      throw new Error(`arch_optimize_stats failed with code ${rc}`);
    }
    const outView = new DataView(wasmMemory.buffer, outPtr, OUT_LEN);
    const optView = new DataView(wasmMemory.buffer, optOutPtr, OPT_OUT_LEN);
    return {
      opt: unpackOptOutput(optView),
      sim: unpackSimOutput(outView),
      elapsedMs,
    };
  }

  function unpackTraceOutput(view) {
    const schemaVersion = view.getUint8(0);
    const truncated = view.getUint8(1) !== 0;
    const floorCount = view.getUint16(2, true);
    const eventCount = view.getUint32(4, true);
    const finalFloor = view.getUint32(8, true);
    const finalTimeSec = view.getFloat32(12, true);
    const seed = view.getBigUint64(16, true).toString();

    const safeFloors = Math.min(floorCount, TRACE_MAX_FLOORS);
    const floors = [];
    for (let i = 0; i < safeFloors; i += 1) {
      const off = 24 + i * 52;
      const rarities = [];
      const modMasks = [];
      const tiers = [];
      for (let s = 0; s < 24; s += 1) {
        const rar = view.getUint8(off + s);
        const rawMod = view.getUint8(off + 24 + s);
        rarities.push(rar);
        modMasks.push(rawMod & 0x0f);
        tiers.push(rar === 255 ? 0 : ((rawMod >> 4) & 0x03) + 1);
      }
      floors.push({
        rarities,
        modMasks,
        tiers,
        gleaming: view.getUint8(off + 48) !== 0,
        isBoss: view.getUint8(off + 49) !== 0,
        floorNum: view.getUint16(off + 50, true),
      });
    }

    const safeEvents = Math.min(eventCount, TRACE_MAX_EVENTS);
    const events = [];
    for (let i = 0; i < safeEvents; i += 1) {
      const off = 3352 + i * 24;
      events.push({
        kind: view.getUint8(off),
        slot: view.getUint8(off + 1),
        rarity: view.getUint8(off + 2),
        flags: view.getUint8(off + 3),
        floor: view.getUint16(off + 4, true),
        floorIdx: view.getUint16(off + 6, true),
        hpRatio: view.getFloat32(off + 8, true),
        staminaRatio: view.getFloat32(off + 12, true),
        value: view.getFloat32(off + 16, true),
        timeSec: view.getFloat32(off + 20, true),
      });
    }

    return {
      schemaVersion,
      truncated,
      floorCount: safeFloors,
      eventCount: safeEvents,
      finalFloor,
      finalTimeSec,
      seed,
      floors,
      events,
    };
  }

  function traceArchRun(rawCfg) {
    ensureLoadedSync();
    if (
      typeof wasmExports.arch_trace_run !== 'function' ||
      typeof wasmExports.arch_trace_ptr !== 'function' ||
      typeof wasmExports.arch_trace_len !== 'function'
    ) {
      throw new Error('WASM trace export not available. Rebuild arch_sim_wasm.js.');
    }
    if (wasmExports.arch_trace_len() !== TRACE_LEN) {
      throw new Error(`Trace buffer size mismatch: got ${wasmExports.arch_trace_len()}, expected ${TRACE_LEN}`);
    }
    const cfg = normalizeConfig(rawCfg);
    const statePtr = wasmExports.arch_state_ptr();
    const stateView = new DataView(wasmMemory.buffer, statePtr, STATE_LEN);
    packState(stateView, cfg);
    const t0 = nowMs();
    const rc = wasmExports.arch_trace_run();
    const elapsedMs = nowMs() - t0;
    if (rc !== 0) {
      throw new Error(`arch_trace_run failed with code ${rc}`);
    }
    const tracePtr = wasmExports.arch_trace_ptr();
    const traceView = new DataView(wasmMemory.buffer, tracePtr, TRACE_LEN);
    return { ...unpackTraceOutput(traceView), elapsedMs };
  }

  const api = {
    SIM_STORAGE_KEY,
    SCHEMA_VERSION,
    STATE_LEN,
    OUT_LEN,
    OPT_OUT_LEN,
    TRACE_LEN,
    STAT_NAMES,
    STAT_FULL_NAMES,
    BASE_STAT_CAPS,
    FRAG_NAMES,
    BLOCK_NAMES,
    BLOCK_LABELS,
    CARD_LEVEL_LABELS,
    INFERNAL_BASES,
    OPT_TARGETS,
    FRAG_WEIGHT_PRESETS,
    EXTERNAL_GROUPS,
    EXTERNAL_DEFS,
    EXTERNAL_UI_ITEMS: buildExternalUiItems(),
    INTERNAL_UPGRADE_GROUPS,
    INTERNAL_UPGRADE_DEFS,
    detectExternalSaveSources,
    loadArchSimWasm,
    isArchSimLoaded,
    getArchSimError,
    getArchSimVersion,
    createEmptyConfig,
    normalizeConfig,
    buildDefaultArchStateFromApp,
    loadArchSimConfig,
    saveArchSimConfig,
    clearArchSimConfig,
    calcArchStats,
    runArchSim,
    optimizeArchStats,
    traceArchRun,
  };

  if (typeof window !== 'undefined') {
    window.IOM_ARCH_SIM = api;
  }
  if (typeof globalThis !== 'undefined') {
    globalThis.IOM_ARCH_SIM = api;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})();
