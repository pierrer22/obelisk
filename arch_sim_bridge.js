(() => {
  'use strict';

  const SIM_STORAGE_KEY = 'iom_arch_sim_cfg_v1';
  const SCHEMA_VERSION = 1;
  const STATE_LEN = 616;
  const OUT_LEN = 1400;
  const OPT_OUT_LEN = 64;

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

  const OPT_TARGETS = [
    { id: 0, key: 'highest_floor', label: 'Highest Floor' },
    { id: 1, key: 'xp_per_min', label: 'XP / min' },
    { id: 2, key: 'blocks_per_min', label: 'Blocks / min' },
    { id: 3, key: 'speed_pool_delta_per_min', label: 'Speed Sustain (Δ/min)' },
    { id: 4, key: 'frag_0_per_min', label: 'Dirt Frags / min' },
    { id: 5, key: 'frag_1_per_min', label: 'Common Frags / min' },
    { id: 6, key: 'frag_2_per_min', label: 'Rare Frags / min' },
    { id: 7, key: 'frag_3_per_min', label: 'Epic Frags / min' },
    { id: 8, key: 'frag_4_per_min', label: 'Legendary Frags / min' },
    { id: 9, key: 'frag_5_per_min', label: 'Mythic Frags / min' },
    { id: 10, key: 'frag_6_per_min', label: 'Divine Frags / min' },
    { id: 11, key: 'card_base_ev', label: 'Card EV — Base' },
    { id: 12, key: 'card_poly_ev', label: 'Card EV — Poly' },
    { id: 13, key: 'card_inf_ev', label: 'Card EV — Infernal' },
    { id: 14, key: 'card_total_ev', label: 'Card EV — Total' },
  ];

  // ALL 28 external bonus rows (0..27) matching arch-sim-rs (fixes truncation bug in iom-arch-optimizer-web).
  const EXTERNAL_DEFS = [
    { row: 0, name: 'External 0 (Store / Misc Max Sta)' },
    { row: 1, name: 'External 1 (Store / Misc Damage)' },
    { row: 2, name: 'External 2 (Store / Misc Exp Mult)' },
    { row: 3, name: 'External 3 (Store / Misc Frag Mult)' },
    { row: 4, name: 'External 4 (Store / Misc Crit Ch)' },
    { row: 5, name: 'External 5 (Store / Misc Crit Dmg)' },
    { row: 6, name: 'External 6 (Store / Misc Armor Pen)' },
    { row: 7, name: 'External 7 (Store / Misc Mod Ch)' },
    { row: 8, name: 'External 8 (Store / Misc Mod Gain)' },
    { row: 9, name: 'External 9 (Store / Misc Speed Mod)' },
    { row: 10, name: 'External 10 (Store / Misc Infernal)' },
    { row: 11, name: 'External 11 (Pet / Idol Bonus)' },
    { row: 12, name: 'External 12 (Pet / Idol Bonus)' },
    { row: 13, name: 'External 13 (Pet / Idol Bonus)' },
    { row: 14, name: 'External 14 (Pet / Idol Bonus)' },
    { row: 15, name: 'External 15 (Pet / Idol Bonus)' },
    { row: 16, name: 'External 16 (Pet / Idol Bonus)' },
    { row: 17, name: 'External 17 (Pet / Idol Bonus)' },
    { row: 18, name: 'External 18 (Skill / Relic Bonus)' },
    { row: 19, name: 'External 19 (Skill / Relic Bonus)' },
    { row: 20, name: 'External 20 (Skill / Relic Bonus)' },
    { row: 21, name: 'External 21 (Skill / Relic Bonus)' },
    { row: 22, name: 'Lynx Star (Row 22)', highlight: true },
    { row: 23, name: 'Kromak Statue (Row 23)', highlight: true },
    { row: 24, name: 'W4 Statues Gilded (Row 24)', highlight: true },
    { row: 25, name: 'World Quest 22 / WQ22 (Row 25)', highlight: true },
    { row: 26, name: 'Divine Challenge 14 / DC14 (Row 26)', highlight: true },
    { row: 27, name: 'Divine Challenge 17 / DC17 (Row 27)', highlight: true },
  ];

  // Active internal upgrade rows (0..55) matching constants.rs INTERNAL_UPGRADE_CAPS
  const INTERNAL_UPGRADE_DEFS = [
    { row: 3, name: 'Gem: Max Stamina & Sta Mod Ch', max: 50, catalogId: 'gem-max-stamina' },
    { row: 4, name: 'Gem: Arch Exp Gain & Exp Mod Ch', max: 25, catalogId: 'gem-arch-exp' },
    { row: 5, name: 'Gem: Fragment Gain & Loot Mod Ch', max: 25, catalogId: 'gem-fragment-gain' },
    { row: 8, name: 'Unlock New Ability', max: 3, catalogId: 'a0-unlock-ability' },
    { row: 9, name: 'Flat Damage (+1/lv)', max: 25, catalogId: 'a0-flat-dmg-1' },
    { row: 10, name: 'Armor Penetration (+1/lv)', max: 25, catalogId: 'a0-armor-pen-1' },
    { row: 11, name: 'Archaeology Exp Gain (+2%/lv)', max: 25, catalogId: 'a0-exp-gain-1' },
    { row: 12, name: 'Stat Points (+1/lv)', max: 5 },
    { row: 13, name: 'Crit Chance & Crit Damage', max: 25, catalogId: 'a0-crit-1' },
    { row: 14, name: 'Max Stamina & Sta Mod Ch', max: 20, catalogId: 'a0-stam-1' },
    { row: 15, name: 'Flat Damage (+2/lv)', max: 20, catalogId: 'a0-flat-dmg-2' },
    { row: 16, name: 'Loot Mod Gain (+30%/lv)', max: 10 },
    { row: 17, name: 'Unlock Fairy / Armor Pen', max: 15 },
    { row: 18, name: 'Enrage & Crit Dmg / Enrage CD', max: 15 },
    { row: 19, name: 'Gleaming Floor Chance', max: 30 },
    { row: 20, name: 'Flat Dmg / Super Crit Chance', max: 25 },
    { row: 21, name: 'Exp Gain / Fragment Gain', max: 20 },
    { row: 22, name: 'Flurry Sta Gain / Flurry CD', max: 10 },
    { row: 23, name: 'Max Sta / Sta Mod Gain', max: 5 },
    { row: 24, name: 'All Mod Chances', max: 30 },
    { row: 25, name: 'Flat Dmg / Damage Up', max: 5 },
    { row: 26, name: 'Max Sta / Mod Chance', max: 5 },
    { row: 27, name: 'Unlock Ability Fairy / Loot Mod Gain', max: 30, catalogId: 'a2-ability-fairy' },
    { row: 28, name: 'Exp Gain / Max Sta', max: 15 },
    { row: 29, name: 'Armor Pen / Ability Cooldowns', max: 10 },
    { row: 30, name: 'Crit Dmg / Super Crit Dmg', max: 20 },
    { row: 31, name: 'Quake Atks / Cooldown', max: 10 },
    { row: 32, name: 'Flat Dmg / Enrage CD (GM quirk)', max: 5 },
    { row: 33, name: 'Mod Chance / Armor Pen', max: 5 },
    { row: 34, name: 'Buff Divinity (+0.20/lv)', max: 5, catalogId: 'a2-buff-divinity' },
    { row: 35, name: 'Exp Gain / Mod Ch', max: 5 },
    { row: 36, name: 'Damage Up / Armor Pen', max: 20 },
    { row: 37, name: 'Super Crit / Ultra Crit Chance', max: 20 },
    { row: 38, name: 'Exp Mod Gain / Chance', max: 20 },
    { row: 39, name: 'Ability Insta Ch / Max Sta', max: 20 },
    { row: 40, name: 'Ultra Crit Dmg / Sta Mod Ch', max: 20 },
    { row: 41, name: 'Poly Card Bonus', max: 1 },
    { row: 42, name: 'Frag Gain Mult (×1.25)', max: 1 },
    { row: 43, name: 'Sta Mod Gain', max: 1 },
    { row: 44, name: 'All Mod Chances (+1.5%)', max: 1 },
    { row: 45, name: 'Exp Gain / All Stat Cap +5', max: 1 },
    { row: 46, name: 'Gleaming Floor Multi (+3%/lv)', max: 30, catalogId: 'a2-gleaming-multi' },
    { row: 47, name: 'Damage Up / Crit Dmg Up', max: 1 },
    { row: 48, name: 'Gold Crosshair Ch / Auto-Tap Ch', max: 5 },
    { row: 49, name: 'Flat Dmg / Ultra Crit Chance', max: 5 },
    { row: 50, name: 'Ability Insta Ch / Sta Mod Ch', max: 25 },
    { row: 51, name: 'Dmg Up / Exp Gain', max: 5 },
    { row: 52, name: 'Corruption Buff: Dmg & Speed Mod', max: 10, catalogId: 'a2-corruption-buff' },
    { row: 53, name: 'Super Crit Dmg / Exp Mod Gain', max: 40 },
    { row: 54, name: 'Max Sta / Crosshair Auto-Tap Ch', max: 50 },
    { row: 55, name: 'All Mod Multis (+2%/lv)', max: 10, catalogId: 'a2-all-mod-multis' },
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
      optTarget: 1, // default XP/min
      optRunsPerEval: 20,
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
    base.optTarget = Math.max(0, Math.min(14, Math.floor(Number(raw.optTarget) || 0)));
    base.optRunsPerEval = Math.max(0, Math.min(200, Math.floor(Number(raw.optRunsPerEval) || 20)));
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
        base.cards[i] = Math.max(0, Math.floor(Number(raw.cards[i]) || 0));
      }
    }
    return base;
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
    const archIdolsLo = (lo.archIdols && typeof lo.archIdols === 'object') ? lo.archIdols : {};
    const statsLower = (appCtx.exportStats && appCtx.exportStats.snapshotLower) ||
      appCtx.statsLower ||
      null;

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

    // Try reading Hades idol level from catalog/idols_array if present
    const idolsArr = statsLower && Array.isArray(statsLower.idols_array) ? statsLower.idols_array : [];
    const catalogIdols =
      (appCtx.catalog && appCtx.catalog.archaeology && Array.isArray(appCtx.catalog.archaeology.idols))
        ? appCtx.catalog.archaeology.idols
        : [];
    const hadesEntry = catalogIdols.find((x) => /hades/i.test(String(x.name || x.id || '')));
    if (hadesEntry) {
      const idx = hadesEntry.index;
      const overrideVal = archIdolsLo[String(idx)] !== undefined ? archIdolsLo[String(idx)] : archIdolsLo[idx];
      const rawVal = overrideVal !== undefined ? overrideVal : idolsArr[idx];
      if (rawVal !== undefined) {
        cfg.hadesIdolLevel = Math.max(0, Math.floor(Number(rawVal) || 0));
      }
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
    view.setUint8(6, Math.max(0, Math.min(14, Math.floor(Number(cfg.optTarget) || 0))));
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
    view.setUint32(612, 0, true);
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
      cfg.optTarget = Math.max(0, Math.min(14, Math.floor(Number(target) || 0)));
    }
    if (budgetPts !== undefined && budgetPts !== null && Number(budgetPts) > 0) {
      cfg.optTotalPoints = Math.floor(Number(budgetPts));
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

  const api = {
    SIM_STORAGE_KEY,
    SCHEMA_VERSION,
    STATE_LEN,
    OUT_LEN,
    OPT_OUT_LEN,
    STAT_NAMES,
    STAT_FULL_NAMES,
    BASE_STAT_CAPS,
    FRAG_NAMES,
    BLOCK_NAMES,
    OPT_TARGETS,
    EXTERNAL_DEFS,
    INTERNAL_UPGRADE_DEFS,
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
