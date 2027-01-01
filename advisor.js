/**
 * Idle Obelisk Miner — Progression & Next Steps Advisor Engine
 * Pure JavaScript (Browser `window.IOMAdvisor` + CommonJS `module.exports`).
 * No DOM dependencies.
 */
(function (global) {
  'use strict';

  var EXCEL_EPOCH_UTC_MS = Date.UTC(1899, 11, 30);
  var MS_PER_DAY = 86400000;
  var SP_TO_GEMS = 125;

  function toNum(val, fallback) {
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim() !== '') {
      var parsed = Number(val);
      if (Number.isFinite(parsed)) return parsed;
    }
    return fallback;
  }

  function toArray(val) {
    return Array.isArray(val) ? val : [];
  }

  function normalizeCheckedSet(checkedSet) {
    if (checkedSet instanceof Set) return checkedSet;
    if (Array.isArray(checkedSet)) return new Set(checkedSet);
    return new Set();
  }

  function hasManualFlag(manualState, bucket, key) {
    if (!manualState || !key) return false;
    var container = manualState[bucket];
    if (!container) return false;
    if (container instanceof Set) return container.has(key);
    if (Array.isArray(container)) return container.indexOf(key) !== -1;
    if (typeof container === 'object') return Boolean(container[key]);
    return false;
  }

  function extractStatsLower(exportStats) {
    if (!exportStats || typeof exportStats !== 'object') return null;
    if (exportStats.snapshot && exportStats.snapshot.statsLower) {
      return exportStats.snapshot.statsLower;
    }
    if (exportStats.statsLower && typeof exportStats.statsLower === 'object') {
      return exportStats.statsLower;
    }
    if (exportStats.stats && typeof exportStats.stats === 'object') {
      var lowered = {};
      var keys = Object.keys(exportStats.stats);
      for (var i = 0; i < keys.length; i++) {
        lowered[String(keys[i]).toLowerCase()] = exportStats.stats[keys[i]];
      }
      return lowered;
    }
    if (typeof exportStats.obelisk_level === 'number') {
      return exportStats;
    }
    return null;
  }

  function prefixAction(verb, text) {
    var clean = String(text || '').trim();
    if (!clean) return verb;
    if (/^(buy|gild|raise|upgrade|level|unlock|spend|farm|build|push|research|save|execute|fight)\b/i.test(clean)) {
      return clean;
    }
    return verb + ' ' + clean;
  }

  function formatCompactNumber(num) {
    if (!Number.isFinite(num)) return '0';
    var abs = Math.abs(num);
    if (abs < 1000) return Math.round(num).toLocaleString('en-US');
    var suffixes = [
      { v: 1e24, s: 'sp' },
      { v: 1e21, s: 'sx' },
      { v: 1e18, s: 'qi' },
      { v: 1e15, s: 'q' },
      { v: 1e12, s: 't' },
      { v: 1e9, s: 'b' },
      { v: 1e6, s: 'm' },
      { v: 1e3, s: 'k' }
    ];
    for (var i = 0; i < suffixes.length; i++) {
      if (abs >= suffixes[i].v) {
        var scaled = num / suffixes[i].v;
        var decimals = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
        return scaled.toFixed(decimals).replace(/\.0+$/, '') + suffixes[i].s;
      }
    }
    return String(Math.round(num));
  }

  function formatHours(hours) {
    if (!Number.isFinite(hours) || hours < 0) return 'N/A';
    if (hours < 1 / 60) return '< 1 min';
    if (hours < 1) return Math.round(hours * 60) + ' mins';
    if (hours < 24) return hours.toFixed(1).replace(/\.0$/, '') + ' hrs';
    var days = hours / 24;
    if (days < 30) return days.toFixed(1).replace(/\.0$/, '') + ' days';
    return (days / 30).toFixed(1).replace(/\.0$/, '') + ' mos';
  }

  function formatAgeLabel(exportedMs) {
    if (!Number.isFinite(exportedMs)) return 'unknown age';
    var diffMs = Date.now() - exportedMs;
    if (diffMs < 60000) return 'just now';
    if (diffMs < 3600000) return Math.floor(diffMs / 60000) + 'm ago';
    if (diffMs < 86400000) return Math.floor(diffMs / 3600000) + 'h ago';
    return Math.floor(diffMs / 86400000) + 'd ago';
  }

  function inferWorldFromObelisk(ob) {
    if (ob >= 64) return 4;
    if (ob >= 42) return 3;
    if (ob >= 19) return 2;
    return 1;
  }

  function countStatues(statsLower, minTier, setNum) {
    if (!statsLower) return 0;
    var sets = setNum ? [setNum] : [1, 2, 3];
    var count = 0;
    for (var s = 0; s < sets.length; s++) {
      for (var i = 0; i < 9; i++) {
        var key = 'statue_' + i + '_set' + sets[s];
        if (toNum(statsLower[key], 0) >= minTier) {
          count++;
        }
      }
    }
    return count;
  }

  function sumChallengeUpgrades(statsLower) {
    if (!statsLower) return 0;
    var arr = toArray(statsLower.challenge_upgrades_array);
    var total = 0;
    for (var i = 0; i < arr.length; i++) {
      total += toNum(arr[i], 0);
    }
    return total;
  }

  function hasVeinResearchData(ctx) {
    if (!ctx) return false;
    var s = ctx.statsLower;
    if (s && s.vein_researched_array !== undefined && s.vein_researched_array !== null) {
      return true;
    }
    var lo = ctx.manualState && ctx.manualState.levelOverrides;
    return Boolean(lo && lo.veinResearched !== undefined && lo.veinResearched !== null);
  }

  function parseVeinResearchedRaw(raw) {
    if (raw === undefined || raw === null) return 0;
    if (Array.isArray(raw)) {
      var highest = -1;
      for (var i = 0; i < raw.length; i++) {
        if (toNum(raw[i], 0) > 0) highest = i;
      }
      return highest + 1;
    }
    return Math.max(0, Math.floor(toNum(raw, 0)));
  }

  function getVeinResearchedCount(ctx, catalog) {
    if (!ctx || toNum(ctx.obeliskLevel, 0) < 19) return 0;
    var veins = (catalog && catalog.stargazing && Array.isArray(catalog.stargazing.veins))
      ? catalog.stargazing.veins
      : [];
    var maxCount = veins.length > 0 ? veins.length : 21;
    var rawCount = (ctx.statsLower && ctx.statsLower.vein_researched_array !== undefined && ctx.statsLower.vein_researched_array !== null)
      ? parseVeinResearchedRaw(ctx.statsLower.vein_researched_array)
      : 0;
    var lo = ctx.manualState && ctx.manualState.levelOverrides;
    var ovCount = (lo && lo.veinResearched !== undefined && lo.veinResearched !== null)
      ? Math.max(0, Math.floor(toNum(lo.veinResearched, 0)))
      : 0;
    return Math.min(maxCount, Math.max(rawCount, ovCount));
  }

  function evaluateExportRule(rule, statsLower, context) {
    if (!rule || !statsLower) return false;
    var ob = context.obeliskLevel;
    var world = context.world;
    switch (rule.type) {
      case 'obelisk_gte':
        return ob >= toNum(rule.value, 0);
      case 'world_gte':
        return world >= toNum(rule.value, 1);
      case 'drone_owned':
        return toNum(toArray(statsLower.drones_suit_owned_array)[rule.index], 0) > 0;
      case 'skill_owned':
        return toNum(toArray(statsLower.skill_tree_nodes_array)[rule.index], 0) > 0;
      case 'statues_built_gte':
        return countStatues(statsLower, 1, rule.set) >= toNum(rule.value, 0);
      case 'statues_gilded_gte':
        return countStatues(statsLower, 2, rule.set) >= toNum(rule.value, 0);
      case 'statues_plat_gte':
        return countStatues(statsLower, 3, rule.set) >= toNum(rule.value, 0);
      case 'black_hole_gte':
        return toNum(statsLower.black_hole_level, 0) >= toNum(rule.value, 0);
      case 'challenges_gte':
        return sumChallengeUpgrades(statsLower) >= toNum(rule.value, 0);
      case 'drone_count_gte':
        return toNum(statsLower.drone_count, 0) >= toNum(rule.value, 0);
      case 'gem_upgrade_gte':
        if (typeof rule.index !== 'number') return false;
        return toNum(toArray(statsLower.gem_upgrades_array)[rule.index], 0) >= toNum(rule.value, 0);
      case 'pet_owned':
        return toNum(toArray(statsLower.pet_array)[rule.index], 0) >= toNum(rule.value, 1);
      case 'pet_skin_a_owned':
        return toNum(toArray(statsLower.pet_skin_set_a_array)[rule.index], 0) >= toNum(rule.value, 1);
      case 'pet_quest_owned':
        return (
          toNum(toArray(statsLower.pet_skin_set_b_array)[rule.index], 0) >= toNum(rule.value, 1) ||
          toNum(toArray(statsLower.pet_quest_array)[rule.index], 0) >= toNum(rule.value, 1)
        );
      case 'star_level_gte':
        return toNum(toArray(statsLower.stars_star_level_array)[rule.index], 0) >= toNum(rule.value, 1);
      case 'idol_gte':
        return toNum(toArray(statsLower.idols_array)[rule.index], 0) >= toNum(rule.value, 1);
      case 'fishing_notice_gte':
        return toNum(toArray(statsLower.fishing_notices_array)[rule.index], 0) >= toNum(rule.value, 1);
      case 'vein_researched_gte':
        if (statsLower.vein_researched_array === undefined || statsLower.vein_researched_array === null) return false;
        return parseVeinResearchedRaw(statsLower.vein_researched_array) >= toNum(rule.value, 1);
      default:
        return false;
    }
  }

  /**
   * 1. Parse and classify an imported JSON string or object:
   *    - IOM ExportStats ({ version, time, stats })
   *    - Checklist backup ({ checkedIds, obeliskLevel, ... })
   */
  function parseImportJson(rawTextOrObject, progressionData, catalog) {
    var obj = rawTextOrObject;
    if (typeof rawTextOrObject === 'string') {
      var trimmed = rawTextOrObject.trim();
      if (!trimmed) {
        return { kind: 'invalid', error: 'Input JSON is empty.' };
      }
      try {
        obj = JSON.parse(trimmed);
      } catch (err) {
        return { kind: 'invalid', error: 'Invalid JSON syntax: ' + err.message };
      }
    }

    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
      return { kind: 'invalid', error: 'JSON root must be an object.' };
    }

    // Detect ExportStats: { version, time, stats }
    if (obj.stats && typeof obj.stats === 'object' && !Array.isArray(obj.stats)) {
      var statsLower = {};
      var keys = Object.keys(obj.stats);
      for (var i = 0; i < keys.length; i++) {
        statsLower[String(keys[i]).toLowerCase()] = obj.stats[keys[i]];
      }

      var serialTime = typeof obj.time === 'number' && Number.isFinite(obj.time) ? obj.time : null;
      var exportedAtIso = null;
      var ageLabel = 'unknown age';
      if (serialTime !== null) {
        var exportedMs = EXCEL_EPOCH_UTC_MS + serialTime * MS_PER_DAY;
        var dt = new Date(exportedMs);
        if (!Number.isNaN(dt.getTime())) {
          exportedAtIso = dt.toISOString();
          ageLabel = formatAgeLabel(exportedMs);
        }
      }

      var obeliskLevel = toNum(statsLower.obelisk_level, 0);
      var world = toNum(statsLower.worlds_unlocked, inferWorldFromObelisk(obeliskLevel));
      var currentFloor = toNum(statsLower.current_floor, 1);
      var version = obj.version ? String(obj.version) : 'unknown';

      var autoCheckIds = [];
      var seenIds = new Set();
      var rules = (catalog && catalog.exportMappings && Array.isArray(catalog.exportMappings.autoCheckRules))
        ? catalog.exportMappings.autoCheckRules
        : [];
      var ctx = { obeliskLevel: obeliskLevel, world: world };

      for (var r = 0; r < rules.length; r++) {
        var entry = rules[r];
        if (!entry || !entry.itemId || !entry.rule) continue;
        if (!seenIds.has(entry.itemId) && evaluateExportRule(entry.rule, statsLower, ctx)) {
          seenIds.add(entry.itemId);
          autoCheckIds.push(entry.itemId);
        }
      }

      return {
        kind: 'export_stats',
        snapshot: {
          version: version,
          time: serialTime,
          exportedAtIso: exportedAtIso,
          statsLower: statsLower
        },
        summary: {
          obeliskLevel: obeliskLevel,
          world: world,
          currentFloor: currentFloor,
          version: version,
          ageLabel: ageLabel
        },
        autoCheckIds: autoCheckIds
      };
    }

    // Detect checklist backup: { checkedIds, obeliskLevel, ... }
    if (Array.isArray(obj.checkedIds) || Array.isArray(obj.checked) || typeof obj.obeliskLevel === 'number') {
      return {
        kind: 'checklist_backup',
        payload: obj
      };
    }

    return {
      kind: 'invalid',
      error: 'Unrecognized JSON format. Expected IOM ExportStats ({ version, time, stats }) or checklist backup ({ checkedIds, obeliskLevel }).'
    };
  }

  /* ------------------------------------------------------------------------ */
  /* Domain 1: Gem Priority                                                    */
  /* ------------------------------------------------------------------------ */

  function isGemStepCompleted(step, ctx) {
    if (ctx.checkedSet.has(step.id) || hasManualFlag(ctx.manualState, 'ownedGems', step.id)) {
      return true;
    }
    if (!ctx.statsLower || !step.check) return false;
    var check = step.check;
    if (check.type === 'manual') return false;
    if (check.type === 'skill_owned') {
      if (typeof check.index === 'number' && toNum(toArray(ctx.statsLower.skill_tree_nodes_array)[check.index], 0) > 0) {
        return true;
      }
      return hasManualFlag(ctx.manualState, 'ownedSkills', check.skillId || step.id);
    }
    return evaluateExportRule(check, ctx.statsLower, ctx);
  }

  function getGemStepRequirementNote(step, ctx, catalog) {
    if (!step || !step.requires || !ctx.statsLower) return null;
    var req = step.requires;
    if (typeof req.petIndex === 'number') {
      var petLv = toNum(toArray(ctx.statsLower.pet_array)[req.petIndex], 0);
      var minLv = toNum(req.minLevel, 1);
      if (petLv < minLv) {
        var pets = (catalog && catalog.exportMappings && Array.isArray(catalog.exportMappings.pets))
          ? catalog.exportMappings.pets
          : [];
        var petEntry = pets[req.petIndex];
        var petName = (petEntry && petEntry.name) ? petEntry.name : ('Pet #' + req.petIndex);
        return 'Requires ' + petName + ' Lv ' + minLv + ' (currently Lv ' + petLv + ')';
      }
    }
    return null;
  }

  var DRONE_FUEL_PARAMS = [
    { key: 'bear', label: 'Bear', minOb: 0, base: 240, step: 12 },
    { key: 'chain', label: 'Chain', minOb: 0, base: 220, step: 11 },
    { key: 'midas', label: 'Midas', minOb: 0, base: 200, step: 10 },
    { key: 'frogger', label: 'Frogger', minOb: 8, base: 180, step: 9 },
    { key: 'veinseeker', label: 'Veinseeker', minOb: 18, base: 160, step: 8 },
    { key: 'starburst', label: 'Starburst', minOb: 23, base: 140, step: 7 },
    { key: 'elixir', label: 'Elixir', minOb: 23, base: 210, step: 10.5 },
    { key: 'void', label: 'Void', minOb: 29, base: 180, step: 9 },
    { key: 'angler', label: 'Angler', minOb: 37, base: 120, step: 6 },
    { key: 'prism', label: 'Prism', minOb: 42, base: 70, step: 3.5 },
    { key: 'minotaur', label: 'Minotaur', minOb: 50, base: 65, step: 3.25 }
  ];

  var LOOTBUG_GEM_BUFFS = [
    { key: 'ore2x', label: '2x Ore', buff: '10m 2x Ore Income', baseCost: 15, defaultOn: true },
    { key: 'bomb10x', label: '10x Bomb', buff: '2m 10x Bomb Recharge', baseCost: 15, defaultOn: true },
    { key: 'gameSpeed2x', label: '2x Speed', buff: '10m 2x Game Speed', baseCost: 15, defaultOn: false },
    { key: 'relicChest', label: 'Relic Chest', buff: '+1 Relic Chest', baseCost: 15, defaultOn: false },
    { key: 'itemChest', label: 'Item Chests', buff: '+3 Item Chests', baseCost: 15, defaultOn: false },
    { key: 'vein3x', label: '3x Veins', buff: '10m 3x Vein Spawn', baseCost: 15, defaultOn: false },
    { key: 'cherryCharges', label: 'Cherry +100', buff: '+100 Cherry Charges', baseCost: 15, defaultOn: false },
    { key: 'star2x', label: '2x Stars', buff: '10m 2x Star Spawn', baseCost: 25, defaultOn: false },
    { key: 'autoCatch', label: 'Auto-Catch', buff: '20m 100% Auto-Catch', baseCost: 25, defaultOn: false },
    { key: 'archSeconds', label: 'Arch Secs', buff: 'Banked Arch Seconds', baseCost: 25, defaultOn: false },
    { key: 'fishingTicks', label: 'Fish Ticks', buff: '+12 Fishing Ticks', baseCost: 35, defaultOn: false }
  ];

  function normalizeLootbugBuys(ps) {
    var out = {};
    var hasExplicit = ps && ps.lootbugBuys && typeof ps.lootbugBuys === 'object';
    for (var i = 0; i < LOOTBUG_GEM_BUFFS.length; i++) {
      var b = LOOTBUG_GEM_BUFFS[i];
      if (hasExplicit) {
        out[b.key] = Boolean(ps.lootbugBuys[b.key]);
      } else if (ps && ps.spendLootbugs === false) {
        out[b.key] = false;
      } else {
        out[b.key] = Boolean(b.defaultOn);
      }
    }
    return out;
  }

  var PLAT_MEANTIME_PRIORITY = [
    { id: 'gild-void-misc-card', tag: 'Tin Boost', skillId: null },
    { id: 'gild-world1-misc-card', tag: 'Tin Boost', skillId: null },
    { id: 'gild-world2-misc-card', tag: 'Tin Boost', skillId: null },
    { id: 'gild-penguin-pet-card', tag: 'Tin Boost', skillId: null },
    { id: 'gild-axolotl-pet-card', tag: 'Tin Boost', skillId: null },
    { id: 'gild-leprechaun-pet-card', tag: 'Tin Boost', skillId: null },
    { id: 'buy-leprechaun-skin', tag: 'Tin Boost', skillId: null },
    { id: 'buy-axolotl-skin', tag: 'Fuel Saver', skillId: null },
    { id: 'buy-whale-quest', tag: 'Gem ROI', skillId: null },
    { id: 'buy-whale-skin', tag: 'Gem ROI', skillId: null },
    { id: 'gild-whale-pet-card', tag: 'Gem ROI', skillId: null },
    { id: 'gild-duck-pet-card', tag: 'Gem ROI', skillId: null },
    { id: 'gild-lootbug-misc-card', tag: 'Gem ROI', skillId: null },
    { id: 'gild-freebie-misc-card', tag: 'Gem ROI', skillId: null },
    { id: 'gild-relic-misc-card', tag: 'Gem ROI', skillId: null },
    { id: 'gild-store-misc-card', tag: 'Gem ROI', skillId: null },
    { id: 'buy-penguin-quest', tag: 'Tin Boost', skillId: null },
    { id: 't3-skill-poly-power', tag: 'Damage / Poly', skillId: 'polychrome-power' }
  ];

  function buildGemEconomy(ctx, catalog, gemSteps) {
    var stepById = {};
    for (var i = 0; i < gemSteps.length; i++) {
      stepById[gemSteps[i].id] = gemSteps[i];
    }

    var ps = ctx.platStrat || {};
    var currentGems = Math.max(0, toNum(ps.currentGems, 0));
    var claimingMode = (ps.claimingMode === 'casual' || ps.claimingMode === 'active247') ? ps.claimingMode : 'typical';
    var spendLootbugs = ps.spendLootbugs !== false;
    var s = ctx.statsLower || {};
    var uptimeArr = toArray(s.lootbug_and_elixir_uptime_array);

    var baseGameSpeed = Math.max(0.1, toNum(s.game_speed_multi, 2.0));
    var uptime2xSpeed = 1;
    var effGameSpeed = baseGameSpeed * 2;
    var rawRecharge = toNum(s.bomb_recharge_speed, 25);
    var baseRecharge = toNum(uptimeArr[2], 0) > 0 ? rawRecharge / 10 : rawRecharge;
    var freeBomb = Math.max(0, Math.min(0.9, toNum(s.bomb_free_chance, 20) / 100));

    var lbSpawnRate = toNum(s.lootbug_spawn_rate, 1.5);
    var lbTriple = Math.max(0, Math.min(1, toNum(s.lootbug_triple_chance, 40) / 100));
    var lbBankCap = toNum(s.lootbug_bank_cap, 12);
    var lbLootMulti = toNum(s.lootbug_loot_multi, 1.4);
    var lbGoldChance = Math.max(0, Math.min(1, toNum(s.lootbug_golden_chance, 1) / 100));
    var lbGemCostRed = toNum(s.lootbug_gem_cost_reduction, 0);
    var whaleQuestRank = toNum(toArray(s.pet_quest_array)[6], 0);
    var freebieCd = toNum(s.freebie_cooldown_seconds, 480);
    var freebieGemsBonus = toNum(s.freebie_gems_bonus, 12);
    var bankCap = toNum(s.freebie_bank_cap, 30);
    var durMulti = toNum(s.coal_fuel_duration_multi, 1.7);

    function isManualGoalBoostActive(id) {
      if (!hasManualFlag(ctx.manualState, 'ownedGems', id)) return false;
      if (hasManualFlag(ctx.manualState, 'ownedGemsAtImport', id)) return false;
      var st = stepById[id];
      if (st && st.check && st.check.type !== 'manual' && ctx.statsLower && evaluateExportRule(st.check, ctx.statsLower, ctx)) {
        return false;
      }
      return true;
    }

    var appliedGemBoosts = [];
    function applyGemBoost(id, fallbackTitle, effectLabel, fn) {
      if (!isManualGoalBoostActive(id)) return;
      fn();
      var st = stepById[id];
      appliedGemBoosts.push({
        id: id,
        title: (st && st.title) ? st.title : fallbackTitle,
        effect: effectLabel
      });
    }

    applyGemBoost('buy-axolotl-skin', 'Buy Axolotl Skin (Dorp)', '+10% Fuel Duration', function () {
      durMulti *= 1.10;
    });
    applyGemBoost('buy-whale-skin', 'Buy Whale Skin', '-2 Lootbug Gem Cost', function () {
      lbGemCostRed += 2;
    });
    applyGemBoost('gild-freebie-misc-card', 'Gild Freebie Misc Card', '+1 Freebie Gem/pack', function () {
      freebieGemsBonus += 1;
    });
    applyGemBoost('gild-store-misc-card', 'Gild Store Misc Card', '-2s Freebie Cooldown', function () {
      freebieCd = Math.max(30, freebieCd - 2);
    });
    applyGemBoost('gild-relic-misc-card', 'Gild Relic Misc Card', '+1% Freebie Relic Chance', function () {
      // Relic bonus does not alter Tin/Gem rates directly
    });
    applyGemBoost('gild-lootbug-misc-card', 'Gild Lootbug Misc Card', '+9.1% LB Loot & 10x Dur', function () {
      lbLootMulti *= 1.20 / 1.10;
    });
    applyGemBoost('gild-duck-pet-card', 'Gild Duck Pet Card', '+4.8% LB Spawn Rate', function () {
      lbSpawnRate *= 1.10 / 1.05;
    });
    applyGemBoost('gild-whale-pet-card', 'Gild Whale Pet Card', '+5% Triple LB Chance', function () {
      lbTriple = Math.min(1, lbTriple + 0.05);
    });
    applyGemBoost('buy-whale-quest', 'Buy Whale Quest', '+0.10% Gem Bomb, +1 LB Bank', function () {
      whaleQuestRank += 1;
      lbBankCap += 1;
    });
    if (bankCap < 50) {
      applyGemBoost('plat-freebie-bank-cap', 'Raise Freebie Bank Cap', 'Bank Cap -> 50', function () {
        bankCap = 50;
      });
    }

    // Resolve drone fueled status, grades & real-time fuel drain FIRST (scaled by effGameSpeed)
    var rawS = ctx.rawStatsLower || null;
    var dc = (ps.droneConfig && typeof ps.droneConfig === 'object') ? ps.droneConfig : null;
    var droneConfigCustom = Boolean(dc);
    var droneSlots = ctx.statsLower
      ? Math.max(1, toNum(s.drone_count, 1))
      : (ctx.obeliskLevel >= 26 ? 3 : (ctx.obeliskLevel >= 8 ? 2 : 1));
    var ownedDronesArr = ctx.statsLower ? toArray(s.drones_suit_owned_array) : [];
    var suitLevelsArr = ctx.statsLower ? toArray(s.drones_suit_level_array) : [];
    var fuelSave = Math.max(0, Math.min(0.9, toNum(s.coal_fuel_save_chance, 20) / 100));
    var effGemPerFuel = 5 * (1 - fuelSave);
    var fuelGemsHr = 0;
    var fueledDroneCount = 0;
    var droneOptions = [];
    var droneStateByKey = {};
    var fallbackFuelMap = (!ctx.statsLower && !dc && ctx.obeliskLevel >= 25)
      ? { frogger: 10, chain: 12, elixir: 15 }
      : null;

    for (var di = 0; di < DRONE_FUEL_PARAMS.length; di++) {
      var dp = DRONE_FUEL_PARAMS[di];
      var defaultGrade = fallbackFuelMap && fallbackFuelMap[dp.key] !== undefined
        ? fallbackFuelMap[dp.key]
        : (dp.key === 'elixir' ? 15 : 10);
      var grade = (dc && dc.grades && dc.grades[dp.key] !== undefined && Number.isFinite(Number(dc.grades[dp.key])))
        ? Math.max(0, Math.min(50, Math.floor(Number(dc.grades[dp.key]))))
        : (ctx.statsLower ? toNum(s[dp.key + '_fuel_grade'], defaultGrade) : defaultGrade);
      var fueled;
      if (dc && dc.fueled && typeof dc.fueled === 'object') {
        fueled = Boolean(dc.fueled[dp.key]);
      } else if (ctx.statsLower) {
        fueled = Boolean(s['is_drone_' + dp.key + '_equipped_and_fueled']);
      } else {
        fueled = Boolean(fallbackFuelMap && fallbackFuelMap[dp.key] !== undefined);
      }
      var owned = (ctx.statsLower && ownedDronesArr.length > 0)
        ? (toNum(ownedDronesArr[di], 0) > 0 || fueled)
        : (ctx.obeliskLevel >= dp.minOb || fueled);
      var dur = (dp.base + dp.step * grade) * durMulti;
      var realDurSec = dur / effGameSpeed;
      var perHrCost = ((3600 * effGameSpeed) / Math.max(dur, 10)) * effGemPerFuel;
      if (fueled) {
        fueledDroneCount++;
        fuelGemsHr += perHrCost;
      }
      var suitLevel = Math.max(0, Math.floor(toNum(suitLevelsArr[di], 0)));
      droneStateByKey[dp.key] = { fueled: fueled, grade: grade, suitLevel: suitLevel, dur: dur, realDurSec: realDurSec, perHrCost: perHrCost };
      if (owned) {
        droneOptions.push({
          key: dp.key,
          label: dp.label,
          index: di,
          fueled: fueled,
          grade: grade,
          suitLevel: suitLevel,
          durationSec: Math.round(dur),
          realDurationSec: Math.round(realDurSec),
          fuelGemsPerDay: Math.round(perHrCost * 24),
          effectSummary: ''
        });
      }
    }

    var bearState = droneStateByKey.bear || { fueled: false, grade: 10 };
    var chainState = droneStateByKey.chain || { fueled: false, grade: 10 };
    var froggerState = droneStateByKey.frogger || { fueled: false, grade: 10 };
    var elixirState = droneStateByKey.elixir || { fueled: false, grade: 15 };
    var voidState = droneStateByKey.void || { fueled: false, grade: 10 };
    var minoState = droneStateByKey.minotaur || { fueled: false, grade: 10 };

    // Delta-normalize Bomb Bear (+30% + 3%/G Lootbug Spawn Rate) against rawStatsLower
    var rawBearMult = (rawS && rawS.is_drone_bear_equipped_and_fueled)
      ? (1.30 + 0.03 * toNum(rawS.bear_fuel_grade, 10))
      : 1;
    var curBearMult = bearState.fueled ? (1.30 + 0.03 * bearState.grade) : 1;
    lbSpawnRate = lbSpawnRate * (curBearMult / rawBearMult);
    var bearSpawnBonusPct = bearState.fueled ? Math.round((0.30 + 0.03 * bearState.grade) * 100) : 0;

    // Delta-normalize Minotaur (+0.25% + 0.25%/G Bomb Recharge Rate) against rawStatsLower
    var rawMinoMult = (rawS && rawS.is_drone_minotaur_equipped_and_fueled)
      ? (1 + 0.0025 * (1 + toNum(rawS.minotaur_fuel_grade, 10)))
      : 1;
    var curMinoMult = minoState.fueled ? (1 + 0.0025 * (1 + minoState.grade)) : 1;
    baseRecharge = baseRecharge * (curMinoMult / rawMinoMult);

    var elixirFueled = Boolean(dc || ctx.statsLower) ? elixirState.fueled : false;
    var elixirGrade = elixirState.grade;

    var hasLootbugs = ctx.statsLower
      ? (toNum(s.lootbug_spawn_rate, 0) > 0 || ctx.obeliskLevel >= 23)
      : (ctx.obeliskLevel >= 23);

    var lbPerHr = 0;
    var bugsPerDay = 0;
    var lbSpendOreDay = 0;
    var lbSpendBombDay = 0;
    var lootbugSpendPerDay = 0;
    var freeLbGemsPerDay = 0;
    var lb10xGmin = 0;
    var lbCherryChargesDay = 0;
    var lootbugBuys = normalizeLootbugBuys(ps);
    var lootbugOptions = [];
    var procsByKey = {};

    var hasFishing = ctx.obeliskLevel >= 37;
    var hasArch = ctx.obeliskLevel >= 30;
    var hasCherryBuff = ctx.obeliskLevel >= 10 && !hasFishing;
    var hasStoneVein = ctx.statsLower
      ? (parseVeinResearchedRaw(s.vein_researched_array) >= 1 || ctx.obeliskLevel >= 18)
      : (ctx.obeliskLevel >= 18);
    var telescopeLv = ctx.statsLower
      ? toNum(toArray(s.stars_regular_upgrades_array)[0], ctx.obeliskLevel >= 23 ? 1 : 0)
      : (ctx.obeliskLevel >= 23 ? 1 : 0);
    var hasTelescope = telescopeLv >= 1 || ctx.obeliskLevel >= 23;
    var autoCatchPct = toNum(s.star_auto_catch_chance, 100);

    var gemWeights = {
      itemChest: hasFishing ? 14 : 18,
      relicChest: 10,
      cherryCharges: hasCherryBuff ? 20 : 0,
      ore2x: 24,
      vein3x: hasStoneVein ? 20 : 0,
      gameSpeed2x: 24,
      bomb10x: 3,
      star2x: hasTelescope ? (autoCatchPct < 75 ? 16 : 26) : 0,
      autoCatch: (hasTelescope && autoCatchPct < 75) ? 20 : 0,
      archSeconds: hasArch ? 8 : 0,
      fishingTicks: hasFishing ? 11 : 0
    };
    var totalGemWeight = 0;
    for (var wi = 0; wi < LOOTBUG_GEM_BUFFS.length; wi++) {
      totalGemWeight += Math.max(0, toNum(gemWeights[LOOTBUG_GEM_BUFFS[wi].key], 0));
    }
    if (totalGemWeight <= 0) totalGemWeight = 1;

    var freeWeightTotal = 146;
    if (ctx.obeliskLevel < 37) {
      freeWeightTotal += 20;         // +20 Cherry
    }
    if (autoCatchPct < 75) {
      freeWeightTotal += 20 - 10;    // +20 AutoCatch, -10 Star
    }

    if (hasLootbugs) {
      lbPerHr = (60 / (20 / Math.max(lbSpawnRate, 0.1))) * effGameSpeed * (1 + 2 * lbTriple);
      bugsPerDay = claimingMode === 'casual'
        ? (8 * lbPerHr + lbBankCap)
        : (claimingMode === 'active247' ? 24 * lbPerHr : (14 * lbPerHr + lbBankCap));
      for (var bi = 0; bi < LOOTBUG_GEM_BUFFS.length; bi++) {
        var bDef = LOOTBUG_GEM_BUFFS[bi];
        var w = Math.max(0, toNum(gemWeights[bDef.key], 0));
        if (w <= 0) continue;
        var effCost = Math.max(1, bDef.baseCost - lbGemCostRed);
        var avgCost = effCost * (1 - lbGoldChance);
        var procsPerDay = bugsPerDay * (w / totalGemWeight);
        procsByKey[bDef.key] = procsPerDay;
        var enabled = Boolean(lootbugBuys[bDef.key]);
        var optSpend = enabled ? procsPerDay * avgCost : 0;
        if (bDef.key === 'ore2x') lbSpendOreDay = optSpend;
        if (bDef.key === 'bomb10x') lbSpendBombDay = optSpend;
        lootbugSpendPerDay += optSpend;
        lootbugOptions.push({
          key: bDef.key,
          label: bDef.label,
          buff: bDef.buff,
          baseCost: bDef.baseCost,
          effCost: effCost,
          weight: w,
          totalGemWeight: totalGemWeight,
          enabled: enabled,
          procsPerDay: Math.round(procsPerDay * 10) / 10,
          spendPerDay: Math.round(optSpend)
        });
      }
      freeLbGemsPerDay = bugsPerDay * (30 / freeWeightTotal) * (2 * lbLootMulti);
      lb10xGmin = lootbugBuys.bomb10x ? (procsByKey.bomb10x || 0) * (2 * lbLootMulti) : 0;
      lbCherryChargesDay = (lootbugBuys.cherryCharges && (procsByKey.cherryCharges || 0) > 0)
        ? ((procsByKey.cherryCharges || 0) * 100 * lbLootMulti)
        : 0;
    }
    spendLootbugs = lootbugOptions.some(function (o) { return o.enabled; });

    // Sustained 10x Bomb Recharge uptime (Lootbugs + fueled Elixir Drone [index 4]; 2x Game Speed assumed always on)
    var elixirLv = toNum(toArray(s.drones_suit_level_array)[4], 10);
    var elixirInterval = Math.max(60, 360 - 15 * elixirLv);
    var elixirBuffCount = ctx.obeliskLevel >= 37 ? 10 : 9;
    var elixirCrit = Math.max(0, Math.min(1, toNum(s.elixir_crit_chance, 0) / 100));
    var elixirCritMulti = Math.max(1, toNum(s.elixir_crit_multi, 3));
    var elixirDurScale = (1.60 + 0.06 * elixirGrade) * (1 + elixirCrit * (elixirCritMulti - 1));
    var elixirProcsDay = elixirFueled ? ((86400 * effGameSpeed) / elixirInterval) : 0;
    var elixir10xGmin = elixirProcsDay * (1 / elixirBuffCount) * (1 * elixirDurScale);
    var uElixir10x = Math.max(0, Math.min(1, elixir10xGmin / (1440 * effGameSpeed)));
    var uptime10x = Math.max(0, Math.min(1, (lb10xGmin + elixir10xGmin) / (1440 * effGameSpeed)));
    var avgRechargeMult = 1 + 9 * uptime10x;

    // Parallel Gem Bomb income (direct + Cherry/Battery/D20 indirect charges, scaled by 10x Bomb Recharge)
    var bombCap = Math.max(100, toNum(s.bomb_capacity, 5000));
    var cherryTarget = (ps.cherryTarget === 'gem' || ps.cherryTarget === 'battery')
      ? ps.cherryTarget
      : (bombCap >= 100000 ? 'gem' : 'battery');
    var cherryToGem = cherryTarget === 'gem';
    var skillArrForBombs = toArray(s.skill_tree_nodes_array);
    var hasGemBomb = ctx.statsLower
      ? (skillArrForBombs.length > 16 ? toNum(skillArrForBombs[16], 0) > 0 : ctx.obeliskLevel >= 12)
      : (ctx.obeliskLevel >= 12);
    var hasGoldenGemBomb = toNum(toArray(s.fishing_legendary_tribute_levels_array)[6], 0) >= 2;
    var gemBombChance = (0.03 + 0.001 * whaleQuestRank) * (hasGoldenGemBomb ? 1.25 : 1);
    var polyBombs = (ps.polyBombCards && typeof ps.polyBombCards === 'object') ? ps.polyBombCards : {};
    var gemCardMult = polyBombs.gem ? 3 : 2;
    var cherryCardMult = polyBombs.cherry ? 3 : 2;
    var batteryCardMult = polyBombs.battery ? 3 : 2;
    var d20CardMult = polyBombs.d20 ? 3 : 2;
    var workshopArr = toArray(s.workshop_array);
    var d20MaxCharges = 20 + toNum(workshopArr[11], 20);
    var d20RefillAvg = d20MaxCharges * 0.05;
    var unlockedBombs = ctx.statsLower
      ? (2 +
          (toNum(workshopArr[0], 0) > 0 ? 1 : 0) +
          (toNum(workshopArr[2], 0) > 0 ? 1 : 0) +
          (toNum(workshopArr[4], 0) > 0 ? 1 : 0) +
          (toNum(workshopArr[6], 0) > 0 ? 1 : 0) +
          (toNum(workshopArr[8], 0) > 0 ? 1 : 0) +
          ((toNum(workshopArr[10], 0) > 0 || ctx.obeliskLevel >= 8) ? 1 : 0) +
          (toNum(skillArrForBombs[16], 1) > 0 ? 1 : 0) +
          (toNum(skillArrForBombs[33], 0) > 0 ? 1 : 0) +
          (ctx.obeliskLevel >= 12 ? 1 : 0) +
          (ctx.obeliskLevel >= 10 ? 1 : 0))
      : 12;
    var otherBombs = Math.max(6, Math.min(13, unlockedBombs - 1));
    var activeHrs = claimingMode === 'casual' ? 8 : (claimingMode === 'active247' ? 24 : 14);
    var offlineHrs = 24 - activeHrs;
    var cherry3x = Math.max(0, Math.min(1, toNum(s.bomb_cherry3x_chance, 0) / 100));
    var freeMultBomb = 1 / Math.max(1 - freeBomb, 0.1);
    var cherryOutMult = 1 + 2 * cherry3x;

    var froggerLv = toNum(toArray(s.drones_suit_level_array)[3], 10);
    var froggerInterval = Math.max(7.5, 30 - 1.5 * froggerLv);
    var froggerBombsPerProc = 5 + froggerState.grade;
    var froggerProcsDay = froggerState.fueled ? ((86400 * effGameSpeed) / froggerInterval) : 0;
    var froggerFiresPerBombDay = froggerState.fueled ? ((froggerProcsDay * froggerBombsPerProc) / Math.max(unlockedBombs, 1)) : 0;

    function calcPassiveBombCharges(cdSec, cardMult, includeLb10x) {
      var rateHrElixir = (3600 * baseRecharge * effGameSpeed * (1 + 9 * uElixir10x) / cdSec) * cardMult;
      var lb10xExtra = includeLb10x ? (60 * 9 * lb10xGmin * baseRecharge / cdSec) * cardMult : 0;
      var offlineCharges = offlineHrs > 0 ? Math.min(offlineHrs * rateHrElixir, bombCap) : 0;
      return activeHrs * rateHrElixir + lb10xExtra + offlineCharges;
    }

    function simulateBombChain(gemC, cherryC, batC, d20C, froggerFiresPerBomb) {
      var gem = gemC;
      var cherry = cherryC;
      var bat = batC;
      var d20 = d20C;
      var fFires = Math.max(0, toNum(froggerFiresPerBomb, 0));
      var cherryCharges = fFires * cherryOutMult;
      var gemsFired = fFires;
      var froggerBat = fFires;
      var froggerD20 = fFires;
      var batFiredTotal = 0;
      var d20FiredTotal = 0;
      for (var iter = 0; iter < 80; iter++) {
        if (cherry + bat + d20 + cherryCharges + froggerBat + froggerD20 < 1e-4) break;
        if (cherry > 0) {
          cherryCharges += cherry * freeMultBomb * cherryOutMult;
          cherry = 0;
        }
        var batFires;
        if (cherryToGem) {
          gemsFired += cherryCharges;
          batFires = bat * freeMultBomb + froggerBat;
        } else {
          batFires = bat * freeMultBomb + cherryCharges + froggerBat;
        }
        cherryCharges = 0;
        bat = 0;
        froggerBat = 0;
        batFiredTotal += batFires;
        if (batFires > 0) {
          var batAmt = batFires * (2 / otherBombs);
          gem += batAmt;
          cherry += batAmt;
          d20 += batAmt;
        }
        var d20Fires = d20 * freeMultBomb + froggerD20;
        d20 = 0;
        froggerD20 = 0;
        d20FiredTotal += d20Fires;
        if (d20Fires > 0) {
          var d20Amt = d20Fires * (d20RefillAvg / otherBombs);
          gem += d20Amt;
          cherry += d20Amt;
          bat += d20Amt;
        }
      }
      gemsFired += gem * freeMultBomb;
      return {
        gems: hasGemBomb ? gemsFired * gemBombChance : 0,
        capPerDay: batFiredTotal * 0.001,
        batFiredTotal: batFiredTotal,
        d20FiredTotal: d20FiredTotal
      };
    }

    var simBase = simulateBombChain(
      calcPassiveBombCharges(315, gemCardMult, false),
      calcPassiveBombCharges(330, cherryCardMult, false),
      calcPassiveBombCharges(345, batteryCardMult, false),
      calcPassiveBombCharges(400, d20CardMult, false),
      froggerFiresPerBombDay
    );
    var simFull = simulateBombChain(
      calcPassiveBombCharges(315, gemCardMult, true),
      calcPassiveBombCharges(330, cherryCardMult, true) + lbCherryChargesDay,
      calcPassiveBombCharges(345, batteryCardMult, true),
      calcPassiveBombCharges(400, d20CardMult, true),
      froggerFiresPerBombDay
    );

    var useLbFullSim = hasLootbugs && (Boolean(lootbugBuys.bomb10x) || lbCherryChargesDay > 0);
    var simNoFrogger = froggerFiresPerBombDay > 0
      ? simulateBombChain(
          calcPassiveBombCharges(315, gemCardMult, useLbFullSim),
          calcPassiveBombCharges(330, cherryCardMult, useLbFullSim) + (useLbFullSim ? lbCherryChargesDay : 0),
          calcPassiveBombCharges(345, batteryCardMult, useLbFullSim),
          calcPassiveBombCharges(400, d20CardMult, useLbFullSim),
          0
        )
      : (useLbFullSim ? simFull : simBase);
    var gemBombBaseGemsPerDay = simBase.gems;
    var gemBombGemsPerDay = useLbFullSim ? simFull.gems : gemBombBaseGemsPerDay;
    var froggerBombGemsPerDay = Math.max(0, Math.round(gemBombGemsPerDay - simNoFrogger.gems));
    var lb10xBombGemsPerDay = Math.max(0, gemBombGemsPerDay - gemBombBaseGemsPerDay);
    var bombCapPerDay = Math.round(useLbFullSim ? simFull.capPerDay : simBase.capPerDay);

    for (var oi = 0; oi < droneOptions.length; oi++) {
      var opt = droneOptions[oi];
      if (opt.key === 'bear') {
        opt.effectSummary = '+' + Math.round((0.30 + 0.03 * opt.grade) * 100) + '% Lootbugs';
      } else if (opt.key === 'frogger') {
        opt.effectSummary = '+' + (5 + opt.grade) + ' free bombs/proc' +
          (opt.fueled && froggerBombGemsPerDay > 0 ? ' (+' + froggerBombGemsPerDay.toLocaleString('en-US') + ' 💎/d)' : '');
      } else if (opt.key === 'elixir') {
        opt.effectSummary = '10x Bomb +' + (Math.round(uElixir10x * 1000) / 10) + '%';
      } else if (opt.key === 'chain') {
        opt.effectSummary = '+' + Math.round((0.50 + 0.10 * opt.grade) * 100) + '% Golden Multi';
      } else if (opt.key === 'void') {
        opt.effectSummary = '+' + (3 + opt.grade) + 'x Void Multi';
      } else if (opt.key === 'minotaur') {
        opt.effectSummary = '+' + (Math.round((0.25 * (1 + opt.grade)) * 100) / 100) + '% Recharge & Portal';
      }
    }

    var refreshChance = Math.max(0, Math.min(0.9, toNum(s.freebie_refresh_chance, 6) / 100));
    var packsPerHr = (3600 / Math.max(freebieCd / effGameSpeed, 30)) / Math.max(1 - refreshChance, 0.1);
    var gemsPerPack =
      (5 + freebieGemsBonus) * (1 + 4 * toNum(s.freebie_5x_chance, 8) / 100) +
      (toNum(s.stonks_chance, 1) / 100) * (200 * toNum(s.stonks_multi, 1.2));
    var packsPerDay = claimingMode === 'casual'
      ? (8 * packsPerHr + bankCap)
      : (claimingMode === 'active247' ? 24 * packsPerHr : (14 * packsPerHr + bankCap));

    var freebieGemsPerDay = packsPerDay * gemsPerPack;
    var fuelGemsPerDay = fuelGemsHr * 24;
    var grossGemsPerDay = freebieGemsPerDay + freeLbGemsPerDay + gemBombGemsPerDay;
    var rawNetGemsPerDay = grossGemsPerDay - fuelGemsPerDay - lootbugSpendPerDay;
    var netGemsPerDay = Math.max(0, rawNetGemsPerDay);

    return {
      grossGemsPerDay: Math.round(grossGemsPerDay),
      grossGemsPerHr: Math.round(grossGemsPerDay / 24),
      netGemsPerDay: Math.round(netGemsPerDay),
      netGemsPerHr: Math.round(netGemsPerDay / 24),
      rawNetGemsPerDay: Math.round(rawNetGemsPerDay),
      freebieGemsPerDay: Math.round(freebieGemsPerDay),
      freebieGemsPerHr: Math.round(freebieGemsPerDay / 24),
      packsPerHr: Math.round(packsPerHr * 10) / 10,
      gemsPerPack: Math.round(gemsPerPack * 10) / 10,
      bankCap: bankCap,
      bankFillLabel: formatHours(bankCap / Math.max(packsPerHr, 0.1)),
      freeLbGemsPerDay: Math.round(freeLbGemsPerDay),
      bugsPerDay: Math.round(bugsPerDay),
      hasLootbugs: hasLootbugs,
      gemBombGemsPerDay: Math.round(gemBombGemsPerDay),
      lb10xBombGemsPerDay: Math.round(lb10xBombGemsPerDay),
      froggerBombGemsPerDay: froggerBombGemsPerDay,
      froggerFiresPerBombDay: Math.round(froggerFiresPerBombDay),
      bearSpawnBonusPct: bearSpawnBonusPct,
      effGameSpeed: Math.round(effGameSpeed * 100) / 100,
      bombCapPerDay: bombCapPerDay,
      hasGemBomb: hasGemBomb,
      cherryTarget: cherryTarget,
      d20MaxCharges: d20MaxCharges,
      totalBombs: unlockedBombs,
      otherBombs: otherBombs,
      fuelGemsPerDay: Math.round(fuelGemsPerDay),
      fueledDroneCount: fueledDroneCount,
      droneSlots: droneSlots,
      droneConfigCustom: droneConfigCustom,
      droneOptions: droneOptions,
      lootbugSpendPerDay: Math.round(lootbugSpendPerDay),
      lbSpendOreDay: Math.round(lbSpendOreDay),
      lbSpendBombDay: Math.round(lbSpendBombDay),
      spendLootbugs: spendLootbugs,
      lootbugBuys: lootbugBuys,
      lootbugOptions: lootbugOptions,
      uptime10xPct: Math.round(uptime10x * 1000) / 10,
      uptime2xSpeedPct: Math.round(uptime2xSpeed * 1000) / 10,
      claimingMode: claimingMode,
      currentGems: currentGems,
      polyBombCards: {
        gem: Boolean(polyBombs.gem),
        cherry: Boolean(polyBombs.cherry),
        battery: Boolean(polyBombs.battery),
        d20: Boolean(polyBombs.d20)
      },
      _internal: {
        stepById: stepById,
        appliedGemBoosts: appliedGemBoosts,
        baseRecharge: baseRecharge,
        freeBomb: freeBomb,
        effGameSpeed: effGameSpeed,
        avgRechargeMult: avgRechargeMult,
        otherBombs: otherBombs,
        d20RefillAvg: d20RefillAvg,
        simulateBombChain: simulateBombChain,
        cherryCardMult: cherryCardMult,
        batteryCardMult: batteryCardMult,
        d20CardMult: d20CardMult,
        froggerFiresPerBombHr: froggerFiresPerBombDay / 24,
        chainFueled: chainState.fueled,
        chainGrade: chainState.grade,
        voidFueled: voidState.fueled,
        voidGrade: voidState.grade,
        rawMinoMult: rawMinoMult,
        curMinoMult: curMinoMult,
        netGemsPerDayExact: netGemsPerDay,
        packsPerHr: packsPerHr,
        bankCap: bankCap,
        uptime10x: uptime10x,
        uptime2xSpeed: uptime2xSpeed,
        isManualGoalBoostActive: isManualGoalBoostActive,
        freebieGemsPerDayExact: freebieGemsPerDay,
        freeLbGemsPerDayExact: freeLbGemsPerDay,
        gemBombGemsPerDayExact: gemBombGemsPerDay,
        lb10xBombGemsPerDayExact: lb10xBombGemsPerDay,
        fuelGemsPerDayExact: fuelGemsPerDay,
        lbSpendOreDayExact: lbSpendOreDay,
        lbSpendBombDayExact: lbSpendBombDay,
        lootbugSpendPerDayExact: lootbugSpendPerDay
      }
    };
  }

  function buildPlatStratBudget(ctx, catalog, gemSteps, econ) {
    if (ctx.obeliskLevel < 35) return null;
    if (!econ || !econ._internal) {
      econ = buildGemEconomy(ctx, catalog, gemSteps);
    }
    var ei = econ._internal;
    var stepById = ei.stepById;
    var platStep = stepById['t3-plat-strat'] || null;
    var platDone = ctx.statsLower ? countStatues(ctx.statsLower, 3, 1) : 0;
    if (platDone >= 9 || (platStep && isGemStepCompleted(platStep, ctx))) {
      return null;
    }

    var ps = ctx.platStrat || {};
    var tinTargetQ = 10;
    var tinOwnedQ = ps.tinOwnedQ !== undefined
      ? Math.max(0, toNum(ps.tinOwnedQ, 0))
      : Math.max(0, Math.round((tinTargetQ - toNum(ps.tinRemainingQ, tinTargetQ)) * 1000) / 1000);
    var tinRemainingQ = Math.max(0, Math.round((tinTargetQ - tinOwnedQ) * 1000) / 1000);
    var currentGems = econ.currentGems;
    var claimingMode = econ.claimingMode;
    var tinCardTier = (ps.tinCardTier === 'gilded' || ps.tinCardTier === 'base') ? ps.tinCardTier : 'poly';
    var bopCardTier = (ps.bopCardTier === 'poly' || ps.bopCardTier === 'standard') ? ps.bopCardTier : 'gilded';
    var bopCardMult = bopCardTier === 'poly' ? 3 : (bopCardTier === 'standard' ? 1.5 : 2);
    var spendLootbugs = econ.spendLootbugs;

    var gemReserve = 0;
    for (var k = platDone; k < 9; k++) {
      gemReserve += 2500 + 250 * k;
    }

    var s = ctx.statsLower || {};
    var uptimeArr = toArray(s.lootbug_and_elixir_uptime_array);
    var tinCost = 5 * toNum(s.bar_craft_cost_multi, 0.65);
    var freeCraft = Math.max(0, Math.min(0.9, toNum(s.free_craft_chance, 20) / 100));
    var craftMult =
      (1 / (1 - freeCraft)) *
      (1 + toNum(s.double_craft_chance, 50) / 100) *
      (1 + 2 * toNum(s.triple_craft_chance, 40) / 100) *
      (1 + 4 * toNum(s.craft_5x_chance, 100) / 100) *
      (1 + 9 * toNum(s.craft_10x_chance, 5) / 100) *
      (1 + 19 * toNum(s.craft_20x_chance, 30) / 100) *
      (1 + 99 * toNum(s.craft_100x_chance, 0) / 100);
    var cardMult = tinCardTier === 'poly' ? 16 : (tinCardTier === 'gilded' ? 4 : 1);

    var vpChance = Math.max(0, Math.min(1, toNum(s.void_portal_chance, 30) / 100));
    var vpMulti = toNum(s.void_portal_multi, 15);
    var gChance = Math.max(0, Math.min(1, toNum(s.golden_floor_chance, 100) / 100));
    var gMulti = toNum(s.golden_floor_multi, 150);
    var rbChance = Math.max(0, Math.min(1, toNum(s.rainbow_floor_chance, 8) / 100));
    var rbMulti = toNum(s.rainbow_floor_multi, 80);

    // Delta-normalize Chain (Golden Floor Multi), Void (Portal Multi), and Minotaur (All Portal Multi)
    var rawSPlat = ctx.rawStatsLower || null;
    var rawChainMult = (rawSPlat && rawSPlat.is_drone_chain_equipped_and_fueled)
      ? (1.50 + 0.10 * toNum(rawSPlat.chain_fuel_grade, 10))
      : 1;
    var curChainMult = ei.chainFueled ? (1.50 + 0.10 * ei.chainGrade) : 1;
    gMulti *= curChainMult / rawChainMult;

    var rawVoidAdd = (rawSPlat && rawSPlat.is_drone_void_equipped_and_fueled)
      ? (3 + toNum(rawSPlat.void_fuel_grade, 10))
      : 0;
    var curVoidAdd = ei.voidFueled ? (3 + ei.voidGrade) : 0;
    vpMulti = Math.max(1, vpMulti + (curVoidAdd - rawVoidAdd));
    vpMulti *= ei.curMinoMult / ei.rawMinoMult;

    var oreIncome = toNum(s.ore_income_multi, 2);
    var lbOre2xEnabled = Boolean(econ.lootbugBuys && econ.lootbugBuys.ore2x);
    if (ctx.statsLower) {
      if (lbOre2xEnabled && toNum(uptimeArr[0], 0) <= 0) {
        oreIncome = oreIncome * 2;
      }
    } else {
      oreIncome = lbOre2xEnabled ? Math.max(oreIncome, 2) : oreIncome;
    }

    // Baseline Tin multipliers before layering newly bought manual goals
    var baseTinCost = tinCost;
    var baseGMulti = gMulti;
    var baseRbChance = rbChance;
    var baseRbMulti = rbMulti;
    var baseVpMulti = vpMulti;

    var tinBoosts = [];
    function applyTinBoost(id, fallbackTitle, effectLabel, fn) {
      if (!ei.isManualGoalBoostActive(id)) return;
      fn();
      var st = stepById[id];
      tinBoosts.push({
        id: id,
        title: (st && st.title) ? st.title : fallbackTitle,
        effect: effectLabel
      });
    }

    applyTinBoost('gild-penguin-pet-card', 'Gild Penguin Pet Card', '+11.1% Golden Multi', function () {
      gMulti *= 10 / 9;
    });
    applyTinBoost('gild-axolotl-pet-card', 'Gild Axolotl Pet Card', '+3.2% Tin Bars', function () {
      tinCost *= 0.94 / 0.97;
    });
    applyTinBoost('gild-leprechaun-pet-card', 'Gild Leprechaun Pet Card', '+9.1% Rainbow Multi', function () {
      rbMulti *= 1.20 / 1.10;
    });
    applyTinBoost('buy-leprechaun-skin', 'Buy Leprechaun Skin', '+1% Rainbow Chance', function () {
      rbChance = Math.min(1, rbChance + 0.01);
    });
    applyTinBoost('gild-world1-misc-card', 'Gild World 1 Misc Card', '+5.7% Golden Multi', function () {
      gMulti *= 1.12 / 1.06;
    });
    applyTinBoost('gild-world2-misc-card', 'Gild World 2 Misc Card', '+5.7% Rainbow Multi', function () {
      rbMulti *= 1.12 / 1.06;
    });
    applyTinBoost('gild-void-misc-card', 'Gild Void Portal Misc Card', '+4.8% Void Multi', function () {
      vpMulti *= 1.10 / 1.05;
    });
    applyTinBoost('buy-penguin-quest', 'Buy Penguin Quest', '+2% Golden, +0.25% RB Chance', function () {
      gMulti *= 1.02;
      rbChance = Math.min(1, rbChance + 0.0025);
    });

    var appliedGoalBoosts = tinBoosts.concat(ei.appliedGemBoosts);

    var craftBarsPerOre = (craftMult / Math.max(tinCost, 0.5)) * toNum(s.bar_output_multi, 1.2);
    var voidAvg = (1 - vpChance) + vpChance * vpMulti;
    var goldenAvg = (1 - gChance) + gChance * gMulti;
    var rbAvg = (1 - rbChance) + rbChance * rbMulti;

    var baseCraftBarsPerOre = (craftMult / Math.max(baseTinCost, 0.5)) * toNum(s.bar_output_multi, 1.2);
    var baseVoidAvg = (1 - vpChance) + vpChance * baseVpMulti;
    var baseGoldenAvg = (1 - gChance) + gChance * baseGMulti;
    var baseRbAvg = (1 - baseRbChance) + baseRbChance * baseRbMulti;

    // Note: all_floor_multipliers is already baked into golden_floor_multi & rainbow_floor_multi (per Stats/Ore wiki)
    var tinPerAvgFloor =
      toNum(s.ores_per_screen, 12) *
      (1 + 2 * (toNum(s.multi_rock_chance, 120) / 100)) *
      oreIncome *
      goldenAvg *
      voidAvg *
      toNum(s.bomb_of_plenty_multi, 15.5) *
      craftBarsPerOre *
      rbAvg *
      cardMult;

    var baseTinPerAvgFloor =
      toNum(s.ores_per_screen, 12) *
      (1 + 2 * (toNum(s.multi_rock_chance, 120) / 100)) *
      oreIncome *
      baseGoldenAvg *
      baseVoidAvg *
      toNum(s.bomb_of_plenty_multi, 15.5) *
      baseCraftBarsPerOre *
      baseRbAvg *
      cardMult;

    // Auto-Bomb BoP rate WITH BoP card multiplier + exact Battery/D20 chain refills + Frogger + 2x Game Speed
    var freeDivBop = Math.max(1 - ei.freeBomb, 0.1);
    var directBopPerHr = ((ei.baseRecharge * ei.effGameSpeed) / 110) * bopCardMult * ei.avgRechargeMult / freeDivBop * 3600 + ei.froggerFiresPerBombHr;
    var simHrBop = ei.simulateBombChain(
      0,
      ((ei.baseRecharge * ei.effGameSpeed) / 330) * ei.cherryCardMult * ei.avgRechargeMult * 3600,
      ((ei.baseRecharge * ei.effGameSpeed) / 345) * ei.batteryCardMult * ei.avgRechargeMult * 3600,
      ((ei.baseRecharge * ei.effGameSpeed) / 400) * ei.d20CardMult * ei.avgRechargeMult * 3600,
      ei.froggerFiresPerBombHr
    );
    var indirectBopPerHr = ((simHrBop.batFiredTotal * (2 / ei.otherBombs)) + (simHrBop.d20FiredTotal * (ei.d20RefillAvg / ei.otherBombs))) / freeDivBop;
    // Exact wiki Auto-Bomber cap: 1 bomb every 1.25 game-seconds (Skill-Tree#AutoBomb)
    var maxAutoBopPerHr = 3600 / (1.25 / Math.max(ei.effGameSpeed, 0.1));
    var bopSupplyPerHr = directBopPerHr + indirectBopPerHr;
    var bopPerHr = Math.min(maxAutoBopPerHr, bopSupplyPerHr);
    var bopSaturated = bopSupplyPerHr >= maxAutoBopPerHr;

    var tinBarsPerHr = tinPerAvgFloor * bopPerHr;
    var tinBoostRatio = baseTinPerAvgFloor > 0 ? (tinPerAvgFloor / baseTinPerAvgFloor) : 1;
    var tinGoalBoostPct = Math.round((tinBoostRatio - 1) * 1000) / 10;
    var etaHours = tinRemainingQ > 0 ? (tinRemainingQ * 1e15) / Math.max(tinBarsPerHr, 1) : 0;

    var netGemsPerDay = ei.netGemsPerDayExact;
    var netGemsEarned = netGemsPerDay * (etaHours / 24);
    var spendableNow = Math.max(0, Math.floor(currentGems + netGemsEarned - gemReserve));
    var reserveRebuildHours = netGemsPerDay > 0 ? (gemReserve / netGemsPerDay) * 24 : Infinity;
    var stopSpendingLabel = Number.isFinite(reserveRebuildHours) ? formatHours(reserveRebuildHours) : null;

    var candidatePicks = [];
    if (ei.bankCap < 50 && !hasManualFlag(ctx.manualState, 'ownedGems', 'plat-freebie-bank-cap')) {
      candidatePicks.push({
        id: 'plat-freebie-bank-cap',
        title: 'Raise Freebie Bank Cap (Store)',
        costGems: 1500,
        costDisplay: '~1,500 Gems',
        tag: 'Gem ROI',
        skillId: null,
        reason: 'Bank cap (' + ei.bankCap + ') fills in ' + formatHours(ei.bankCap / Math.max(ei.packsPerHr, 0.1)) + ' — raising it stops overnight gem loss.'
      });
    }

    for (var p = 0; p < PLAT_MEANTIME_PRIORITY.length; p++) {
      var entry = PLAT_MEANTIME_PRIORITY[p];
      var step = stepById[entry.id];
      if (!step) continue;
      if (isGemStepCompleted(step, ctx)) continue;
      if (getGemStepRequirementNote(step, ctx, catalog)) continue;
      var rc = resolveGemStepCost(step, ctx.skillPointsOwned);
      candidatePicks.push({
        id: step.id,
        title: step.title,
        costGems: rc.costGems,
        spCovered: rc.spCovered,
        costDisplay: rc.costDisplay,
        tag: entry.tag,
        skillId: entry.skillId,
        reason: step.reason || ''
      });
    }

    var affordablePicks = [];
    var overBudgetPicks = [];
    var runningCost = 0;
    for (var c = 0; c < candidatePicks.length; c++) {
      var pick = candidatePicks[c];
      if ((pick.costGems > 0 || pick.spCovered) && runningCost + pick.costGems <= spendableNow) {
        runningCost += pick.costGems;
        affordablePicks.push({
          id: pick.id,
          title: pick.title,
          costGems: pick.costGems,
          costDisplay: pick.costDisplay,
          tag: pick.tag,
          skillId: pick.skillId,
          reason: pick.reason,
          runningTotal: runningCost,
          remainingAfter: spendableNow - runningCost
        });
      } else if (overBudgetPicks.length < 2) {
        overBudgetPicks.push(pick);
      }
    }

    return {
      active: true,
      platDone: platDone,
      platRemaining: 9 - platDone,
      tinOwnedQ: tinOwnedQ,
      tinTargetQ: tinTargetQ,
      tinRemainingQ: tinRemainingQ,
      currentGems: currentGems,
      claimingMode: claimingMode,
      tinCardTier: tinCardTier,
      bopCardTier: bopCardTier,
      bopCardMult: bopCardMult,
      spendLootbugs: spendLootbugs,
      lootbugBuys: econ.lootbugBuys,
      lootbugOptions: econ.lootbugOptions,
      cherryTarget: econ.cherryTarget,
      polyBombCards: econ.polyBombCards,
      d20MaxCharges: econ.d20MaxCharges,
      totalBombs: econ.totalBombs,
      otherBombs: econ.otherBombs,
      bombCapPerDay: econ.bombCapPerDay,
      gemReserve: gemReserve,
      tinBarsPerHr: tinBarsPerHr,
      tinBarsPerHrLabel: formatCompactNumber(tinBarsPerHr) + '/hr',
      tinPerAvgFloor: tinPerAvgFloor,
      bopPerHr: Math.round(bopPerHr),
      bopSupplyPerHr: Math.round(bopSupplyPerHr),
      maxAutoBopPerHr: Math.round(maxAutoBopPerHr),
      bopSaturated: bopSaturated,
      indirectBopPerHr: Math.round(indirectBopPerHr),
      appliedGoalBoosts: appliedGoalBoosts,
      tinGoalBoostPct: tinGoalBoostPct,
      uptime10xPct: econ.uptime10xPct,
      uptime2xSpeedPct: econ.uptime2xSpeedPct,
      etaHours: etaHours,
      etaLabel: formatHours(etaHours),
      freebieGemsPerDay: econ.freebieGemsPerDay,
      freeLbGemsPerDay: econ.freeLbGemsPerDay,
      gemBombGemsPerDay: econ.gemBombGemsPerDay,
      lb10xBombGemsPerDay: econ.lb10xBombGemsPerDay,
      fuelGemsPerDay: econ.fuelGemsPerDay,
      lbSpendOreDay: econ.lbSpendOreDay,
      lbSpendBombDay: econ.lbSpendBombDay,
      lootbugSpendPerDay: econ.lootbugSpendPerDay,
      netGemsPerDay: econ.netGemsPerDay,
      netGemsEarned: Math.round(netGemsEarned),
      spendableNow: spendableNow,
      reserveRebuildHours: Number.isFinite(reserveRebuildHours) ? Math.round(reserveRebuildHours * 10) / 10 : null,
      stopSpendingLabel: stopSpendingLabel,
      bankFillLabel: econ.bankFillLabel,
      affordablePicks: affordablePicks,
      overBudgetPicks: overBudgetPicks
    };
  }

  function buildGemRecommendation(ctx, catalog, stargazing) {
    var steps = (catalog && Array.isArray(catalog.gemPriority)) ? catalog.gemPriority.slice() : [];
    steps.sort(function (a, b) { return toNum(a.order, 0) - toNum(b.order, 0); });

    var doneCount = 0;
    var uncompleted = [];
    var cardGildChecklist = [];
    for (var i = 0; i < steps.length; i++) {
      var curStep = steps[i];
      var done = isGemStepCompleted(curStep, ctx);
      if (done) {
        doneCount++;
      } else {
        uncompleted.push(curStep);
      }
      if (curStep.category === 'Cards' && toNum(curStep.minObelisk, 0) <= ctx.obeliskLevel) {
        cardGildChecklist.push({
          id: curStep.id,
          title: curStep.title,
          costDisplay: resolveGemStepCost(curStep, ctx.skillPointsOwned).costDisplay,
          tier: curStep.tier || '',
          reason: curStep.reason || '',
          owned: done,
          deferredNote: done ? null : getGemStepRequirementNote(curStep, ctx, catalog)
        });
      }
    }

    var isW3Unlocked = ctx.obeliskLevel >= 42 || ctx.world >= 3;
    var w3DipEligible = [];
    var coreEligible = [];
    var optionalEligible = [];
    var deferredSteps = [];
    var future = [];
    for (var j = 0; j < uncompleted.length; j++) {
      var st = uncompleted[j];
      var isQuickDip = Boolean(st.w3QuickDip);
      var minObOk = ctx.obeliskLevel >= toNum(st.minObelisk, 0);
      var minWorldOk = ctx.world >= toNum(st.minWorld, 1);
      if (minWorldOk && (minObOk || (isQuickDip && isW3Unlocked))) {
        var reqNote = getGemStepRequirementNote(st, ctx, catalog);
        if (reqNote) {
          deferredSteps.push({
            id: st.id,
            title: st.title,
            cost: resolveGemStepCost(st, ctx.skillPointsOwned).costDisplay,
            note: reqNote
          });
        } else if (isW3Unlocked && isQuickDip) {
          w3DipEligible.push(st);
        } else if (st.optional) {
          optionalEligible.push(st);
        } else {
          coreEligible.push(st);
        }
      } else {
        future.push(st);
      }
    }

    var hasVeinData = hasVeinResearchData(ctx) && ctx.obeliskLevel >= 19;
    var veinsListCat = (catalog && catalog.stargazing && Array.isArray(catalog.stargazing.veins))
      ? catalog.stargazing.veins
      : [];
    var veinResearchedNow = hasVeinData ? getVeinResearchedCount(ctx, catalog) : 0;
    var emittedVeinSet = new Set();

    function buildVeinStepsUpTo(maxIdx, opts, seenSet) {
      if (!hasVeinData) return [];
      var out = [];
      for (var vi = veinResearchedNow; vi <= maxIdx && vi < veinsListCat.length; vi++) {
        var v = veinsListCat[vi];
        if (!v || seenSet.has(v.index) || toNum(v.world, 1) > ctx.world) continue;
        seenSet.add(v.index);
        out.push({
          id: 'research-vein-' + v.index,
          title: 'Research ' + v.name + ' (Construct)',
          costDisplay: v.unlockCost || 'Veins / Ore',
          tier: (opts && opts.tier) || 'Vein Research',
          category: 'Veins',
          isVeinResearch: true,
          veinIndex: v.index,
          veinName: v.name,
          targetResearchedCount: v.index + 1,
          w3QuickDip: Boolean(opts && opts.w3QuickDip),
          focusW3: Boolean(opts && opts.focusW3),
          optional: false,
          minObelisk: 19,
          reason: (opts && opts.reason) || ('Unlock ' + v.name + ' in Construct Research.'),
          sourceUrl: 'https://shminer.miraheze.org/wiki/Construct#Veins'
        });
      }
      return out;
    }

    function expandMilestoneVeins(step, list) {
      if (!hasVeinData || !step) return;
      if (step.id === 't2-stone-veins') {
        emittedVeinSet.add(0);
      } else if (step.id === 't2-world-2') {
        buildVeinStepsUpTo(2, {
          tier: step.tier,
          reason: 'Needed for World 2 Monument (2k Stone/Magma/Virtual Veins).'
        }, emittedVeinSet).forEach(function (vs) { list.push(vs); });
      } else if (step.id === 't4-world-3') {
        buildVeinStepsUpTo(10, {
          tier: step.tier,
          w3QuickDip: isW3Unlocked,
          reason: 'Needed for World 3 Construct (750k Valley/Jungle/Volcano Veins).'
        }, emittedVeinSet).forEach(function (vs) { list.push(vs); });
      } else if (step.id === 't4-orion-star' && ctx.world >= 3) {
        buildVeinStepsUpTo(11, {
          tier: step.tier,
          w3QuickDip: isW3Unlocked,
          reason: 'Needed for W3 Quick Dip (63,663 Jurassic Veins → Telescope Lv 14 → Orion Star).'
        }, emittedVeinSet).forEach(function (vs) { list.push(vs); });
      } else if (step.id === 't4-defeat-ob42' && !isW3Unlocked && ctx.world >= 2) {
        buildVeinStepsUpTo(10, {
          tier: step.tier,
          focusW3: true,
          reason: 'Needed for World 3 Construct (750k Valley/Jungle/Volcano Veins) — unlock before OB 42.'
        }, emittedVeinSet).forEach(function (vs) { list.push(vs); });
      } else if (step.id === 't5-w3-statues' && ctx.world >= 3) {
        buildVeinStepsUpTo(15, {
          tier: step.tier,
          reason: 'Needed for World 3 Statues & World 4 Monument prep.'
        }, emittedVeinSet).forEach(function (vs) { list.push(vs); });
      }
    }

    var w3DipWithVeins = [];
    for (var wd = 0; wd < w3DipEligible.length; wd++) {
      expandMilestoneVeins(w3DipEligible[wd], w3DipWithVeins);
      w3DipWithVeins.push(w3DipEligible[wd]);
    }

    var sgVeinSteps = [];
    var sgOutstanding = (hasVeinData && stargazing && stargazing.veinUpgrades && Array.isArray(stargazing.veinUpgrades.outstandingNeededVeins))
      ? stargazing.veinUpgrades.outstandingNeededVeins
      : [];
    for (var ov = 0; ov < sgOutstanding.length; ov++) {
      var oEntry = sgOutstanding[ov];
      // Only promote veins up through Jurassic (index 11, W3 Quick Dip) as top-priority Gem blockers.
      if (!oEntry || oEntry.index > 11 || emittedVeinSet.has(oEntry.index)) continue;
      buildVeinStepsUpTo(oEntry.index, {
        tier: 'Stargazing Blocker',
        reason: 'Needed before ' + oEntry.neededFor + ' in Stargazing.'
      }, emittedVeinSet).forEach(function (vs) { sgVeinSteps.push(vs); });
    }

    var coreWithVeins = sgVeinSteps.slice();
    for (var ce = 0; ce < coreEligible.length; ce++) {
      expandMilestoneVeins(coreEligible[ce], coreWithVeins);
      coreWithVeins.push(coreEligible[ce]);
    }

    var w3QuickDipActive = w3DipWithVeins.length > 0;
    var orderedEligible = w3DipWithVeins.concat(coreWithVeins, optionalEligible);
    var priorityBanner = null;
    if (w3QuickDipActive) {
      priorityBanner = 'OB 42+ / World 3 unlocked — skipped briefly to W3 Quick Dip (Build W3 Construct → Jurassic Veins → Telescope Lv 14 → Orion Star). Unfinished OB 37–42 steps will resume automatically afterward.';
    } else if (ctx.obeliskLevel >= 35 && !isW3Unlocked) {
      priorityBanner = "Focusing on W3 Unlock Path (OB 42) — prioritizing Polychrome Power, Gem-Gain Sprint & OB 42 push ahead of optional quests and the 'Gild All Remaining' grind.";
    }

    var codesCatalog = (catalog && catalog.codes) ? catalog.codes : null;
    var codesEntries = (codesCatalog && Array.isArray(codesCatalog.entries)) ? codesCatalog.entries : [];
    var codesAvailable = [];
    var codesUpcoming = [];
    var codesFounder = [];
    var codesRedeemedCount = 0;
    for (var ci = 0; ci < codesEntries.length; ci++) {
      var ceObj = codesEntries[ci];
      var toggleId = ceObj.stepId || ('redeem-code-' + ceObj.id);
      var redeemed = Boolean(ctx.checkedSet.has(toggleId) || hasManualFlag(ctx.manualState, 'ownedGems', toggleId));
      var cItem = {
        id: ceObj.id,
        code: ceObj.code,
        toggleId: toggleId,
        reward: ceObj.reward,
        minObelisk: toNum(ceObj.minObelisk, 0),
        minWorld: toNum(ceObj.minWorld, 1),
        requiresLabel: ceObj.requiresLabel || 'OB 0+',
        cloudSave: Boolean(ceObj.cloudSave),
        founder: Boolean(ceObj.founder),
        redeemed: redeemed
      };
      if (cItem.founder) {
        codesFounder.push(cItem);
      } else if (ctx.obeliskLevel >= cItem.minObelisk && ctx.world >= cItem.minWorld) {
        if (redeemed) codesRedeemedCount++;
        codesAvailable.push(cItem);
      } else {
        codesUpcoming.push(cItem);
      }
    }
    codesAvailable.sort(function (a, b) {
      if (a.redeemed !== b.redeemed) return a.redeemed ? 1 : -1;
      if (b.minObelisk !== a.minObelisk) return b.minObelisk - a.minObelisk;
      return 0;
    });
    var codesSummary = {
      available: codesAvailable,
      upcoming: codesUpcoming,
      founder: codesFounder,
      redeemedCount: codesRedeemedCount,
      totalAvailable: codesAvailable.length,
      unredeemedCount: Math.max(0, codesAvailable.length - codesRedeemedCount),
      sourceUrl: (codesCatalog && codesCatalog.sourceUrl) || 'https://shminer.miraheze.org/wiki/Codes'
    };

    var miscCatalog = catalog && catalog.miscCardsCatalog;
    var ownedGems = (ctx.manualState && ctx.manualState.ownedGems) || {};
    var miscList = (miscCatalog && Array.isArray(miscCatalog.cards)) ? miscCatalog.cards : [];
    var miscGildCost = toNum(miscCatalog && miscCatalog.gildGemCost, 1500);
    var miscObtainAvail = [];
    var miscObtainUpcoming = [];
    var miscGildHighAvail = [];
    var miscGildPolyAvail = [];
    var miscGildUpcoming = [];
    var miscGildGemIncomeMeta = {
      'store':          { rank: 1,  tag: 'Direct Gems',   note: 'Shortens Freebie cooldown (-2s/tier) → more Freebie Gems & chests/hr' },
      'relic':          { rank: 2,  tag: 'Relic / Gems',  note: 'Extra Relic Chest chance (+1%/tier) from Freebies' },
      'code':           { rank: 3,  tag: 'Item Uptime',   note: 'Longer Gem-bought & Freebie item buffs (Ice Cream, Totem, Starfruit)' },
      'buns':           { rank: 4,  tag: 'Pet Quests',    note: 'Speeds up Pet Quests (incl. Whale Gem Bomb & LB Bank)' },
      'pet-pet':        { rank: 5,  tag: 'Pet Levels',    note: 'Faster pet levels (Duck/Whale LB & gem bonuses)' },
      'tellacon':       { rank: 6,  tag: 'Indirect',      note: 'Vein income → faster Stargazing/Statue milestones' },
      'bone':           { rank: 7,  tag: 'Indirect',      note: 'Bomb damage → slightly faster clears' },
      'floor-73':       { rank: 8,  tag: 'No Direct Gem', note: 'Golden Floor Multi only' },
      'lute':           { rank: 9,  tag: 'No Direct Gem', note: 'Rainbow Floor Multi only' },
      'alex':           { rank: 10, tag: 'No Direct Gem', note: 'Pickaxe Damage only' },
      'tap-tap':        { rank: 11, tag: 'No Direct Gem', note: 'Fishing income only' },
      'fishing-rod':    { rank: 12, tag: 'No Direct Gem', note: 'Fishing rod power only' },
      'cookie-clicker': { rank: 13, tag: 'No Direct Gem', note: 'Wizard loot only' },
      'frozenara':      { rank: 21, tag: 'No Direct Gem', note: 'Contracts only (cheap Poly count)' },
      'yummy-pizza':    { rank: 22, tag: 'No Direct Gem', note: 'All Floor Multi only (cheap Poly count)' },
      'miner-name':     { rank: 23, tag: 'No Direct Gem', note: 'EXP gain only (cheap Poly count)' },
      'celios-hat':     { rank: 24, tag: 'No Direct Gem', note: 'Prestige gain only (cheap Poly count)' },
      'julk':           { rank: 25, tag: 'No Direct Gem', note: 'Ore sell price only (cheap Poly count)' },
      'vydn':           { rank: 99, tag: 'No Direct Gem', note: 'Coal capacity only (skip gilding)' }
    };
    var miscObtainedCount = 0;
    var miscGildedHighCount = 0;
    var miscGildedPolyCount = 0;
    var fishUpgsForMisc = ctx.statsLower ? toArray(ctx.statsLower.fishing_upgrades_array) : null;
    var hasDock2 = fishUpgsForMisc ? toNum(fishUpgsForMisc[2], 0) >= 1 : (ctx.obeliskLevel >= 39);
    for (var mci = 0; mci < miscList.length; mci++) {
      var mc = miscList[mci];
      var mcMinOb = toNum(mc.minObelisk, 15);
      var mcMinW = toNum(mc.minWorld, 1);
      var mcUnlocked = (ctx.obeliskLevel >= mcMinOb) && (ctx.world >= mcMinW);
      if (mc.id === 'fishing-rod' && !hasDock2) mcUnlocked = false;
      var obtainToggleId = 'misc-obtain-' + mc.id;
      var gildToggleId = 'misc-gild-' + mc.id;
      var mcObtained = Boolean(
        ownedGems[obtainToggleId] ||
        (mc.id === 'code' && (ownedGems['code-ob15-misc-card'] || ctx.checkedSet.has('code-ob15-misc-card')))
      );
      var mcGilded = Boolean(
        ownedGems[gildToggleId] ||
        (mc.id === 'store' && (ownedGems['gild-store-misc-card'] || ctx.checkedSet.has('gild-store-misc-card'))) ||
        (mc.id === 'relic' && (ownedGems['gild-relic-misc-card'] || ctx.checkedSet.has('gild-relic-misc-card')))
      );
      var mcGemMeta = miscGildGemIncomeMeta[mc.id] || { rank: 50, tag: '', note: '' };
      var mcRow = {
        id: mc.id,
        name: mc.name,
        minObelisk: mcMinOb,
        minWorld: mcMinW,
        requiresLabel: mc.requiresLabel || ('OB ' + mcMinOb),
        howToObtain: mc.howToObtain || '',
        stdOdds: mc.stdOdds || '',
        polyOdds: mc.polyOdds || '',
        effectStandard: mc.effectStandard || '',
        effectGilded: mc.effectGilded || '',
        effectPoly: mc.effectPoly || '',
        gildGemCost: toNum(mc.gildGemCost, miscGildCost),
        gildTier: mc.gildTier || 'skip',
        gemIncomeRank: mcGemMeta.rank,
        gemIncomeTag: mcGemMeta.tag,
        gemIncomeNote: mcGemMeta.note,
        obtainToggleId: obtainToggleId,
        gildToggleId: gildToggleId,
        obtained: mcObtained,
        gilded: mcGilded,
        unlocked: mcUnlocked
      };
      if (mcUnlocked) {
        miscObtainAvail.push(mcRow);
        if (mcObtained) miscObtainedCount++;
        if (mc.gildTier === 'high') {
          miscGildHighAvail.push(mcRow);
          if (mcGilded) miscGildedHighCount++;
        } else if (mc.gildTier === 'poly_count') {
          miscGildPolyAvail.push(mcRow);
          if (mcGilded) miscGildedPolyCount++;
        }
      } else {
        miscObtainUpcoming.push(mcRow);
        if (mc.gildTier !== 'skip') miscGildUpcoming.push(mcRow);
      }
    }
    var sortMisc = function (doneKey) {
      return function (a, b) {
        if (Boolean(a[doneKey]) !== Boolean(b[doneKey])) return a[doneKey] ? 1 : -1;
        if (a.minWorld !== b.minWorld) return a.minWorld - b.minWorld;
        return a.minObelisk - b.minObelisk;
      };
    };
    var sortMiscByGemIncome = function (a, b) {
      if (Boolean(a.gilded) !== Boolean(b.gilded)) return a.gilded ? 1 : -1;
      if (a.gemIncomeRank !== b.gemIncomeRank) return a.gemIncomeRank - b.gemIncomeRank;
      if (a.minWorld !== b.minWorld) return a.minWorld - b.minWorld;
      return a.minObelisk - b.minObelisk;
    };
    miscObtainAvail.sort(sortMisc('obtained'));
    miscGildHighAvail.sort(sortMiscByGemIncome);
    miscGildPolyAvail.sort(sortMiscByGemIncome);
    var ungildedHighCount = Math.max(0, miscGildHighAvail.length - miscGildedHighCount);
    var ungildedPolyCount = Math.max(0, miscGildPolyAvail.length - miscGildedPolyCount);
    var miscCardsSummary = {
      obtainAvailable: miscObtainAvail,
      obtainUpcoming: miscObtainUpcoming,
      gildHighAvailable: miscGildHighAvail,
      gildPolyCountAvailable: miscGildPolyAvail,
      gildUpcoming: miscGildUpcoming,
      obtainedCount: miscObtainedCount,
      totalObtainAvailable: miscObtainAvail.length,
      unobtainedCount: Math.max(0, miscObtainAvail.length - miscObtainedCount),
      gildedHighCount: miscGildedHighCount,
      ungildedHighCount: ungildedHighCount,
      totalGildHighAvailable: miscGildHighAvail.length,
      gildedPolyCount: miscGildedPolyCount,
      ungildedPolyCount: ungildedPolyCount,
      totalGildPolyAvailable: miscGildPolyAvail.length,
      remainingHighGems: ungildedHighCount * miscGildCost,
      polyUnlocked: ctx.obeliskLevel >= 26 || Boolean(ownedGems['t3-skill-poly-cards']),
      sourceUrl: (miscCatalog && miscCatalog.sourceUrl) || 'https://shminer.miraheze.org/wiki/Cards'
    };

    var nextStep = orderedEligible.length > 0 ? orderedEligible[0] : (future.length > 0 ? future[0] : null);

    var fishCardsArr = ctx.statsLower ? toArray(ctx.statsLower.fishing_regular_card_array) : null;
    var fishCardsGilded = 0;
    var fishCardsTotal = 0;
    if (fishCardsArr && fishCardsArr.length > 0) {
      fishCardsTotal = fishCardsArr.length;
      for (var fci = 0; fci < fishCardsArr.length; fci++) {
        if (toNum(fishCardsArr[fci], 0) >= 2) fishCardsGilded++;
      }
    }
    var remainingCatDefs = [
      { id: 'ore-bar', name: 'Ore & Bar Cards (W1 → W2 → W3)', costLabel: '50–1.25M ea', minWorld: 1, reason: 'Feeds crafting, bars, and contract requirements across worlds.' },
      { id: 'bomb', name: 'Bomb Cards (Remaining)', costLabel: '100–400 ea', minWorld: 1, reason: 'Speeds up bomb cycles & clears (after Cherry/Battery/D20/Gem).' },
      { id: 'drone', name: 'Drone Cards (Remaining)', costLabel: '1k–250k ea', minWorld: 1, reason: 'Boosts Void, Chain, Elixir, Veinseeker & Frogger uptime/yield.' },
      { id: 'vein', name: 'Vein Cards', costLabel: '500–2.5M ea', minWorld: 1, reason: 'Directly accelerates Stargazing & Construct Statue/Monument goals.' },
      { id: 'star', name: 'Star Cards', costLabel: '1k–2.5M ea', minWorld: 1, reason: 'Improves star clear speed, SS income, and passive star bonuses (1k base, late stars scale up).' },
      { id: 'pet', name: 'Pet Cards (Remaining)', costLabel: '750–125k ea', minWorld: 1, reason: 'Boosts pet levels & quest rewards (after Whale/Duck/Penguin).' },
      {
        id: 'fishing',
        name: 'Fishing Cards (W3 / Active Dock First)',
        costLabel: '1k–11.75k ea',
        minWorld: 1,
        progressLabel: fishCardsTotal > 0 ? (fishCardsGilded + '/' + fishCardsTotal + ' gilded') : null,
        reason: '2x Fish/hr per gilded card (4x+ poly); Legendary Fish cost 30k–330k ea.'
      },
      { id: 'arch', name: 'Archaeology Cards (Remaining)', costLabel: '1k–4.375k ea', minWorld: 1, reason: 'Skip Dirt cards; gild non-Dirt tiers for fragment & XP gains.' },
      { id: 'w4', name: 'World 4 Category Cards', costLabel: 'Varies (high)', minWorld: 4, reason: 'Defer until World 4 Monument is built (OB 64).' }
    ];
    var remainingCatRows = [];
    var remainingCatDone = 0;
    for (var rci = 0; rci < remainingCatDefs.length; rci++) {
      var rcDef = remainingCatDefs[rci];
      var rcToggleId = 'cat-gild-' + rcDef.id;
      var rcUnlocked = ctx.world >= rcDef.minWorld;
      var rcDone = Boolean(ownedGems[rcToggleId] || (rcDef.id === 'fishing' && fishCardsTotal > 0 && fishCardsGilded >= fishCardsTotal));
      if (rcDone) remainingCatDone++;
      remainingCatRows.push({
        order: rci + 1,
        id: rcDef.id,
        toggleId: rcToggleId,
        name: rcDef.name,
        costLabel: rcDef.costLabel,
        progressLabel: rcDef.progressLabel || null,
        reason: rcDef.reason,
        unlocked: rcUnlocked,
        done: rcDone
      });
    }
    var remainingCardGildsSummary = {
      isActiveStep: Boolean(nextStep && nextStep.id === 'gild-remaining-all-cards'),
      doneCount: remainingCatDone,
      totalCount: remainingCatRows.length,
      rows: remainingCatRows
    };
    var orderedQueue = orderedEligible.concat(future).slice(0, 20).map(function (st) {
      return {
        id: st.id,
        title: st.title,
        cost: resolveGemStepCost(st, ctx.skillPointsOwned).costDisplay,
        tier: st.tier,
        category: st.category || '',
        isCardGild: st.category === 'Cards',
        isCodeUnlock: Boolean(st.isCodeUnlock || st.category === 'Codes'),
        code: st.code || null,
        isVeinResearch: Boolean(st.isVeinResearch),
        veinIndex: st.isVeinResearch ? st.veinIndex : null,
        veinName: st.isVeinResearch ? st.veinName : null,
        targetResearchedCount: st.isVeinResearch ? st.targetResearchedCount : null,
        w3QuickDip: Boolean(st.w3QuickDip),
        focusW3: Boolean(st.focusW3) && !isW3Unlocked,
        optional: Boolean(st.optional),
        manualToggleId: st.id,
        minObelisk: toNum(st.minObelisk, 0),
        reason: st.reason || ''
      };
    });

    var gemEcon = buildGemEconomy(ctx, catalog, steps);
    var platStratBudget = buildPlatStratBudget(ctx, catalog, steps, gemEcon);

    var nextCostResolved = nextStep ? resolveGemStepCost(nextStep, ctx.skillPointsOwned) : null;
    var nextStepCostGems = nextCostResolved ? toNum(nextCostResolved.costGems, 0) : 0;
    var nextStepGemsNeeded = nextStepCostGems > 0 ? Math.max(0, nextStepCostGems - gemEcon.currentGems) : 0;
    var nextStepEtaLabel = nextStepCostGems <= 0
      ? null
      : (nextStepGemsNeeded === 0
        ? 'Ready now'
        : (gemEcon.netGemsPerDay > 0 ? formatHours((nextStepGemsNeeded / gemEcon.netGemsPerDay) * 24) : '—'));

    var gemIncome = Object.assign({}, gemEcon, {
      nextStepCostGems: nextStepCostGems,
      nextStepGemsNeeded: nextStepGemsNeeded,
      nextStepEtaLabel: nextStepEtaLabel
    });
    delete gemIncome._internal;

    if (!nextStep) {
      return {
        unlocked: true,
        unlockObelisk: 0,
        nextAction: 'All tracked Gem Spending Guide milestones complete',
        cost: '0 Gems',
        reason: 'Save Gems for Lootbug buffs (10x Bomb Recharge, Relic Chests, Arch Seconds, Fishing Ticks) and Divine Chest rerolls.',
        currentStatus: doneCount + ' / ' + steps.length + ' steps completed',
        queue: [],
        deferredSteps: deferredSteps.slice(0, 3),
        cardGildChecklist: cardGildChecklist,
        gemIncome: gemIncome,
        platStratBudget: platStratBudget,
        codesSummary: codesSummary,
        miscCardsSummary: miscCardsSummary,
        remainingCardGildsSummary: remainingCardGildsSummary,
        w3QuickDipActive: false,
        priorityBanner: null,
        nextVeinResearch: null,
        nextIsCode: false,
        nextCode: null,
        manualToggleId: null,
        sourceUrl: 'https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide'
      };
    }

    var obNote = '';
    if (toNum(nextStep.minWorld, 1) > ctx.world) {
      obNote = ' (Requires World ' + nextStep.minWorld + ' Monument)';
    } else if (toNum(nextStep.minObelisk, 0) > ctx.obeliskLevel && !(nextStep.w3QuickDip && isW3Unlocked)) {
      obNote = ' (Unlocks at OB ' + nextStep.minObelisk + ')';
    }

    return {
      unlocked: true,
      unlockObelisk: 0,
      nextAction: nextStep.title,
      cost: resolveGemStepCost(nextStep, ctx.skillPointsOwned).costDisplay,
      reason: (nextStep.reason || 'Follows the Wiki Gem Spending Guide priority.') + obNote,
      currentStatus: doneCount + ' / ' + steps.length + ' steps completed (OB ' + ctx.obeliskLevel + ')',
      queue: orderedQueue,
      deferredSteps: deferredSteps.slice(0, 3),
      cardGildChecklist: cardGildChecklist,
      gemIncome: gemIncome,
      platStratBudget: platStratBudget,
      codesSummary: codesSummary,
      miscCardsSummary: miscCardsSummary,
      remainingCardGildsSummary: remainingCardGildsSummary,
      w3QuickDipActive: w3QuickDipActive,
      priorityBanner: priorityBanner,
      nextVeinResearch: nextStep.isVeinResearch
        ? {
            id: nextStep.id,
            veinIndex: nextStep.veinIndex,
            veinName: nextStep.veinName,
            targetResearchedCount: nextStep.targetResearchedCount
          }
        : null,
      nextIsCode: Boolean(nextStep.isCodeUnlock || nextStep.category === 'Codes'),
      nextCode: nextStep.code || null,
      manualToggleId: nextStep.id,
      externalTools: [
        { label: 'Transmuter vs BoP ↗', url: 'https://tabatkins.com/obelisk/transmuter/' },
        { label: 'Cherry Calc ↗', url: 'https://tabatkins.com/obelisk/cherry/' }
      ],
      sourceUrl: nextStep.sourceUrl || 'https://shminer.miraheze.org/wiki/Guides/Gem_Spending_Guide'
    };
  }

  /* ------------------------------------------------------------------------ */
  /* Domain 2: Skill-Tree Prerequisite Tracer                                  */
  /* ------------------------------------------------------------------------ */

  function getNodeSpCost(spCost, currentLevel) {
    var idx = Math.max(0, toNum(currentLevel, 0));
    return Array.isArray(spCost)
      ? toNum(spCost[Math.min(idx, spCost.length - 1)], 0)
      : toNum(spCost, 0);
  }

  function calcSkillGemCost(spCost, currentLevel, spOwned, gemPerSp) {
    var rate = toNum(gemPerSp, SP_TO_GEMS);
    var totalSp = getNodeSpCost(spCost, currentLevel);
    var owned = Math.max(0, Math.floor(toNum(spOwned, 0)));
    var spUsed = Math.min(totalSp, owned);
    var spNeeded = Math.max(0, totalSp - spUsed);
    return {
      totalSp: totalSp,
      spOwnedUsed: spUsed,
      spNeeded: spNeeded,
      totalGems: totalSp * rate,
      gemsNeeded: spNeeded * rate
    };
  }

  function formatSpCost(spCost, currentLevel, spOwned, gemPerSp) {
    var c = calcSkillGemCost(spCost, currentLevel, spOwned, gemPerSp);
    if (c.totalSp <= 0) return '0 SP';
    if (c.spOwnedUsed <= 0) {
      return formatCompactNumber(c.totalSp) + ' SP (~' + formatCompactNumber(c.totalGems) + ' Gems)';
    }
    if (c.spNeeded === 0) {
      return formatCompactNumber(c.totalSp) + ' SP (0 Gems — SP ready!)';
    }
    return formatCompactNumber(c.totalSp) + ' SP (' + formatCompactNumber(c.spNeeded) + ' SP left ≈ ' + formatCompactNumber(c.gemsNeeded) + ' Gems)';
  }

  function resolveGemStepCost(step, spOwned) {
    var baseGems = toNum(step && step.costGems, 0);
    var isSkillStep = step && (step.category === 'Skill' || (step.check && step.check.type === 'skill_owned'));
    var owned = Math.max(0, Math.floor(toNum(spOwned, 0)));
    if (isSkillStep && baseGems > 0 && owned > 0) {
      var credit = Math.min(baseGems, owned * SP_TO_GEMS);
      var netGems = Math.max(0, baseGems - credit);
      var estSp = Math.round(baseGems / SP_TO_GEMS);
      var usedSp = Math.min(estSp, owned);
      return {
        costGems: netGems,
        spCovered: netGems === 0,
        costDisplay: netGems === 0
          ? ('0 Gems (' + formatCompactNumber(estSp) + ' SP owned!)')
          : (formatCompactNumber(netGems) + ' Gems (after ' + formatCompactNumber(usedSp) + ' SP)')
      };
    }
    return {
      costGems: baseGems,
      spCovered: false,
      costDisplay: (step && step.costDisplay) || (baseGems ? formatCompactNumber(baseGems) + ' Gems' : 'Varies')
    };
  }

  function buildSkillTreeRecommendation(ctx, catalog) {
    var stCatalog = (catalog && catalog.skillTree) ? catalog.skillTree : {};
    var sourceUrl = stCatalog.sourceUrl || 'https://shminer.miraheze.org/wiki/Skill-Tree';
    var unlockObelisk = 4;

    if (ctx.obeliskLevel < unlockObelisk) {
      return {
        unlocked: false,
        unlockObelisk: unlockObelisk,
        nextAction: 'Reach Obelisk 4 to unlock Skill-Tree',
        currentLevel: 0,
        targetLevel: 1,
        targetGoal: null,
        pathToGoal: [],
        cost: 'OB 4',
        reason: 'Skill-Tree unlocks at Obelisk Level 4.',
        currentStatus: 'Locked (OB ' + ctx.obeliskLevel + ' / 4)',
        skillPointsOwned: ctx.skillPointsOwned || 0,
        nextSpCost: 0,
        nextSpNeeded: 0,
        nextGemsNeeded: 0,
        canAffordWithSp: false,
        queue: [],
        manualToggleId: null,
        sourceUrl: sourceUrl
      };
    }

    var nodes = Array.isArray(stCatalog.nodes) ? stCatalog.nodes : [];
    var recSteps = Array.isArray(stCatalog.recommendedSteps) ? stCatalog.recommendedSteps : null;
    var recOrder = Array.isArray(stCatalog.recommendedOrder) ? stCatalog.recommendedOrder : [];
    var byId = {};
    for (var i = 0; i < nodes.length; i++) {
      byId[nodes[i].id] = nodes[i];
    }

    var skillArr = ctx.statsLower ? toArray(ctx.statsLower.skill_tree_nodes_array) : [];

    function getNodeLevel(node) {
      if (!node) return 0;
      var exportLv = (ctx.statsLower && typeof node.index === 'number')
        ? toNum(skillArr[node.index], 0)
        : 0;
      var container = ctx.manualState && ctx.manualState.ownedSkills;
      if (container && typeof container === 'object' && !Array.isArray(container) && !(container instanceof Set)) {
        if (Object.prototype.hasOwnProperty.call(container, node.id)) {
          var rawManual = container[node.id];
          if (typeof rawManual === 'boolean') return rawManual ? 1 : 0;
          if (typeof rawManual === 'number' && Number.isFinite(rawManual)) {
            return Math.max(0, Math.floor(rawManual));
          }
        }
      } else if (hasManualFlag(ctx.manualState, 'ownedSkills', node.id)) {
        return Math.max(exportLv, 1);
      }
      return exportLv;
    }

    function isNodeOwned(node) {
      return getNodeLevel(node) > 0;
    }

    var ownedCount = 0;
    for (var c = 0; c < nodes.length; c++) {
      if (isNodeOwned(nodes[c])) ownedCount++;
    }

    // Build ordered list of uncompleted goals: recommendedSteps (multi-level aware) or recommendedOrder, then remaining nodes
    var unownedGoals = [];
    var seenGoalIds = new Set();
    if (recSteps && recSteps.length > 0) {
      for (var s = 0; s < recSteps.length; s++) {
        var step = recSteps[s];
        var stepId = typeof step === 'string' ? step : (step && step.id);
        var stepTarget = typeof step === 'string' ? 1 : toNum(step && step.targetLevel, 1);
        var stepNode = stepId ? byId[stepId] : null;
        if (!stepNode) continue;
        seenGoalIds.add(stepNode.id);
        var curLv = getNodeLevel(stepNode);
        if (curLv < stepTarget) {
          unownedGoals.push({
            node: stepNode,
            currentLevel: curLv,
            targetLevel: stepTarget,
            note: (step && step.note) || ''
          });
        }
      }
    } else {
      for (var r = 0; r < recOrder.length; r++) {
        var recNode = byId[recOrder[r]];
        if (recNode) {
          seenGoalIds.add(recNode.id);
          if (!isNodeOwned(recNode)) {
            unownedGoals.push({ node: recNode, currentLevel: 0, targetLevel: 1, note: '' });
          }
        }
      }
    }

    var remaining = nodes.filter(function (n) { return !isNodeOwned(n) && !seenGoalIds.has(n.id); });
    remaining.sort(function (a, b) { return toNum(a.priorityRank, 999) - toNum(b.priorityRank, 999); });
    for (var rem = 0; rem < remaining.length; rem++) {
      unownedGoals.push({ node: remaining[rem], currentLevel: 0, targetLevel: 1, note: '' });
    }

    // Pick first uncompleted goal whose minObelisk <= ob (fallback to first uncompleted if ahead)
    var targetGoalEntry = null;
    for (var g = 0; g < unownedGoals.length; g++) {
      if (toNum(unownedGoals[g].node.minObelisk, 4) <= ctx.obeliskLevel) {
        targetGoalEntry = unownedGoals[g];
        break;
      }
    }
    if (!targetGoalEntry && unownedGoals.length > 0) {
      targetGoalEntry = unownedGoals[0];
    }

    if (!targetGoalEntry) {
      return {
        unlocked: true,
        unlockObelisk: unlockObelisk,
        nextAction: 'All tracked Skill-Tree nodes owned',
        currentLevel: 0,
        targetLevel: 0,
        targetGoal: null,
        pathToGoal: [],
        cost: '0 SP',
        reason: 'Every Skill-Tree node in the catalog is unlocked.',
        currentStatus: ownedCount + ' / ' + nodes.length + ' skills owned',
        skillPointsOwned: ctx.skillPointsOwned || 0,
        nextSpCost: 0,
        nextSpNeeded: 0,
        nextGemsNeeded: 0,
        canAffordWithSp: false,
        queue: [],
        manualToggleId: null,
        sourceUrl: sourceUrl
      };
    }

    var targetGoalNode = targetGoalEntry.node;

    // Trace unowned prerequisites in topological order (prereqs before dependents)
    var pathNodes = [];
    var visited = new Set();
    function tracePrereqs(node) {
      if (!node || visited.has(node.id)) return;
      if (node.id !== targetGoalNode.id && isNodeOwned(node)) return;
      visited.add(node.id);
      var prereqs = Array.isArray(node.prereqs) ? node.prereqs : [];
      for (var p = 0; p < prereqs.length; p++) {
        var prereqNode = byId[prereqs[p]];
        if (prereqNode && !isNodeOwned(prereqNode)) {
          tracePrereqs(prereqNode);
        }
      }
      pathNodes.push(node);
    }
    tracePrereqs(targetGoalNode);

    // Find the first node in pathNodes whose prerequisites are ALL/OR satisfied (immediately purchasable!)
    var nextBuyableNode = null;
    for (var k = 0; k < pathNodes.length; k++) {
      var candidate = pathNodes[k];
      var prereqs = Array.isArray(candidate.prereqs) ? candidate.prereqs : [];
      var allPrereqsOwned = prereqs.length === 0;
      if (!allPrereqsOwned) {
        var anyOwned = false;
        for (var p2 = 0; p2 < prereqs.length; p2++) {
          if (isNodeOwned(byId[prereqs[p2]])) {
            anyOwned = true;
            break;
          }
        }
        allPrereqsOwned = anyOwned;
      }
      if (allPrereqsOwned) {
        nextBuyableNode = candidate;
        break;
      }
    }
    if (!nextBuyableNode) {
      nextBuyableNode = pathNodes[0] || targetGoalNode;
    }

    var isPrereqStep = nextBuyableNode.id !== targetGoalNode.id;
    var nextCurLv = isPrereqStep ? getNodeLevel(nextBuyableNode) : targetGoalEntry.currentLevel;
    var nextTargetLv = isPrereqStep ? 1 : targetGoalEntry.targetLevel;

    var spOwned = Math.max(0, Math.floor(toNum(ctx.skillPointsOwned, 0)));
    var remSp = spOwned;
    var pathToGoal = pathNodes.map(function (n) {
      var nLv = getNodeLevel(n);
      var display = formatSpCost(n.spCost, nLv, remSp);
      remSp = Math.max(0, remSp - getNodeSpCost(n.spCost, nLv));
      return {
        id: n.id,
        index: n.index,
        name: n.name,
        currentLevel: nLv,
        targetLevel: n.id === targetGoalNode.id ? targetGoalEntry.targetLevel : 1,
        spCost: n.spCost,
        costDisplay: display,
        minObelisk: toNum(n.minObelisk, 4)
      };
    });

    var reasonText = isPrereqStep
      ? 'Immediate prerequisite on the path to ' + targetGoalNode.name + '. ' + (targetGoalNode.reason || targetGoalNode.effect || '')
      : (targetGoalEntry.note || targetGoalNode.reason || targetGoalNode.effect || 'Recommended next Skill-Tree node.');

    if (toNum(nextBuyableNode.minObelisk, 4) > ctx.obeliskLevel) {
      reasonText += ' (Requires OB ' + nextBuyableNode.minObelisk + ')';
    }

    var queue = unownedGoals.slice(0, 5).map(function (entry) {
      var n = entry.node;
      var lvTag = entry.targetLevel > 1 || entry.currentLevel > 0
        ? ' (Lv ' + entry.currentLevel + ' → ' + entry.targetLevel + ')'
        : '';
      return {
        id: n.id,
        name: n.name + lvTag,
        currentLevel: entry.currentLevel,
        targetLevel: entry.targetLevel,
        cost: formatSpCost(n.spCost, entry.currentLevel, spOwned),
        minObelisk: toNum(n.minObelisk, 4),
        reason: entry.note || n.reason || n.effect || ''
      };
    });

    var nextCalc = calcSkillGemCost(nextBuyableNode.spCost, nextCurLv, spOwned);

    var rawSkillArr = ctx.rawStatsLower ? toArray(ctx.rawStatsLower.skill_tree_nodes_array) : [];
    var manualSkillsMap = (ctx.manualState && ctx.manualState.ownedSkills && typeof ctx.manualState.ownedSkills === 'object' && !Array.isArray(ctx.manualState.ownedSkills) && !(ctx.manualState.ownedSkills instanceof Set))
      ? ctx.manualState.ownedSkills
      : {};
    var nodesList = nodes.map(function (n) {
      var curLv = getNodeLevel(n);
      var expLv = (typeof n.index === 'number') ? toNum(rawSkillArr[n.index], 0) : 0;
      var hasOv = Object.prototype.hasOwnProperty.call(manualSkillsMap, n.id);
      return {
        id: n.id,
        index: n.index,
        name: n.name,
        tier: n.tier || '',
        spCost: toNum(n.spCost, 1),
        minObelisk: toNum(n.minObelisk, 4),
        effect: n.effect || '',
        currentLevel: curLv,
        exportLevel: expLv,
        hasOverride: hasOv
      };
    });

    return {
      unlocked: true,
      unlockObelisk: unlockObelisk,
      nextAction: nextBuyableNode.name,
      currentLevel: nextCurLv,
      targetLevel: nextTargetLv,
      targetGoal: targetGoalNode.name,
      pathToGoal: pathToGoal,
      cost: formatSpCost(nextBuyableNode.spCost, nextCurLv, spOwned),
      reason: reasonText,
      currentStatus: ownedCount + ' / ' + nodes.length + ' skills owned',
      skillPointsOwned: spOwned,
      nextSpCost: nextCalc.totalSp,
      nextSpNeeded: nextCalc.spNeeded,
      nextGemsNeeded: nextCalc.gemsNeeded,
      canAffordWithSp: nextCalc.totalSp > 0 && nextCalc.spNeeded === 0,
      queue: queue,
      manualToggleId: nextBuyableNode.id,
      nodesList: nodesList,
      sourceUrl: sourceUrl
    };
  }

  /* ------------------------------------------------------------------------ */
  /* Domain 3: Best Star Optimizer (Module:CostTable + Stars/Hour)             */
  /* ------------------------------------------------------------------------ */

  function computeStarNextCost(star, currentLevel) {
    if (currentLevel <= 0) {
      return toNum(star.unlockCost, 250);
    }
    var targetLevel = currentLevel + 1;
    if (Array.isArray(star.costTable) && star.costTable[targetLevel] !== undefined) {
      return toNum(star.costTable[targetLevel], 0);
    }
    var base = toNum(star.costBase, 150);
    var activeScaling = toNum(star.costGrowth, 1.25);
    var overrides = Array.isArray(star.costOverrides) ? star.costOverrides : [];
    var overrideMap = {};
    for (var i = 0; i < overrides.length; i++) {
      overrideMap[overrides[i].level] = overrides[i];
    }

    var raw = base;
    for (var lv = 2; lv <= targetLevel; lv++) {
      if (lv > 2) {
        raw = raw * activeScaling;
      }
      if (overrideMap[lv]) {
        if (typeof overrideMap[lv].cost === 'number') {
          raw = overrideMap[lv].cost;
        }
        if (typeof overrideMap[lv].scaling === 'number') {
          activeScaling = overrideMap[lv].scaling;
        }
      }
    }
    return star.costRounding === 'floor' ? Math.floor(raw) : Math.floor(raw + 0.5);
  }

  function getStarCapSuperStarSources(star, statsLower) {
    var ss = statsLower ? toArray(statsLower.stars_super_star_upgrades_array) : [];
    var sources = [
      {
        index: 5,
        id: 'star-level-caps',
        name: 'Star Level Caps',
        currentLevel: toNum(ss[5], 0),
        maxLevel: 2,
        perLevel: 1,
        label: 'Star Level Caps (' + toNum(ss[5], 0) + '/2, +1/lv)'
      }
    ];
    if (star.index === 0 || star.index === 2 || star.index === 3) {
      sources.push({
        index: 6,
        id: 'aries-gemini-cancer-cap',
        name: 'Aries, Gemini, Cancer Cap',
        currentLevel: toNum(ss[6], 0),
        maxLevel: 3,
        perLevel: 2,
        label: 'Aries, Gemini, Cancer Cap (' + toNum(ss[6], 0) + '/3, +2/lv)'
      });
    }
    if (star.index === 5 || star.index === 10 || star.index === 12) {
      sources.push({
        index: 7,
        id: 'virgo-aqua-ophi-cap',
        name: 'Virgo, Aqua, Ophi Cap',
        currentLevel: toNum(ss[7], 0),
        maxLevel: 3,
        perLevel: 1,
        label: 'Virgo, Aqua, Ophi Cap (' + toNum(ss[7], 0) + '/3, +1/lv)'
      });
    }
    if (star.index === 9 || star.index === 12) {
      var petQuestArr = statsLower ? toArray(statsLower.pet_quest_array) : [];
      var sfOwned = toNum(petQuestArr[10], 0) >= 1;
      var sfRank = sfOwned ? Math.max(0, Math.floor(toNum(petQuestArr[10], 1) - 1)) : 0;
      var sfBonus = sfOwned ? (sfRank + 1) : 0;
      sources.push({
        index: 10,
        id: 'starfish-quest-skin',
        name: 'Starfish Quest Skin',
        currentLevel: sfRank,
        skinOwned: sfOwned,
        maxLevel: 11,
        perLevel: 1,
        sourceType: 'petQuest',
        label: sfOwned
          ? 'Starfish Quest Skin (Rank ' + sfRank + ', +' + sfBonus + ')'
          : 'Starfish Quest Skin (Off, +0)'
      });
    }
    return sources;
  }

  function estimateStarCap(star, currentLevel, statsLower, obeliskLevel) {
    var baseCap = toNum(star.baseCap, 20);
    var hasMaxCap = typeof star.maxCap === 'number' && Number.isFinite(star.maxCap);
    var maxCap = hasMaxCap ? star.maxCap : Infinity;
    if (!statsLower) {
      return (obeliskLevel >= 60 && hasMaxCap) ? maxCap : baseCap;
    }

    var cap = baseCap;
    var ss = toArray(statsLower.stars_super_star_upgrades_array);
    var skills = toArray(statsLower.skill_tree_nodes_array);
    var idols = toArray(statsLower.idols_array);
    var bh = toNum(statsLower.black_hole_level, 0);
    var tributes = toArray(statsLower.fishing_legendary_tribute_levels_array);
    var petQuest = toArray(statsLower.pet_quest_array);

    // SS [5]: Star Level Caps (+1 all stars, max 2)
    cap += toNum(ss[5], 0);
    // SS [6]: Aries(0), Gemini(2), Cancer(3) Cap (+2/lv, max 3)
    if (star.index === 0 || star.index === 2 || star.index === 3) {
      cap += 2 * toNum(ss[6], 0);
    }
    // SS [7]: Virgo(5), Aquarius(10), Ophiuchus(12) Cap (+1/lv, max 3)
    if (star.index === 5 || star.index === 10 || star.index === 12) {
      cap += toNum(ss[7], 0);
    }
    // Skill 50: Ctrl+C Ctrl+V Stars -> Orion(13) +2/lv
    if (star.index === 13) cap += 2 * toNum(skills[50], 0);
    // Skill 60: Idle Obelisk Mincer -> Scorpio(7) +5
    if (star.index === 7 && toNum(skills[60], 0) > 0) cap += 5;
    // Skill 61: Why Are There Stars -> Capricorn(9) +3/lv, Gemini(2) +2/lv
    if (star.index === 9) cap += 3 * toNum(skills[61], 0);
    if (star.index === 2) cap += 2 * toNum(skills[61], 0);

    // Black Hole Lv 7 (+5 Orion, +5 Draco), Lv 15 (+40 Scorpio)
    if (bh >= 7 && (star.index === 13 || star.index === 15)) cap += 5;
    if (bh >= 15 && star.index === 7) cap += 40;

    // Arch Idols: Castor(15) +2/lv Aqua/Cancer; Atlas(17) +1/lv Orion/Hercules; Hyperion(30) +10 Draco
    if (star.index === 3 || star.index === 10) cap += 2 * toNum(idols[15], 0);
    if (star.index === 13 || star.index === 14) cap += toNum(idols[17], 0);
    if (star.index === 15 && toNum(idols[30], 0) > 0) cap += 10;

    // W4 Statues: statue_0_set3 (Comfort) -> Scorpio & Capricorn (+30); statue_1_set3 (Timekeeping) -> Hercules (+20/+30) & Eridanus (+18)
    var comfort = toNum(statsLower.statue_0_set3, 0);
    var timekeeping = toNum(statsLower.statue_1_set3, 0);
    if (comfort >= 1 && (star.index === 7 || star.index === 9)) cap += 30;
    if (timekeeping >= 1 && star.index === 14) cap += (timekeeping >= 2 ? 30 : 20);
    if (timekeeping >= 2 && star.index === 18) cap += 18;

    // Tributes: Dune's Eelworm(1) T1 -> Hercules/Draco +3; Megalodon(3) T1 -> Cancer +10; Storm Serpent(8) T2 -> Cetus +10
    if (toNum(tributes[1], 0) >= 2 && (star.index === 14 || star.index === 15)) cap += 3;
    if (toNum(tributes[3], 0) >= 2 && star.index === 3) cap += 10;
    if (toNum(tributes[8], 0) >= 3 && star.index === 16) cap += 10;

    // Starfish Quest Skin (pet_quest_array[10] encodes owned+rank: 0 = unowned, 1+ = owned at rank = val - 1; bonus = rank + 1)
    var sfQuestVal = Math.floor(toNum(petQuest[10], 0));
    if ((star.index === 9 || star.index === 12) && sfQuestVal >= 1) cap += sfQuestVal;

    return Math.min(maxCap, Math.max(cap, currentLevel));
  }

  function extractStarFloorList(star) {
    if (!star || !star.floors) return [];
    if (Array.isArray(star.floors)) {
      return star.floors.map(function (fl, idx) {
        if (typeof fl === 'number') return { slot: String(idx + 1), floor: fl, debuff: '' };
        return { slot: fl.slot || String(idx + 1), floor: toNum(fl.floor, 999), debuff: fl.debuff || '' };
      });
    }
    if (typeof star.floors === 'object') {
      return Object.keys(star.floors).map(function (slot) {
        return { slot: slot, floor: toNum(star.floors[slot], 999), debuff: '' };
      });
    }
    return [];
  }

  function evaluateStarImpact(star, curLv, fStats) {
    var idx = toNum(star && star.index, -1);
    var gemMap = {
      0:  { pts: 1.5,  note: 'Indirect via veins' },
      1:  { pts: 1.0,  note: 'No direct gem income' },
      2:  { pts: 1.5,  note: 'Indirect via star/floor clears' },
      3:  { pts: 2.0,  note: 'Indirect via contracts' },
      4:  { pts: 3.0,  note: 'Indirect via Workshop cap' },
      5:  { pts: 14.5, note: 'Direct Bomb Recharge +1% → more Gem/Cherry/Bat/D20 bombs/hr' },
      6:  { pts: 15.0, note: 'Direct Triple Lootbug +1% → multiplies Lootbug Gems' },
      7:  { pts: 1.5,  note: 'No direct gem income' },
      8:  { pts: 15.5, note: 'Direct Lootbug Spawn +2% → more Lootbug Gems/hr' },
      9:  { pts: 8.5,  note: 'Item Duration +1% stretches gem-bought buffs' },
      10: { pts: 13.5, note: 'Direct Golden Lootbug +1% → higher gem drops' },
      11: { pts: 10.0, note: 'Pet Level Cap +1 raises Duck/Whale/Penguin caps' },
      12: { pts: 16.0, note: 'Direct Banked Freebie & Lootbug Cap +1' },
      13: { pts: 1.0,  note: 'No direct gem income' },
      14: { pts: 1.0,  note: 'No direct gem income' },
      15: { pts: 1.0,  note: 'No direct gem income' },
      16: { pts: 1.5,  note: 'Indirect via fishing' },
      17: { pts: 7.0,  note: 'Higher Chain/Midas/Starburst drone grade caps' },
      18: { pts: 2.0,  note: 'Indirect via floor/stonks multi' },
      19: { pts: 1.0,  note: 'No direct gem income' },
      20: { pts: 1.0,  note: 'No direct gem income' },
      21: { pts: 1.0,  note: 'No direct gem income' },
      22: { pts: 1.0,  note: 'No direct gem income' }
    };
    var g = gemMap[idx] || { pts: 1.0, note: 'No direct gem income' };
    var res;
    switch (idx) {
      case 0: res = { balancedPts: 7.0, starEconPts: 6.5, impactNote: 'Veins feed Stargazing upgrades' }; break;
      case 1:
        if (fStats.autoCatchChance >= 100) {
          res = { balancedPts: 4.5, starEconPts: 0.5, impactNote: 'Auto-Catch already 100% (only +12% Pickaxe Dmg left)' };
        } else {
          res = { balancedPts: 16, starEconPts: 16, impactNote: 'Direct Auto-Catch (+2%) + Pickaxe Dmg' };
        }
        break;
      case 2: res = { balancedPts: 15, starEconPts: 15, impactNote: 'Direct Star & Super Star Spawn (+2%) + Golden Floor Multi' }; break;
      case 3: res = { balancedPts: 3.5, starEconPts: 1.5, impactNote: 'Contract points & cost (indirect utility)' }; break;
      case 4: res = { balancedPts: 15, starEconPts: 14, impactNote: 'Workshop Cap +1 & +4% Triple Super Star' }; break;
      case 5: res = { balancedPts: 13, starEconPts: 13, impactNote: 'Bomb Recharge +1% & Super Star Spawn +1%' }; break;
      case 6: res = { balancedPts: 7.5, starEconPts: 2.5, impactNote: 'Triple Lootbug +1% (Gems) & Prestige +5%' }; break;
      case 7: res = { balancedPts: 13, starEconPts: 12, impactNote: 'All Star Multi +0.5% & Pickaxe Dmg +15%' }; break;
      case 8:
        if (fStats.tripleChance < 100) {
          res = { balancedPts: 13, starEconPts: 13, impactNote: 'Triple Star +1% & Lootbug Spawn +2%' };
        } else {
          res = { balancedPts: 6.5, starEconPts: 3.0, impactNote: 'Lootbug Spawn +2% (Triple Star capped)' };
        }
        break;
      case 9: res = { balancedPts: 5.0, starEconPts: 2.0, impactNote: 'Exp +15% & Item Duration +1%' }; break;
      case 10:
        res = {
          balancedPts: curLv < 10 ? 9.5 : 6.5,
          starEconPts: 2.5,
          impactNote: curLv < 10 ? 'Bar Craft -1%, Golden Lootbug +1% & Eros Idol (Lv 10)' : 'Bar Craft -1% & Golden Lootbug +1%'
        };
        break;
      case 11: res = { balancedPts: 16, starEconPts: 1.5, impactNote: 'Pet Level Cap +1 & Rainbow Floor Multi +10x' }; break;
      case 12: res = { balancedPts: 12, starEconPts: 2.5, impactNote: 'Banked Freebie & Lootbug Cap +1' }; break;
      case 13: res = { balancedPts: 7.5, starEconPts: 2.0, impactNote: '100x Craft & Golden Ore Chance' }; break;
      case 14: res = { balancedPts: 11, starEconPts: 10, impactNote: 'Direct Star Supernova Chance +0.15% & Golden Ore Multi' }; break;
      case 15: res = { balancedPts: 7.5, starEconPts: 2.0, impactNote: 'Galactic Rainbow Chance & Multi' }; break;
      case 16: res = { balancedPts: 10, starEconPts: 2.0, impactNote: 'Poly Ore Card Multi & Fish Income' }; break;
      case 17: res = { balancedPts: 14, starEconPts: 9.5, impactNote: 'Starburst/Chain/Midas/Veinseeker Drone grade caps +1' }; break;
      case 18: res = { balancedPts: 11, starEconPts: 2.5, impactNote: 'All Floor Multi +2% & Stonks' }; break;
      case 19:
        res = {
          balancedPts: 7.5,
          starEconPts: fStats.radiantChance > 0 ? 9.0 : 2.0,
          impactNote: 'Star Radiant Multi & Infernal Card Bonus'
        };
        break;
      case 20:
        res = {
          balancedPts: 9.0,
          starEconPts: 2.0,
          impactNote: 'Galactic Portal Chance +0.25% & Multi +1%'
        };
        break;
      case 21:
        res = {
          balancedPts: 10.5,
          starEconPts: 2.0,
          impactNote: 'Golden Portal Chance +0.75% & Mana Capacity +2'
        };
        break;
      case 22:
        res = {
          balancedPts: 11.5,
          starEconPts: 2.0,
          impactNote: 'All Portal Multi +0.75% & Arcanist Spell Power +0.25%'
        };
        break;
      default:
        res = { balancedPts: 7.5, starEconPts: 2.0, impactNote: (star && star.effectPerLevel) || 'Late-game progression' };
        break;
    }
    res.gemPts = g.pts;
    res.gemNote = g.note;
    return res;
  }

  function extractStarFarmingStats(statsLower, obeliskLevel) {
    if (!statsLower) {
      var obScale = Math.max(0, obeliskLevel - 23);
      return {
        starSpawnRate: 1 + obScale * 0.4,
        doubleChance: Math.min(100, 10 + obScale * 2),
        tripleChance: Math.min(50, obScale * 1),
        autoCatchChance: Math.min(100, 15 + obScale * 2.5),
        supernovaChance: Math.min(50, obScale * 1.2),
        supernovaMulti: 10 + obScale * 2,
        supergiantChance: Math.min(25, obScale * 0.5),
        supergiantMulti: 3 + obScale * 0.2,
        radiantChance: obeliskLevel >= 50 ? Math.min(15, (obeliskLevel - 50) * 0.5) : 0,
        radiantMulti: 10,
        novagiantMulti: 1 + (obeliskLevel >= 40 ? 0.5 : 0),
        allStarMulti: 1 + obScale * 0.25,
        gameSpeedMulti: 1 + obScale * 0.05,
        oresPerScreen: 10,
        floorClearReq: 0.85,
        pickAtkSpd: 4 + obScale * 0.35,
        multiRockChance: Math.min(200, obScale * 6),
        hasChainDrone: obeliskLevel >= 20,
        maxFloor: obeliskLevel >= 64 ? 132 : obeliskLevel >= 42 ? 102 : obeliskLevel >= 19 ? 72 : 42,
        isEstimated: true
      };
    }

    var world = toNum(statsLower.worlds_unlocked, inferWorldFromObelisk(obeliskLevel));
    var worldMax = world >= 4 ? 132 : world >= 3 ? 102 : world >= 2 ? 72 : 42;
    var maxFloor = Math.max(toNum(statsLower.current_floor, 1), worldMax);
    var lbUptime = toArray(statsLower.lootbug_and_elixir_uptime_array);
    var has2xStarBuff = toNum(lbUptime[3], 0) > 0;
    var rawStarSpawn = toNum(statsLower.star_spawn_rate, 1);

    return {
      starSpawnRate: has2xStarBuff ? rawStarSpawn / 2 : rawStarSpawn,
      stripped2xStarBuff: has2xStarBuff,
      doubleChance: toNum(statsLower.star_double_spawn_chance, 0),
      tripleChance: toNum(statsLower.star_triple_spawn_chance, 0),
      autoCatchChance: toNum(statsLower.star_auto_catch_chance, 0),
      supernovaChance: toNum(statsLower.star_supernova_chance, 0),
      supernovaMulti: toNum(statsLower.star_supernova_multi, 10),
      supergiantChance: toNum(statsLower.star_supergiant_chance, 0),
      supergiantMulti: toNum(statsLower.star_supergiant_multi, 3),
      radiantChance: toNum(statsLower.star_radiant_chance, 0),
      radiantMulti: toNum(statsLower.star_radiant_multi, 10),
      novagiantMulti: toNum(statsLower.novagiant_combo_multi, 1),
      allStarMulti: toNum(statsLower.all_star_multi, 1),
      gameSpeedMulti: toNum(statsLower.game_speed_multi, 1),
      oresPerScreen: toNum(statsLower.ores_per_screen, 10),
      floorClearReq: toNum(statsLower.floor_clear_requirement_multi, 0.85),
      pickAtkSpd: toNum(statsLower.pickaxe_attack_speed_per_second, 4),
      multiRockChance: toNum(statsLower.multi_rock_chance, 0),
      hasChainDrone: Boolean(statsLower.is_drone_chain_equipped),
      maxFloor: maxFloor,
      isEstimated: false
    };
  }

  function computeStarRatePerHour(star, fStats) {
    var floors = extractStarFloorList(star);
    var reachableCount = 0;
    var speedFactorSum = 0;
    for (var i = 0; i < floors.length; i++) {
      var fl = floors[i];
      if (fl.floor <= fStats.maxFloor) {
        reachableCount++;
        var debuff = String(fl.debuff || '').toLowerCase();
        var factor = 1.0;
        if (debuff.indexOf('-40%') !== -1) factor = 0.6;
        else if (debuff.indexOf('-25%') !== -1) factor = 0.75;
        else if (debuff.indexOf('bomb') !== -1) factor = 0.85;
        speedFactorSum += factor;
      }
    }

    if (floors.length > 0 && reachableCount === 0) {
      return { starsPerHour: 0, clearRate: 0, reachableFraction: 0, reachableCount: 0, totalFloors: floors.length, expectedValue: 0 };
    }

    var reachableFraction = floors.length > 0 ? reachableCount / floors.length : 1;
    var avgFloorFactor = reachableCount > 0 ? speedFactorSum / reachableCount : 1;

    var oresToClear = Math.max(1, fStats.oresPerScreen * fStats.floorClearReq);
    var killsPerGameSec = Math.max(1, fStats.pickAtkSpd * (1 + fStats.multiRockChance / 100));
    var minClearSec = fStats.hasChainDrone ? 2.2 : 2.6;
    var secPerClear = Math.max(minClearSec, 1.9 + oresToClear / killsPerGameSec);
    var clearRate = (3600 / secPerClear) * Math.min(6, Math.max(0.5, fStats.gameSpeedMulti)) * avgFloorFactor;

    var pSpawn = Math.min(1, (1 / 50) * fStats.starSpawnRate);
    var p2 = Math.min(1, Math.max(0, fStats.doubleChance / 100));
    var p3 = Math.min(1, Math.max(0, fStats.tripleChance / 100));
    var expectedCount = 1 + p2 + 2 * p3;

    var pSn = Math.min(1, Math.max(0, fStats.supernovaChance / 100));
    var pSg = Math.min(1, Math.max(0, fStats.supergiantChance / 100));
    var pRad = Math.min(1, Math.max(0, fStats.radiantChance / 100));

    var mSn = Math.max(1, fStats.supernovaMulti);
    var mSg = Math.max(1, fStats.supergiantMulti);
    var mNg = Math.max(1, fStats.novagiantMulti);
    var mRad = Math.max(1, fStats.radiantMulti);

    var novagiantPart = 1 + pSn * (mSn - 1) + pSg * (mSg - 1) +
      pSn * pSg * (mSn * mSg * mNg - mSn - mSg + 1);
    var expectedValue = Math.max(1, fStats.allStarMulti) * novagiantPart * (1 + pRad * (mRad - 1));
    var catchRate = Math.max(0.01, Math.min(1, fStats.autoCatchChance / 100));

    var starsPerHour = clearRate * pSpawn * expectedCount * expectedValue * catchRate * reachableFraction;
    return {
      starsPerHour: starsPerHour,
      clearRate: clearRate,
      reachableFraction: reachableFraction,
      reachableCount: reachableCount,
      totalFloors: floors.length,
      expectedValue: expectedValue
    };
  }

  function buildBestStarRecommendation(ctx, catalog) {
    var sgCatalog = (catalog && catalog.stargazing) ? catalog.stargazing : {};
    var sourceUrl = sgCatalog.sourceUrl || 'https://shminer.miraheze.org/wiki/Stargazing';
    var unlockObelisk = toNum(sgCatalog.unlockObelisk, 23);
    var mode = ctx.starOptMode || 'balanced';

    if (ctx.obeliskLevel < unlockObelisk) {
      return {
        unlocked: false,
        unlockObelisk: unlockObelisk,
        mode: mode,
        nextAction: 'Reach Obelisk ' + unlockObelisk + ' to unlock Stargazing',
        starName: null,
        starIndex: null,
        currentLevel: 0,
        capLevel: 0,
        floors: [],
        nextCost: 0,
        estHours: 0,
        estTimeLabel: 'N/A',
        valuePerHour: 0,
        reason: 'Stargazing unlocks at Obelisk ' + unlockObelisk + '.',
        ranked: [],
        upcoming: [],
        telescopeLevel: 0,
        statsSummary: null,
        sourceUrl: sourceUrl
      };
    }

    var stars = Array.isArray(sgCatalog.stars) ? sgCatalog.stars : [];
    var starLevels = ctx.statsLower ? toArray(ctx.statsLower.stars_star_level_array) : [];
    var regUpgrades = ctx.statsLower ? toArray(ctx.statsLower.stars_regular_upgrades_array) : [];
    var telescopeLv = ctx.statsLower ? toNum(regUpgrades[0], 1) : Math.min(23, Math.max(1, ctx.obeliskLevel - 22));
    var fStats = extractStarFarmingStats(ctx.statsLower, ctx.obeliskLevel);

    function scoreStarEntry(impactPts, estHours, impactNote, basisLabel) {
      var refHours = estHours > 0 ? estHours : 1;
      var suffix = basisLabel ? ' [' + basisLabel + ']' : '';
      var score;
      var scoreBreakdown;
      if (mode === 'fastest_level') {
        score = estHours > 0 ? Math.round(100 / Math.max(0.05, estHours)) : 0;
        scoreBreakdown = estHours > 0
          ? '100 ÷ ' + estHours.toFixed(2) + 'h = ' + score + suffix
          : 'Floors not yet reachable';
      } else {
        score = Math.round((impactPts * 10) / Math.pow(Math.max(0.25, refHours), 0.55));
        scoreBreakdown = 'Impact ' + impactPts + '/16 (' + impactNote + ') ÷ ' + refHours.toFixed(2) + 'h^0.55 = ' + score + suffix;
      }
      return { score: score, scoreBreakdown: scoreBreakdown };
    }

    var starOv = (ctx.manualState && ctx.manualState.levelOverrides && ctx.manualState.levelOverrides.stars) || {};
    var candidates = [];
    var upcoming = [];
    for (var i = 0; i < stars.length; i++) {
      var star = stars[i];
      var curLv = ctx.statsLower
        ? toNum(starLevels[star.index], 0)
        : Math.max(star.index < telescopeLv ? 1 : 0, toNum(starOv[star.index], 0));
      var capLv = estimateStarCap(star, curLv, ctx.statsLower, ctx.obeliskLevel);
      var capSources = getStarCapSuperStarSources(star, ctx.statsLower);
      var capSourcesTooltip = capSources.map(function (cs) { return 'SS: ' + cs.label; }).join(' • ');
      var rateInfo = computeStarRatePerHour(star, fStats);
      var impact = evaluateStarImpact(star, curLv, fStats);
      var impactPts = mode === 'gem_income'
        ? impact.gemPts
        : (mode === 'star_economy' ? impact.starEconPts : impact.balancedPts);
      var activeImpactNote = mode === 'gem_income' ? impact.gemNote : impact.impactNote;
      var floorNums = extractStarFloorList(star).map(function (f) { return f.floor; });
      var starReason = (star.effectPerLevel || '') + (star.milestoneNote ? ' • ' + star.milestoneNote : '');

      if (curLv === 0) {
        var telescopeReq = star.index + 1;
        var canDiscover = telescopeLv >= telescopeReq;
        var isGemUnlock = star.index >= 19;
        var unlockCost = computeStarNextCost(star, 0);
        var unlockCostDisplay = isGemUnlock
          ? (formatCompactNumber(unlockCost) + ' Gems')
          : (formatCompactNumber(unlockCost) + ' ' + star.name);
        var unlockHours = (!isGemUnlock && rateInfo.starsPerHour > 0) ? (unlockCost / rateInfo.starsPerHour) : 0;
        var lv1To2Cost = computeStarNextCost(star, 1);
        var lv1To2Hours = rateInfo.starsPerHour > 0 ? (lv1To2Cost / rateInfo.starsPerHour) : 0;
        var upBasis = rateInfo.starsPerHour > 0 ? 'projected Lv 1→2' : 'base 1h ref, floors locked';
        var upScored = scoreStarEntry(impactPts, lv1To2Hours, activeImpactNote, upBasis);

        upcoming.push({
          index: star.index,
          id: star.id,
          starName: star.name,
          currentLevel: 0,
          capLevel: capLv,
          capSources: capSources,
          capSourcesTooltip: capSourcesTooltip,
          isUpcoming: true,
          telescopeReq: telescopeReq,
          canDiscover: canDiscover,
          isGemUnlock: isGemUnlock,
          floors: floorNums,
          reachableCount: rateInfo.reachableCount,
          totalFloors: rateInfo.totalFloors,
          unlockCost: unlockCost,
          unlockCostDisplay: unlockCostDisplay,
          unlockHours: unlockHours,
          unlockTimeLabel: isGemUnlock ? 'Gem unlock' : (unlockHours > 0 ? formatHours(unlockHours) : 'Floors locked'),
          nextCost: lv1To2Cost,
          starsPerHour: rateInfo.starsPerHour,
          clearRate: rateInfo.clearRate,
          estHours: lv1To2Hours,
          estTimeLabel: lv1To2Hours > 0 ? formatHours(lv1To2Hours) : 'Locked',
          valuePerHour: upScored.score,
          impactPts: impactPts,
          impactNote: activeImpactNote,
          scoreBreakdown: upScored.scoreBreakdown,
          reason: starReason
        });
        continue;
      }

      if (curLv >= capLv) continue;
      if (rateInfo.starsPerHour <= 0) continue;

      var nextCost = computeStarNextCost(star, curLv);
      var estHours = nextCost / rateInfo.starsPerHour;
      var scored = scoreStarEntry(impactPts, estHours, activeImpactNote, '');

      candidates.push({
        index: star.index,
        id: star.id,
        starName: star.name,
        currentLevel: curLv,
        capLevel: capLv,
        capSources: capSources,
        capSourcesTooltip: capSourcesTooltip,
        floors: floorNums,
        reachableCount: rateInfo.reachableCount,
        totalFloors: rateInfo.totalFloors,
        nextCost: nextCost,
        costDisplay: formatCompactNumber(nextCost) + ' ' + star.name,
        starsPerHour: rateInfo.starsPerHour,
        clearRate: rateInfo.clearRate,
        estHours: estHours,
        estTimeLabel: formatHours(estHours),
        valuePerHour: scored.score,
        impactPts: impactPts,
        impactNote: activeImpactNote,
        scoreBreakdown: scored.scoreBreakdown,
        reason: starReason
      });
    }

    candidates.sort(function (a, b) { return b.valuePerHour - a.valuePerHour; });
    upcoming.sort(function (a, b) {
      if (a.canDiscover !== b.canDiscover) return a.canDiscover ? -1 : 1;
      return a.telescopeReq - b.telescopeReq;
    });

    var statsSummary = {
      spawnRate: fStats.starSpawnRate,
      autoCatchPct: fStats.autoCatchChance,
      allStarMulti: fStats.allStarMulti,
      maxFloor: fStats.maxFloor,
      isEstimated: fStats.isEstimated
    };

    if (candidates.length === 0) {
      var nextUp = upcoming.length > 0 ? upcoming[0] : null;
      var emptyReason = nextUp
        ? ('All discovered & reachable Stars are at cap. Next upcoming: ' + nextUp.starName +
            ' (Tel Lv ' + nextUp.telescopeReq + ', ' + nextUp.unlockCostDisplay + ').')
        : 'All currently discovered & reachable Stars are at their level cap.';
      return {
        unlocked: true,
        unlockObelisk: unlockObelisk,
        mode: mode,
        nextAction: nextUp
          ? ('Unlock ' + nextUp.starName + ' (Tel Lv ' + nextUp.telescopeReq + ')')
          : 'Unlock more Stars via Telescope or raise Star Level Caps',
        starName: null,
        starIndex: null,
        currentLevel: 0,
        capLevel: 0,
        floors: [],
        nextCost: 0,
        estHours: 0,
        estTimeLabel: 'N/A',
        valuePerHour: 0,
        reason: emptyReason,
        ranked: [],
        upcoming: upcoming,
        telescopeLevel: telescopeLv,
        statsSummary: statsSummary,
        sourceUrl: sourceUrl
      };
    }

    var top = candidates[0];
    var formulaLabel = mode === 'fastest_level'
      ? 'Fastest Level: 100 ÷ Hours'
      : (mode === 'gem_income'
          ? 'Gem Income: (Gem Impact × 10) ÷ Hours^0.55'
          : (mode === 'star_economy'
              ? 'Star Economy: (Direct Star Impact × 10) ÷ Hours^0.55'
              : 'Balanced: (Impact × 10) ÷ Hours^0.55'));
    var scoreMethodSummary = formulaLabel + ' • ~' + Math.round(top.starsPerHour).toLocaleString('en-US') + ' ★/hr at ~' + Math.round(top.clearRate).toLocaleString('en-US') + ' clears/hr (live ExportStats rate)';

    return {
      unlocked: true,
      unlockObelisk: unlockObelisk,
      mode: mode,
      nextAction: 'Farm ' + top.starName + ' (Lv ' + top.currentLevel + ' → ' + (top.currentLevel + 1) + '/' + top.capLevel + ')',
      starName: top.starName,
      starIndex: top.index,
      currentLevel: top.currentLevel,
      capLevel: top.capLevel,
      capSources: top.capSources,
      capSourcesTooltip: top.capSourcesTooltip,
      floors: top.floors,
      nextCost: top.nextCost,
      estHours: top.estHours,
      estTimeLabel: top.estTimeLabel,
      starsPerHour: Math.round(top.starsPerHour),
      clearsPerHour: Math.round(top.clearRate),
      scoreMethodSummary: scoreMethodSummary,
      valuePerHour: top.valuePerHour,
      reason: top.reason,
      ranked: candidates.slice(0, 5),
      upcoming: upcoming,
      telescopeLevel: telescopeLv,
      statsSummary: statsSummary,
      normalizedBuffNote: fStats.stripped2xStarBuff
        ? 'Temporary 2x Star Spawn buff active at export — normalized to base rate for sustained ETAs.'
        : null,
      externalTools: [
        { label: 'Star Gain Calc ↗', url: 'https://docs.google.com/spreadsheets/d/1hrz1gyygojuvnDYtHilvaAIM1DOrXS5CkVPWWZxfmSA/edit?usp=sharing' }
      ],
      sourceUrl: sourceUrl
    };
  }

  /* ------------------------------------------------------------------------ */
  /* Domain 4: Stargazing Upgrades (Regular + Super Star Hold Rule)            */
  /* ------------------------------------------------------------------------ */

  function computeSgRegularLevelCost(u, targetLv) {
    var spec = u && u.costSpec;
    if (!spec) return null;
    var val = toNum(spec.base, 0);
    var scale = toNum(spec.scale, 1.25);
    var ovLvl = spec.overrideLevel || {};
    var ovScale = spec.overrideScaling || {};
    var ovType = spec.overrideCostType || {};
    for (var lv = 1; lv <= targetLv; lv++) {
      if (lv > 1) val = val * scale;
      if (ovScale[String(lv)] !== undefined) scale = toNum(ovScale[String(lv)], scale);
      if (ovLvl[String(lv)] !== undefined) val = toNum(ovLvl[String(lv)], val);
    }
    var amount = Math.floor(val);
    var resource = ovType[String(targetLv)] || spec.defaultType || 'Vein';
    return {
      amount: amount,
      resource: resource,
      label: formatCompactNumber(amount) + ' ' + resource
    };
  }

  function buildVeinUpgradesSummary(ctx, catalog) {
    var sgCatalog = (catalog && catalog.stargazing) ? catalog.stargazing : {};
    var veins = Array.isArray(sgCatalog.veins) ? sgCatalog.veins : [];
    var sgLo = (ctx.manualState && ctx.manualState.levelOverrides) || {};
    var sStats = ctx.statsLower || {};
    var veinUnlocked = ctx.obeliskLevel >= 19;
    var researchedCount = veinUnlocked
      ? getVeinResearchedCount(ctx, catalog)
      : 0;
    var spawn2xCount = veinUnlocked
      ? Math.min(
          veins.length,
          Math.max(
            ctx.statsLower ? parseVeinResearchedRaw(sStats.vein_2x_spawn_array) : 0,
            Math.floor(toNum(sgLo.vein2xSpawn, 0))
          )
        )
      : 0;
    var nextResearch = (veinUnlocked && researchedCount < veins.length)
      ? Object.assign({}, veins[researchedCount], { worldLocked: veins[researchedCount].world > ctx.world })
      : null;
    var next2xSpawn = (veinUnlocked && spawn2xCount < veins.length)
      ? Object.assign({}, veins[spawn2xCount], {
          needsResearch: veins[spawn2xCount].index >= researchedCount,
          worldLocked: veins[spawn2xCount].world > ctx.world
        })
      : null;
    var veinsList = veins
      .filter(function (v) { return v.world <= Math.min(4, ctx.world + 1); })
      .map(function (v) {
        return {
          index: v.index,
          name: v.name,
          world: v.world,
          unlockCost: v.unlockCost,
          spawn2xCost: v.spawn2xCost,
          researched: v.index < researchedCount,
          has2xSpawn: v.index < spawn2xCount,
          worldLocked: v.world > ctx.world
        };
      });
    return {
      unlocked: veinUnlocked,
      researchedCount: researchedCount,
      spawn2xCount: spawn2xCount,
      totalVeins: veins.length,
      nextResearch: nextResearch,
      next2xSpawn: next2xSpawn,
      statsSummary: {
        spawnRateMulti: toNum(sStats.vein_spawn_rate_multi, 1),
        incomeMulti: toNum(sStats.vein_income_multi, 1),
        goldenChance: toNum(sStats.golden_vein_chance, 0),
        rainbowChance: toNum(sStats.rainbow_vein_chance, 0)
      },
      veinBlocker: '',
      outstandingNeededVeins: [],
      veinsList: veinsList
    };
  }

  function buildBestFloorRecommendation(ctx, catalog) {
    var ff = (catalog && catalog.floorFarming) ? catalog.floorFarming : null;
    if (!ff || !Array.isArray(ff.floors) || !Array.isArray(ff.ores) || !Array.isArray(ff.veins)) {
      return { unlocked: false, reason: 'Floor farming dataset not loaded.' };
    }

    var opts = ctx.floorFarm || {};
    var mode = opts.mode === 'vein' ? 'vein' : 'ore';
    var showW4Floors = Boolean(opts.showW4Floors);
    var vmMorphAll = Math.max(0, Math.min(1, toNum(opts.vmMorphAll, 0.10)));
    var vmMakeGold = Math.max(0, Math.min(1, toNum(opts.vmMakeGold, 0.10)));

    var s = ctx.statsLower || {};
    var world = Math.max(1, Math.min(4, toNum(ctx.world, 1)));
    var maxWorldFloor = world === 1 ? 42 : (world === 2 ? 72 : (world === 3 ? 102 : 132));
    var currentFloor = Math.max(1, Math.min(132, Math.floor(toNum(s.current_floor, 1))));
    var w3DebuffRemoved = toNum(toArray(s.fishing_notices_array)[14], 0) > 0;
    var w4Quests = toNum(s.world_4_quest_progress, 0);
    var w4Debuff = w4Quests >= 23 ? 0.2
      : (w4Quests >= 15 ? 0.3
        : (w4Quests >= 12 ? 0.4
          : (w4Quests >= 7 ? 0.5
            : (w4Quests >= 4 ? 0.6
              : (w4Quests >= 1 ? 0.7 : 0.8)))));

    var floors = ff.floors;
    var ores = ff.ores;
    var veins = ff.veins;
    var oreById = {};
    for (var oi = 0; oi < ores.length; oi++) oreById[ores[oi].id] = ores[oi];

    // Normalize base game speed (undo active floor/world speed debuffs at export floor, per V3.4.5 Best Ore!V28)
    var baseGameSpeed = Math.max(0.1, toNum(s.game_speed_multi, 2.0));
    if (ctx.statsLower) {
      if (currentFloor >= 73 && currentFloor <= 102 && !w3DebuffRemoved) baseGameSpeed /= 0.7;
      if (currentFloor >= 103 && currentFloor <= 132) baseGameSpeed /= Math.max(0.1, 1 - w4Debuff);
      var expFloorTuple = floors[currentFloor - 1];
      if (expFloorTuple && toNum(expFloorTuple[11], 1) > 0) {
        baseGameSpeed /= toNum(expFloorTuple[11], 1);
      }
    }

    var oresPerScreen = Math.max(1, toNum(s.ores_per_screen, 12));
    var oreIncomeMulti = Math.max(0.01, toNum(s.ore_income_multi, 1));
    var pickaxeDamage = ctx.statsLower ? toNum(s.pickaxe_damage, 0) : 0;

    function clamp01(v) { return Math.max(0, Math.min(1, v)); }

    // Floor modifiers
    var gFloorC = clamp01(toNum(s.golden_floor_chance, 0) / 100);
    var gFloorM = Math.max(1, toNum(s.golden_floor_multi, 1));
    var rbFloorC = clamp01(toNum(s.rainbow_floor_chance, 0) / 100);
    var rbFloorM = Math.max(1, toNum(s.rainbow_floor_multi, 1));
    var galFloorC = clamp01(toNum(s.galactic_floor_chance, 0) / 100);
    var galFloorM = Math.max(1, toNum(s.galactic_floor_multi, 1));
    var rawPrisC = toNum(s.prismatic_floor_chance, 0) / 100;
    var prisC = clamp01(rawPrisC);
    var prisFloorM = Math.max(1, toNum(s.prismatic_floor_multi, 1));

    // Ore modifiers
    var gOreC = clamp01(toNum(s.golden_ore_chance, 0) / 100);
    var gOreM = Math.max(1, toNum(s.golden_ore_multi, 1));
    var rbOreC = clamp01(toNum(s.rainbow_ore_chance, 0) / 100);
    var rbOreM = Math.max(1, toNum(s.rainbow_ore_multi, 1));

    // Vein modifiers
    var veinIncomeMulti = Math.max(0.01, toNum(s.vein_income_multi, 1));
    var veinSpawnRate = Math.max(0, toNum(s.vein_spawn_rate_multi, 1));
    var gVeinC = clamp01(toNum(s.golden_vein_chance, 0) / 100);
    var gVeinM = Math.max(1, toNum(s.golden_vein_multi, 1));
    var rbVeinC = clamp01(toNum(s.rainbow_vein_chance, 0) / 100);
    var rbVeinM = Math.max(1, toNum(s.rainbow_vein_multi, 1));
    var gleamVeinC = clamp01(toNum(s.gleaming_vein_chance, 0) / 100);
    var gleamVeinM = Math.max(1, toNum(s.gleaming_vein_multi, 1));

    // Void Portal stats (with ownership fallback if Void Drone wasn't equipped at export)
    var ownedDronesArr = ctx.statsLower ? toArray(s.drones_suit_owned_array) : [];
    var suitLevelsArr = ctx.statsLower ? toArray(s.drones_suit_level_array) : [];
    var droneLvsArr = ctx.statsLower ? toArray(s.drones_suit_level_array) : [];
    var voidOwned = ctx.statsLower
      ? (toNum(ownedDronesArr[7], 0) > 0 || Boolean(s.is_drone_void_equipped))
      : (ctx.obeliskLevel >= 29);
    var rawVoidC = toNum(s.void_portal_chance, 0) / 100;
    var voidBaseM = Math.max(1, toNum(s.void_portal_base_multi, 1));
    var voidM = Math.max(1, toNum(s.void_portal_multi, 1));
    var voidEstimated = false;
    if (voidOwned && rawVoidC <= 0 && world >= 2) {
      rawVoidC = (10 + 2 * toNum(droneLvsArr[7], 10)) / 100;
      voidM = Math.max(voidM, 3 + toNum(s.void_fuel_grade, 10));
      voidEstimated = true;
    }
    var voidC = clamp01(rawVoidC);
    var gVoidC = clamp01(toNum(s.golden_void_portal_chance, 0) / 100);
    var gVoidM = Math.max(1, toNum(s.golden_void_portal_multi, 1));
    var rbVoidC = clamp01(toNum(s.rainbow_void_portal_chance, 0) / 100);
    var rbVoidM = Math.max(1, toNum(s.rainbow_void_portal_multi, 1));
    var galVoidC = clamp01(toNum(s.galactic_void_portal_chance, 0) / 100);
    var galVoidM = Math.max(1, toNum(s.galactic_void_portal_multi, 1));

    var pNormal = voidC - (voidC * gVoidC);
    var pGolden = voidC * gVoidC - (voidC * gVoidC * rbVoidC);
    var pRainbow = voidC * gVoidC * rbVoidC - (voidC * gVoidC * rbVoidC * galVoidC);
    var pGalactic = voidC * gVoidC * rbVoidC * galVoidC;
    var mNormal = voidM * voidBaseM;
    var mGolden = mNormal * gVoidM;
    var mRainbow = mGolden * rbVoidM;
    var mGalactic = mRainbow * galVoidM;
    var portalValuePerRock = pNormal * mNormal + pGolden * mGolden + pRainbow * mRainbow + pGalactic * mGalactic;
    var avgVoidWhenPortal = voidC > 0 ? (portalValuePerRock / voidC) : 0;

    function floorsPerHrFor(ft) {
      var w = ft[1];
      var speedMult = ft[11];
      var wMult = w === 3 ? (w3DebuffRemoved ? 1 : 0.7) : (w === 4 ? (1 - w4Debuff) : 1);
      return 2880 * baseGameSpeed * speedMult * wMult;
    }

    function isNegativeFloor(ft) {
      return ft[6] !== null || ft[7] !== 1 || ft[8] !== 1 || ft[9] !== 0 || ft[10] !== 1 || ft[11] !== 1;
    }

    // Exported on a negative floor warning
    var exportedNegFloor = Boolean(ctx.statsLower && floors[currentFloor - 1] && isNegativeFloor(floors[currentFloor - 1]));

    // Normal floor modifier average (used for Perfect Floor benchmark)
    var pNormF = (1 - gFloorC) * (1 - rbFloorC);
    var pGoldF = gFloorC * (1 - rbFloorC);
    var pGoldRbF = gFloorC * rbFloorC * (1 - galFloorC);
    var pGoldRbGalF = gFloorC * rbFloorC * galFloorC * (1 - prisC);
    var pGoldRbGalPrisF = gFloorC * rbFloorC * galFloorC * prisC;
    var pRbF = (1 - gFloorC) * rbFloorC * (1 - galFloorC);
    var pRbGalF = (1 - gFloorC) * rbFloorC * galFloorC * (1 - prisC);
    var pRbGalPrisF = (1 - gFloorC) * rbFloorC * galFloorC * prisC;

    var avgFloorTierMult = oreIncomeMulti * (
      pNormF * 1 +
      pGoldF * gFloorM +
      pGoldRbF * gFloorM * rbFloorM +
      pGoldRbGalF * gFloorM * rbFloorM * galFloorM +
      pGoldRbGalPrisF * gFloorM * rbFloorM * galFloorM * prisFloorM +
      pRbF * rbFloorM +
      pRbGalF * rbFloorM * galFloorM +
      pRbGalPrisF * rbFloorM * galFloorM * prisFloorM
    );

    var availableOres = ores.filter(function (o) { return o.world <= world; });
    var availableVeins = veins.filter(function (v) { return v.world <= world; });
    var researchedCount = hasVeinResearchData(ctx) ? parseVeinResearchedRaw(s.vein_researched_array) : availableVeins.length;
    var spawn2xCount = ctx.statsLower ? parseVeinResearchedRaw(s.vein_2x_spawn_array) : researchedCount;

    var droneSlots = ctx.statsLower
      ? Math.max(1, toNum(s.drone_count, 1))
      : (ctx.obeliskLevel >= 26 ? 3 : (ctx.obeliskLevel >= 8 ? 2 : 1));
    function isDroneOwned(idx) {
      if (ctx.statsLower && ownedDronesArr.length > 0) return toNum(ownedDronesArr[idx], 0) > 0;
      var dp = DRONE_FUEL_PARAMS[idx];
      return dp ? ctx.obeliskLevel >= dp.minOb : false;
    }

    var result = {
      unlocked: true,
      sourceVersion: ff.sourceVersion || '3.4.5',
      sourceUrl: ff.sourceUrl || 'https://shminer.miraheze.org/wiki/Floors',
      mode: mode,
      world: world,
      showW4Floors: showW4Floors,
      vmMorphAll: vmMorphAll,
      vmMakeGold: vmMakeGold,
      availableOres: availableOres,
      availableVeins: availableVeins,
      voidEstimated: voidEstimated,
      voidPortalChancePct: Math.round(voidC * 1000) / 10,
      exportedNegFloor: exportedNegFloor,
      exportFloor: currentFloor,
      useVoidDrone: false,
      voidGainPct: 0,
      bestFloorLabel: '—',
      bestScoreLabel: '—',
      bombAdvice: null,
      bombEdgePct: 0,
      estVeinsPerHr: null,
      veinNotResearched: false,
      has2xSpawn: false,
      rankedFloors: [],
      recommendedDrones: { slots: droneSlots, drones: [] }
    };

    if (mode === 'ore') {
      var selectedOre = availableOres.find(function (o) { return o.name === opts.targetOre; }) || availableOres[0];
      if (!selectedOre) return result;
      result.targetOre = selectedOre.name;
      result.targetWorld = selectedOre.world;
      var oreId = selectedOre.id;
      var floorCap = Math.min(maxWorldFloor, (showW4Floors || oreId > 66) ? 132 : 102);

      var y67Base = (1 - gOreC) + gOreC * gOreM;
      var y67Rb = (1 - gOreC) + gOreC * gOreM * ((1 - rbOreC) + rbOreC * rbOreM);
      var perfectBase = oresPerScreen * avgFloorTierMult * Math.max(y67Base, y67Rb) * (2880 * baseGameSpeed);
      var perfectVoid = oresPerScreen * ((1 - voidC) + portalValuePerRock) * avgFloorTierMult * Math.max(y67Base, y67Rb) * (2880 * baseGameSpeed);

      var baseRows = [];
      var voidRows = [];
      for (var fi = 0; fi < floors.length; fi++) {
        var ft = floors[fi];
        if (ft[0] > floorCap) break;
        var gF = ft[6] === null ? gFloorC : ft[6];
        var pz = ft[9] === 0 ? prisC : clamp01(rawPrisC + ft[9]);
        var kMult = ft[8];
        var jMult = ft[7];
        var oBase = (1 - gOreC) + gOreC * gOreM * kMult;
        var oRb = (1 - gOreC) + gOreC * gOreM * kMult * ((1 - rbOreC) + rbOreC * rbOreM);
        var fMulti = Math.max(oBase, oRb) * oreIncomeMulti * ((1 - gF) + gF * gFloorM) *
          ((1 - rbFloorC) + rbFloorC * jMult * rbFloorM *
            ((1 - galFloorC) + galFloorC * galFloorM * ((1 - pz) + pz * prisFloorM)));
        var fph = floorsPerHrFor(ft);
        var voidRatio = voidC <= 0 ? 1 : (Math.min(ft[10] * rawVoidC, 1) / voidC);
        var selOreShare = (ft[2] === oreId ? ft[4] : 0) + (ft[3] === oreId ? ft[5] : 0);
        var selPortalShare = (ft[2] >= oreId ? ft[4] / ft[2] : 0) + (ft[3] >= oreId ? ft[5] / ft[3] : 0);
        var baseVal = oresPerScreen * selOreShare * fMulti * fph;
        var voidVal = oresPerScreen * ((1 - voidRatio * voidC) * selOreShare + voidRatio * portalValuePerRock * selPortalShare) * fMulti * fph;
        var maxOreHp = Math.max(oreById[ft[2]] ? oreById[ft[2]].hp : 0, oreById[ft[3]] ? oreById[ft[3]].hp : 0);
        var canOneShot = pickaxeDamage > 0 ? pickaxeDamage >= maxOreHp : true;
        var meta = {
          floor: ft[0],
          world: ft[1],
          oreAName: oreById[ft[2]] ? oreById[ft[2]].name : '',
          oreBName: oreById[ft[3]] ? oreById[ft[3]].name : '',
          isNegative: isNegativeFloor(ft),
          canOneShot: canOneShot
        };
        if (baseVal > 0) baseRows.push(Object.assign({ val: baseVal, pct: perfectBase > 0 ? (baseVal / perfectBase) * 100 : 0 }, meta));
        if (voidVal > 0) voidRows.push(Object.assign({ val: voidVal, pct: perfectVoid > 0 ? (voidVal / perfectVoid) * 100 : 0 }, meta));
      }

      baseRows.sort(function (a, b) { return b.val - a.val || a.floor - b.floor; });
      voidRows.sort(function (a, b) { return b.val - a.val || a.floor - b.floor; });
      var bestBase = baseRows[0] || null;
      var bestVoid = voidRows[0] || null;
      var useVoid = voidC > 0 && bestVoid && (!bestBase || bestVoid.val > bestBase.val);
      result.useVoidDrone = Boolean(useVoid);
      if (bestBase && bestVoid && bestBase.val > 0) {
        result.voidGainPct = Math.round((bestVoid.val / bestBase.val - 1) * 1000) / 10;
      }

      var chosen = useVoid ? voidRows : baseRows;
      result.rankedFloors = chosen.slice(0, 6).map(function (row, idx, arr) {
        var next = arr[idx + 1];
        return {
          rank: idx + 1,
          floorLabel: String(row.floor),
          world: row.world,
          orePair: row.oreAName + ' / ' + row.oreBName,
          valuePct: Math.round(row.pct * 10) / 10,
          pctOverNext: next && next.val > 0 ? Math.round((row.val / next.val - 1) * 1000) / 10 : null,
          isNegative: row.isNegative,
          canOneShot: row.canOneShot
        };
      });
      if (result.rankedFloors.length > 0) {
        result.bestFloorLabel = 'Floor ' + result.rankedFloors[0].floorLabel;
        result.bestScoreLabel = result.rankedFloors[0].valuePct.toFixed(1) + '% of perfect';
      }

      // BoP vs Transmuter Bomb (fixes V3.4.5 Best Ore!Y71 typo: no-BoP branch uses y67Rb, matching tabatkins.com/obelisk/transmuter/)
      var bopMulti = Math.max(1, toNum(s.bomb_of_plenty_multi, 1));
      var transMulti = Math.max(1, toNum(s.bomb_transmuter_multi, 1));
      var transBopC = clamp01(toNum(s.bomb_trans_apply_bop_chance, 0) / 100);
      var bopGoldC = clamp01(toNum(s.bomb_of_plenty_make_gold_chance, 0) / 100);
      var freeCraft = clamp01(toNum(s.free_craft_chance, 0) / 100);
      var craftMult =
        (1 / Math.max(0.1, 1 - freeCraft)) *
        (1 + clamp01(toNum(s.double_craft_chance, 0) / 100)) *
        (1 + 2 * clamp01(toNum(s.triple_craft_chance, 0) / 100)) *
        (1 + 4 * clamp01(toNum(s.craft_5x_chance, 0) / 100)) *
        (1 + 9 * clamp01(toNum(s.craft_10x_chance, 0) / 100)) *
        (1 + 19 * clamp01(toNum(s.craft_20x_chance, 0) / 100)) *
        (1 + 99 * clamp01(toNum(s.craft_100x_chance, 0) / 100));
      var barCost = Math.max(1, Math.floor(selectedOre.baseCost * toNum(s.bar_craft_cost_multi, 1)));
      var z67 = ((gOreC + (1 - gOreC) * bopGoldC) * (1 - rbOreC)) * gOreM +
        ((gOreC + (1 - gOreC) * bopGoldC) * rbOreC) * gOreM * rbOreM +
        (1 - (gOreC + (1 - gOreC) * bopGoldC));
      var bopScore = (bopMulti * craftMult / barCost) * z67;
      var transScore = (y67Rb * craftMult / barCost) * (1 - transBopC) +
        y67Rb * transMulti * (1 - transBopC) +
        bopMulti * z67 * craftMult / barCost * transBopC +
        z67 * bopMulti * transMulti * transBopC;
      result.bombAdvice = transScore > bopScore ? 'Transmuter Bomb' : 'Bomb of Plenty';
      result.bombEdgePct = Math.round(Math.abs(transScore - bopScore) / Math.max(Math.min(transScore, bopScore), 1e-6) * 1000) / 10;
    } else {
      var selectedVein = availableVeins.find(function (v) { return v.name === opts.targetVein; }) ||
        availableVeins[Math.min(Math.max(0, researchedCount - 1), availableVeins.length - 1)] ||
        availableVeins[0];
      if (!selectedVein) return result;
      result.targetVein = selectedVein.name;
      result.targetWorld = selectedVein.world;
      result.veinNotResearched = hasVeinResearchData(ctx) && selectedVein.index >= researchedCount;
      result.has2xSpawn = selectedVein.index < spawn2xCount;
      var floorCapV = Math.min(maxWorldFloor, (showW4Floors || selectedVein.world === 4) ? 132 : 102);

      var vmBaseRate = oresPerScreen * vmMorphAll + (1 - vmMorphAll) * Math.min(oresPerScreen, veinSpawnRate * (result.has2xSpawn ? 2 : 1) / selectedVein.rarity);
      var veinMultPerSpawn = (
        vmMakeGold * gVeinM * (1 + rbVeinC * (rbVeinM - 1)) +
        (1 - vmMakeGold) * ((1 - gVeinC) + gVeinC * (1 - rbVeinC) * gVeinM + gVeinC * rbVeinC * gVeinM * rbVeinM)
      ) * ((1 - gleamVeinC) + gleamVeinC * gleamVeinM);

      function portalWeight(oid) {
        if (oid < selectedVein.firstOre) return 0;
        if (oid >= selectedVein.lastOre) return (selectedVein.lastOre - selectedVein.firstOre + 1) / oid;
        return (oid - selectedVein.firstOre + 1) / oid;
      }

      var noVoidList = [];
      var withVoidList = [];
      for (var vfi = 0; vfi < floors.length; vfi++) {
        var vf = floors[vfi];
        if (vf[0] > floorCapV) break;
        var inZone = vf[0] >= selectedVein.firstFloor && vf[0] <= selectedVein.lastFloor ? 1 : 0;
        var pShare = voidC > 0 ? (portalWeight(vf[2]) * vf[4] + portalWeight(vf[3]) * vf[5]) : 0;
        var ae = voidC <= 0 ? vf[10] : (Math.min(vf[10] * rawVoidC, 1) / voidC);
        var fphV = floorsPerHrFor(vf);
        var rNoVoid = vmBaseRate * inZone * fphV * veinIncomeMulti * veinMultPerSpawn;
        var rWithVoid = vmBaseRate * ((1 - voidC * ae) * inZone + voidC * ae * pShare * avgVoidWhenPortal) * fphV * veinIncomeMulti * veinMultPerSpawn;
        noVoidList.push({ floor: vf[0], world: vf[1], rate: rNoVoid, isNegative: isNegativeFloor(vf) });
        withVoidList.push({ floor: vf[0], world: vf[1], rate: rWithVoid, isNegative: isNegativeFloor(vf) });
      }
      var maxNoVoid = Math.max.apply(null, noVoidList.map(function (x) { return x.rate; }));
      var maxWithVoid = Math.max.apply(null, withVoidList.map(function (x) { return x.rate; }));
      var useVoidV = voidC > 0 && maxWithVoid > maxNoVoid;
      result.useVoidDrone = Boolean(useVoidV);
      if (maxNoVoid > 0 && maxWithVoid > 0) {
        result.voidGainPct = Math.round((maxWithVoid / maxNoVoid - 1) * 1000) / 10;
      }

      var activeList = (useVoidV ? withVoidList : noVoidList).filter(function (x) { return x.rate > 0; });
      // Group consecutive floors with matching rounded rate into ranges like "67–70"
      activeList.sort(function (a, b) { return b.rate - a.rate || a.floor - b.floor; });
      var grouped = [];
      for (var gi = 0; gi < activeList.length; gi++) {
        var cur = activeList[gi];
        var sig = Math.round(cur.rate);
        var prev = grouped.length > 0 ? grouped[grouped.length - 1] : null;
        if (prev && prev.sig === sig && cur.floor === prev.endFloor + 1) {
          prev.endFloor = cur.floor;
          prev.isNegative = prev.isNegative || cur.isNegative;
        } else {
          grouped.push({ startFloor: cur.floor, endFloor: cur.floor, world: cur.world, rate: cur.rate, sig: sig, isNegative: cur.isNegative });
        }
      }
      var topRate = grouped.length > 0 ? grouped[0].rate : 0;
      result.estVeinsPerHr = Math.round(topRate);
      result.rankedFloors = grouped.slice(0, 6).map(function (g, idx, arr) {
        var next = arr[idx + 1];
        var label = g.startFloor === g.endFloor ? String(g.startFloor) : (g.startFloor + '–' + g.endFloor);
        return {
          rank: idx + 1,
          floorLabel: label,
          world: g.world,
          orePair: '',
          valuePct: topRate > 0 ? Math.round((g.rate / topRate) * 1000) / 10 : 0,
          veinsPerHr: Math.round(g.rate),
          pctOverNext: next && next.rate > 0 ? Math.round((g.rate / next.rate - 1) * 1000) / 10 : null,
          isNegative: g.isNegative,
          canOneShot: true
        };
      });
      if (result.rankedFloors.length > 0) {
        var lbl = result.rankedFloors[0].floorLabel;
        result.bestFloorLabel = lbl.indexOf('–') !== -1 ? ('Floors ' + lbl) : ('Floor ' + lbl);
        result.bestScoreLabel = formatCompactNumber(result.estVeinsPerHr) + ' veins/hr';
      }
    }

    // Build recommended drone loadout respecting droneSlots and owned suits
    var droneRecs = [];
    function pushDrone(key, label, idx, role) {
      if (droneRecs.length >= droneSlots) return;
      if (!isDroneOwned(idx)) return;
      if (droneRecs.some(function (d) { return d.key === key; })) return;
      droneRecs.push({ key: key, label: label, role: role });
    }
    if (mode === 'ore') {
      if (result.useVoidDrone) pushDrone('void', 'Void', 7, 'Void Portal multi');
      pushDrone('chain', 'Chain', 1, 'Golden Floor Multi');
      pushDrone('elixir', 'Elixir', 6, '10x Bomb & 2x Ore');
      if (world >= 4) pushDrone('prism', 'Prism', 9, 'Prismatic Floor');
      if (world >= 4 && result.useVoidDrone) pushDrone('minotaur', 'Minotaur', 10, 'All Portal Multi');
      pushDrone('frogger', 'Frogger', 3, 'Free BoP/Transmuter');
    } else {
      pushDrone('veinseeker', 'Veinseeker', 4, 'Vein Spawn & Gold');
      if (result.useVoidDrone) pushDrone('void', 'Void', 7, 'Void Portal veins');
      pushDrone('elixir', 'Elixir', 6, '3x Vein & 10x Bomb');
      pushDrone('bear', 'Bear', 0, 'Lootbug Spawn & Bomb Dmg');
      if (world >= 4 && result.useVoidDrone) pushDrone('minotaur', 'Minotaur', 10, 'All Portal Multi');
      pushDrone('frogger', 'Frogger', 3, 'Free VM/Gem bombs');
    }
    result.recommendedDrones = { slots: droneSlots, drones: droneRecs };
    return result;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
  }

  var CONTRACT_BUILDS = [
    { id: 'vein_star', label: 'Veins & Stars', weights: { gameSpeed: 1.35, bombRecharge: 1.0, vein: 1.25, star: 1.25, floor: 0.0, ore: 0.0, craft: 0.0, barCost: 0.0, damage: 0.0, bombDmg: 0.0, portal: 0.65, lootfrog: 0.45, rune: 0.15 } },
    { id: 'ore_bar', label: 'Ore & Bars', weights: { gameSpeed: 1.35, bombRecharge: 1.0, vein: 0.0, star: 0.0, floor: 1.25, ore: 1.15, craft: 1.20, barCost: 0.15, damage: 0.0, bombDmg: 0.0, portal: 0.9, lootfrog: 0.25, rune: 0.3 } },
    { id: 'obelisk', label: 'Obelisk Push', weights: { gameSpeed: 1.1, bombRecharge: 0.65, vein: 0.0, star: 0.0, floor: 0.0, ore: 0.0, craft: 0.0, barCost: 0.0, damage: 1.5, bombDmg: 0.85, portal: 0.0, lootfrog: 0.0, rune: 0.0 } },
    { id: 'gem_bomb', label: 'Gem / Bomb', weights: { gameSpeed: 1.45, bombRecharge: 1.45, vein: 0.15, star: 0.15, floor: 0.0, ore: 0.0, craft: 0.0, barCost: 0.0, damage: 0.0, bombDmg: 0.0, portal: 0.5, lootfrog: 1.15, rune: 0.1 } },
    { id: 'balanced', label: 'Balanced', weights: { gameSpeed: 1.4, bombRecharge: 1.05, vein: 0.9, star: 0.9, floor: 0.85, ore: 0.55, craft: 0.65, barCost: 0.0, damage: 0.20, bombDmg: 0.10, portal: 0.65, lootfrog: 0.45, rune: 0.25 } }
  ];

  function contractLevelCost(upg, level1Based, costMult) {
    if (level1Based <= 0) return 0;
    var raw = upg.baseCost;
    var ovL = upg.overrideLevel || null;
    var ovS = upg.overrideScaling || null;
    if (upg.costType === 'linear') {
      var step = upg.scale;
      for (var k = 2; k <= level1Based; k++) {
        var ks = String(k);
        if (ovL && ovL[ks] !== undefined) {
          raw = ovL[ks];
        } else {
          raw += step;
        }
        if (ovS && ovS[ks] !== undefined) {
          step = ovS[ks];
        }
      }
    } else {
      var curScale = upg.scale;
      for (var e = 2; e <= level1Based; e++) {
        var es = String(e);
        if (ovS && ovS[es] !== undefined) {
          curScale = ovS[es];
        }
        raw = Math.round(raw * curScale);
      }
    }
    return Math.max(1, Math.round(raw * costMult));
  }

  function contractMarginalGain(upg, nextLv, allocMap, baseStats, w, estContracts) {
    var prevLv = nextLv - 1;
    var id = upg.id;
    var dLn = function (before, after) {
      var b = Math.max(1e-6, before);
      var a = Math.max(1e-6, after);
      return a > b ? Math.log(a / b) : 0;
    };
    switch (id) {
      case 'w2_base_game_speed': {
        return dLn(1 + prevLv * 0.01, 1 + nextLv * 0.01) * w.gameSpeed;
      }
      case 'w1_bomb_recharge': {
        return dLn(1 + prevLv * 0.03, 1 + nextLv * 0.03) * w.bombRecharge;
      }
      case 'w2_vein_income': {
        return dLn(1 + prevLv * 0.04, 1 + nextLv * 0.04) * w.vein;
      }
      case 'w2_golden_vein_chance': {
        var gc0 = clamp01(baseStats.gVeinC + prevLv * 0.01);
        var gc1 = clamp01(baseStats.gVeinC + nextLv * 0.01);
        var gm = Math.max(1.5, baseStats.gVeinM);
        return dLn(1 + gc0 * (gm - 1), 1 + gc1 * (gm - 1)) * w.vein;
      }
      case 'w4_rainbow_vein_multi': {
        var rvc = Math.max(0.01, baseStats.rbVeinC);
        var rvm0 = baseStats.rbVeinM * (1 + prevLv * 0.01);
        var rvm1 = baseStats.rbVeinM * (1 + nextLv * 0.01);
        return dLn((1 - rvc) + rvc * rvm0, (1 - rvc) + rvc * rvm1) * w.vein;
      }
      case 'w2_super_star_spawn': {
        return dLn(1 + prevLv * 0.03, 1 + nextLv * 0.03) * w.star;
      }
      case 'w2_super_star_supernova': {
        var sn0 = clamp01(baseStats.snChance + prevLv * 0.0015);
        var sn1 = clamp01(baseStats.snChance + nextLv * 0.0015);
        var snM = Math.max(2, baseStats.snMulti);
        return dLn(1 + sn0 * (snM - 1), 1 + sn1 * (snM - 1)) * w.star;
      }
      case 'w3_star_supergiant': {
        var sg0 = clamp01(baseStats.starSgC + prevLv * 0.002);
        var sg1 = clamp01(baseStats.starSgC + nextLv * 0.002);
        return dLn(1 + sg0 * 4, 1 + sg1 * 4) * w.star;
      }
      case 'w3_super_star_supergiant': {
        var ssg0 = clamp01(baseStats.ssSgC + prevLv * 0.001);
        var ssg1 = clamp01(baseStats.ssSgC + nextLv * 0.001);
        return dLn(1 + ssg0 * 4, 1 + ssg1 * 4) * w.star;
      }
      case 'w4_all_star_multi': {
        return dLn(1 + prevLv * 0.0065, 1 + nextLv * 0.0065) * w.star;
      }
      case 'w4_all_radiant_multi': {
        return dLn(1 + prevLv * 0.01, 1 + nextLv * 0.01) * w.star;
      }
      case 'w2_golden_floor_multi': {
        var gfC = baseStats.gFloorC;
        var gfm0 = baseStats.gFloorM * (1 + prevLv * 0.03);
        var gfm1 = baseStats.gFloorM * (1 + nextLv * 0.03);
        return dLn((1 - gfC) + gfC * gfm0, (1 - gfC) + gfC * gfm1) * w.floor;
      }
      case 'w2_rainbow_floor_multi': {
        var rbC0 = clamp01(baseStats.rbFloorC + (allocMap.w3_rainbow_floor_chance || 0) * 0.003);
        var rbm0 = baseStats.rbFloorM * (1 + prevLv * 0.02);
        var rbm1 = baseStats.rbFloorM * (1 + nextLv * 0.02);
        return dLn((1 - rbC0) + rbC0 * rbm0, (1 - rbC0) + rbC0 * rbm1) * w.floor;
      }
      case 'w3_rainbow_floor_chance': {
        var rc0 = clamp01(baseStats.rbFloorC + prevLv * 0.003);
        var rc1 = clamp01(baseStats.rbFloorC + nextLv * 0.003);
        var rMult = baseStats.rbFloorM * (1 + (allocMap.w2_rainbow_floor_multi || 0) * 0.02);
        return dLn((1 - rc0) + rc0 * rMult, (1 - rc1) + rc1 * rMult) * w.floor;
      }
      case 'w4_prismatic_floor_multi': {
        var pC = Math.max(0.01, baseStats.prismFloorC);
        var pm0 = baseStats.prismFloorM * (1 + prevLv * 0.005);
        var pm1 = baseStats.prismFloorM * (1 + nextLv * 0.005);
        return dLn((1 - pC) + pC * pm0, (1 - pC) + pC * pm1) * w.floor;
      }
      case 'w3_golden_ore_chance': {
        var go0 = clamp01(baseStats.gOreC + prevLv * 0.002);
        var go1 = clamp01(baseStats.gOreC + nextLv * 0.002);
        return dLn(1 + go0 * (baseStats.gOreM - 1), 1 + go1 * (baseStats.gOreM - 1)) * w.ore;
      }
      case 'w1_triple_craft': {
        var tc0 = clamp01(baseStats.tripleCraft + prevLv * 0.01);
        var tc1 = clamp01(baseStats.tripleCraft + nextLv * 0.01);
        return dLn(1 + 2 * tc0, 1 + 2 * tc1) * w.craft;
      }
      case 'w1_10x_craft': {
        var c10_0 = clamp01(baseStats.craft10x + prevLv * 0.01);
        var c10_1 = clamp01(baseStats.craft10x + nextLv * 0.01);
        return dLn(1 + 9 * c10_0, 1 + 9 * c10_1) * w.craft;
      }
      case 'w1_upgrade_bar_cost': {
        return dLn(Math.max(0.15, 1 - nextLv * 0.05), Math.max(0.15, 1 - prevLv * 0.05)) * w.barCost;
      }
      case 'w3_pickaxe_bomb_dmg': {
        return Math.log(1.08) * (w.damage + 0.5 * w.bombDmg);
      }
      case 'w1_pickaxe_dmg': {
        var pd0 = 1 + baseStats.pickDmgBonus + prevLv * 0.15 + (allocMap.w1_pickaxe_dmg_per_contract || 0) * (estContracts * 0.01);
        return dLn(pd0, pd0 + 0.15) * w.damage;
      }
      case 'w1_pickaxe_dmg_per_contract': {
        var pdc0 = 1 + baseStats.pickDmgBonus + (allocMap.w1_pickaxe_dmg || 0) * 0.15 + prevLv * (estContracts * 0.01);
        return dLn(pdc0, pdc0 + estContracts * 0.01) * w.damage;
      }
      case 'w2_bomb_dmg_per_contract': {
        var bdc0 = 1 + baseStats.bombDmgBonus + prevLv * (estContracts * 0.01);
        return dLn(bdc0, bdc0 + estContracts * 0.01) * w.bombDmg;
      }
      case 'w1_pickaxe_crit_dmg': {
        return dLn(1 + prevLv * 0.08, 1 + nextLv * 0.08) * 0.85 * w.damage;
      }
      case 'w1_pickaxe_super_crit': {
        var sc0 = clamp01(baseStats.superCrit + prevLv * 0.02);
        var sc1 = clamp01(baseStats.superCrit + nextLv * 0.02);
        return dLn(1 + sc0 * (baseStats.superCritDmg - 1), 1 + sc1 * (baseStats.superCritDmg - 1)) * w.damage;
      }
      case 'w2_ultra_crit': {
        var uc0 = clamp01(baseStats.ultraCrit + prevLv * 0.01);
        var uc1 = clamp01(baseStats.ultraCrit + nextLv * 0.01);
        return dLn(1 + uc0 * (baseStats.ultraCritDmg - 1), 1 + uc1 * (baseStats.ultraCritDmg - 1)) * (w.damage + 0.4 * w.bombDmg);
      }
      case 'w3_omega_crit': {
        var oc0 = clamp01(baseStats.omegaCrit + prevLv * 0.02);
        var oc1 = clamp01(baseStats.omegaCrit + nextLv * 0.02);
        return dLn(1 + oc0 * (baseStats.omegaCritDmg - 1), 1 + oc1 * (baseStats.omegaCritDmg - 1)) * (w.damage + 0.4 * w.bombDmg);
      }
      case 'w4_lootfrog_triple': {
        var lf0 = clamp01(baseStats.lootfrogTriple + prevLv * 0.001);
        var lf1 = clamp01(baseStats.lootfrogTriple + nextLv * 0.001);
        return dLn(1 + 2 * lf0, 1 + 2 * lf1) * w.lootfrog;
      }
      case 'w4_golden_void_portal': {
        var vp0 = clamp01(baseStats.gVoidPortalC + prevLv * 0.001);
        var vp1 = clamp01(baseStats.gVoidPortalC + nextLv * 0.001);
        return dLn(1 + vp0 * (baseStats.gVoidPortalM - 1), 1 + vp1 * (baseStats.gVoidPortalM - 1)) * w.portal;
      }
      case 'w4_all_portal_multi': {
        return dLn(1 + prevLv * 0.004, 1 + nextLv * 0.004) * w.portal;
      }
      case 'w4_rune_craft_multi': {
        return dLn(1 + prevLv * 0.005, 1 + nextLv * 0.005) * w.rune;
      }
      default:
        // w1_exp_gain, w1_prestige_point_gain, w2_ore_sell_price -> unlock tax only
        return 0;
    }
  }

  function buildContractLoadoutRecommendation(ctx, catalog) {
    var cd = (catalog && catalog.contractsData) || { sourceUrl: 'https://shminer.miraheze.org/wiki/Contracts', upgrades: [] };
    var upgrades = cd.upgrades || [];
    var s = ctx.statsLower || {};
    var world = Math.max(1, Math.min(4, toNum(ctx.world, 1)));
    var obeliskLevel = Math.max(0, Math.floor(toNum(ctx.obeliskLevel, 0)));
    var unlocked = obeliskLevel >= 12 || world >= 2;
    var opts = ctx.contractOpt || {};
    var buildObj = CONTRACT_BUILDS.find(function (b) { return b.id === opts.build; }) || CONTRACT_BUILDS[0];
    var w = buildObj.weights;

    var capIncrease = Math.max(0, Math.floor(toNum(s.contract_cap_increase, 0)));
    var rawCostRed = toNum(s.contract_upgrade_cost_reduction, 0);
    var costMult = (rawCostRed > 0 && rawCostRed <= 1) ? rawCostRed : 1;

    var arr = toArray(s.contracts_array);
    var hasSaveContracts = arr.length >= 10 && arr.some(function (v) { return toNum(v, 0) > 0; });
    var currentLevels = {};
    var currentSpentCP = 0;
    for (var i = 0; i < upgrades.length; i++) {
      var u0 = upgrades[i];
      var cLv = hasSaveContracts ? Math.max(0, Math.floor(toNum(arr[u0.index], 0))) : 0;
      currentLevels[u0.id] = cLv;
      for (var lv = 1; lv <= cLv; lv++) {
        currentSpentCP += contractLevelCost(u0, lv, costMult);
      }
    }

    var rawPts = opts.points;
    var budgetCP = (rawPts !== null && rawPts !== undefined && rawPts !== '' && Number.isFinite(Number(rawPts)) && Number(rawPts) >= 0)
      ? Math.floor(Number(rawPts))
      : (currentSpentCP > 0 ? currentSpentCP : 10000);

    var estContracts = Math.max(200, Math.round(budgetCP / 15));

    // Subtract currently equipped contract bonuses so baseline reflects unallocated stats.
    var curLv = function (id) { return currentLevels[id] || 0; };
    var rawSpd = toNum(s.game_speed_multi, 1);
    var rawRech = toNum(s.bomb_recharge_speed_multi, toNum(s.bomb_recharge_rate, 1));
    var rawVein = toNum(s.vein_income_multi, 1);
    var rawSS = toNum(s.super_star_spawn_rate_multi, 1);
    var rawGVC = toNum(s.golden_vein_chance, 0) / 100;
    var rawGVM = toNum(s.golden_vein_multi, 3);
    var rawGFC = toNum(s.golden_floor_chance, 10) / 100;
    var rawGFM = toNum(s.golden_floor_multi, 5);
    var rawRBC = toNum(s.rainbow_floor_chance, 0) / 100;
    var rawRBM = toNum(s.rainbow_floor_multi, 50);
    var rawGOC = toNum(s.golden_ore_chance, 0) / 100;
    var rawGOM = toNum(s.golden_ore_multi, 3);
    var rawTC = toNum(s.triple_craft_chance, 0) / 100;
    var raw10C = toNum(s.craft_10x_chance, 0) / 100;
    var rawSnC = toNum(s.super_star_supernova_chance, 0) / 100;
    var rawSnM = Math.max(2, toNum(s.super_star_supernova_multi, 10));

    var baseStats = {
      gameSpeed: Math.max(1, rawSpd - curLv('w2_base_game_speed') * 0.01),
      bombRecharge: Math.max(1, rawRech - curLv('w1_bomb_recharge') * 0.03),
      veinIncome: Math.max(1, rawVein - curLv('w2_vein_income') * 0.04),
      gVeinC: Math.max(0, rawGVC - curLv('w2_golden_vein_chance') * 0.01),
      gVeinM: Math.max(1.5, rawGVM),
      rbVeinC: Math.max(0.01, toNum(s.rainbow_vein_chance, 1) / 100),
      rbVeinM: Math.max(1.5, toNum(s.rainbow_vein_multi, 3) / (1 + curLv('w4_rainbow_vein_multi') * 0.01)),
      ssSpawn: Math.max(1, rawSS - curLv('w2_super_star_spawn') * 0.03),
      snChance: Math.max(0, rawSnC - curLv('w2_super_star_supernova') * 0.0015),
      snMulti: rawSnM,
      starSgC: Math.max(0, toNum(s.star_supergiant_chance, 0) / 100 - curLv('w3_star_supergiant') * 0.002),
      ssSgC: Math.max(0, toNum(s.super_star_supergiant_chance, 0) / 100 - curLv('w3_super_star_supergiant') * 0.001),
      allStarM: Math.max(1, toNum(s.all_star_multi, 1) - curLv('w4_all_star_multi') * 0.0065),
      radiantM: Math.max(1, toNum(s.star_radiant_multi, 1) - curLv('w4_all_radiant_multi') * 0.01),
      gFloorC: clamp01(rawGFC),
      gFloorM: Math.max(1.5, rawGFM / (1 + curLv('w2_golden_floor_multi') * 0.03)),
      rbFloorC: Math.max(0, rawRBC - curLv('w3_rainbow_floor_chance') * 0.003),
      rbFloorM: Math.max(2, rawRBM / (1 + curLv('w2_rainbow_floor_multi') * 0.02)),
      prismFloorC: Math.max(0, toNum(s.prismatic_floor_chance, 0.5) / 100),
      prismFloorM: Math.max(1.03, toNum(s.prismatic_floor_multi, 5) / (1 + curLv('w4_prismatic_floor_multi') * 0.005)),
      gOreC: Math.max(0, rawGOC - curLv('w3_golden_ore_chance') * 0.002),
      gOreM: Math.max(1.5, rawGOM),
      tripleCraft: Math.max(0, rawTC - curLv('w1_triple_craft') * 0.01),
      craft10x: Math.max(0, raw10C - curLv('w1_10x_craft') * 0.01),
      barCostMult: Math.max(0.2, toNum(s.bar_craft_cost_multi, 1) + curLv('w1_upgrade_bar_cost') * 0.05),
      pickDmgBonus: Math.max(0, toNum(s.pickaxe_damage_contract_bonus, 0)),
      bombDmgBonus: Math.max(0, toNum(s.bomb_damage_contract_bonus, 0)),
      critDmg: Math.max(2, toNum(s.pickaxe_crit_damage, 2) - curLv('w1_pickaxe_crit_dmg') * 0.08),
      superCrit: Math.max(0, toNum(s.pickaxe_super_crit_chance, 0) / 100 - curLv('w1_pickaxe_super_crit') * 0.02),
      superCritDmg: Math.max(2, toNum(s.pickaxe_super_crit_damage, 3)),
      ultraCrit: Math.max(0, toNum(s.pickaxe_ultra_crit_chance, 0) / 100 - curLv('w2_ultra_crit') * 0.01),
      ultraCritDmg: Math.max(3, toNum(s.pickaxe_ultra_crit_damage, 5)),
      omegaCrit: Math.max(0, toNum(s.pickaxe_omega_crit_chance, 0) / 100 - curLv('w3_omega_crit') * 0.02),
      omegaCritDmg: Math.max(5, toNum(s.pickaxe_omega_crit_damage, 8)),
      lootfrogTriple: Math.max(0, toNum(s.lootfrog_triple_spawn_chance, 0) / 100 - curLv('w4_lootfrog_triple') * 0.001),
      gVoidPortalC: Math.max(0, toNum(s.golden_void_portal_chance, 0) / 100 - curLv('w4_golden_void_portal') * 0.001),
      gVoidPortalM: Math.max(1.5, toNum(s.golden_void_portal_multi, 3)),
      allPortalM: Math.max(1, toNum(s.all_portal_multi, 1) - curLv('w4_all_portal_multi') * 0.004),
      runeCraftM: Math.max(1, toNum(s.rune_craft_multi, 1) - curLv('w4_rune_craft_multi') * 0.005)
    };

    var byWorldUpgrades = { 1: [], 2: [], 3: [], 4: [] };
    var alloc = {};
    var maxLevels = {};
    for (var ui = 0; ui < upgrades.length; ui++) {
      var up = upgrades[ui];
      alloc[up.id] = 0;
      maxLevels[up.id] = up.baseMax + capIncrease;
      if (byWorldUpgrades[up.world]) byWorldUpgrades[up.world].push(up);
    }

    var isEligible = function (up) {
      return up.world <= world && up.obMin <= obeliskLevel;
    };

    var remaining = budgetCP;
    var spent = 0;
    var totalLogGain = 0;
    var perUpgLogGain = {};

    var safety = 0;
    while (remaining > 0 && safety < 1500) {
      safety++;
      var bestBundle = null;
      var bestRatio = 0;
      for (var ei = 0; ei < upgrades.length; ei++) {
        var cand = upgrades[ei];
        if (!isEligible(cand)) continue;
        var curA = alloc[cand.id];
        if (curA >= maxLevels[cand.id]) continue;

        var bundle = [];
        var bCost = 0;
        var bGain = 0;
        if (curA === 0) {
          var wList = byWorldUpgrades[cand.world] || [];
          var blocked = false;
          for (var wi = 0; wi < wList.length; wi++) {
            var pre = wList[wi];
            if (pre.order < cand.order && alloc[pre.id] === 0) {
              if (!isEligible(pre)) { blocked = true; break; }
              var pCost = contractLevelCost(pre, 1, costMult);
              bCost += pCost;
              bGain += contractMarginalGain(pre, 1, alloc, baseStats, w, estContracts);
              bundle.push({ upg: pre, nextLv: 1, cost: pCost });
            }
          }
          if (blocked) continue;
          var c1Cost = contractLevelCost(cand, 1, costMult);
          bCost += c1Cost;
          bGain += contractMarginalGain(cand, 1, alloc, baseStats, w, estContracts);
          bundle.push({ upg: cand, nextLv: 1, cost: c1Cost });
        } else {
          var nextLv = curA + 1;
          var nCost = contractLevelCost(cand, nextLv, costMult);
          bCost = nCost;
          bGain = contractMarginalGain(cand, nextLv, alloc, baseStats, w, estContracts);
          bundle.push({ upg: cand, nextLv: nextLv, cost: nCost });
        }

        if (bCost <= remaining && bCost > 0 && bGain > 0) {
          var ratio = bGain / bCost;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestBundle = { steps: bundle, cost: bCost, gain: bGain };
          }
        }
      }
      if (!bestBundle) break;
      for (var bi = 0; bi < bestBundle.steps.length; bi++) {
        var st = bestBundle.steps[bi];
        var sg = contractMarginalGain(st.upg, st.nextLv, alloc, baseStats, w, estContracts);
        alloc[st.upg.id] = st.nextLv;
        perUpgLogGain[st.upg.id] = (perUpgLogGain[st.upg.id] || 0) + sg;
      }
      spent += bestBundle.cost;
      remaining -= bestBundle.cost;
      totalLogGain += bestBundle.gain;
    }

    // Score current save allocation on the same build metric for comparison.
    var currentLogGain = 0;
    if (hasSaveContracts) {
      var tmpAlloc = {};
      for (var ci = 0; ci < upgrades.length; ci++) tmpAlloc[upgrades[ci].id] = 0;
      for (var cj = 0; cj < upgrades.length; cj++) {
        var cu = upgrades[cj];
        var cl = currentLevels[cu.id] || 0;
        for (var k = 1; k <= cl; k++) {
          currentLogGain += contractMarginalGain(cu, k, tmpAlloc, baseStats, w, estContracts);
          tmpAlloc[cu.id] = k;
        }
      }
    }

    var items = [];
    var byWorld = { 1: [], 2: [], 3: [], 4: [] };
    for (var ii = 0; ii < upgrades.length; ii++) {
      var u = upgrades[ii];
      var elig = isEligible(u);
      var tLv = alloc[u.id] || 0;
      var cLv2 = currentLevels[u.id] || 0;
      var mLv = maxLevels[u.id];
      var uSpent = 0;
      for (var sl = 1; sl <= tLv; sl++) uSpent += contractLevelCost(u, sl, costMult);
      var nextCost = (elig && tLv < mLv) ? contractLevelCost(u, tLv + 1, costMult) : null;
      var firstGain = contractMarginalGain(u, 1, alloc, baseStats, w, estContracts);
      var row = {
        index: u.index,
        id: u.id,
        world: u.world,
        order: u.order,
        name: u.name,
        shortName: u.shortName,
        obMin: u.obMin,
        eligible: elig,
        targetLv: tLv,
        maxLv: mLv,
        currentLv: cLv2,
        delta: tLv - cLv2,
        totalCost: uSpent,
        nextLvCost: nextCost,
        isTaxOnly: tLv === 1 && firstGain <= 0,
        estGainPct: Math.round((Math.exp(perUpgLogGain[u.id] || 0) - 1) * 1000) / 10
      };
      items.push(row);
      if (byWorld[u.world]) byWorld[u.world].push(row);
    }

    var totalGainPct = Math.round((Math.exp(totalLogGain) - 1) * 1000) / 10;
    var currentGainPct = hasSaveContracts ? Math.round((Math.exp(currentLogGain) - 1) * 1000) / 10 : 0;
    var upgradeGainVsCurrentPct = hasSaveContracts
      ? Math.round((Math.exp(totalLogGain - currentLogGain) - 1) * 1000) / 10
      : null;

    return {
      unlocked: unlocked,
      world: world,
      obeliskLevel: obeliskLevel,
      build: buildObj.id,
      buildLabel: buildObj.label,
      builds: CONTRACT_BUILDS.map(function (b) { return { id: b.id, label: b.label }; }),
      budgetCP: budgetCP,
      spentCP: spent,
      remainingCP: remaining,
      currentSpentCP: currentSpentCP,
      hasSaveContracts: hasSaveContracts,
      capIncrease: capIncrease,
      costMult: Math.round(costMult * 1000) / 1000,
      totalGainPct: totalGainPct,
      currentGainPct: currentGainPct,
      upgradeGainVsCurrentPct: upgradeGainVsCurrentPct,
      items: items,
      byWorld: byWorld,
      sourceUrl: cd.sourceUrl
    };
  }

  function buildConstructRecommendation(ctx, catalog, stargazing) {
    var sourceUrl = 'https://shminer.miraheze.org/wiki/Construct';
    var unlockObelisk = 19;
    var veinUpgrades = (stargazing && stargazing.veinUpgrades)
      ? stargazing.veinUpgrades
      : buildVeinUpgradesSummary(ctx, catalog);

    if (ctx.obeliskLevel < unlockObelisk) {
      return {
        unlocked: false,
        unlockObelisk: unlockObelisk,
        nextAction: 'Reach Obelisk ' + unlockObelisk + ' to unlock Construct',
        cost: 'OB ' + unlockObelisk,
        reason: 'Construct (Vein Research, Statues & Monuments) unlocks at Obelisk ' + unlockObelisk + '.',
        veinUpgrades: veinUpgrades,
        monuments: [],
        nextMonument: null,
        statues: { sets: [], nextStatueStep: null },
        nextVeinResearchAction: null,
        nextMonumentAction: null,
        queue: [],
        sourceUrl: sourceUrl
      };
    }

    var sgCatalog = (catalog && catalog.stargazing) ? catalog.stargazing : {};
    var veins = Array.isArray(sgCatalog.veins) ? sgCatalog.veins : [];
    var hasVeinData = hasVeinResearchData(ctx);
    var researchedCount = veinUpgrades.researchedCount || 0;

    // 1. Monuments
    var monumentDefs = [
      {
        id: 'monument-w2',
        name: 'World 2 Monument',
        targetWorld: 2,
        unlockObelisk: 19,
        requiredVeinIndex: 2,
        requiredVeinName: 'Virtual Vein',
        cost: '2,000 Gems + 2k Stone/Magma/Virtual Veins',
        readyLabel: 'Ready to Build',
        unlockCode: 'WORLDTWOBABY',
        unlockCodeReward: '20x Gifts',
        unlockCodeStepId: 'code-w2-worldtwobaby',
        reason: 'Unlocks World 2 (Floors 43–72), W2 Contracts & Workshop. Build after all 9 W1 Statues & 39 Challenges.'
      },
      {
        id: 'monument-w3',
        name: 'World 3 Monument',
        targetWorld: 3,
        unlockObelisk: 42,
        requiredVeinIndex: 10,
        requiredVeinName: 'Volcano Vein',
        cost: '7,500 Gems + 750k Valley/Jungle/Volcano Veins',
        readyLabel: 'Ready (OB 42+ W3 Quick Dip)',
        unlockCode: 'WTHREEPTWO',
        unlockCodeReward: '30x Gifts',
        unlockCodeStepId: 'code-w3-wthreeptwo',
        reason: 'Unlocks World 3 (Floors 73–102) and Jurassic Veins → Telescope Lv 14 → Orion Star.'
      },
      {
        id: 'monument-w4',
        name: 'World 4 Monument',
        targetWorld: 4,
        unlockObelisk: 64,
        requiredVeinIndex: 15,
        requiredVeinName: 'Neon Vein',
        cost: '1M Gems + 1q Industrial/Warfront/Neon Veins',
        readyLabel: 'Ready to Build',
        unlockCode: 'ANOTHERWORLDMAKEITSTOP',
        unlockCodeReward: '40x Gifts',
        unlockCodeStepId: 'code-w4-anotherworld',
        reason: 'Unlocks World 4 (Floors 103–132). Starts with -80% speed debuff.'
      }
    ];
    var monuments = monumentDefs.map(function (md) {
      var built = ctx.world >= md.targetWorld;
      var obReady = ctx.obeliskLevel >= md.unlockObelisk;
      var missingVein = Boolean(!built && hasVeinData && researchedCount <= md.requiredVeinIndex);
      var unlockCodeRedeemed = Boolean(ctx.checkedSet.has(md.unlockCodeStepId) || hasManualFlag(ctx.manualState, 'ownedGems', md.unlockCodeStepId));
      var statusLabel = built
        ? 'Built ✓'
        : (!obReady
            ? ('Unlocks OB ' + md.unlockObelisk)
            : (missingVein ? ('Needs ' + md.requiredVeinName) : md.readyLabel));
      return {
        id: md.id,
        name: md.name,
        targetWorld: md.targetWorld,
        unlockObelisk: md.unlockObelisk,
        requiredVeinIndex: md.requiredVeinIndex,
        requiredVeinName: md.requiredVeinName,
        cost: md.cost,
        built: built,
        obReady: obReady,
        missingVein: missingVein,
        statusLabel: statusLabel,
        unlockCode: md.unlockCode,
        unlockCodeReward: md.unlockCodeReward,
        unlockCodeStepId: md.unlockCodeStepId,
        unlockCodeRedeemed: unlockCodeRedeemed,
        reason: md.reason
      };
    });
    var nextMonument = monuments.find(function (m) { return !m.built; }) || null;

    // 2. Statues
    var statueCatalog = (catalog && catalog.exportMappings && Array.isArray(catalog.exportMappings.statues))
      ? catalog.exportMappings.statues
      : [];
    var sStats = ctx.statsLower || {};
    var tierLabels = ['Unbuilt', 'Built', 'Gilded', 'Platinized', 'Infernal'];

    function buildStatueSet(setNum, label) {
      var items = [];
      var built = 0;
      var gilded = 0;
      var plat = 0;
      for (var i = 0; i < 9; i++) {
        var tier = ctx.statsLower ? Math.max(0, Math.floor(toNum(sStats['statue_' + i + '_set' + setNum], 0))) : 0;
        if (tier >= 1) built++;
        if (tier >= 2) gilded++;
        if (tier >= 3) plat++;
        var stDef = statueCatalog[i];
        items.push({
          index: i,
          name: (stDef && stDef.name) ? stDef.name : ('Statue #' + (i + 1)),
          tier: tier,
          tierLabel: tierLabels[Math.min(tier, tierLabels.length - 1)]
        });
      }
      var statusSummary = plat >= 9
        ? '9/9 Plat ✓'
        : (built + '/9 Built • ' + gilded + '/9 Gilded • ' + plat + '/9 Plat');
      return {
        setNum: setNum,
        label: label,
        built: built,
        gilded: gilded,
        plat: plat,
        total: 9,
        statusSummary: statusSummary,
        items: items
      };
    }

    var sets = [buildStatueSet(1, 'World 1 Statues (Set 1)')];
    if (ctx.world >= 3 || ctx.obeliskLevel >= 42) {
      sets.push(buildStatueSet(2, 'World 3 Statues (Set 2)'));
    }
    if (ctx.world >= 4 || ctx.obeliskLevel >= 64) {
      sets.push(buildStatueSet(3, 'World 4 Statues (Set 3)'));
    }

    var w1 = sets[0];
    var w3 = sets.find(function (st) { return st.setNum === 2; }) || null;
    var nextStatueStep = null;
    if (w1.built < 9) {
      nextStatueStep = {
        title: 'Build World 1 Statues (' + w1.built + '/9)',
        cost: '900 Gems each',
        reason: 'Alternate Statue → Vein → Statue. Best order: Middle, Bottom-Left, Bottom-Middle, Middle-Right, Top-Left.'
      };
    } else if (w1.gilded < 9 && ctx.obeliskLevel >= 23) {
      nextStatueStep = {
        title: 'Gild World 1 Statues (' + w1.gilded + '/9)',
        cost: '1,600 Gems each',
        reason: 'All 9 W1 Statues must be gilded before platinizing (and for Extreme Challenge 6).'
      };
    } else if (w1.plat < 9 && ctx.obeliskLevel >= 35) {
      nextStatueStep = {
        title: 'Platinize World 1 Statues (' + w1.plat + '/9)',
        cost: '31,500 Gems total',
        reason: 'Run Plat Strat loop (Void + Chain + Elixir on Floor 60 → Floor 1).'
      };
    } else if (w3 && w3.built < 9 && ctx.obeliskLevel >= 60) {
      nextStatueStep = {
        title: 'Build World 3 Statues (' + w3.built + '/9)',
        cost: '54,000 Gems total',
        reason: 'Build all 9 W3 Statues before pushing Fishing Tributes.'
      };
    } else if (w3 && w3.gilded < 9 && ctx.obeliskLevel >= 60) {
      nextStatueStep = {
        title: 'Gild World 3 Statues (' + w3.gilded + '/9)',
        cost: 'W3 Statue Gilds',
        reason: 'Push W3 Statue gilds and first 2–4 plats alongside Tributes Phase 1.'
      };
    } else if (w3 && w3.plat < 9 && ctx.obeliskLevel >= 62) {
      nextStatueStep = {
        title: 'Platinize World 3 Statues (' + w3.plat + '/9)',
        cost: 'W3 Statue Plats',
        reason: 'Finish W3 Statue plats 5–9 before World 4 Monument.'
      };
    }

    // 3. Top Construct Recommendation
    var nextAction = 'All Unlocked Construct Milestones Complete';
    var cost = '—';
    var reason = 'Keep buying 2x Vein Spawn upgrades as veins are needed.';
    var nextVeinResearchAction = null;
    var nextMonumentAction = null;

    var sgOutstanding = Array.isArray(veinUpgrades.outstandingNeededVeins) ? veinUpgrades.outstandingNeededVeins : [];
    var sgUrgentVein = sgOutstanding.length > 0 && sgOutstanding[0].index <= 11;
    var urgentMonumentVein = (hasVeinData && nextMonument && nextMonument.obReady && nextMonument.missingVein);
    var urgentJurassicVein = (hasVeinData && ctx.world >= 3 && ctx.obeliskLevel >= 42 && researchedCount < 12);

    if (hasVeinData && (sgUrgentVein || urgentMonumentVein || urgentJurassicVein)) {
      var targetV = veins[researchedCount];
      if (targetV && targetV.world <= ctx.world) {
        nextAction = 'Research ' + targetV.name + ' (Construct)';
        cost = targetV.unlockCost || 'Veins / Ore';
        if (sgUrgentVein && sgOutstanding[0].index === targetV.index) {
          reason = 'Needed before ' + sgOutstanding[0].neededFor + ' in Stargazing.';
        } else if (urgentMonumentVein) {
          reason = 'Needed to build ' + nextMonument.name + ' (' + nextMonument.cost + ').';
        } else {
          reason = 'Needed for W3 Quick Dip (63,663 Jurassic Veins → Telescope Lv 14 → Orion Star).';
        }
        nextVeinResearchAction = {
          index: targetV.index,
          name: targetV.name,
          targetResearchedCount: targetV.index + 1
        };
      }
    } else if (nextMonument && nextMonument.obReady && !nextMonument.missingVein && (nextMonument.targetWorld !== 2 || w1.built >= 9)) {
      nextAction = 'Build ' + nextMonument.name;
      cost = nextMonument.cost;
      reason = nextMonument.reason;
      nextMonumentAction = {
        id: nextMonument.id,
        name: nextMonument.name,
        targetWorld: nextMonument.targetWorld
      };
    } else if (nextStatueStep) {
      nextAction = nextStatueStep.title;
      cost = nextStatueStep.cost;
      reason = nextStatueStep.reason;
    } else if (veinUpgrades.nextResearch && !veinUpgrades.nextResearch.worldLocked) {
      nextAction = 'Research ' + veinUpgrades.nextResearch.name + ' (Construct)';
      cost = veinUpgrades.nextResearch.unlockCost || 'Veins / Ore';
      reason = 'Unlock the next vein tier in Construct Research.';
      nextVeinResearchAction = {
        index: veinUpgrades.nextResearch.index,
        name: veinUpgrades.nextResearch.name,
        targetResearchedCount: veinUpgrades.nextResearch.index + 1
      };
    }

    var queue = [];
    if (nextVeinResearchAction) {
      queue.push({ title: '[Vein] ' + nextAction, cost: cost, reason: reason });
    }
    if (nextMonument && nextMonument.obReady && !nextMonument.built) {
      queue.push({ title: '[Monument] ' + nextMonument.name, cost: nextMonument.cost, reason: nextMonument.statusLabel });
    }
    if (nextStatueStep && nextStatueStep.title !== nextAction) {
      queue.push({ title: '[Statues] ' + nextStatueStep.title, cost: nextStatueStep.cost, reason: nextStatueStep.reason });
    }
    if (veinUpgrades.next2xSpawn && !veinUpgrades.next2xSpawn.worldLocked && !veinUpgrades.next2xSpawn.needsResearch) {
      queue.push({
        title: '[2x Spawn] ' + veinUpgrades.next2xSpawn.name,
        cost: veinUpgrades.next2xSpawn.spawn2xCost,
        reason: 'Doubles spawn rate for ' + veinUpgrades.next2xSpawn.name + '.'
      });
    }

    return {
      unlocked: true,
      unlockObelisk: unlockObelisk,
      nextAction: nextAction,
      cost: cost,
      reason: reason,
      veinUpgrades: veinUpgrades,
      monuments: monuments,
      nextMonument: nextMonument,
      statues: {
        sets: sets,
        nextStatueStep: nextStatueStep
      },
      nextVeinResearchAction: nextVeinResearchAction,
      nextMonumentAction: nextMonumentAction,
      queue: queue,
      sourceUrl: sourceUrl
    };
  }

  function buildStargazingRecommendation(ctx, catalog) {
    var sgCatalog = (catalog && catalog.stargazing) ? catalog.stargazing : {};
    var sourceUrl = sgCatalog.sourceUrl || 'https://shminer.miraheze.org/wiki/Stargazing';
    var unlockObelisk = toNum(sgCatalog.unlockObelisk, 23);

    if (ctx.obeliskLevel < unlockObelisk) {
      return {
        unlocked: false,
        unlockObelisk: unlockObelisk,
        currentWorld: ctx.world,
        nextAction: 'Unlock Stargazing at Obelisk ' + unlockObelisk,
        nextRegular: null,
        nextSuperStar: null,
        holdSuperStars: true,
        holdSuperStarsCost: 0,
        holdSuperStarsTargets: [],
        holdSuperStarsExplanation: '',
        remainingVeinTotals: [],
        nextLevelCosts: [],
        cost: 'OB ' + unlockObelisk,
        reason: 'Stargazing upgrades unlock at Obelisk ' + unlockObelisk + '.',
        queue: [],
        sourceUrl: sourceUrl
      };
    }

    var regArr = ctx.statsLower ? toArray(ctx.statsLower.stars_regular_upgrades_array) : [];
    var ssArr = ctx.statsLower ? toArray(ctx.statsLower.stars_super_star_upgrades_array) : [];
    var sgLo = (ctx.manualState && ctx.manualState.levelOverrides) || {};
    var sgRegOv = sgLo.starRegular || {};
    var sgSsOv = sgLo.starSuper || {};
    var telescopeLv = ctx.statsLower ? toNum(regArr[0], 0) : Math.max(Math.min(23, Math.max(1, ctx.obeliskLevel - 22)), toNum(sgRegOv[0], 0));
    var capperUpperLv = ctx.statsLower ? toNum(regArr[8], 0) : toNum(sgRegOv[8], 0);

    var regularUpgrades = Array.isArray(sgCatalog.regularUpgrades) ? sgCatalog.regularUpgrades : [];
    var ssUpgrades = Array.isArray(sgCatalog.superStarUpgrades) ? sgCatalog.superStarUpgrades : [];
    var veins = Array.isArray(sgCatalog.veins) ? sgCatalog.veins : [];
    var veinWorldByName = {};
    var veinByName = {};
    for (var vi = 0; vi < veins.length; vi++) {
      veinWorldByName[veins[vi].name] = toNum(veins[vi].world, 1);
      veinByName[veins[vi].name] = veins[vi];
    }

    // Check exact remaining Super Star milestones & Vein costs on Regular Upgrades
    var totalPendingSSCost = 0;
    var pendingSSTargets = [];
    var unmaxedRegular = [];
    var nextLevelCosts = [];
    var veinTotalsMap = {};
    for (var i = 0; i < regularUpgrades.length; i++) {
      var u = regularUpgrades[i];
      var cur = ctx.statsLower ? toNum(regArr[u.index], 0) : toNum(sgRegOv[u.index], 0);
      var maxLv = toNum(u.maxLevel, 20);
      var currentCap = (u.index >= 4 && u.index <= 7) ? Math.min(maxLv, 20 + capperUpperLv) : maxLv;
      var milestones = Array.isArray(u.superStarMilestones) ? u.superStarMilestones : [];
      var remainingMilestones = [];
      var nextLevelSSCost = 0;
      for (var m = 0; m < milestones.length; m++) {
        var ms = milestones[m];
        var mLv = toNum(ms.level, 0);
        var mCost = toNum(ms.cost, 0);
        if (mLv > cur && mLv <= maxLv) {
          remainingMilestones.push(ms);
          totalPendingSSCost += mCost;
          if (mLv === cur + 1) {
            nextLevelSSCost = mCost;
          }
        }
      }
      if (remainingMilestones.length > 0) {
        pendingSSTargets.push(
          u.name + ' (' + remainingMilestones.map(function (ms) {
            return 'Lv ' + ms.level + ': ' + toNum(ms.cost, 0).toLocaleString('en-US') + ' SS';
          }).join(', ') + ')'
        );
      } else if (u.usesSuperStars && milestones.length === 0 && cur < Math.min(15, maxLv)) {
        pendingSSTargets.push(u.name + ' (Lv ' + cur + '/' + Math.min(15, maxLv) + ')');
      }

      if (cur < currentCap) {
        var tReq = toNum(u.telescopeReq, 0);
        if (telescopeLv >= tReq) {
          var nextCostObj = computeSgRegularLevelCost(u, cur + 1);
          var nextWorldOk = !nextCostObj || nextCostObj.resource === 'Super Star' ||
            (veinWorldByName[nextCostObj.resource] || 1) <= ctx.world;
          if (nextCostObj && nextWorldOk) {
            nextLevelCosts.push({
              index: u.index,
              name: u.name,
              nextLevel: cur + 1,
              currentCap: currentCap,
              amount: nextCostObj.amount,
              resource: nextCostObj.resource,
              label: nextCostObj.label
            });
          }
          for (var lv = cur + 1; lv <= currentCap; lv++) {
            var cLv = computeSgRegularLevelCost(u, lv);
            if (!cLv) continue;
            var resWorld = cLv.resource === 'Super Star' ? 1 : (veinWorldByName[cLv.resource] || 1);
            if (resWorld > ctx.world) continue;
            if (!veinTotalsMap[cLv.resource]) {
              veinTotalsMap[cLv.resource] = { resource: cLv.resource, totalAmount: 0, levelsCount: 0, upgrades: {} };
            }
            veinTotalsMap[cLv.resource].totalAmount += cLv.amount;
            veinTotalsMap[cLv.resource].levelsCount += 1;
            veinTotalsMap[cLv.resource].upgrades[u.name] = true;
          }
          unmaxedRegular.push({
            index: u.index,
            id: u.id,
            name: u.name,
            currentLevel: cur,
            maxLevel: currentCap,
            fullMaxLevel: maxLv,
            usesSuperStars: Boolean(u.usesSuperStars),
            nextLevelSSCost: nextLevelSSCost,
            nextCostAmount: nextCostObj ? nextCostObj.amount : 0,
            nextCostResource: nextCostObj ? nextCostObj.resource : '',
            nextCostLabel: nextCostObj ? nextCostObj.label : '',
            avoidEarly: Boolean(u.avoidEarly),
            priorityRank: toNum(u.priorityRank, 99),
            costNote: nextCostObj ? nextCostObj.label : (u.costNote || 'Veins / Super Stars'),
            effect: u.effect || '',
            reason: u.reason || ''
          });
        }
      }
    }

    var remainingVeinTotals = Object.keys(veinTotalsMap).map(function (k) {
      var entry = veinTotalsMap[k];
      var uNames = Object.keys(entry.upgrades);
      return {
        resource: entry.resource,
        totalAmount: entry.totalAmount,
        totalLabel: formatCompactNumber(entry.totalAmount),
        levelsCount: entry.levelsCount,
        upgradesLabel: uNames.join(', ')
      };
    }).sort(function (a, b) {
      if (a.resource === 'Super Star') return 1;
      if (b.resource === 'Super Star') return -1;
      return b.totalAmount - a.totalAmount;
    });

    var holdSuperStars = pendingSSTargets.length > 0;
    var holdSuperStarsExplanation = holdSuperStars
      ? 'Save ' + totalPendingSSCost.toLocaleString('en-US') + ' Super Stars (don\'t spend in the Super Star Upgrades tab yet) — needed for Regular Upgrade milestones: ' +
        pendingSSTargets.join('; ') + '. Keep buying Regular Upgrades with Veins meanwhile.'
      : '';

    // Vein Upgrades (Construct Research & 2x Spawn)
    var hasVeinData = hasVeinResearchData(ctx);
    var veinUpgrades = buildVeinUpgradesSummary(ctx, catalog);
    var researchedCount = veinUpgrades.researchedCount;

    // Defer avoidEarly ("Super Star Supergiant Chance", "All Star Multiplier") when non-deferred upgrades remain
    var nonDeferredReg = unmaxedRegular.filter(function (u) { return !u.avoidEarly; });
    var regPool = nonDeferredReg.length > 0 ? nonDeferredReg : unmaxedRegular;
    regPool.sort(function (a, b) { return a.priorityRank - b.priorityRank; });

    // Check required Vein Research for every upgrade in regPool
    var teleVeinMap = sgCatalog.telescopeVeinByLevel || {};
    for (var rp = 0; rp < regPool.length; rp++) {
      var ru = regPool[rp];
      var rVein = null;
      if (ru.id === 'upgrade-telescope') {
        var rIdx = teleVeinMap[String(ru.currentLevel + 1)];
        if (typeof rIdx === 'number' && veins[rIdx]) {
          rVein = veins[rIdx];
        }
      } else if (ru.nextCostResource && veinByName[ru.nextCostResource]) {
        rVein = veinByName[ru.nextCostResource];
      }
      ru.reqVein = rVein;
      ru.reqVeinWorldLocked = Boolean(rVein && rVein.world > ctx.world);
      ru.reqVeinUnresearched = Boolean(hasVeinData && rVein && rVein.world <= ctx.world && rVein.index >= researchedCount);
    }

    var nextRegular = regPool.find(function (u) { return !u.reqVeinWorldLocked && !u.reqVeinUnresearched; })
      || regPool.find(function (u) { return !u.reqVeinWorldLocked; })
      || (regPool.length > 0 ? regPool[0] : null);
    if (regPool.length > 0 && regPool[0].reqVeinWorldLocked && regPool[0].reqVein) {
      var topV = regPool[0].reqVein;
      veinUpgrades.veinBlocker = regPool[0].name + ' Lv ' + (regPool[0].currentLevel + 1) + ' needs ' +
        topV.name + ' (#' + (topV.index + 1) + ', World ' + topV.world + ' — unlock World ' + topV.world + ' first).';
    }

    var nextVeinResearchAction = null;
    var outstandingVeinQueue = [];
    if (nextRegular && nextRegular.reqVeinUnresearched && nextRegular.reqVein) {
      var neededForLabel = nextRegular.name + ' Lv ' + (nextRegular.currentLevel + 1);
      var outstandingChain = veins
        .slice(researchedCount, nextRegular.reqVein.index + 1)
        .filter(function (v) { return v && v.world <= ctx.world; });
      if (outstandingChain.length > 0) {
        veinUpgrades.outstandingNeededVeins = outstandingChain.map(function (v) {
          return {
            index: v.index,
            name: v.name,
            world: v.world,
            unlockCost: v.unlockCost,
            targetResearchedCount: v.index + 1,
            neededFor: neededForLabel
          };
        });
        veinUpgrades.veinBlocker = 'Needed before ' + neededForLabel + ': research ' +
          outstandingChain.map(function (v) { return v.name; }).join(' → ') + ' in Construct.';
        nextVeinResearchAction = {
          index: outstandingChain[0].index,
          name: outstandingChain[0].name,
          targetResearchedCount: outstandingChain[0].index + 1
        };
        outstandingVeinQueue = outstandingChain.map(function (v) {
          return {
            title: '[Vein] Research ' + v.name,
            cost: v.unlockCost,
            reason: 'Needed for ' + neededForLabel
          };
        });
      }
    }

    // Super Star upgrades (only genuinely unlocked ones)
    var ssWeights = { 0: 1.3, 1: 1.2, 2: 1.0, 3: 1.4, 4: 2.5 };
    function estimateSsCost(costNote, curLv) {
      if (!costNote) return null;
      var m = String(costNote).match(/Base\s+([\d,]+(?:\.\d+)?)\s*SS,\s*([\d.]+)x/i);
      if (!m) return null;
      var base = parseFloat(m[1].replace(/,/g, ''));
      var scale = parseFloat(m[2]);
      if (!Number.isFinite(base) || !Number.isFinite(scale)) return null;
      return Math.round(base * Math.pow(scale, curLv));
    }
    var unmaxedSS = [];
    for (var j = 0; j < ssUpgrades.length; j++) {
      var s = ssUpgrades[j];
      var sCur = ctx.statsLower ? toNum(ssArr[s.index], 0) : toNum(sgSsOv[s.index], 0);
      if (sCur < toNum(s.maxLevel, 10)) {
        var sTReq = toNum(s.telescopeReq, 0);
        var prevReq = toNum(s.unlockPrevLevel, 0);
        var prevCur = s.index > 0 ? (ctx.statsLower ? toNum(ssArr[s.index - 1], 0) : toNum(sgSsOv[s.index - 1], 0)) : 999;
        if (telescopeLv >= sTReq && prevCur >= prevReq) {
          var estCost = estimateSsCost(s.costNote, sCur);
          var rawCostNote = s.costNote || 'Super Stars';
          unmaxedSS.push({
            index: s.index,
            id: s.id,
            name: s.name,
            currentLevel: sCur,
            maxLevel: s.maxLevel,
            priorityRank: toNum(s.priorityRank, 99),
            nextCost: estCost,
            costNote: estCost !== null ? ('~' + formatCompactNumber(estCost) + ' SS • ' + rawCostNote) : rawCostNote,
            effect: s.effect || '',
            reason: s.reason || ''
          });
        }
      }
    }
    unmaxedSS.sort(function (a, b) {
      if (a.index <= 4 && b.index <= 4 && a.nextCost !== null && b.nextCost !== null) {
        var sa = a.nextCost / (ssWeights[a.index] || 1.0);
        var sb = b.nextCost / (ssWeights[b.index] || 1.0);
        if (sa !== sb) return sa - sb;
      }
      return a.priorityRank - b.priorityRank;
    });

    // If Base Game Speed (index 4) is still locked, prioritize the highest unlocked prereq in 0..3 with cur < 5
    var nextSuperStar = unmaxedSS.length > 0 ? unmaxedSS[0] : null;
    var ss3Cur = ctx.statsLower ? toNum(ssArr[3], 0) : toNum(sgSsOv[3], 0);
    if (ss3Cur < 5) {
      var prereqChain = unmaxedSS.filter(function (u) { return u.index <= 3 && u.currentLevel < 5; });
      if (prereqChain.length > 0) {
        prereqChain.sort(function (a, b) { return b.index - a.index; });
        nextSuperStar = prereqChain[0];
        nextSuperStar.reason = (nextSuperStar.reason ? nextSuperStar.reason + ' ' : '') +
          'Push to Lv 5 to unlock the next tier toward Base Game Speed.';
      }
    }

    var nextAction;
    var cost;
    var reason;
    if (nextVeinResearchAction && veinUpgrades.outstandingNeededVeins.length > 0) {
      var firstVein = veinUpgrades.outstandingNeededVeins[0];
      var chainNames = veinUpgrades.outstandingNeededVeins.map(function (v) { return v.name; }).join(' → ');
      nextAction = 'Research ' + firstVein.name + ' (Construct)';
      cost = firstVein.unlockCost;
      reason = 'Required before ' + firstVein.neededFor +
        (veinUpgrades.outstandingNeededVeins.length > 1 ? ' (unlock chain: ' + chainNames + ')' : '') + '.';
    } else if (nextRegular) {
      nextAction = prefixAction('Upgrade', nextRegular.name) + ' (Lv ' + nextRegular.currentLevel + '/' + nextRegular.maxLevel + ')';
      if (nextRegular.nextLevelSSCost > 0) {
        cost = nextRegular.nextLevelSSCost.toLocaleString('en-US') + ' Super Stars (Lv ' + (nextRegular.currentLevel + 1) + ')';
        reason = 'Next level (Lv ' + (nextRegular.currentLevel + 1) + ') costs ' + nextRegular.nextLevelSSCost.toLocaleString('en-US') + ' Super Stars. ' +
          (nextRegular.reason || nextRegular.effect);
      } else if (holdSuperStars) {
        cost = nextRegular.costNote;
        reason = 'Uses Veins (not Super Stars). ' + (nextRegular.reason || nextRegular.effect) +
          ' Keep ' + totalPendingSSCost.toLocaleString('en-US') + ' Super Stars saved (skip Super Star tab) for: ' +
          pendingSSTargets.join('; ') + '.';
      } else {
        cost = nextRegular.costNote;
        reason = nextRegular.reason || nextRegular.effect;
      }
      if (nextRegular.id === 'upgrade-telescope' && nextRegular.currentLevel === 13 && ctx.world >= 3) {
        reason += ' Quick W3 Dip: gather 63,663 Jurassic Veins (Veinseeker + Bear w/ Chaos Totems) → Telescope Lv 14 → Orion Star (farm W2 F65/F69, avoid F67).';
      }
    } else if (holdSuperStars) {
      nextAction = 'Save Super Stars for Regular Upgrades';
      cost = totalPendingSSCost.toLocaleString('en-US') + ' Super Stars';
      reason = holdSuperStarsExplanation;
    } else if (nextSuperStar) {
      nextAction = /^unlock\b/i.test(nextSuperStar.name)
        ? ('Super Star: ' + nextSuperStar.name + ' (Lv ' + nextSuperStar.currentLevel + '/' + nextSuperStar.maxLevel + ')')
        : ('Buy Super Star: ' + nextSuperStar.name + ' (Lv ' + nextSuperStar.currentLevel + '/' + nextSuperStar.maxLevel + ')');
      cost = nextSuperStar.costNote;
      reason = nextSuperStar.reason || nextSuperStar.effect;
    } else {
      nextAction = 'All Stargazing Upgrades Maxed';
      cost = 'Maxed';
      reason = 'All unlocked Regular and Super Star upgrades are maxed.';
    }

    var queue = outstandingVeinQueue.concat(regPool.slice(0, 3).map(function (u) {
      return {
        title: u.name + ' (' + u.currentLevel + '/' + u.maxLevel + ')',
        cost: u.costNote,
        reason: u.reason || u.effect
      };
    }));
    if (nextSuperStar) {
      queue.push({
        title: '[SS] ' + nextSuperStar.name + ' (' + nextSuperStar.currentLevel + '/' + nextSuperStar.maxLevel + ')' +
          (holdSuperStars ? ' — HOLD' : ''),
        cost: nextSuperStar.costNote,
        reason: nextSuperStar.reason || nextSuperStar.effect
      });
    }

    var ssCapSpecs = [
      { index: 5, capTarget: 'All Stars Level Cap', bonusPerLevel: '+1/lv', targetAnchor: '#stargazing-next-star' },
      { index: 6, capTarget: 'Aries, Gemini, Cancer Level Cap', bonusPerLevel: '+2/lv', targetAnchor: '#stargazing-next-star' },
      { index: 7, capTarget: 'Virgo, Aquarius, Ophiuchus Level Cap', bonusPerLevel: '+1/lv', targetAnchor: '#stargazing-next-star' },
      { index: 10, capTarget: 'Banked Freebies & Lootbugs Cap', bonusPerLevel: '+1/lv', targetAnchor: '#advisor-card-gem' },
      { index: 11, capTarget: 'Elixir & Void Drone Grade Cap', bonusPerLevel: '+2/lv', targetAnchor: '#advisor-card-construct' }
    ];
    var superStarCapLinks = [];
    for (var sci = 0; sci < ssCapSpecs.length; sci++) {
      var spec = ssCapSpecs[sci];
      var ssItem = null;
      for (var si = 0; si < ssUpgrades.length; si++) {
        if (ssUpgrades[si].index === spec.index) { ssItem = ssUpgrades[si]; break; }
      }
      if (!ssItem) continue;
      var scCur = ctx.statsLower ? toNum(ssArr[spec.index], 0) : toNum(sgSsOv[spec.index], 0);
      var scMax = toNum(ssItem.maxLevel, 1);
      var scPrevReq = toNum(ssItem.unlockPrevLevel, 0);
      var scPrevCur = spec.index > 0 ? (ctx.statsLower ? toNum(ssArr[spec.index - 1], 0) : toNum(sgSsOv[spec.index - 1], 0)) : 999;
      var scUnlocked = telescopeLv >= toNum(ssItem.telescopeReq, 0) && scPrevCur >= scPrevReq;
      superStarCapLinks.push({
        index: spec.index,
        id: ssItem.id,
        name: ssItem.name,
        currentLevel: scCur,
        maxLevel: scMax,
        bonusPerLevel: spec.bonusPerLevel,
        capTarget: spec.capTarget,
        targetAnchor: spec.targetAnchor,
        unlocked: scUnlocked,
        overrideType: 'starSuper',
        costNote: ssItem.costNote || 'Super Stars'
      });
    }

    var petQuestArrLink = ctx.statsLower ? toArray(ctx.statsLower.pet_quest_array) : [];
    var petQuestOv = sgLo.petQuest || {};
    var starfishRawVal = Math.max(
      0,
      Math.floor(ctx.statsLower ? toNum(petQuestArrLink[10], 0) : toNum(petQuestOv[10], 0))
    );
    var starfishOwned = starfishRawVal >= 1;
    var starfishRank = starfishOwned ? (starfishRawVal - 1) : 0;
    superStarCapLinks.push({
      index: 10,
      id: 'starfish-quest-skin',
      name: 'Starfish Quest Skin',
      skinOwned: starfishOwned,
      rank: starfishRank,
      currentLevel: starfishRawVal,
      maxLevel: 12,
      bonusPerLevel: starfishOwned ? ('+' + (starfishRank + 1)) : 'rank + 1',
      capTarget: 'Capricorn & Ophiuchus Level Cap',
      targetAnchor: '#stargazing-next-star',
      unlocked: true,
      overrideType: 'petQuest',
      costNote: 'Pet Quest Skin'
    });

    return {
      unlocked: true,
      unlockObelisk: unlockObelisk,
      currentWorld: ctx.world,
      nextAction: nextAction,
      nextRegular: nextRegular,
      nextSuperStar: nextSuperStar,
      nextVeinResearchAction: nextVeinResearchAction,
      holdSuperStars: holdSuperStars,
      holdSuperStarsCost: totalPendingSSCost,
      holdSuperStarsTargets: pendingSSTargets,
      holdSuperStarsExplanation: holdSuperStarsExplanation,
      remainingVeinTotals: remainingVeinTotals,
      nextLevelCosts: nextLevelCosts,
      superStarCapLinks: superStarCapLinks,
      veinUpgrades: veinUpgrades,
      cost: cost,
      reason: reason,
      queue: queue,
      sourceUrl: sourceUrl
    };
  }

  /* ------------------------------------------------------------------------ */
  /* Domain 4b: Next Obelisk Pickaxe Upgrade Calculator                        */
  /* ------------------------------------------------------------------------ */

  function formatSci(num) {
    if (!Number.isFinite(num)) return '0';
    var abs = Math.abs(num);
    if (abs < 1000) return Math.round(num).toLocaleString('en-US');
    if (abs < 1e15) return formatCompactNumber(num);
    var exp = Math.floor(Math.log10(abs));
    var mant = num / Math.pow(10, exp);
    return mant.toFixed(2) + 'e' + exp;
  }

  function estimateNetGemsPerHr(ctx) {
    var s = ctx.statsLower || {};
    var gameSpeed = Math.max(0.5, toNum(s.game_speed_multi, 2.0)) * 2;
    var freebieCd = Math.max(60, toNum(s.freebie_cooldown_seconds, 480));
    var refreshChance = Math.max(0, Math.min(0.9, toNum(s.freebie_refresh_chance, 6) / 100));
    var packsPerHr = (3600 / Math.max(freebieCd / gameSpeed, 30)) / Math.max(1 - refreshChance, 0.1);
    var gemsPerPack =
      (5 + toNum(s.freebie_gems_bonus, 12)) * (1 + 4 * toNum(s.freebie_5x_chance, 8) / 100) +
      (toNum(s.stonks_chance, 1) / 100) * (200 * toNum(s.stonks_multi, 1.2));
    var bankCap = toNum(s.freebie_bank_cap, 30);
    var freebieGemsDay = (14 * packsPerHr + bankCap) * gemsPerPack;

    var lbSpawnRate = Math.max(0.1, toNum(s.lootbug_spawn_rate, 1.5));
    var lbTriple = Math.max(0, Math.min(1, toNum(s.lootbug_triple_chance, 40) / 100));
    var lbPerHr = (60 / (20 / lbSpawnRate)) * gameSpeed * (1 + 2 * lbTriple);
    var bugsPerDay = 14 * lbPerHr + toNum(s.lootbug_bank_cap, 12);
    var freeWeightTotal = 146 + (ctx.obeliskLevel < 37 ? 20 : 0) + (toNum(s.star_auto_catch_chance, 100) < 75 ? 10 : 0);
    var freeLbDay = bugsPerDay * (30 / freeWeightTotal) * (2 * toNum(s.lootbug_loot_multi, 1.4));

    var baseRecharge = toNum(s.bomb_recharge_speed, 10);
    var freeBomb = Math.max(0, Math.min(0.9, toNum(s.bomb_free_chance, 20) / 100));
    var hasGemBomb = toNum(toArray(s.skill_tree_nodes_array)[16], 1) > 0;
    var whaleQuestRank = toNum(toArray(s.pet_quest_array)[6], 0);
    var hasGoldenGB = toNum(toArray(s.fishing_legendary_tribute_levels_array)[6], 0) >= 2;
    var gbChance = (0.03 + 0.001 * whaleQuestRank) * (hasGoldenGB ? 1.25 : 1);
    var gbDay = hasGemBomb ? (14 * 3600 * baseRecharge * gameSpeed / 315 * 2 / Math.max(1 - freeBomb, 0.1) * gbChance) : 0;

    var durMulti = toNum(s.coal_fuel_duration_multi, 1.7);
    var effGemPerFuel = 5 * (1 - Math.max(0, Math.min(0.9, toNum(s.coal_fuel_save_chance, 20) / 100)));
    var fuelHr = 0;
    for (var d = 0; d < DRONE_FUEL_PARAMS.length; d++) {
      var dp = DRONE_FUEL_PARAMS[d];
      if (s['is_drone_' + dp.key + '_equipped_and_fueled']) {
        var dur = (dp.base + dp.step * toNum(s[dp.key + '_fuel_grade'], 10)) * durMulti;
        fuelHr += ((3600 * gameSpeed) / Math.max(dur, 10)) * effGemPerFuel;
      }
    }
    var netPerHr = (freebieGemsDay + freeLbDay + gbDay) / 24 - fuelHr;
    return Math.max(25, netPerHr);
  }

  function buildObeliskPickaxeRecommendation(ctx, catalog) {
    var pickCat = (catalog && catalog.obeliskPickaxe) ? catalog.obeliskPickaxe : {};
    var sourceUrl = pickCat.sourceUrl || 'https://shminer.miraheze.org/wiki/Obelisk';
    var targetOb = Math.max(1, ctx.obeliskLevel + 1);
    var baseArmor = targetOb === 1
      ? 5
      : (targetOb <= 60
          ? Math.round(10 * Math.pow(2.8, targetOb - 1))
          : Math.round(10 * Math.pow(2.8, 60) * Math.pow(9.5, targetOb - 60)));
    var baseHp = targetOb <= 60
      ? Math.round(100000 * Math.pow(2.8, targetOb - 1))
      : Math.round(100000 * Math.pow(2.8, 60) * Math.pow(30, targetOb - 60));

    var itemMode = (ctx.obeliskItemMode === 'none' || ctx.obeliskItemMode === 'basic') ? ctx.obeliskItemMode : 'all';
    var targetFights = ctx.obeliskTargetFights === 3 ? 3 : 1;
    if (!ctx.statsLower) {
      return {
        hasExportStats: false,
        targetObelisk: targetOb,
        itemMode: itemMode,
        targetFights: targetFights,
        baseArmor: baseArmor,
        effArmor: baseArmor,
        baseHp: baseHp,
        armorMult: 1,
        burgerMult: 3,
        allItemsMult: 7.8,
        selectedItemMult: itemMode === 'none' ? 1 : (itemMode === 'basic' ? 2.6 : 7.8),
        unbuffedDmg: 0,
        effectiveDmg: 0,
        dmgNoItems: 0,
        dmgBasicItems: 0,
        dmgAllItems: 0,
        avgCritMult: 1,
        hitsPerFight: 0,
        fightDuration: 30,
        fightsNow: Infinity,
        fightsNoItems: Infinity,
        fightsBasicItems: Infinity,
        fightsAllItems: Infinity,
        canBeatNoItems: false,
        canBeatBasicItems: false,
        canBeatAllItems: false,
        canBeatWithItems: false,
        minItemsMode: null,
        minItemsLabel: null,
        minItemsFights: Infinity,
        minItemsDmg: 0,
        reqBasePierce: baseArmor * 1.001,
        reqBase1Fight: baseArmor,
        multNeededPierce: 0,
        multNeeded1Fight: 0,
        multNeededPierceWithAllItems: 0,
        multNeededWithAllItems: 0,
        withItemsTitle: null,
        withItemsCost: null,
        withItemsReason: null,
        itemReadinessStatus: null,
        requiredUpgrades: [],
        allAvailableUpgrades: [],
        remainingShortfallMult: 1,
        canDefeatWithUpgrades: false,
        nextAction: 'Import ExportStats JSON to calculate OB ' + targetOb + ' requirements',
        cost: 'OB ' + targetOb + ' Armor: ' + formatSci(baseArmor),
        reason: 'Needs your current Pickaxe Damage, Armor Reduction, Crit stats, and Regular Upgrade levels.',
        sourceUrl: sourceUrl
      };
    }

    var s = ctx.statsLower;
    var armorMult = Math.max(0.01, toNum(s.obelisk_armor_reduction, 1));
    var regArr = toArray(s.regular_upgrades_array);
    var chArr = toArray(s.challenge_upgrades_array);
    var petArr = toArray(s.pet_array);
    var petSkinA = toArray(s.pet_skin_set_a_array);
    var gemArr = toArray(s.gem_upgrades_array);
    var skillArr = toArray(s.skill_tree_nodes_array);
    var relicsArr = toArray(s.relics_array);
    var ownedGemsMap = (ctx.manualState && ctx.manualState.ownedGems) || {};
    var ownedGemsAtImportMap = (ctx.manualState && ctx.manualState.ownedGemsAtImport) || {};
    var ownedSkillsMap = (ctx.manualState && ctx.manualState.ownedSkills) || {};

    var statueScore = 0;
    for (var st = 0; st < 9; st++) {
      statueScore += toNum(s['statue_' + st + '_set1'], 0) + toNum(s['statue_' + st + '_set2'], 0) + toNum(s['statue_' + st + '_set3'], 0);
    }
    statueScore = Math.max(1, statueScore);
    var cardEst = Math.max(20, ctx.obeliskLevel * 3);
    var polyCards = (ctx.obeliskPolyCards !== null && ctx.obeliskPolyCards !== undefined && Number.isFinite(Number(ctx.obeliskPolyCards)))
      ? Math.max(0, Math.floor(Number(ctx.obeliskPolyCards)))
      : Math.max(10, Math.round(ctx.obeliskLevel / 2));
    var sumRelics = 0;
    for (var ri = 0; ri < relicsArr.length; ri++) sumRelics += toNum(relicsArr[ri], 0);
    var relicSkillMult = 1 + 0.001 * Math.max(500, sumRelics);
    var polySkillMult = 1 + 0.03 * polyCards;
    var gemsPerHr = estimateNetGemsPerHr(ctx);

    var itemUptime = toArray(s.item_uptime_array);
    var workshopArr = toArray(s.workshop_array);
    var burgerMult = 3.0 + 0.12 * toNum(workshopArr[22], 0);
    var rockOn = toNum(itemUptime[2], 0) > 0;
    var primalOn = toNum(itemUptime[3], 0) > 0;
    var burgerOn = toNum(itemUptime[14], 0) > 0;
    var activeItemMult = (rockOn ? 1.3 : 1) * (primalOn ? 2.0 : 1) * (burgerOn ? burgerMult : 1);

    var rawPickDmg = Math.max(1, toNum(s.pickaxe_damage, 1));
    var unbuffedDmg = rawPickDmg / Math.max(1, activeItemMult);

    function calcUpgradeFactor(u, fromLv, toLv) {
      if (toLv <= fromLv) return 1;
      if (u.type === 'base_pickaxe') {
        return ((toLv + 1) * (toLv + 2)) / ((fromLv + 1) * (fromLv + 2));
      }
      if (u.type === 'pct' || u.type === 'mult') {
        return (1 + toLv * u.step) / (1 + fromLv * u.step);
      }
      if (u.type === 'per_card') {
        return (1 + toLv * u.step * cardEst) / (1 + fromLv * u.step * cardEst);
      }
      if (u.type === 'per_statue') {
        return (1 + toLv * u.step * statueScore) / (1 + fromLv * u.step * statueScore);
      }
      if (u.type === 'per_poly') {
        return (1 + toLv * u.step * polyCards) / (1 + fromLv * u.step * polyCards);
      }
      return 1;
    }

    var obLo = (ctx.manualState && ctx.manualState.levelOverrides) || {};
    var regOverrides = obLo.regularUpgrades || {};
    var gemOverrides = obLo.gemUpgrades || {};
    var chOverrides = obLo.challenges || {};
    var hasLevelOverrides =
      Object.keys(regOverrides).length > 0 ||
      Object.keys(gemOverrides).length > 0 ||
      Object.keys(chOverrides).length > 0;

    // Extra crit/dmg bonuses from manually-marked Skill Tree, Skin, Bar, Store & Challenge upgrades not yet in ExportStats
    var extraCritDmg = 0;
    var extraUltraCrit = 0;
    var extraOmegaCrit = 0;
    var appliedManualBoosts = [];

    var catalogUpgs = Array.isArray(pickCat.upgrades) ? pickCat.upgrades : [];
    var resolvedCurLvById = {};
    for (var mui = 0; mui < catalogUpgs.length; mui++) {
      var mu = catalogUpgs[mui];
      if (mu.world > ctx.world) continue;
      var mMax = mu.worldCaps && mu.worldCaps[String(ctx.world)]
        ? Math.min(mu.maxLevel, toNum(mu.worldCaps[String(ctx.world)], mu.maxLevel))
        : mu.maxLevel;
      var exportLv = Math.min(mMax, Math.max(0, Math.floor(toNum(regArr[mu.index], 0))));
      var manualLv = Math.min(mMax, Math.max(exportLv, Math.floor(toNum(regOverrides[mu.index], 0))));
      resolvedCurLvById[mu.id] = manualLv;
      if (manualLv > exportLv) {
        if (mu.type === 'armor_red') {
          armorMult = Math.max(0.05, armorMult - (manualLv - exportLv) * toNum(mu.step, 0));
          appliedManualBoosts.push(mu.name + ' (Lv ' + exportLv + '→' + manualLv + ')');
        } else {
          var mFac = calcUpgradeFactor(mu, exportLv, manualLv);
          unbuffedDmg *= mFac;
          appliedManualBoosts.push(mu.name + ' (Lv ' + exportLv + '→' + manualLv + ', ' + mFac.toFixed(2) + 'x)');
        }
      }
    }

    var challengeArmorDone = toNum(chArr[13], 0) >= 1 || toNum(chOverrides[13], 0) >= 1;
    if (ctx.obeliskLevel >= 10 && toNum(chArr[13], 0) < 1 && toNum(chOverrides[13], 0) >= 1) {
      armorMult = Math.max(0.05, armorMult - 0.12);
      appliedManualBoosts.push('Challenge: Obelisk Armor (-12% Armor)');
    }

    var storeCap = 10 + toNum(s.gem_upgrade_cap_increase, 0);
    var exportStoreCur = Math.min(storeCap, Math.max(0, Math.floor(toNum(gemArr[0], 0))));
    var storeCur = Math.min(storeCap, Math.max(exportStoreCur, Math.floor(toNum(gemOverrides[0], 0))));
    if (storeCur > exportStoreCur) {
      var stFac = (1 + storeCur * 0.20) / (1 + exportStoreCur * 0.20);
      unbuffedDmg *= stFac;
      appliedManualBoosts.push('Store: Pickaxe Damage (Lv ' + exportStoreCur + '→' + storeCur + ', ' + stFac.toFixed(2) + 'x)');
    }

    var skillNodeDefs = [
      { id: 'swing-harder', index: 3, name: 'Swing Harder', spCost: 1, minOb: 4, mult: 1.20, costLabel: '1 SP (~125 Gems)' },
      { id: 'super-damage', index: 11, name: 'Super Damage', spCost: 4, minOb: 4, mult: 1.40, critDmgAdd: 0.20, costLabel: '4 SP (~500 Gems)' },
      { id: 'relic-rampage', index: 14, name: 'Relic Rampage', spCost: 3, minOb: 4, mult: relicSkillMult, costLabel: '3 SP (~375 Gems)' },
      { id: 'wait-my-ultra-crits-can-crit', index: 26, name: 'Wait My Ultra Crits Can Crit?', spCost: 12, minOb: 4, mult: 3.00, omegaCritAdd: 10, costLabel: '12 SP (~1,500 Gems)' },
      { id: 'tons-of-damage', index: 37, name: 'Tons Of Damage', spCost: 36, minOb: 23, mult: 2.00, ultraCritAdd: 15, costLabel: '36 SP (~4,500 Gems)' },
      { id: 'polychrome-power', index: 41, name: 'Polychrome Power', spCost: 50, minOb: 26, mult: polySkillMult, costLabel: '50 SP (~6,250 Gems)' },
      { id: 'idle-obelisk-mincer', index: 60, name: 'Idle Obelisk Mincer', spCost: 2000, minOb: 64, mult: 2.50, costLabel: '2,000 SP' }
    ];

    for (var ski = 0; ski < skillNodeDefs.length; ski++) {
      var sn = skillNodeDefs[ski];
      var inExport = toNum(skillArr[sn.index], 0) > 0;
      var inManual = Boolean(ownedSkillsMap[sn.id]);
      if (!inExport && inManual) {
        unbuffedDmg *= sn.mult;
        if (sn.critDmgAdd) extraCritDmg += sn.critDmgAdd;
        if (sn.ultraCritAdd) extraUltraCrit += sn.ultraCritAdd;
        if (sn.omegaCritAdd) extraOmegaCrit += sn.omegaCritAdd;
        appliedManualBoosts.push(sn.name + ' (' + sn.mult.toFixed(2) + 'x)');
      }
    }
    var duckSkinManualBoost = toNum(petSkinA[2], 0) < 1 && Boolean(ownedGemsMap['buy-duck-skin']) && !ownedGemsAtImportMap['buy-duck-skin'];
    var dwarfSkinManualBoost = toNum(petSkinA[1], 0) < 1 && Boolean(ownedGemsMap['buy-dwarf-skin']) && !ownedGemsAtImportMap['buy-dwarf-skin'];
    if (duckSkinManualBoost) {
      armorMult = Math.max(0.05, armorMult - 0.10);
      appliedManualBoosts.push('Duck Skin (-10% Armor)');
    }
    if (dwarfSkinManualBoost) {
      unbuffedDmg *= 1.50;
      appliedManualBoosts.push('Dwarf Skin (1.50x)');
    }

    var effArmor = baseArmor * armorMult;
    var allItemsMult = 2.6 * burgerMult;
    var selectedItemMult = itemMode === 'none' ? 1 : (itemMode === 'basic' ? 2.6 : allItemsMult);
    var effectiveDmg = unbuffedDmg * selectedItemMult;

    // Expected crit multiplier (crit -> super -> ultra -> omega chain)
    var p1 = Math.min(1, Math.max(0, toNum(s.pickaxe_crit_chance, 0) / 100));
    var p2 = p1 * Math.min(1, Math.max(0, toNum(s.pickaxe_super_crit_chance, 0) / 100));
    var p3 = p2 * Math.min(1, Math.max(0, (toNum(s.pickaxe_ultra_crit_chance, 0) + extraUltraCrit) / 100));
    var p4 = p3 * Math.min(1, Math.max(0, (toNum(s.pickaxe_omega_crit_chance, 0) + extraOmegaCrit) / 100));
    var cd = Math.max(1, toNum(s.pickaxe_crit_damage, 2) + extraCritDmg);
    var sd = Math.max(1, toNum(s.pickaxe_super_crit_damage, 2));
    var ud = Math.max(1, toNum(s.pickaxe_ultra_crit_damage, 3));
    var od = Math.max(1, toNum(s.pickaxe_omega_crit_damage, 3));
    var avgCritMult = (1 - p1) + (p1 - p2) * cd + (p2 - p3) * cd * sd + (p3 - p4) * cd * sd * ud + p4 * cd * sd * ud * od;

    var fightDuration = 30 + toNum(s.obelisk_timer_add, 0);
    var hitsPerFight = Math.max(1, toNum(s.pickaxe_attack_speed_per_second, 2) * toNum(s.game_speed_multi, 1) * fightDuration);
    function calcFightsForDmg(dmg) {
      var dpf = dmg > effArmor ? (dmg - effArmor) * avgCritMult * hitsPerFight : 0;
      return dpf > 0 ? Math.ceil(baseHp / dpf) : Infinity;
    }

    var dmgNoItems = unbuffedDmg;
    var dmgBasicItems = unbuffedDmg * 2.6;
    var dmgAllItems = unbuffedDmg * allItemsMult;
    var fightsNoItems = calcFightsForDmg(dmgNoItems);
    var fightsBasicItems = calcFightsForDmg(dmgBasicItems);
    var fightsAllItems = calcFightsForDmg(dmgAllItems);
    var fightsNow = calcFightsForDmg(effectiveDmg);

    var canBeatNoItems = fightsNoItems <= 3;
    var canBeatBasicItems = fightsBasicItems <= 3;
    var canBeatAllItems = fightsAllItems <= 3;
    var canBeatWithItems = canBeatNoItems || canBeatBasicItems || canBeatAllItems;

    var minItemsMode = canBeatNoItems ? 'none' : (canBeatBasicItems ? 'basic' : (canBeatAllItems ? 'all' : null));
    var minItemsLabel = minItemsMode === 'none'
      ? 'No Items'
      : (minItemsMode === 'basic'
          ? 'Rock Cake + Primal Meat'
          : (minItemsMode === 'all' ? 'Rock Cake + Primal Meat + Hamburger' : null));
    var minItemsMult = minItemsMode === 'none' ? 1 : (minItemsMode === 'basic' ? 2.6 : allItemsMult);
    var minItemsFights = minItemsMode === 'none' ? fightsNoItems : (minItemsMode === 'basic' ? fightsBasicItems : fightsAllItems);
    var minItemsDmg = minItemsMode === 'none' ? dmgNoItems : (minItemsMode === 'basic' ? dmgBasicItems : dmgAllItems);

    var reqBasePierce = effArmor * 1.001;
    var reqBase1Fight = effArmor + (baseHp / Math.max(1, avgCritMult * hitsPerFight));
    var multNeededPierce = effectiveDmg > 0 ? Math.max(1, reqBasePierce / effectiveDmg) : 0;
    var multNeeded1Fight = effectiveDmg > 0 ? Math.max(1, reqBase1Fight / effectiveDmg) : 0;
    var multNeededPierceWithAllItems = dmgAllItems > 0 ? Math.max(1, reqBasePierce / dmgAllItems) : 0;
    var multNeededWithAllItems = dmgAllItems > 0 ? Math.max(1, reqBase1Fight / dmgAllItems) : 0;

    var withItemsTitle = null;
    var withItemsCost = null;
    var withItemsReason = null;
    var itemReadinessStatus = null;
    if (canBeatWithItems) {
      var fightCountText = minItemsFights <= 1 ? '1-fight kill!' : (minItemsFights + ' fights');
      withItemsTitle = minItemsMode === 'none'
        ? ('Fight & Defeat OB ' + targetOb + ' Now (' + fightCountText + ')')
        : ('Pop ' + minItemsLabel + ' & Beat OB ' + targetOb + ' (' + fightCountText + ')');
      withItemsCost = minItemsLabel + ' (' + minItemsMult.toFixed(1) + 'x)';
      withItemsReason = 'Pickaxe damage with ' + minItemsLabel + ' (' + formatSci(minItemsDmg) + ') beats OB ' + targetOb + ' armor (' + formatSci(effArmor) + ') and defeats it in ' + (minItemsFights <= 1 ? '1 fight.' : (minItemsFights + ' fights (~' + (minItemsFights * Math.round(fightDuration)) + 's total fight time).'));
      itemReadinessStatus = 'Enough to beat OB ' + targetOb + ' with ' + minItemsLabel + ' — ' + fightCountText + ' (' + formatSci(minItemsDmg) + ' vs ' + formatSci(effArmor) + ' armor)';
    } else if (dmgAllItems > effArmor) {
      itemReadinessStatus = 'With all items (' + formatSci(dmgAllItems) + '): pierces OB ' + targetOb + ' armor, but takes ' + fightsAllItems + ' fights (' + multNeededWithAllItems.toFixed(2) + 'x more for 1-fight kill)';
    } else {
      itemReadinessStatus = 'Not enough with all items (' + formatSci(dmgAllItems) + ' vs ' + formatSci(effArmor) + ' armor): need ' + multNeededPierceWithAllItems.toFixed(2) + 'x to pierce (' + multNeededWithAllItems.toFixed(2) + 'x for 1-fight kill)';
    }

    var w3DebuffRemoved = toNum(toArray(s.fishing_notices_array)[14], 0) >= 1;
    var ffCatForEta = (catalog && catalog.floorFarming) || {};
    var ffOresForEta = Array.isArray(ffCatForEta.ores) ? ffCatForEta.ores : [];
    var ffFloorsForEta = Array.isArray(ffCatForEta.floors) ? ffCatForEta.floors : [];
    var oreByNameForEta = {};
    for (var oe = 0; oe < ffOresForEta.length; oe++) {
      oreByNameForEta[String(ffOresForEta[oe].name || '').toLowerCase()] = ffOresForEta[oe];
    }
    var bestOreTimeFactorByName = {};
    function getRealBarTimeFactor(au) {
      var barWorld = toNum(au.world, 1);
      var worldSpeed = (barWorld === 3 && !w3DebuffRemoved) ? 0.70 : (barWorld >= 4 ? 0.50 : 1.0);
      var barKey = String(au.costBar || '').split(' Bar')[0].toLowerCase();
      if (barKey === 'earth-c137') barKey = 'earth-c-137';
      if (bestOreTimeFactorByName[barKey] !== undefined) {
        return bestOreTimeFactorByName[barKey];
      }
      var ore = oreByNameForEta[barKey];
      if (!ore || ffFloorsForEta.length === 0) {
        return 1 / worldSpeed;
      }
      var oreHp = Math.max(1, toNum(ore.hp, 1));
      var hitsPerRock = Math.min(20, Math.max(1, Math.ceil(oreHp / Math.max(1, unbuffedDmg))));
      var bestRate = 0;
      for (var fi = 0; fi < ffFloorsForEta.length; fi++) {
        var ft = ffFloorsForEta[fi];
        var fWorld = toNum(ft[1], 1);
        if (fWorld > ctx.world) continue;
        var weight = 0;
        if (ft[2] === ore.id) weight = toNum(ft[4], 0);
        else if (ft[3] === ore.id) weight = toNum(ft[5], 0);
        if (weight <= 0) continue;
        var fSpeedMult = Math.max(0.1, toNum(ft[11], 1));
        var wMult = fWorld === 3 ? (w3DebuffRemoved ? 1.0 : 0.70) : (fWorld >= 4 ? 0.50 : 1.0);
        var effRate = weight * fSpeedMult * wMult;
        if (effRate > bestRate) bestRate = effRate;
      }
      var factor = bestRate > 0 ? (Math.max(0.5, 0.80 / bestRate) * hitsPerRock) : (1 / worldSpeed);
      bestOreTimeFactorByName[barKey] = factor;
      return factor;
    }
    function stepHours(au, lvNow, simSpLeft) {
      if (au.category === 'Skill' && au.spCost > 0) {
        var spLeft = Math.max(0, au.spCost - Math.max(0, toNum(simSpLeft, 0)));
        return spLeft === 0 ? 0.05 : Math.max(0.1, (spLeft * SP_TO_GEMS) / gemsPerHr);
      }
      if (au.type === 'flat_mult' || au.id === 'duck-pet-skin' || au.id === 'challenge-obelisk-armor') {
        return Math.max(0.2, toNum(au.estHours, 1));
      }
      if (au.id === 'store-pickaxe-dmg') {
        return 200 / gemsPerHr;
      }
      // Note: catalog.obeliskPickaxe.upgrades has no exact per-level bar cost tables yet;
      // scale base upgrade step duration by real best-floor spawn weight, floor speed mod,
      // ore HP hits-per-rock, and world speed debuff (W3 -30% / W4 -50%).
      var baseStepHr = au.type === 'base_pickaxe' ? 0.85 : (au.maxLevel >= 50 ? 0.12 : 0.20);
      var growth = au.type === 'base_pickaxe' ? 1.55 : (au.maxLevel >= 50 ? 1.12 : 1.24);
      return baseStepHr * Math.pow(growth, Math.max(0, lvNow - au.currentLevel)) * getRealBarTimeFactor(au);
    }

    var includeGemPurchases = ctx.obeliskIncludeGems !== false;
    var worldMaxPickaxeLv = 171;
    var available = [];
    var lockedBarUpgrades = [];

    // Map each ore bar name -> first floor it appears on (from catalog.floorFarming)
    var barFirstFloorByName = {};
    var ffCat = (catalog && catalog.floorFarming) || {};
    var ffOres = Array.isArray(ffCat.ores) ? ffCat.ores : [];
    var ffFloors = Array.isArray(ffCat.floors) ? ffCat.floors : [];
    if (ffOres.length > 0 && ffFloors.length > 0) {
      var oreIdToName = {};
      for (var foi = 0; foi < ffOres.length; foi++) {
        oreIdToName[ffOres[foi].id] = String(ffOres[foi].name || '').toLowerCase();
      }
      for (var ffi = 0; ffi < ffFloors.length; ffi++) {
        var fRow = ffFloors[ffi];
        var fNum = toNum(fRow && fRow[0], 0);
        if (fNum <= 0) continue;
        var fOres = [fRow[2], fRow[3]];
        for (var fx = 0; fx < fOres.length; fx++) {
          var oName = oreIdToName[fOres[fx]];
          if (oName && barFirstFloorByName[oName] === undefined) {
            barFirstFloorByName[oName] = fNum;
          }
        }
      }
    }
    var maxKnownFloor = Math.max(
      toNum(s.highest_floor, 0),
      toNum(s.max_floor, 0),
      toNum(s.current_floor, 0)
    );

    for (var ui = 0; ui < catalogUpgs.length; ui++) {
      var u = catalogUpgs[ui];
      if (u.world > ctx.world) continue;
      var effectiveMax = u.worldCaps && u.worldCaps[String(ctx.world)]
        ? Math.min(u.maxLevel, toNum(u.worldCaps[String(ctx.world)], u.maxLevel))
        : u.maxLevel;
      if (u.id === 'upgrade-pickaxe') worldMaxPickaxeLv = effectiveMax;
      var curLv = resolvedCurLvById[u.id] !== undefined
        ? resolvedCurLvById[u.id]
        : Math.min(effectiveMax, Math.max(0, Math.floor(toNum(regArr[u.index], 0))));
      if (curLv >= effectiveMax) continue;

      var barKey = String(u.costBar || '').split(' Bar')[0].toLowerCase();
      if (barKey === 'earth-c137') barKey = 'earth-c-137';
      var barFirstFloor = barFirstFloorByName[barKey] || 0;
      var worldEntryFloor = u.world >= 4 ? 103 : (u.world === 3 ? 73 : (u.world === 2 ? 43 : 1));
      if (u.world >= 3 && curLv === 0 && barFirstFloor > worldEntryFloor && maxKnownFloor > 0 && maxKnownFloor < barFirstFloor) {
        lockedBarUpgrades.push({
          id: u.id,
          name: u.name,
          world: u.world,
          minFloor: barFirstFloor,
          xpReq: u.xpReq,
          costBar: u.costBar
        });
        continue;
      }

      available.push({
        id: u.id, index: u.index, name: u.name,
        category: u.type === 'armor_red' ? 'Armor • Bar' : 'Bar',
        type: u.type, step: toNum(u.step, 0),
        currentLevel: curLv, maxLevel: effectiveMax,
        world: u.world, xpReq: u.xpReq, costBar: u.costBar,
        minFloor: barFirstFloor,
        maxFactor: u.type === 'armor_red' ? 1.25 : calcUpgradeFactor(u, curLv, effectiveMax)
      });
    }

    // Challenge: Obelisk Armor (-12%, 30 Challenge Coins)
    if (ctx.obeliskLevel >= 10 && !challengeArmorDone) {
      available.push({
        id: 'challenge-obelisk-armor', index: 13, name: 'Challenge: Obelisk Armor',
        category: 'Armor • Challenge', type: 'armor_red', step: 0.12, estHours: 4,
        currentLevel: 0, maxLevel: 1, world: 1, xpReq: 0, costBar: '30 Challenge Coins', maxFactor: 1.5
      });
    }

    // Always include unowned combat Skill Tree nodes (including Polychrome Power!)
    for (var sj = 0; sj < skillNodeDefs.length; sj++) {
      var snDef = skillNodeDefs[sj];
      if (ctx.obeliskLevel < snDef.minOb) continue;
      if (toNum(skillArr[snDef.index], 0) > 0 || ownedSkillsMap[snDef.id]) continue;
      available.push({
        id: 'skill-' + snDef.id, index: snDef.index, name: 'Skill: ' + snDef.name,
        category: 'Skill', type: 'flat_mult', mult: snDef.mult, spCost: snDef.spCost,
        estHours: Math.max(0.25, (snDef.spCost * SP_TO_GEMS) / gemsPerHr),
        currentLevel: 0, maxLevel: 1, world: snDef.minOb >= 64 ? 4 : (snDef.minOb >= 23 ? 2 : 1),
        xpReq: 0, costBar: formatSpCost(snDef.spCost, 0, ctx.skillPointsOwned), maxFactor: snDef.mult
      });
    }

    if (includeGemPurchases) {
      if (toNum(petSkinA[2], 0) < 1 && !ownedGemsMap['buy-duck-skin'] && toNum(petArr[2], 0) >= 5) {
        available.push({
          id: 'duck-pet-skin', index: 2, name: 'Duck Pet Skin (Not A Duck)',
          category: 'Armor • Gem', type: 'armor_red', step: 0.10, estHours: 1200 / gemsPerHr,
          currentLevel: 0, maxLevel: 1, world: 1, xpReq: 0, costBar: '1,200 Gems', maxFactor: 1.5
        });
      }
      if (storeCur < storeCap) {
        available.push({
          id: 'store-pickaxe-dmg', index: 0, name: 'Store: Pickaxe Damage (+0.20x/lv)',
          category: 'Gem', type: 'mult', step: 0.20,
          currentLevel: storeCur, maxLevel: storeCap, world: 1, xpReq: 0,
          costBar: '200 Gems/lv', maxFactor: (1 + storeCap * 0.20) / (1 + storeCur * 0.20)
        });
      }
      if (toNum(petSkinA[1], 0) < 1 && !ownedGemsMap['buy-dwarf-skin'] && toNum(petArr[1], 0) >= 1) {
        available.push({
          id: 'dwarf-pet-skin', index: 1, name: 'Dwarf Pet Skin (Torvald the Tiny)',
          category: 'Gem', type: 'flat_mult', mult: 1.50, estHours: 1100 / gemsPerHr,
          currentLevel: 0, maxLevel: 1, world: 1, xpReq: 0, costBar: '1,100 Gems', maxFactor: 1.50
        });
      }
    }

    function makeObeliskCheckAction(item, targetLv) {
      if (item.category === 'Skill') {
        return {
          kind: 'skill',
          id: String(item.id || '').replace(/^skill-/, ''),
          spCost: item.spCost || 0,
          label: item.name
        };
      }
      if (item.id === 'duck-pet-skin') {
        return { kind: 'owned_gem', id: 'buy-duck-skin', label: item.name };
      }
      if (item.id === 'dwarf-pet-skin') {
        return { kind: 'owned_gem', id: 'buy-dwarf-skin', label: item.name };
      }
      if (item.id === 'store-pickaxe-dmg') {
        return { kind: 'gem_upgrade', index: 0, targetLevel: targetLv, label: item.name };
      }
      if (item.id === 'challenge-obelisk-armor') {
        return { kind: 'challenge', index: 13, targetLevel: 1, label: item.name };
      }
      return { kind: 'regular', index: item.index, targetLevel: targetLv, label: item.name };
    }

    function formatArmorCutNote(curMult, reductionTotal) {
      var safeCur = Math.max(0.05, curMult);
      var nextM = Math.max(0.05, safeCur - reductionTotal);
      var cutPct = ((safeCur - nextM) / safeCur) * 100;
      var easeMult = safeCur / nextM;
      return '-' + cutPct.toFixed(1) + '% Eff. Armor (' + easeMult.toFixed(2) + 'x)';
    }

    // Build allFeasibleRanked (every available upgrade with total estHours, sorted fastest-first)
    var allFeasibleRanked = available.map(function (au) {
      var fullHrs = 0;
      for (var lv = au.currentLevel; lv < au.maxLevel; lv++) fullHrs += stepHours(au, lv, ctx.skillPointsOwned);
      var note = au.type === 'armor_red'
        ? formatArmorCutNote(armorMult, (au.maxLevel - au.currentLevel) * au.step)
        : (au.maxFactor.toFixed(2) + 'x Dmg');
      return {
        id: au.id, name: au.name, category: au.category,
        currentLevel: au.currentLevel, maxLevel: au.maxLevel,
        levelLabel: au.maxLevel === 1 ? (au.category === 'Skill' ? 'Unlock' : 'Buy') : ('Lv ' + au.currentLevel + ' → ' + au.maxLevel),
        gainMult: au.maxFactor, note: note, costBar: au.costBar,
        estHours: fullHrs, estTimeLabel: formatHours(fullHrs),
        checkAction: makeObeliskCheckAction(au, au.maxLevel)
      };
    }).sort(function (a, b) { return a.estHours - b.estHours; });

    // Time-optimal step-by-step solver maximizing log(effGain) / stepHours
    var projDmg = effectiveDmg;
    var projArmorMult = armorMult;
    var simLv = {};
    var acc = {};
    for (var si = 0; si < available.length; si++) simLv[available[si].id] = available[si].currentLevel;

    function getProjReq() {
      var arm = baseArmor * projArmorMult;
      if (targetFights === 3) {
        return Math.max(arm * 1.001, arm + (baseHp / Math.max(1, avgCritMult * hitsPerFight * 3)));
      }
      return arm + (baseHp / Math.max(1, avgCritMult * hitsPerFight));
    }

    var simSpRemaining = Math.max(0, Math.floor(toNum(ctx.skillPointsOwned, 0)));
    var safety = 0;
    while (projDmg < getProjReq() && safety++ < 600) {
      var reqNow = getProjReq();
      var bestItem = null;
      var bestScore = -1;
      var bestStepHr = 0;
      var bestEffGain = 1;

      for (var ai = 0; ai < available.length; ai++) {
        var au = available[ai];
        var curSim = simLv[au.id];
        if (curSim >= au.maxLevel) continue;
        var sHr = Math.max(0.02, stepHours(au, curSim, simSpRemaining));
        var effGain = 1;
        if (au.type === 'armor_red') {
          var nextArmorM = Math.max(0.05, projArmorMult - au.step);
          if (nextArmorM >= projArmorMult) continue;
          var nextArm = baseArmor * nextArmorM;
          var nextReq = targetFights === 3
            ? Math.max(nextArm * 1.001, nextArm + (baseHp / Math.max(1, avgCritMult * hitsPerFight * 3)))
            : (nextArm + (baseHp / Math.max(1, avgCritMult * hitsPerFight)));
          effGain = reqNow / Math.max(1, nextReq);
        } else if (au.type === 'flat_mult') {
          effGain = au.mult;
        } else {
          effGain = calcUpgradeFactor(au, curSim, curSim + 1);
        }
        var score = Math.log(Math.max(1.0001, effGain)) / sHr;
        if (score > bestScore) {
          bestScore = score;
          bestItem = au;
          bestStepHr = sHr;
          bestEffGain = effGain;
        }
      }
      if (!bestItem) break;

      if (!acc[bestItem.id]) {
        acc[bestItem.id] = {
          id: bestItem.id, index: bestItem.index, name: bestItem.name, category: bestItem.category,
          type: bestItem.type, step: bestItem.step, spCost: bestItem.spCost || 0,
          currentLevel: bestItem.currentLevel, targetLevel: bestItem.currentLevel, maxLevel: bestItem.maxLevel,
          levelsAdded: 0, gainMult: 1, estHours: 0, costBar: bestItem.costBar, xpReq: bestItem.xpReq
        };
      }
      simLv[bestItem.id] += 1;
      acc[bestItem.id].targetLevel = simLv[bestItem.id];
      acc[bestItem.id].levelsAdded += 1;
      acc[bestItem.id].estHours += bestStepHr;
      if (bestItem.category === 'Skill' && bestItem.spCost > 0) {
        var spUsedForSkill = Math.min(simSpRemaining, bestItem.spCost);
        simSpRemaining -= spUsedForSkill;
        acc[bestItem.id].costBar = formatSpCost(bestItem.spCost, 0, spUsedForSkill);
      }
      if (bestItem.type === 'armor_red') {
        projArmorMult = Math.max(0.05, projArmorMult - bestItem.step);
      } else {
        projDmg *= bestEffGain;
        acc[bestItem.id].gainMult *= bestEffGain;
      }
    }

    var requiredUpgrades = Object.keys(acc).map(function (k) {
      var it = acc[k];
      var note = it.type === 'armor_red'
        ? formatArmorCutNote(armorMult, it.levelsAdded * it.step)
        : (it.gainMult.toFixed(2) + 'x Dmg');
      return {
        id: it.id, index: it.index, name: it.name, category: it.category,
        currentLevel: it.currentLevel, targetLevel: it.targetLevel, maxLevel: it.maxLevel,
        levelLabel: it.maxLevel === 1 ? (it.category === 'Skill' ? 'Unlock' : 'Buy') : ('Lv ' + it.currentLevel + ' → ' + it.targetLevel),
        levelsAdded: it.levelsAdded, gainMult: it.gainMult,
        estHours: it.estHours, estTimeLabel: formatHours(it.estHours),
        note: note, costBar: it.costBar, xpReq: it.xpReq,
        checkAction: makeObeliskCheckAction(it, it.targetLevel)
      };
    }).sort(function (a, b) { return a.estHours - b.estHours; });

    var totalPlanHours = requiredUpgrades.reduce(function (sum, u) { return sum + u.estHours; }, 0);
    var totalPlanTimeLabel = formatHours(totalPlanHours);

    var finalReq = getProjReq();
    var canDefeatWithUpgrades = projDmg >= finalReq;
    var remainingShortfallMult = canDefeatWithUpgrades ? 1 : (finalReq / Math.max(1, projDmg));

    var nextAction;
    var cost;
    var reason;
    if (fightsNow <= 1) {
      nextAction = 'Fight OB ' + targetOb + ' now (1-fight kill!)';
      cost = itemMode === 'all' ? 'Rock + Primal + Burger' : (itemMode === 'basic' ? 'Rock + Primal' : 'No Items');
      reason = 'Your projected damage (' + formatSci(effectiveDmg) + ') beats OB ' + targetOb + ' armor (' + formatSci(effArmor) + ') and kills it in 1 fight.';
    } else if (fightsNow <= 3) {
      nextAction = 'Fight OB ' + targetOb + ' now (' + fightsNow + ' fights)';
      cost = itemMode === 'all' ? 'Rock + Primal + Burger' : (itemMode === 'basic' ? 'Rock + Primal' : 'No Items');
      reason = 'You pierce OB ' + targetOb + ' armor (' + formatSci(effArmor) + ') now — takes ' + fightsNow + ' fights (~' + (fightsNow * Math.round(fightDuration)) + 's total fight time).';
    } else if (requiredUpgrades.length > 0 && canDefeatWithUpgrades) {
      var topUpg = requiredUpgrades[0];
      nextAction = topUpg.maxLevel === 1
        ? (prefixAction(topUpg.levelLabel, topUpg.name) + ' (' + topUpg.note + ')')
        : (prefixAction('Level', topUpg.name) + ' (' + topUpg.levelLabel + ')');
      cost = 'Est. ' + totalPlanTimeLabel + ' total • ' + requiredUpgrades.length + ' step(s)';
      reason = 'Fastest path to ' + (targetFights === 3 ? '≤3-fight kill' : '1-shot') + ' OB ' + targetOb + ' (sorted by est. time; includes Skill Tree nodes & Pickaxe cap Lv ' + worldMaxPickaxeLv + ' in World ' + ctx.world + ').';
    } else {
      nextAction = 'Need ' + remainingShortfallMult.toFixed(2) + 'x more permanent damage for OB ' + targetOb;
      cost = (requiredUpgrades.length > 0 ? 'Est. ' + totalPlanTimeLabel + ' + permanent dmg' : 'Permanent damage sources');
      reason = 'Even maxing all feasible World ' + ctx.world + ' Bar/Armor/Skill' + (includeGemPurchases ? '/Gem' : '') + ' upgrades leaves a ' + remainingShortfallMult.toFixed(2) + 'x shortfall. Push Statues, Relics, Dwarf pet, or Hamburger Bonus.';
    }

    return {
      hasExportStats: true,
      targetObelisk: targetOb,
      itemMode: itemMode,
      targetFights: targetFights,
      includeGemPurchases: includeGemPurchases,
      pickaxeWorldCap: worldMaxPickaxeLv,
      polyCards: polyCards,
      gemsPerHr: Math.round(gemsPerHr),
      totalPlanHours: totalPlanHours,
      totalPlanTimeLabel: totalPlanTimeLabel,
      appliedManualBoosts: appliedManualBoosts,
      duckSkinManualBoost: duckSkinManualBoost,
      dwarfSkinManualBoost: dwarfSkinManualBoost,
      hasLevelOverrides: hasLevelOverrides,
      baseArmor: baseArmor,
      effArmor: effArmor,
      baseHp: baseHp,
      armorMult: armorMult,
      burgerMult: burgerMult,
      allItemsMult: allItemsMult,
      selectedItemMult: selectedItemMult,
      activeItemMult: activeItemMult,
      unbuffedDmg: unbuffedDmg,
      effectiveDmg: effectiveDmg,
      dmgNoItems: dmgNoItems,
      dmgBasicItems: dmgBasicItems,
      dmgAllItems: dmgAllItems,
      avgCritMult: avgCritMult,
      hitsPerFight: Math.round(hitsPerFight),
      fightDuration: fightDuration,
      fightsNow: fightsNow,
      fightsNoItems: fightsNoItems,
      fightsBasicItems: fightsBasicItems,
      fightsAllItems: fightsAllItems,
      canBeatNoItems: canBeatNoItems,
      canBeatBasicItems: canBeatBasicItems,
      canBeatAllItems: canBeatAllItems,
      canBeatWithItems: canBeatWithItems,
      minItemsMode: minItemsMode,
      minItemsLabel: minItemsLabel,
      minItemsFights: minItemsFights,
      minItemsDmg: minItemsDmg,
      reqBasePierce: reqBasePierce,
      reqBase1Fight: reqBase1Fight,
      multNeededPierce: multNeededPierce,
      multNeeded1Fight: multNeeded1Fight,
      multNeededPierceWithAllItems: multNeededPierceWithAllItems,
      multNeededWithAllItems: multNeededWithAllItems,
      withItemsTitle: withItemsTitle,
      withItemsCost: withItemsCost,
      withItemsReason: withItemsReason,
      itemReadinessStatus: itemReadinessStatus,
      requiredUpgrades: requiredUpgrades,
      allFeasibleRanked: allFeasibleRanked,
      allAvailableUpgrades: allFeasibleRanked,
      lockedBarUpgrades: lockedBarUpgrades,
      remainingShortfallMult: remainingShortfallMult,
      canDefeatWithUpgrades: canDefeatWithUpgrades,
      nextAction: nextAction,
      cost: cost,
      reason: reason,
      externalTools: [
        { label: 'Obelisk Fight Calc ↗', url: 'https://idle-obelisk-ledger.vercel.app/' }
      ],
      sourceUrl: sourceUrl
    };
  }

  /* ------------------------------------------------------------------------ */
  /* Domain 5: Archaeology                                                     */
  /* ------------------------------------------------------------------------ */

  function getArchUpgradeLevel(manualState, up) {
    if (!up) return 0;
    var maxLv = Math.max(1, Math.floor(toNum(up.maxLevel, 1)));
    var lo = manualState && manualState.levelOverrides && manualState.levelOverrides.archUpgrades;
    if (lo && typeof lo === 'object' && Object.prototype.hasOwnProperty.call(lo, up.id)) {
      var v = Math.floor(toNum(lo[up.id], 0));
      if (v < 0) v = 0;
      if (v > maxLv) v = maxLv;
      return v;
    }
    return hasManualFlag(manualState, 'ownedArchUpgrades', up.id) ? maxLv : 0;
  }

  function calcArchLevelCost(up, level, ascTier) {
    if (!up || level < 1) return null;
    if (Array.isArray(up.customLevels)) {
      for (var ci = 0; ci < up.customLevels.length; ci++) {
        var entry = up.customLevels[ci];
        if (toNum(entry.level, 0) === level) {
          var customAmt = entry.costs && entry.costs[ascTier];
          if (customAmt === undefined || customAmt === null) return null;
          return {
            currency: entry.fragmentType || up.fragmentType || 'Common',
            amount: Number(customAmt),
            bonus: entry.bonus || up.bonusPerLevel || ''
          };
        }
      }
      return null;
    }
    var base = up.baseCosts && up.baseCosts[ascTier];
    if (base === undefined || base === null) return null;
    var mult = toNum(up.costMult, 1.2);
    var amt = Number(base) * Math.pow(mult, level - 1);
    var cap = up.costCap && up.costCap[ascTier];
    if (cap !== undefined && cap !== null && amt > Number(cap)) {
      amt = Number(cap);
    }
    if (up.fragmentType === 'Gems') {
      amt = Math.round(amt);
    } else {
      amt = Math.round(amt * 100) / 100;
    }
    return {
      currency: up.fragmentType || 'Common',
      amount: amt,
      bonus: up.bonusPerLevel || ''
    };
  }

  function formatArchCost(amount, currency) {
    var num = toNum(amount, 0);
    if (currency === 'Gems') {
      return Math.round(num).toLocaleString('en-US') + ' Gems';
    }
    var str;
    if (num >= 100) {
      str = num.toLocaleString('en-US', { maximumFractionDigits: 2 });
    } else if (num < 10) {
      str = num.toFixed(2);
    } else {
      str = String(Math.round(num * 100) / 100);
    }
    return str + ' ' + currency;
  }

  function getArchValueWeight(category, ascTier) {
    if (category === 'ability_unlock') return 3.5;
    if (category === 'fragment_income') return 1.5;
    if (category === 'stat_points_cap') return 1.35;
    if (category === 'damage_crit') return 1.25;
    if (category === 'exp_utility') return 1.1;
    if (category === 'stamina') return ascTier >= 1 ? 0.55 : 1.0;
    return 1.0;
  }

  function buildArchaeologyRecommendation(ctx, catalog) {
    var archCatalog = (catalog && catalog.archaeology) ? catalog.archaeology : {};
    var sourceUrl = archCatalog.sourceUrl || 'https://shminer.miraheze.org/wiki/Guides/Archaeology_Guide';
    var unlockObelisk = toNum(archCatalog.unlockObelisk, 30);

    if (ctx.obeliskLevel < unlockObelisk) {
      return {
        unlocked: false,
        unlockObelisk: unlockObelisk,
        nextAction: 'Unlock Archaeology at Obelisk ' + unlockObelisk,
        nextUpgrade: null,
        nextIdol: null,
        cost: 'OB ' + unlockObelisk,
        reason: 'Archaeology unlocks at Obelisk ' + unlockObelisk + '.',
        queue: [],
        upgradeChecklist: [],
        nextByRarity: [],
        visibleRarities: [],
        levelOrder: {
          allFrags: [],
          byCurrency: {},
          gems: [],
          remainingGemTotal: 0,
          totalGemCost: 0,
          totalFragLevels: 0,
          doneFragLevels: 0,
          totalGemLevels: 0,
          doneGemLevels: 0
        },
        detectedAscension: 0,
        activeAscension: 0,
        activeGoal: 'all',
        availableGoals: ['all'],
        recommendedBuild: null,
        builds: [],
        respecNote: '',
        sourceUrl: sourceUrl
      };
    }

    var idolsLo = (ctx.manualState && ctx.manualState.levelOverrides && ctx.manualState.levelOverrides.archIdols) || {};
    var idols = ctx.statsLower ? toArray(ctx.statsLower.idols_array) : [];
    function getIdolCount(idx) {
      if (ctx.statsLower) return toNum(idols[idx], 0);
      return Math.max(0, Math.floor(toNum(idolsLo[idx], 0)));
    }
    var voidFuelGrade = ctx.statsLower ? toNum(ctx.statsLower.void_fuel_grade, 0) : 0;
    var isA2 = getIdolCount(35) > 0 || getIdolCount(36) > 0;
    var isA1 = !isA2 && (ctx.obeliskLevel >= 66 && (getIdolCount(24) > 0 || getIdolCount(26) > 0));
    var currentPhase = isA2 ? 'ascension_2' : (isA1 ? 'ascension_1' : (ctx.obeliskLevel >= 35 ? 'post_plat_gems' : 'early_fragments'));

    var detectedAscension = isA2 ? 2 : (isA1 ? 1 : 0);
    var requestedAsc = ctx.archBuildAscension;
    var activeAscension = (requestedAsc === 0 || requestedAsc === 1 || requestedAsc === 2 ||
      requestedAsc === '0' || requestedAsc === '1' || requestedAsc === '2')
      ? Number(requestedAsc)
      : detectedAscension;
    var activeGoal = (ctx.archBuildGoal === 'farm' || ctx.archBuildGoal === 'push' ||
      ctx.archBuildGoal === 'xp' || ctx.archBuildGoal === 'start')
      ? ctx.archBuildGoal
      : 'all';

    var visibleRarities = ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic'];
    if (activeAscension >= 1 || detectedAscension >= 1 || ctx.obeliskLevel >= 66) {
      visibleRarities.push('Divine');
    }

    var rarityScarcity = {
      Common: 1,
      Rare: 4,
      Epic: 12,
      Legendary: 35,
      Mythic: 90,
      Divine: 300
    };

    var a2SoftCapIds = {
      'a2-gleaming-multi': 15,
      'a2-ability-fairy': 15,
      'a1-super-crit-exp': 15,
      'a0-crit-super-crit-dmg': 15,
      'a1-max-stam-crosshair': 15,
      'a0-stam-1': 15,
      'gem-max-stamina': 15
    };

    var upgrades = Array.isArray(archCatalog.upgrades) ? archCatalog.upgrades.slice() : [];
    upgrades.sort(function (a, b) { return toNum(a.priorityRank, 99) - toNum(b.priorityRank, 99); });

    var levelOrderByCurrency = {};
    for (var vr = 0; vr < visibleRarities.length; vr++) {
      levelOrderByCurrency[visibleRarities[vr]] = [];
    }

    var allFragSteps = [];
    var gemUpgrades = [];
    var upgradeChecklist = [];
    var totalFragLevels = 0;
    var doneFragLevels = 0;

    for (var i = 0; i < upgrades.length; i++) {
      var up = upgrades[i];
      var maxLv = Math.max(1, Math.floor(toNum(up.maxLevel, 1)));
      var lv1Check = calcArchLevelCost(up, 1, activeAscension);
      if (!lv1Check) continue;

      var curLv = getArchUpgradeLevel(ctx.manualState, up);
      var nextLv = curLv < maxLv ? curLv + 1 : null;
      var nextCostInfo = nextLv ? calcArchLevelCost(up, nextLv, activeAscension) : null;

      upgradeChecklist.push({
        id: up.id,
        name: up.name,
        currency: up.currency,
        fragmentType: up.fragmentType,
        phase: up.phase,
        currentLevel: curLv,
        maxLevel: maxLv,
        owned: curLv >= maxLv,
        stageUnlock: toNum(up.stageUnlock, 0),
        bonusPerLevel: up.bonusPerLevel || '',
        nextCostLabel: nextCostInfo ? formatArchCost(nextCostInfo.amount, nextCostInfo.currency) : 'Maxed',
        costNote: up.costNote || '',
        reason: up.reason || ''
      });

      if (up.currency === 'gems' || up.fragmentType === 'Gems') {
        gemUpgrades.push({ up: up, curLv: curLv, maxLv: maxLv });
        continue;
      }

      var weight = getArchValueWeight(up.valueCategory, activeAscension);
      var stageUnlock = toNum(up.stageUnlock, 0);
      var prevGlobalScore = -1;
      var prevCurrencyScore = -1;

      for (var lv = 1; lv <= maxLv; lv++) {
        var cInfo = calcArchLevelCost(up, lv, activeAscension);
        if (!cInfo) continue;
        var rar = cInfo.currency;
        if (!levelOrderByCurrency[rar]) {
          levelOrderByCurrency[rar] = [];
        }
        var done = lv <= curLv;
        totalFragLevels += 1;
        if (done) doneFragLevels += 1;

        var lvWeight = weight;
        var consensusTag = null;
        var softCapped = false;

        if ((up.id === 'a1-crosshair-fairies' || up.id === 'a2-ability-fairy') && lv === 1) {
          lvWeight = 3.5;
          consensusTag = 'Lv 1 Unlock';
        } else if (up.id === 'a1-stat-points') {
          lvWeight = 2.4;
        } else if (up.id === 'a0-strength-buff') {
          lvWeight = 2.5;
        } else if (up.id === 'a0-crit-1') {
          lvWeight = 1.05;
        } else if (up.id === 'a1-strength-buff' || up.id === 'a1-dmg-exp') {
          lvWeight = 2.6;
        } else if (up.id === 'a0-perception-buff') {
          lvWeight = activeAscension >= 1 ? 2.4 : 0.25;
          if (activeAscension === 0) consensusTag = '0 Per = Skip';
        } else if (up.id === 'a0-agility-buff' && activeAscension >= 1) {
          lvWeight = 0.25;
        } else if (up.id === 'a0-intellect-buff') {
          if (activeAscension === 0 || activeAscension === 2 || (activeAscension === 1 && activeGoal !== 'xp')) {
            lvWeight = 0.25;
            consensusTag = '0 Int = Skip';
          }
        } else if (up.id === 'a2-buff-divinity') {
          lvWeight = 2.8;
        } else if (up.id === 'a2-corruption-buff') {
          lvWeight = 2.5;
        } else if (up.id === 'a0-exp-stat-caps') {
          lvWeight = 3.5;
        } else if (up.id === 'a0-exp-max-stam-pct' && activeAscension >= 1) {
          lvWeight = 0.70;
        }

        if (activeAscension === 2 && a2SoftCapIds[up.id] && lv > a2SoftCapIds[up.id]) {
          softCapped = true;
          consensusTag = 'Stop @ Lv 15 (A2)';
        }

        var currencyScore = cInfo.amount / lvWeight;
        if (up.id === 'a0-unlock-ability') {
          currencyScore = 0.0001 * lv;
        } else if (currencyScore <= prevCurrencyScore) {
          currencyScore = prevCurrencyScore + 0.0001;
        }
        prevCurrencyScore = currencyScore;

        var scarcity = rarityScarcity[rar] || 1;
        var globalScore = (cInfo.amount / lvWeight) * scarcity + stageUnlock * 0.5;
        if (up.id === 'a0-unlock-ability') {
          globalScore = lv === 1 ? 0.001 : (lv === 2 ? 0.002 : 0.003);
        } else if (globalScore <= prevGlobalScore) {
          globalScore = prevGlobalScore + 0.0001;
        }
        prevGlobalScore = globalScore;

        var step = {
          id: up.id,
          name: up.name,
          level: lv,
          maxLevel: maxLv,
          currentLevel: curLv,
          fragmentType: rar,
          stageUnlock: stageUnlock,
          cost: cInfo.amount,
          costLabel: formatArchCost(cInfo.amount, rar),
          bonus: cInfo.bonus,
          reason: up.reason || '',
          done: done,
          softCapped: softCapped,
          consensusTag: consensusTag,
          priorityRank: toNum(up.priorityRank, 99),
          currencyScore: currencyScore,
          globalScore: globalScore
        };
        levelOrderByCurrency[rar].push(step);
        allFragSteps.push(step);
      }
    }

    function compareCurrencySteps(a, b) {
      if (Boolean(a.softCapped) !== Boolean(b.softCapped)) return a.softCapped ? 1 : -1;
      if (a.currencyScore !== b.currencyScore) return a.currencyScore - b.currencyScore;
      if (a.stageUnlock !== b.stageUnlock) return a.stageUnlock - b.stageUnlock;
      if (a.cost !== b.cost) return a.cost - b.cost;
      if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
      return a.level - b.level;
    }

    function compareGlobalSteps(a, b) {
      if (Boolean(a.softCapped) !== Boolean(b.softCapped)) return a.softCapped ? 1 : -1;
      if (a.id === b.id) return a.level - b.level;
      if (a.globalScore !== b.globalScore) return a.globalScore - b.globalScore;
      if (a.stageUnlock !== b.stageUnlock) return a.stageUnlock - b.stageUnlock;
      if (a.priorityRank !== b.priorityRank) return a.priorityRank - b.priorityRank;
      return a.level - b.level;
    }

    var rarKeys = Object.keys(levelOrderByCurrency);
    for (var rk = 0; rk < rarKeys.length; rk++) {
      var list = levelOrderByCurrency[rarKeys[rk]];
      list.sort(compareCurrencySteps);
      for (var li = 0; li < list.length; li++) {
        list[li].currencyRank = li + 1;
      }
    }

    allFragSteps.sort(compareGlobalSteps);
    for (var gi2 = 0; gi2 < allFragSteps.length; gi2++) {
      allFragSteps[gi2].globalRank = gi2 + 1;
    }

    gemUpgrades.sort(function (a, b) {
      return toNum(a.up.gemOrder, toNum(a.up.priorityRank, 99)) - toNum(b.up.gemOrder, toNum(b.up.priorityRank, 99));
    });

    var gemSteps = [];
    var totalGemCost = 0;
    var remainingGemTotal = 0;
    var a1TargetGemRemaining = 0;
    var a2TargetGemRemaining = 0;
    var totalGemLevels = 0;
    var doneGemLevels = 0;
    var nextGemStep = null;

    for (var gu = 0; gu < gemUpgrades.length; gu++) {
      var gItem = gemUpgrades[gu];
      for (var glv = 1; glv <= gItem.maxLv; glv++) {
        var gc = calcArchLevelCost(gItem.up, glv, activeAscension);
        if (!gc) continue;
        var gDone = glv <= gItem.curLv;
        var gemSortTier = toNum(gItem.up.gemOrder, toNum(gItem.up.priorityRank, 99));
        var gSoftCapped = false;
        var gTag = null;

        if (activeAscension === 1) {
          if (gItem.up.id === 'gem-fragment-gain') {
            if (glv <= 10) {
              gemSortTier = 1;
              gTag = '0/10/10';
            } else {
              gemSortTier = 3;
              gSoftCapped = true;
              gTag = 'Optional A1';
            }
          } else if (gItem.up.id === 'gem-arch-exp') {
            if (glv <= 10) {
              gemSortTier = 2;
              gTag = '0/10/10';
            } else {
              gemSortTier = 4;
              gSoftCapped = true;
              gTag = 'Optional A1';
            }
          } else if (gItem.up.id === 'gem-max-stamina') {
            gemSortTier = 5;
            gSoftCapped = true;
            gTag = 'Optional A1';
          }
        } else if (activeAscension === 2) {
          if (gItem.up.id === 'gem-fragment-gain') {
            gemSortTier = 1;
          } else if (gItem.up.id === 'gem-max-stamina') {
            if (glv <= 15) {
              gemSortTier = 2;
            } else {
              gemSortTier = 4;
              gSoftCapped = true;
              gTag = 'Stop @ Lv 15 (A2)';
            }
          } else if (gItem.up.id === 'gem-arch-exp') {
            gemSortTier = 3;
          }
        }

        gemSteps.push({
          id: gItem.up.id,
          name: gItem.up.name,
          level: glv,
          maxLevel: gItem.maxLv,
          currentLevel: gItem.curLv,
          fragmentType: 'Gems',
          stageUnlock: 0,
          cost: gc.amount,
          costLabel: formatArchCost(gc.amount, 'Gems'),
          bonus: gc.bonus,
          reason: gItem.up.reason || '',
          done: gDone,
          softCapped: gSoftCapped,
          consensusTag: gTag,
          gemSortTier: gemSortTier,
          rank: 0,
          cumRemainingCost: 0
        });
      }
    }

    gemSteps.sort(function (a, b) {
      if (activeAscension === 0) {
        var a0GemWeight = {
          'gem-fragment-gain': 1.5,
          'gem-max-stamina': 1.2,
          'gem-arch-exp': 1.0
        };
        var wa = a0GemWeight[a.id] || 1.0;
        var wb = a0GemWeight[b.id] || 1.0;
        var sa = a.cost / wa;
        var sb = b.cost / wb;
        if (sa !== sb) return sa - sb;
      }
      if (a.gemSortTier !== b.gemSortTier) return a.gemSortTier - b.gemSortTier;
      return a.level - b.level;
    });

    for (var gs = 0; gs < gemSteps.length; gs++) {
      var gSt = gemSteps[gs];
      gSt.rank = gs + 1;
      totalGemLevels += 1;
      totalGemCost += gSt.cost;
      if (gSt.done) {
        doneGemLevels += 1;
        gSt.cumRemainingCost = 0;
      } else {
        remainingGemTotal += gSt.cost;
        gSt.cumRemainingCost = remainingGemTotal;
        if (activeAscension === 1 && !gSt.softCapped) {
          a1TargetGemRemaining += gSt.cost;
        }
        if (activeAscension === 2 && !gSt.softCapped) {
          a2TargetGemRemaining += gSt.cost;
        }
        if (!nextGemStep) {
          nextGemStep = gSt;
        }
      }
    }

    var nextFragStep = null;
    for (var nf = 0; nf < allFragSteps.length; nf++) {
      if (!allFragSteps[nf].done) {
        nextFragStep = allFragSteps[nf];
        break;
      }
    }

    var catalogIdols = Array.isArray(archCatalog.idols) ? archCatalog.idols.slice() : [];
    catalogIdols.sort(function (a, b) { return toNum(a.priorityRank, 99) - toNum(b.priorityRank, 99); });

    var nextIdol = null;
    var idolChecklist = [];
    for (var j = 0; j < catalogIdols.length; j++) {
      var idl = catalogIdols[j];
      if (ctx.obeliskLevel < toNum(idl.minObelisk, 30)) continue;
      var curCount = getIdolCount(idl.index);
      var target = toNum(idl.targetLevel, toNum(idl.maxLevel, 1));
      var idlReason = idl.reason || '';
      if (idl.index === 12 && ctx.statsLower && voidFuelGrade < 15) {
        idlReason = 'Requires Grade 15 Void Drone (currently Grade ' + voidFuelGrade + '; level Nyx [14] / gild Void card). ' + idlReason;
      }
      idolChecklist.push({
        index: idl.index,
        id: idl.id,
        name: idl.name,
        rarity: idl.rarity,
        currentLevel: curCount,
        targetLevel: target,
        maxLevel: toNum(idl.maxLevel, target),
        done: curCount >= target,
        reason: idlReason
      });
      if (!nextIdol && curCount < target) {
        nextIdol = {
          index: idl.index,
          id: idl.id,
          name: idl.name,
          rarity: idl.rarity,
          currentLevel: curCount,
          targetLevel: target,
          maxLevel: idl.maxLevel,
          reason: idlReason
        };
      }
    }

    var nextUpgrade = null;
    if (nextFragStep && nextFragStep.id === 'a0-unlock-ability') {
      nextUpgrade = nextFragStep;
    } else if (currentPhase === 'post_plat_gems' && activeAscension === 0 && nextGemStep) {
      nextUpgrade = nextGemStep;
    } else if (nextFragStep) {
      nextUpgrade = nextFragStep;
    } else if (nextGemStep) {
      nextUpgrade = nextGemStep;
    }

    var nextUpgradeCostNote = '';
    if (nextUpgrade) {
      if (nextUpgrade.fragmentType === 'Gems') {
        var upRemainingGems = 0;
        for (var ug = 0; ug < gemSteps.length; ug++) {
          if (gemSteps[ug].id === nextUpgrade.id && !gemSteps[ug].done) {
            upRemainingGems += gemSteps[ug].cost;
          }
        }
        nextUpgradeCostNote = nextUpgrade.costLabel + ' (' + Math.round(upRemainingGems).toLocaleString('en-US') + ' remaining)';
      } else {
        nextUpgradeCostNote = nextUpgrade.costLabel;
      }
    }

    var nextUpgradeObj = nextUpgrade
      ? {
          id: nextUpgrade.id,
          name: nextUpgrade.name,
          level: nextUpgrade.level,
          maxLevel: nextUpgrade.maxLevel,
          currentLevel: nextUpgrade.currentLevel,
          fragmentType: nextUpgrade.fragmentType,
          currency: nextUpgrade.fragmentType === 'Gems' ? 'gems' : 'fragments',
          cost: nextUpgrade.cost,
          costLabel: nextUpgrade.costLabel,
          costNote: nextUpgradeCostNote,
          bonus: nextUpgrade.bonus,
          reason: nextUpgrade.reason
        }
      : null;

    var nextAction = nextUpgradeObj
      ? (nextUpgradeObj.name + ' — Lv ' + nextUpgradeObj.level + '/' + nextUpgradeObj.maxLevel)
      : (nextIdol ? 'Idol Target: ' + nextIdol.name + ' (' + nextIdol.currentLevel + '/' + nextIdol.targetLevel + ')' : 'Push Arch Highest Stage / Ascension');
    var cost = nextUpgradeObj ? nextUpgradeObj.costNote : 'Fragments / Idol Tokens';
    var reason = nextUpgradeObj ? nextUpgradeObj.reason : (nextIdol ? nextIdol.reason : 'Continue farming fragments and banked seconds.');

    var queue = [];
    if (nextUpgradeObj) {
      queue.push({ title: '[Upgrade] ' + nextAction, cost: cost, reason: nextUpgradeObj.reason });
    }
    if (nextIdol) {
      queue.push({
        title: '[Idol] ' + nextIdol.name + ' (' + nextIdol.currentLevel + '/' + nextIdol.targetLevel + ')',
        cost: 'Fragments',
        reason: nextIdol.reason
      });
    }

    var allBuilds = Array.isArray(archCatalog.builds) ? archCatalog.builds : [];
    var ascBuilds = allBuilds.filter(function (b) { return toNum(b.ascension, 0) === activeAscension; });

    function buildMatchesGoal(b, goal) {
      if (goal === 'all') return true;
      if (b.goal === goal) return true;
      return Array.isArray(b.goals) && b.goals.indexOf(goal) !== -1;
    }

    var goalOrder = ['farm', 'push', 'xp', 'start'];
    var availableGoals = ['all'];
    for (var gi = 0; gi < goalOrder.length; gi++) {
      var gk = goalOrder[gi];
      if (ascBuilds.some(function (b) { return buildMatchesGoal(b, gk); })) {
        availableGoals.push(gk);
      }
    }
    if (availableGoals.indexOf(activeGoal) === -1) {
      activeGoal = 'all';
    }

    var archLo = (ctx.manualState && ctx.manualState.levelOverrides) || {};
    var rawArchLv = toNum(archLo.archLevel, toNum(ctx.archLevel, 0));
    var userArchLevel = rawArchLv > 0 ? Math.floor(rawArchLv) : 0;
    var recommendedBuild = null;
    if (userArchLevel > 0) {
      if (activeAscension === 0) {
        var targetId = userArchLevel >= 100
          ? 'a0-cap-100'
          : (userArchLevel >= 60
              ? (activeGoal === 'farm' ? 'a0-luck-farm' : 'a0-high-push')
              : (userArchLevel >= 50
                  ? (activeGoal === 'farm' ? 'a0-luck-farm' : 'a0-mod-luck-push')
                  : (userArchLevel >= 35
                      ? (activeGoal === 'push' ? 'a0-agility-push' : 'a0-luck-farm')
                      : (userArchLevel >= 25 ? 'a0-early-mid' : 'a0-start'))));
        recommendedBuild = ascBuilds.find(function (b) { return b.id === targetId; }) || null;
      } else if (activeAscension === 1) {
        var a1Id = userArchLevel <= 65
          ? 'a1-start'
          : (activeGoal === 'xp' ? 'a1-xp-farm' : (activeGoal === 'push' ? 'a1-max-stage' : 'a1-frag-farm'));
        recommendedBuild = ascBuilds.find(function (b) { return b.id === a1Id; }) || null;
      } else if (activeAscension === 2) {
        recommendedBuild = ascBuilds.find(function (b) { return b.id === (activeGoal === 'push' ? 'a2-stage-push' : 'a2-corruption-farm'); }) || null;
      }
    }
    if (!recommendedBuild) {
      for (var ri = 0; ri < ascBuilds.length; ri++) {
        var cand = ascBuilds[ri];
        if (Array.isArray(cand.defaultForPhase) && cand.defaultForPhase.indexOf(currentPhase) !== -1) {
          recommendedBuild = cand;
          break;
        }
      }
    }
    if (!recommendedBuild) {
      recommendedBuild = ascBuilds.find(function (b) { return b.goal === 'farm'; }) || ascBuilds[0] || null;
    }

    var visibleBuilds = ascBuilds
      .filter(function (b) { return buildMatchesGoal(b, activeGoal); })
      .map(function (b) {
        return {
          id: b.id,
          ascension: toNum(b.ascension, 0),
          goal: b.goal,
          goals: Array.isArray(b.goals) ? b.goals.slice() : [b.goal],
          goalLabel: b.goalLabel || b.goal,
          stageRange: b.stageRange || '',
          name: b.name,
          featured: Boolean(b.featured),
          stats: Array.isArray(b.stats) ? b.stats.slice() : [],
          tip: b.tip || '',
          isRecommended: Boolean(recommendedBuild && b.id === recommendedBuild.id)
        };
      });

    var nextByRarity = visibleRarities.map(function (rar) {
      var rarList = levelOrderByCurrency[rar] || [];
      var rarUpgrade = null;
      for (var ru = 0; ru < rarList.length; ru++) {
        if (!rarList[ru].done) {
          var st = rarList[ru];
          rarUpgrade = {
            id: st.id,
            name: st.name,
            level: st.level,
            maxLevel: st.maxLevel,
            currentLevel: st.currentLevel,
            cost: st.cost,
            costLabel: st.costLabel,
            bonus: st.bonus,
            costNote: st.costLabel,
            reason: st.reason
          };
          break;
        }
      }

      var rarIdol = null;
      for (var ri2 = 0; ri2 < catalogIdols.length; ri2++) {
        var idl2 = catalogIdols[ri2];
        if (idl2.rarity !== rar) continue;
        if (ctx.obeliskLevel < toNum(idl2.minObelisk, 30)) continue;
        var curLv2 = getIdolCount(idl2.index);
        var targetLv2 = toNum(idl2.targetLevel, toNum(idl2.maxLevel, 1));
        if (curLv2 < targetLv2) {
          var idlNote = idl2.reason || '';
          if (idl2.index === 12 && ctx.statsLower && voidFuelGrade < 15) {
            idlNote = 'Needs Void Drone Gr 15 (currently ' + voidFuelGrade + '). ' + idlNote;
          }
          rarIdol = {
            index: idl2.index,
            id: idl2.id,
            name: idl2.name,
            currentLevel: curLv2,
            targetLevel: targetLv2,
            maxLevel: idl2.maxLevel,
            reason: idlNote
          };
          break;
        }
      }

      return {
        rarity: rar,
        nextUpgrade: rarUpgrade,
        nextIdol: rarIdol
      };
    });

    return {
      unlocked: true,
      unlockObelisk: unlockObelisk,
      phase: currentPhase,
      nextAction: nextAction,
      nextUpgrade: nextUpgradeObj,
      nextIdol: nextIdol,
      cost: cost,
      reason: reason,
      queue: queue,
      upgradeChecklist: upgradeChecklist,
      idolChecklist: idolChecklist,
      idolCheckpoints: (function () {
        var abilLv = getArchUpgradeLevel(ctx.manualState, { id: 'a0-unlock-ability', maxLevel: 3 });
        var percLv = getArchUpgradeLevel(ctx.manualState, { id: 'a0-perception-buff', maxLevel: 5 });
        var minosLv = getIdolCount(7);
        var posLv = getIdolCount(9);
        var nyxLv = getIdolCount(14);
        var dioLv = getIdolCount(12);
        var heraLv = getIdolCount(4);
        var abilDone = abilLv >= 3;
        return [
          {
            id: 'cp-abilities',
            title: '1. Unlock Abilities (Lv 3/3) before Idols',
            status: abilDone ? 'done' : 'waiting',
            statusLabel: abilDone ? 'Done ✓' : ('Abilities ' + abilLv + '/3'),
            detail: abilDone
              ? 'Core Rare/Epic ability unlocks complete — safe to spend fragments on early Idols.'
              : 'Hold Rare & Epic fragments until Unlock New Ability reaches Lv 3/3.'
          },
          {
            id: 'cp-minos',
            title: '2. Start Rare Idols → Minos (5/5)',
            status: minosLv >= 5 ? 'done' : (abilDone && ctx.obeliskLevel >= 37 ? 'ready' : 'waiting'),
            statusLabel: minosLv >= 5 ? 'Done ✓' : (abilDone && ctx.obeliskLevel >= 37 ? 'Ready now' : ('Minos ' + minosLv + '/5')),
            detail: 'Permanent Gem Upgrade Cap +1 (OB 37+ / A0 Lv 55 priority). Perception is at Lv ' + percLv + '/5 — grab Lv 1–2 if still pushing stages, then prioritize Minos.'
          },
          {
            id: 'cp-poseidon',
            title: '3. Fishing Rare Idol → Poseidon (20/20)',
            status: posLv >= 20 ? 'done' : (minosLv >= 5 && ctx.obeliskLevel >= 37 ? 'ready' : 'waiting'),
            statusLabel: posLv >= 20 ? 'Done ✓' : (minosLv >= 5 && ctx.obeliskLevel >= 37 ? 'Ready now' : ('Poseidon ' + posLv + '/20')),
            detail: 'Unlocks +166% Fishing Drone Power with Poly Guppy (Dock 4 Slow Method). Best started after Minos 5/5.'
          },
          {
            id: 'cp-dionysus',
            title: '4. Epic Idol → Dionysus (5/5, Void Gr 15)',
            status: dioLv >= 5 ? 'done' : (voidFuelGrade >= 15 && abilDone ? 'ready' : 'waiting'),
            statusLabel: dioLv >= 5 ? 'Done ✓' : (voidFuelGrade >= 15 ? 'Ready now' : ('Void Gr ' + voidFuelGrade + '/15')),
            detail: 'Coal Upgrade & Drone Grade Cap +1. Requires Grade 15 Void Drone — level Nyx (' + nyxLv + '/20) & gild Void card first. Common filler: Hera (' + heraLv + '/3).'
          }
        ];
      })(),
      nextByRarity: nextByRarity,
      visibleRarities: visibleRarities,
      levelOrder: {
        allFrags: allFragSteps,
        byCurrency: levelOrderByCurrency,
        gems: gemSteps,
        remainingGemTotal: remainingGemTotal,
        a1TargetGemRemaining: a1TargetGemRemaining,
        a2TargetGemRemaining: a2TargetGemRemaining,
        totalGemCost: totalGemCost,
        totalFragLevels: totalFragLevels,
        doneFragLevels: doneFragLevels,
        totalGemLevels: totalGemLevels,
        doneGemLevels: doneGemLevels
      },
      detectedAscension: detectedAscension,
      activeAscension: activeAscension,
      userArchLevel: userArchLevel,
      activeGoal: activeGoal,
      availableGoals: availableGoals,
      recommendedBuild: recommendedBuild,
      builds: visibleBuilds,
      respecNote: 'Respec is free anytime (removing Agility drains current Stamina proportionally).',
      externalTools: [
        { label: 'Arch Simulator ↗', url: 'https://iom-arch-optimizer-web.pages.dev/#/welcome' },
        { label: 'Hits Calc ↗', url: 'https://aizome.itch.io/iom-archaeology-calculator' }
      ],
      sourceUrl: sourceUrl
    };
  }

  /* ------------------------------------------------------------------------ */
  /* Domain 6: Fishing                                                         */
  /* ------------------------------------------------------------------------ */

  /* ------------------------------------------------------------------------ */
  /* Domain 6: Fishing (Obefish Growth / Time-to-Farm & Gem ROI Engine)        */
  /* ------------------------------------------------------------------------ */

  function isFishingUpgradeUnlocked(index, t1Boat, t2Boat) {
    if (index <= 2) return true;
    if (index <= 4) return t1Boat >= 1;
    if (index <= 6) return t1Boat >= 2;
    if (index <= 8) return t1Boat >= 3;
    if (index <= 11) return t1Boat >= 4;
    if (index === 12) return t1Boat >= 5;
    if (index === 13) return t2Boat >= 1;
    if (index === 14) return t2Boat >= 2;
    if (index === 15) return t2Boat >= 3;
    if (index === 16) return t2Boat >= 4;
    if (index === 17) return t2Boat >= 5;
    return false;
  }

  function computeObefishMetrics(upg, enh, skills, cardArr, legCount, dockTicks, selectedDock, liveCal, targetPowerRating) {
    var ST_FWF = toNum(skills[42], 0);
    var ST_LPU = toNum(skills[44], 0);
    var ST_WTF = toNum(skills[45], 0);
    var ST_MS = toNum(skills[51], 0);
    var ST_CG = toNum(skills[52], 0);

    var totalCardPoints = 0;
    for (var c = 0; c < cardArr.length; c++) {
      totalCardPoints += toNum(cardArr[c], 0);
    }

    var rodRaw = Math.round(10 * Math.pow(1.16, upg[0])) *
      (1 + 0.04 * upg[5]) * (1 + 0.05 * enh[2]) * (1 + 0.10 * ST_MS);
    var AI3 = rodRaw * liveCal.rodScale;

    var capRaw = Math.floor((upg[1] + 2 * upg[8] + enh[1] + 3 * enh[9] + 5 * ST_FWF + 5 * ST_MS) * (1 + 0.05 * upg[17]));
    var AI5 = Math.max(0, capRaw + liveCal.capExtra);

    var droneBaseRaw = 3 + 0.25 * upg[10];
    var AI7 = droneBaseRaw + liveCal.droneBaseExtra;

    var droneMultiRaw = (1 + 0.06 * upg[6]) * (1 + 0.08 * enh[4]) * (1 + 0.10 * ST_FWF) * (1 + 0.02 * ST_CG * legCount);
    var AI9 = droneMultiRaw * liveCal.droneMultiScale;

    var t2PowerRaw = (1 + 0.05 * upg[14] + 0.05 * enh[13]) * (1 + 0.03 * ST_CG * legCount);
    var AI11 = t2PowerRaw * liveCal.t2PowerScale;

    var incomeRaw = (1 + 0.03 * upg[4]) * (1 + 0.05 * enh[0]) * (1 + 0.03 * ST_FWF + 0.01 * ST_WTF * totalCardPoints);
    var AI14 = incomeRaw * liveCal.incomeScale;

    var shinyChanceRaw = 0.005 * upg[9] + 0.001 * ST_WTF * totalCardPoints;
    var AI16 = Math.min(1, Math.max(0, shinyChanceRaw + liveCal.shinyChanceExtra));

    var shinyMultiRaw = 5 * (1 + 0.05 * upg[13]) * (1 + 0.05 * enh[8]);
    var AI18 = shinyMultiRaw * liveCal.shinyMultiScale;

    var ssChanceRaw = 0.01 * upg[15] + 0.01 * ST_CG * legCount;
    var AI20 = Math.min(1, Math.max(0, ssChanceRaw + liveCal.ssChanceExtra));

    var ssMultiRaw = 3 + 0.15 * enh[12] + (liveCal.hasAbyssT1 ? 3 : 0);
    var AI22 = ssMultiRaw * liveCal.ssMultiScale;

    var tickSecRaw = 60 - 0.5 * upg[3] - 0.5 * enh[3] - 2 * ST_LPU - liveCal.tickRedExtra;
    var AI25 = Math.max(1, tickSecRaw / liveCal.tickDiv);

    var p2 = Math.min(1, Math.max(0, 0.005 * upg[7] + 0.005 * enh[6] + 0.02 * ST_LPU + liveCal.p2Extra));
    var p3 = Math.min(1, Math.max(0, 0.0035 * upg[11] + 0.004 * enh[11] + 0.01 * ST_LPU + liveCal.p3Extra));
    var p5 = Math.min(1, Math.max(0, liveCal.p5));

    var tickMulti =
      1 * (1 - p2) * (1 - p3) * (1 - p5) +
      2 * p2 * (1 - p3) * (1 - p5) +
      3 * (1 - p2) * p3 * (1 - p5) +
      5 * (1 - p2) * (1 - p3) * p5 +
      6 * p2 * p3 * (1 - p5) +
      10 * p2 * (1 - p3) * p5 +
      15 * (1 - p2) * p3 * p5 +
      30 * p2 * p3 * p5;

    function getDockTicks(dockNum) {
      var idx = Math.max(0, Math.min(dockTicks.length - 1, dockNum - 1));
      var baseT = toNum(dockTicks[idx], 5);
      var rawT = baseT;
      if (dockNum === 6) rawT = baseT - 2 * ST_MS;
      else if (dockNum >= 7) rawT = baseT - enh[10] - ST_MS;
      if (liveCal.hasAbyssT1) rawT = Math.floor(rawT * 0.9);
      return Math.max(1, rawT);
    }

    var dockCardSum = 0;
    var dockStartIdx = (selectedDock - 1) * 4;
    for (var dc = dockStartIdx; dc < dockStartIdx + 4; dc++) {
      dockCardSum += toNum(cardArr[dc], 0);
    }
    var polyMulti = 4 + 0.08 * upg[16] + 0.1 * enh[14];
    var polyGrowthFactor = dockCardSum >= 12 ? polyMulti : 1;

    var rawAJ34 = (AI3 + AI5 * AI7 * AI9) * (selectedDock >= 7 ? AI11 : 1);
    var AJ34 = (typeof targetPowerRating === 'number' && targetPowerRating > 0)
      ? Math.min(rawAJ34, 9.99 * targetPowerRating)
      : rawAJ34;
    var AK34 = AI14 * ((1 - AI16) + AI16 * (1 - AI20) * AI18 + AI16 * AI20 * AI18 * AI22);
    var AL34 = (AI25 / tickMulti) * getDockTicks(selectedDock);
    var AI34 = (AJ34 * AK34 * polyGrowthFactor) / Math.max(1e-6, AL34);

    return {
      AI3: AI3, AI5: AI5, AI7: AI7, AI9: AI9, AI11: AI11,
      AI14: AI14, AI16: AI16, AI18: AI18, AI20: AI20, AI22: AI22,
      AI25: AI25, tickMulti: tickMulti, AI34: AI34, AK34: AK34,
      polyMulti: polyMulti, getDockTicks: getDockTicks
    };
  }

  function buildLiveFishingCalibration(baseUpg, baseEnh, baseSkills, cardArr, legCount, statsLower) {
    var cal = {
      rodScale: 1,
      capExtra: 0,
      droneBaseExtra: 0,
      droneMultiScale: 1,
      t2PowerScale: 1,
      incomeScale: 1,
      shinyChanceExtra: 0,
      shinyMultiScale: 1,
      ssChanceExtra: 0,
      ssMultiScale: 1,
      tickRedExtra: 0,
      tickDiv: 1,
      p2Extra: 0,
      p3Extra: 0,
      p5: 0,
      hasAbyssT1: false
    };
    if (!statsLower) return cal;

    cal.hasAbyssT1 = toNum(toArray(statsLower.fishing_legendary_tribute_levels_array)[5], 0) >= 2;

    var ST_FWF = toNum(baseSkills[42], 0);
    var ST_LPU = toNum(baseSkills[44], 0);
    var ST_WTF = toNum(baseSkills[45], 0);
    var ST_MS = toNum(baseSkills[51], 0);
    var ST_CG = toNum(baseSkills[52], 0);
    var totalCardPoints = 0;
    for (var c = 0; c < cardArr.length; c++) totalCardPoints += toNum(cardArr[c], 0);

    var liveRod = toNum(statsLower.fishing_rod_power, 0);
    var rawRod = Math.round(10 * Math.pow(1.16, baseUpg[0])) *
      (1 + 0.04 * baseUpg[5]) * (1 + 0.05 * baseEnh[2]) * (1 + 0.10 * ST_MS);
    if (liveRod > 0 && rawRod > 0) cal.rodScale = liveRod / rawRod;

    if (typeof statsLower.fishing_drone_capacity === 'number') {
      var rawCap = Math.floor((baseUpg[1] + 2 * baseUpg[8] + baseEnh[1] + 3 * baseEnh[9] + 5 * ST_FWF + 5 * ST_MS) * (1 + 0.05 * baseUpg[17]));
      cal.capExtra = Math.max(0, statsLower.fishing_drone_capacity - rawCap);
    }
    if (typeof statsLower.fishing_drone_power === 'number') {
      cal.droneBaseExtra = Math.max(0, statsLower.fishing_drone_power - (3 + 0.25 * baseUpg[10]));
    }
    var liveDM = toNum(statsLower.fishing_drone_multiplier, 0);
    var rawDM = (1 + 0.06 * baseUpg[6]) * (1 + 0.08 * baseEnh[4]) * (1 + 0.10 * ST_FWF) * (1 + 0.02 * ST_CG * legCount);
    if (liveDM > 0 && rawDM > 0) cal.droneMultiScale = liveDM / rawDM;

    var liveT2 = toNum(statsLower.fishing_tier2_dock_multi, 0);
    var rawT2 = (1 + 0.05 * baseUpg[14] + 0.05 * baseEnh[13]) * (1 + 0.03 * ST_CG * legCount);
    if (liveT2 > 0 && rawT2 > 0) cal.t2PowerScale = liveT2 / rawT2;

    var liveInc = toNum(statsLower.fishing_income_multi, 0);
    var rawInc = (1 + 0.03 * baseUpg[4]) * (1 + 0.05 * baseEnh[0]) * (1 + 0.03 * ST_FWF + 0.01 * ST_WTF * totalCardPoints);
    if (liveInc > 0 && rawInc > 0) cal.incomeScale = liveInc / rawInc;

    if (typeof statsLower.fishing_shiny_chance === 'number') {
      var rawSC = 0.005 * baseUpg[9] + 0.001 * ST_WTF * totalCardPoints;
      cal.shinyChanceExtra = Math.max(0, statsLower.fishing_shiny_chance / 100 - rawSC);
    }
    var liveSM = toNum(statsLower.fishing_shiny_multi, 0);
    var rawSM = 5 * (1 + 0.05 * baseUpg[13]) * (1 + 0.05 * baseEnh[8]);
    if (liveSM > 0 && rawSM > 0) cal.shinyMultiScale = liveSM / rawSM;

    if (typeof statsLower.fishing_super_shiny_chance === 'number') {
      var rawSSC = 0.01 * baseUpg[15] + 0.01 * ST_CG * legCount;
      cal.ssChanceExtra = Math.max(0, statsLower.fishing_super_shiny_chance / 100 - rawSSC);
    }
    var liveSSM = toNum(statsLower.fishing_super_shiny_multi, 0);
    var rawSSM = 3 + 0.15 * baseEnh[12] + (cal.hasAbyssT1 ? 3 : 0);
    if (liveSSM > 0 && rawSSM > 0) cal.ssMultiScale = liveSSM / rawSSM;

    var uptimeArr = toArray(statsLower.lootbug_and_elixir_uptime_array);
    var has3xFishBuff = toNum(uptimeArr[9], 0) > 0;
    var has5xFishBuff = toNum(uptimeArr[12], 0) > 0;
    if (typeof statsLower.fishing_tick_reduction_seconds === 'number') {
      var rawRed = 0.5 * baseUpg[3] + 0.5 * baseEnh[3] + 2 * ST_LPU;
      var liveTickSec = Math.max(1, 60 - statsLower.fishing_tick_reduction_seconds);
      // When temporary 3x Fishing Tick Speed buff (uptimeArr[9] > 0) was active at export,
      // fishing_tick_reduction_seconds reflects (baseTickSec / 3); undo *3 for sustained ETA.
      var unbuffedTickSec = has3xFishBuff ? Math.min(60, liveTickSec * 3) : liveTickSec;
      var unbuffedRed = Math.max(0, 60 - unbuffedTickSec);
      cal.tickRedExtra = Math.max(0, unbuffedRed - rawRed);
    }
    // Note: fishing_tick_speed in ExportStats is in frames at 60 fps, NOT a speed multiplier.
    cal.tickDiv = 1;
    if (typeof statsLower.fishing_double_tick_chance === 'number') {
      var rawP2 = 0.005 * baseUpg[7] + 0.005 * baseEnh[6] + 0.02 * ST_LPU;
      cal.p2Extra = Math.max(0, statsLower.fishing_double_tick_chance / 100 - rawP2);
    }
    if (typeof statsLower.fishing_triple_tick_chance === 'number') {
      var rawP3 = 0.0035 * baseUpg[11] + 0.004 * baseEnh[11] + 0.01 * ST_LPU;
      cal.p3Extra = Math.max(0, statsLower.fishing_triple_tick_chance / 100 - rawP3);
    }
    if (typeof statsLower.fishing_5x_tick_chance === 'number') {
      var rawP5 = statsLower.fishing_5x_tick_chance / 100 - (has5xFishBuff ? 0.25 : 0);
      cal.p5 = Math.min(1, Math.max(0, rawP5));
    }
    cal.stripped3xFishBuff = has3xFishBuff;
    cal.stripped5xFishBuff = has5xFishBuff;

    return cal;
  }

  function buildFishingRecommendation(ctx, catalog) {
    var fishCatalog = (catalog && catalog.fishing) ? catalog.fishing : {};
    var sourceUrl = fishCatalog.sourceUrl || 'https://shminer.miraheze.org/wiki/Fishing';
    var unlockObelisk = toNum(fishCatalog.unlockObelisk, 37);

    if (ctx.obeliskLevel < unlockObelisk) {
      return {
        unlocked: false,
        unlockObelisk: unlockObelisk,
        nextAction: 'Unlock Fishing at Obelisk ' + unlockObelisk,
        dockStage: 'Locked',
        dock4Branch: null,
        nextUpgrade: null,
        nextEnhance: null,
        nextTribute: null,
        nextNotice: null,
        nextNoticeT2: null,
        bestDock: null,
        dockComparison: [],
        obefishRankedUpgrades: [],
        obefishRankedEnhances: [],
        noticeTip: null,
        cost: 'OB ' + unlockObelisk,
        reason: 'Fishing unlocks at Obelisk ' + unlockObelisk + '.',
        queue: [],
        sourceUrl: sourceUrl
      };
    }

    var hasStats = Boolean(ctx.statsLower);
    var upgArrRaw = hasStats ? toArray(ctx.statsLower.fishing_upgrades_array) : null;
    var enhArrRaw = hasStats ? toArray(ctx.statsLower.fishing_enhance_array) : null;
    var tribArr = hasStats ? toArray(ctx.statsLower.fishing_legendary_tribute_levels_array) : [];
    var idolsArr = hasStats ? toArray(ctx.statsLower.idols_array) : [];
    var skillArr = hasStats ? toArray(ctx.statsLower.skill_tree_nodes_array) : [];
    var cardArr = hasStats ? toArray(ctx.statsLower.fishing_regular_card_array) : [];
    var noticesArr = hasStats ? toArray(ctx.statsLower.fishing_notices_array) : [];

    var upgArr = new Array(18).fill(0);
    var enhArr = new Array(15).fill(0);
    if (hasStats) {
      for (var ui = 0; ui < 18; ui++) upgArr[ui] = toNum(upgArrRaw[ui], 0);
      for (var ei = 0; ei < 15; ei++) enhArr[ei] = toNum(enhArrRaw[ei], 0);
    } else {
      var fishLo = (ctx.manualState && ctx.manualState.levelOverrides) || {};
      var fuOv = fishLo.fishingUpgrades || {};
      var feOv = fishLo.fishingEnhances || {};
      var delta = Math.max(0, ctx.obeliskLevel - unlockObelisk);
      var defT1 = Math.min(5, Math.floor(delta / 2));
      var defT2 = ctx.obeliskLevel >= 55 ? Math.min(5, Math.floor((ctx.obeliskLevel - 55) / 3) + 1) : 0;
      upgArr[0] = Math.min(60, 2 + delta * 3);
      upgArr[1] = Math.min(50, 1 + delta * 2);
      upgArr[2] = defT1;
      if (defT1 >= 1) {
        upgArr[3] = Math.min(40, delta * 2);
        upgArr[4] = Math.min(30, delta * 2);
      }
      if (defT1 >= 2) {
        upgArr[5] = Math.min(20, delta);
        upgArr[6] = Math.min(20, delta);
      }
      upgArr[12] = defT2;
      for (var fui = 0; fui < 18; fui++) {
        if (fuOv[fui] !== undefined) upgArr[fui] = Math.max(upgArr[fui], Math.floor(toNum(fuOv[fui], 0)));
      }
      for (var fei = 0; fei < 15; fei++) {
        if (feOv[fei] !== undefined) enhArr[fei] = Math.max(enhArr[fei], Math.floor(toNum(feOv[fei], 0)));
      }
    }

    var t1Boat = upgArr[2];
    var t2Boat = upgArr[12];
    var maxDock = t2Boat > 0 ? Math.min(11, 6 + t2Boat) : Math.min(6, 1 + t1Boat);
    var dockIndex = maxDock - 1;

    var docks = Array.isArray(fishCatalog.docks) ? fishCatalog.docks : [];
    var dockObj = docks[dockIndex] || { dock: maxDock, name: 'Dock ' + maxDock };
    var dockStage = 'Dock ' + maxDock + ' (' + dockObj.name + (maxDock >= 7 ? ', Tier 2' : ', Tier 1') + ')';

    // Dock 4 Poseidon branch check
    var poseidonIdx = toNum(fishCatalog.poseidonIdolIndex, 9);
    var poseidonLevel = hasStats ? toNum(idolsArr[poseidonIdx], 0) : 0;
    var dock4Branch = poseidonLevel >= 20
      ? {
          mode: 'slow_poseidon_maxed',
          label: 'Slow Method (Poseidon 20/20 Maxed)',
          detail: 'Return to Dock 1 to Polychrome Guppy (+166% drone fishing power) and max Skill "Fishing With Friends" Lv 3.'
        }
      : {
          mode: 'quick_expensive',
          label: 'Quick Method (Poseidon ' + poseidonLevel + '/20)',
          detail: 'Push Dock 4 directly and max Skill "With This Fish I Summon Two More Fish" Lv 3; Polychrome Guppy by end of Tier 1.'
        };

    // Notice Token Stimulus Trick (OB >= 37 and W3 debuff notice [14] not yet turned in)
    var noticeTip = (ctx.obeliskLevel >= 37 && toNum(noticesArr[14], 0) < 1)
      ? 'Notice Token Stimulus Trick: Turn in as many notices as possible BEFORE buying Token Multiplier enhancements. Turning in 50 notices first gives 500 tokens, and buying Lv 1 Token Multiplier (+5%) afterward awards a retroactive +50 token stimulus (550 total vs 505 if bought first). Dump gems into Token Multiplier after turning in notices until W3 Debuff Removal (Notice #15) is unlocked.'
      : null;

    var upgradesCatalog = Array.isArray(fishCatalog.upgrades) ? fishCatalog.upgrades : [];
    var upgradesByIdx = {};
    for (var uc = 0; uc < upgradesCatalog.length; uc++) {
      upgradesByIdx[upgradesCatalog[uc].index] = upgradesCatalog[uc];
    }

    var enhancesCatalog = Array.isArray(fishCatalog.enhancements) ? fishCatalog.enhancements : [];
    var enhancesByIdx = {};
    for (var ec = 0; ec < enhancesCatalog.length; ec++) {
      enhancesByIdx[enhancesCatalog[ec].index] = enhancesCatalog[ec];
    }

    // Obefish Growth / Time-to-Farm & Gem ROI engine
    var obefish = fishCatalog.obefish;
    var obefishRankedUpgrades = [];
    var obefishRankedEnhances = [];
    var fallbackBoatUpgrade = null;
    var fishPerHourByIndex = {};
    var activeExportBuffs = [];

    if (obefish && Array.isArray(obefish.fish) && obefish.upgradeLevelCosts) {
      var dockTicks = Array.isArray(obefish.dockTicks) ? obefish.dockTicks : [5, 8, 12, 16, 22, 30, 40, 50, 60, 70, 80];
      var fishByIndex = {};
      for (var fi = 0; fi < obefish.fish.length; fi++) {
        fishByIndex[obefish.fish[fi].index] = obefish.fish[fi];
      }

      var legCount = 0;
      for (var lc = 0; lc < tribArr.length; lc++) {
        if (toNum(tribArr[lc], 0) > 0) legCount++;
      }

      var liveCal = buildLiveFishingCalibration(upgArr, enhArr, skillArr, cardArr, legCount, ctx.statsLower);
      if (liveCal.stripped3xFishBuff) activeExportBuffs.push('3x Fish Tick (normalized)');
      if (liveCal.stripped5xFishBuff) activeExportBuffs.push('5x Fish Ticks (normalized)');
      var maxDockPowerRating = 0;
      for (var mdf = 0; mdf < obefish.fish.length; mdf++) {
        if (obefish.fish[mdf].dock === maxDock) {
          maxDockPowerRating = Math.max(maxDockPowerRating, toNum(obefish.fish[mdf].powerRating, 0));
        }
      }
      var baseMetrics = computeObefishMetrics(upgArr, enhArr, skillArr, cardArr, legCount, dockTicks, maxDock, liveCal, maxDockPowerRating);

      // Fish / Hour for every unlocked fish
      var polyMulti = 4 + 0.08 * upgArr[16] + 0.1 * enhArr[14];
      for (var fIdx = 0; fIdx < obefish.fish.length; fIdx++) {
        var fObj = obefish.fish[fIdx];
        if (fObj.dock > maxDock) {
          fishPerHourByIndex[fObj.index] = 0;
          continue;
        }
        var effPower = (baseMetrics.AI3 + baseMetrics.AI5 * baseMetrics.AI7 * baseMetrics.AI9) *
          (fObj.dock >= 7 ? baseMetrics.AI11 : 1);
        var catchChance = Math.min(9.99, effPower / Math.max(1, fObj.powerRating));
        var successPerHr = (3600 / baseMetrics.AI25) * baseMetrics.tickMulti / baseMetrics.getDockTicks(fObj.dock);
        var cardLv = toNum(cardArr[fObj.index], 0);
        var cardMulti = cardLv >= 4 ? polyMulti * 1.5 : (cardLv === 3 ? polyMulti : (cardLv === 2 ? 2 : (cardLv === 1 ? 1.5 : 1)));
        var fishPerCatch = catchChance * cardMulti * baseMetrics.AK34;
        fishPerHourByIndex[fObj.index] = fishPerCatch * successPerHr;
      }

      // Rank unlocked non-maxed Fishing Upgrades (0..17)
      var fishOwnedMap = (ctx.manualState && ctx.manualState.levelOverrides && ctx.manualState.levelOverrides.fishOwned) || {};
      for (var uIdx = 0; uIdx < 18; uIdx++) {
        if (!isFishingUpgradeUnlocked(uIdx, t1Boat, t2Boat)) continue;
        var costRows = obefish.upgradeLevelCosts[String(uIdx)];
        if (!Array.isArray(costRows) || costRows.length === 0) continue;

        var uMeta = upgradesByIdx[uIdx] || {};
        var maxLv = toNum(uMeta.maxLevel, costRows.length);
        var curLv = upgArr[uIdx];
        if (curLv >= maxLv) continue;

        var nextLv = curLv + 1;
        var costEntry = null;
        for (var cr = 0; cr < costRows.length; cr++) {
          if (costRows[cr].level === nextLv) {
            costEntry = costRows[cr];
            break;
          }
        }
        if (!costEntry) continue;

        var reqFish = fishByIndex[costEntry.fishIndex];
        if (!reqFish || reqFish.dock > maxDock) continue;

        var fph = toNum(fishPerHourByIndex[reqFish.index], 0);
        var fishOwned = Math.max(0, Math.floor(toNum(fishOwnedMap[reqFish.index], 0)));
        var remainingFishCost = Math.max(0, costEntry.cost - fishOwned);
        var estHours = remainingFishCost === 0
          ? 0.001
          : (fph > 0 ? remainingFishCost / fph : Infinity);
        var estTimeStr = remainingFishCost === 0 ? 'Ready!' : formatHours(estHours);

        var candUpg = upgArr.slice();
        candUpg[uIdx] = nextLv;
        var candMetrics = computeObefishMetrics(candUpg, enhArr, skillArr, cardArr, legCount, dockTicks, maxDock, liveCal, maxDockPowerRating);
        var growth = baseMetrics.AI34 > 0 ? (candMetrics.AI34 - baseMetrics.AI34) / baseMetrics.AI34 : 0;

        if (uIdx === 2 || uIdx === 12) {
          if (!fallbackBoatUpgrade) {
            fallbackBoatUpgrade = {
              index: uIdx,
              name: uMeta.name || (uIdx === 2 ? 'Upgrade Boat' : 'Upgrade Tier 2 Boat'),
              currentLevel: curLv,
              maxLevel: maxLv,
              fishIndex: reqFish.index,
              fishName: reqFish.name,
              fishCost: costEntry.cost,
              dock: reqFish.dock,
              growthPct: 0,
              estHours: estHours,
              estTimeLabel: formatHours(estHours),
              roiScore: 0
            };
          }
          continue;
        }

        if (growth <= 0 || !Number.isFinite(estHours) || estHours <= 0) continue;

        // Monotonic Fish/hr efficiency: % gain per hour farmed (avoids the old |ln(1)| singularity)
        var paybackHours = estHours / growth;
        var roiScore = (growth / Math.max(estHours, 0.01)) * 100;
        if (!Number.isFinite(roiScore)) continue;

        obefishRankedUpgrades.push({
          index: uIdx,
          name: uMeta.name || ('Upgrade #' + uIdx),
          currentLevel: curLv,
          maxLevel: maxLv,
          fishIndex: reqFish.index,
          fishName: reqFish.name,
          fishCost: costEntry.cost,
          fishOwned: fishOwned,
          remainingFishCost: remainingFishCost,
          dock: reqFish.dock,
          growthPct: growth * 100,
          estHours: estHours,
          paybackHours: paybackHours,
          estTimeLabel: estTimeStr,
          roiScore: roiScore,
          isInefficient: false,
          skipReason: null
        });
      }

      // Goal: W3 Debuff Removal via Notices (Notice #15 / index 14) while locked.
      // Look ahead across ALL unlocked upgrades for larger-gain upgrades on the same fish.
      // Only block a smaller upgrade if spending its fish actually slows down the larger gain (or T1 Dock unlock).
      var targetingW3Debuff = ctx.obeliskLevel >= 37 && toNum(noticesArr[14], 0) < 1;
      for (var fi = 0; fi < obefishRankedUpgrades.length; fi++) {
        var uItem = obefishRankedUpgrades[fi];
        var uGrowthFrac = uItem.growthPct / 100;
        var uFph = toNum(fishPerHourByIndex[uItem.fishIndex], 0);
        var fishSpendDelayHrs = uFph > 0 ? (uItem.fishCost / uFph) : uItem.estHours;

        // 1) Look ahead for a significantly larger-gain upgrade using the SAME fish
        var blockingBigUpg = null;
        for (var bi = 0; bi < obefishRankedUpgrades.length; bi++) {
          if (bi === fi) continue;
          var big = obefishRankedUpgrades[bi];
          if (big.fishIndex !== uItem.fishIndex) continue;
          if (big.growthPct < 5 || big.growthPct < uItem.growthPct * 1.8) continue;
          var timeSavedOnBig = big.estHours * (uGrowthFrac / (1 + uGrowthFrac));
          if (fishSpendDelayHrs > timeSavedOnBig) {
            if (!blockingBigUpg || big.growthPct > blockingBigUpg.growthPct) {
              blockingBigUpg = big;
            }
          }
        }

        // 2) Same-fish Boat conflict (only when unlocking T1 docks < 6 while targeting Notice #15, or post-debuff)
        var needsT1Dock = targetingW3Debuff && maxDock < 6;
        var boatConflict = Boolean(
          fallbackBoatUpgrade &&
          (needsT1Dock || !targetingW3Debuff) &&
          uItem.fishIndex === fallbackBoatUpgrade.fishIndex &&
          Number.isFinite(fallbackBoatUpgrade.estHours) &&
          fishSpendDelayHrs > (fallbackBoatUpgrade.estHours * (uGrowthFrac / (1 + uGrowthFrac)))
        );

        var verySlowPayback =
          (uItem.paybackHours > 72 && uItem.growthPct < 5) ||
          (uItem.paybackHours > 48 && uItem.growthPct < 2);

        if (blockingBigUpg) {
          uItem.isInefficient = true;
          uItem.skipReason = 'Save for ' + blockingBigUpg.name;
        } else if (boatConflict) {
          uItem.isInefficient = true;
          uItem.skipReason = needsT1Dock ? 'Save for T1 Dock' : 'Save for Boat';
        } else if (verySlowPayback) {
          uItem.isInefficient = true;
          uItem.skipReason = 'Low ROI';
        }
      }

      obefishRankedUpgrades.sort(function (a, b) {
        if (a.isInefficient !== b.isInefficient) return a.isInefficient ? 1 : -1;
        return b.roiScore - a.roiScore;
      });
      obefishRankedUpgrades = obefishRankedUpgrades.slice(0, 5);

      // Rank unlocked non-maxed Gem Enhancements (0..14)
      var enhCosts = obefish.enhanceGemCosts || {};
      for (var eIdx = 0; eIdx < 15; eIdx++) {
        var eSpec = enhCosts[String(eIdx)];
        if (!eSpec) continue;
        if (t1Boat < toNum(eSpec.unlockBoat, 0) || t2Boat < toNum(eSpec.unlockT2Boat, 0)) continue;

        var eCur = enhArr[eIdx];
        var eMax = toNum(eSpec.maxLevel, 20);
        if (eCur >= eMax) continue;

        var gemCost = toNum(eSpec.base, 500) + toNum(eSpec.step, 500) * eCur;
        if (typeof eSpec.cap === 'number') gemCost = Math.min(eSpec.cap, gemCost);
        if (gemCost <= 0) continue;

        var candEnh = enhArr.slice();
        candEnh[eIdx] = eCur + 1;
        var eMetrics = computeObefishMetrics(upgArr, candEnh, skillArr, cardArr, legCount, dockTicks, maxDock, liveCal, maxDockPowerRating);
        var eGrowth = baseMetrics.AI34 > 0 ? (eMetrics.AI34 - baseMetrics.AI34) / baseMetrics.AI34 : 0;
        if (eGrowth <= 0) continue;

        var eRoi = Math.pow(1 + eGrowth, 100000 / gemCost);
        if (!Number.isFinite(eRoi)) continue;

        obefishRankedEnhances.push({
          kind: 'enhance',
          index: eIdx,
          id: (enhancesByIdx[eIdx] && enhancesByIdx[eIdx].id) || ('enh-' + eIdx),
          name: eSpec.name || (enhancesByIdx[eIdx] && enhancesByIdx[eIdx].name) || ('Enhance #' + eIdx),
          currentLevel: eCur,
          maxLevel: eMax,
          gemCost: gemCost,
          growthPct: eGrowth * 100,
          roiScore: eRoi
        });
      }

      // Rank unlocked non-maxed Fishing Skills in Skill-Tree
      var skillNodesById = {};
      var stNodes = (catalog && catalog.skillTree && Array.isArray(catalog.skillTree.nodes)) ? catalog.skillTree.nodes : [];
      for (var sn = 0; sn < stNodes.length; sn++) skillNodesById[stNodes[sn].id] = stNodes[sn];

      var fSkills = Array.isArray(obefish.fishingSkills) ? obefish.fishingSkills : [];
      var ownedSkillsFish = (ctx.manualState && ctx.manualState.ownedSkills) || {};
      for (var fs = 0; fs < fSkills.length; fs++) {
        var sk = fSkills[fs];
        var manualSkRaw = ownedSkillsFish[sk.skillId];
        var manualSkLv = manualSkRaw === true ? 1 : toNum(manualSkRaw, 0);
        var sCur = Math.max(toNum(skillArr[sk.index], 0), manualSkLv);
        var sMax = toNum(sk.maxLevel, 3);
        if (sCur >= sMax) continue;

        var stNode = skillNodesById[sk.skillId];
        if (stNode && Array.isArray(stNode.prereqs) && stNode.prereqs.length > 0 && sCur === 0) {
          var prereqOk = false;
          for (var pr = 0; pr < stNode.prereqs.length; pr++) {
            var pNode = skillNodesById[stNode.prereqs[pr]];
            if (pNode && (toNum(skillArr[pNode.index], 0) > 0 || Boolean(ownedSkillsFish[pNode.id]))) {
              prereqOk = true;
              break;
            }
          }
          if (!prereqOk) continue;
        }

        var spCost = Array.isArray(sk.spCosts) ? toNum(sk.spCosts[sCur], 0) : 0;
        if (spCost <= 0) continue;
        var spCalc = calcSkillGemCost(spCost, 0, ctx.skillPointsOwned, toNum(sk.gemPerSp, SP_TO_GEMS));
        var sGemCost = spCalc.gemsNeeded;

        var candSkills = skillArr.slice();
        candSkills[sk.index] = sCur + 1;
        var sMetrics = computeObefishMetrics(upgArr, enhArr, candSkills, cardArr, legCount, dockTicks, maxDock, liveCal, maxDockPowerRating);
        var sGrowth = baseMetrics.AI34 > 0 ? (sMetrics.AI34 - baseMetrics.AI34) / baseMetrics.AI34 : 0;
        if (sGrowth <= 0) continue;

        var roiDenom = Math.max(25, sGemCost);
        var sRoi = Math.pow(1 + sGrowth, 100000 / roiDenom);
        if (!Number.isFinite(sRoi)) continue;

        obefishRankedEnhances.push({
          kind: 'skill',
          id: sk.skillId,
          name: sk.name,
          currentLevel: sCur,
          maxLevel: sMax,
          spCost: spCalc.totalSp,
          spNeeded: spCalc.spNeeded,
          gemCost: sGemCost,
          growthPct: sGrowth * 100,
          roiScore: sRoi
        });
      }

      obefishRankedEnhances.sort(function (a, b) { return b.roiScore - a.roiScore; });
      obefishRankedEnhances = obefishRankedEnhances.slice(0, 5);
    }

    // Legacy fallback / complementary fields
    var upgradesSorted = upgradesCatalog.slice().sort(function (a, b) { return toNum(a.priorityRank, 99) - toNum(b.priorityRank, 99); });
    var efficientFishUpgrades = obefishRankedUpgrades.filter(function (u) { return !u.isInefficient; });
    var topObeUpg = efficientFishUpgrades.length > 0
      ? efficientFishUpgrades[0]
      : (fallbackBoatUpgrade || (obefishRankedUpgrades.length > 0 ? obefishRankedUpgrades[0] : null));
    var nextUpgrade = null;
    if (topObeUpg) {
      nextUpgrade = {
        index: topObeUpg.index,
        name: topObeUpg.name,
        currentLevel: topObeUpg.currentLevel,
        maxLevel: topObeUpg.maxLevel,
        costNote: formatCompactNumber(topObeUpg.fishCost) + ' ' + topObeUpg.fishName + ' (Dock ' + topObeUpg.dock + ')',
        reason: '+' + topObeUpg.growthPct.toFixed(1) + '% Fish/hr • Est. ' + topObeUpg.estTimeLabel
      };
    } else {
      for (var i = 0; i < upgradesSorted.length; i++) {
        var u = upgradesSorted[i];
        var cur = upgArr[u.index];
        if (cur < toNum(u.maxLevel, 1) && toNum(u.dock, 1) <= maxDock) {
          nextUpgrade = {
            index: u.index,
            name: u.name,
            currentLevel: cur,
            maxLevel: u.maxLevel,
            costNote: u.costNote || 'Fish',
            reason: u.reason || u.effect || ''
          };
          break;
        }
      }
    }

    var nextEnhance = null;
    if (obefishRankedEnhances.length > 0) {
      var topEnh = obefishRankedEnhances[0];
      var topEnhCostLabel = topEnh.kind === 'skill' && topEnh.gemCost === 0
        ? ('0 Gems (' + topEnh.spCost + ' SP owned!)')
        : (topEnh.kind === 'skill' && topEnh.spNeeded < topEnh.spCost
            ? (formatCompactNumber(topEnh.gemCost) + ' Gems (' + topEnh.spNeeded + '/' + topEnh.spCost + ' SP left)')
            : (formatCompactNumber(topEnh.gemCost) + ' Gems'));
      nextEnhance = {
        kind: topEnh.kind,
        index: topEnh.id,
        name: topEnh.name,
        currentLevel: topEnh.currentLevel,
        maxLevel: topEnh.maxLevel,
        gemCost: topEnh.gemCost,
        costLabel: topEnhCostLabel,
        reason: '+' + topEnh.growthPct.toFixed(1) + '% Fish/hr • ' + topEnhCostLabel
      };
    } else {
      var enhancesSorted = enhancesCatalog.slice().sort(function (a, b) { return toNum(a.priorityRank, 99) - toNum(b.priorityRank, 99); });
      for (var j = 0; j < enhancesSorted.length; j++) {
        var e = enhancesSorted[j];
        var eCurFallback = enhArr[e.index];
        if (eCurFallback < toNum(e.maxLevel, 1)) {
          nextEnhance = {
            kind: 'enhance',
            index: e.index,
            name: e.name,
            currentLevel: eCurFallback,
            maxLevel: e.maxLevel,
            reason: e.reason || e.effect || ''
          };
          break;
        }
      }
    }

    var tributes = Array.isArray(fishCatalog.tributes) ? fishCatalog.tributes.slice() : [];
    tributes.sort(function (a, b) { return toNum(a.priorityRank, 99) - toNum(b.priorityRank, 99); });
    var nextTribute = null;
    for (var t = 0; t < tributes.length; t++) {
      var tr = tributes[t];
      var trCur = hasStats ? toNum(tribArr[tr.index], 0) : 0;
      if (trCur < toNum(tr.maxRank, 3)) {
        nextTribute = {
          index: tr.index,
          name: tr.name,
          dock: tr.dock,
          currentRank: trCur,
          maxRank: tr.maxRank,
          effect: tr.effect || ''
        };
        break;
      }
    }

    var nextAction;
    var cost;
    var reason;
    if (efficientFishUpgrades.length > 0) {
      var best = efficientFishUpgrades[0];
      nextAction = prefixAction('Upgrade', best.name) + ' (' + best.currentLevel + '/' + best.maxLevel + ') — ' +
        formatCompactNumber(best.fishCost) + ' ' + best.fishName + ' on Dock ' + best.dock +
        ' (+' + best.growthPct.toFixed(1) + '%, ~' + best.estTimeLabel + ')';
      cost = formatCompactNumber(best.fishCost) + ' ' + best.fishName + ' (~' + best.estTimeLabel + ')';
      reason = 'Farm ' + best.fishName + ' on Dock ' + best.dock + ' for +' + best.growthPct.toFixed(1) + '% Fish/hr ' +
        (ctx.obeliskLevel >= 37 && toNum(noticesArr[14], 0) < 1
          ? '(fastest payback toward W3 Debuff Removal Notice #15).'
          : '(best payback efficiency).');
    } else if (fallbackBoatUpgrade) {
      nextAction = prefixAction('Upgrade', fallbackBoatUpgrade.name) + ' (' + fallbackBoatUpgrade.currentLevel + '/' + fallbackBoatUpgrade.maxLevel + ') — ' +
        formatCompactNumber(fallbackBoatUpgrade.fishCost) + ' ' + fallbackBoatUpgrade.fishName + ' on Dock ' + fallbackBoatUpgrade.dock +
        ' (~' + fallbackBoatUpgrade.estTimeLabel + ')';
      cost = formatCompactNumber(fallbackBoatUpgrade.fishCost) + ' ' + fallbackBoatUpgrade.fishName;
      reason = obefishRankedUpgrades.length > 0
        ? 'Remaining unlocked upgrades are low ROI or share Boat fish — save for the next Boat to unlock stronger docks.'
        : 'Unlock next Dock tier to access higher fish and upgrades.';
    } else if (nextUpgrade) {
      nextAction = prefixAction('Upgrade', nextUpgrade.name) + ' (' + nextUpgrade.currentLevel + '/' + nextUpgrade.maxLevel + ')';
      cost = nextUpgrade.costNote;
      reason = nextUpgrade.reason;
    } else if (nextTribute) {
      nextAction = 'Tribute: ' + nextTribute.name + ' (Rank ' + nextTribute.currentRank + '/' + nextTribute.maxRank + ')';
      cost = 'Gems / Fish';
      reason = nextTribute.effect;
    } else {
      nextAction = 'Push Fishing Notices & Cards';
      cost = 'Gems / Fish';
      reason = 'All unlocked Fishing upgrades are maxed.';
    }

    var queue = [];
    for (var q = 0; q < Math.min(3, obefishRankedUpgrades.length); q++) {
      var qu = obefishRankedUpgrades[q];
      queue.push({
        title: '[#' + (q + 1) + ' Upgrade] ' + qu.name + ' (' + qu.currentLevel + '/' + qu.maxLevel + ')',
        cost: formatCompactNumber(qu.fishCost) + ' ' + qu.fishName + ' (Dock ' + qu.dock + ')',
        reason: '+' + qu.growthPct.toFixed(1) + '% Fish/hr • Est. ' + qu.estTimeLabel
      });
    }
    if (nextEnhance) {
      queue.push({
        title: '[' + (nextEnhance.kind === 'skill' ? 'Skill' : 'Enhance') + '] ' + nextEnhance.name + ' (' + nextEnhance.currentLevel + '/' + nextEnhance.maxLevel + ')',
        cost: nextEnhance.costLabel || (nextEnhance.gemCost ? formatCompactNumber(nextEnhance.gemCost) + ' Gems' : 'Gems'),
        reason: nextEnhance.reason
      });
    }
    if (nextTribute) {
      queue.push({
        title: '[Tribute] ' + nextTribute.name + ' (Dock ' + (nextTribute.dock + 1) + ', ' + nextTribute.currentRank + '/' + nextTribute.maxRank + ')',
        cost: 'Gems + Fish + Stars',
        reason: nextTribute.effect
      });
    }

    // Next Best Notice Upgrade (Tier 1 & Tier 2)
    var noticesCatalog = Array.isArray(fishCatalog.notices) ? fishCatalog.notices : [];
    var t1Notices = noticesCatalog.filter(function (n) { return n.tier === 1; }).sort(function (a, b) { return a.index - b.index; });
    var t2Notices = noticesCatalog.filter(function (n) { return n.tier === 2; }).sort(function (a, b) { return a.index - b.index; });
    var gibbousT1Done = toNum(tribArr[9], 0) >= 2;
    var t1CapBonus = toNum(noticesArr[21], 0) + (gibbousT1Done ? 10 : 0);
    var t2CapBonus = gibbousT1Done ? 5 : 0;

    function noticeLevelCost(n, lv) {
      return Math.round(toNum(n.baseCost, 20) * Math.pow(toNum(n.costGrowth, 1.25), lv));
    }

    function noticeMaxCap(n) {
      if (n.fixedCap) return toNum(n.baseCap, 1);
      return toNum(n.baseCap, 20) + (n.tier === 1 ? t1CapBonus : t2CapBonus);
    }

    function pickNoticeForTier(tierList, targetMilestoneIdx, goalLabel) {
      if (!tierList.length) return null;
      var milestoneCur = toNum(noticesArr[targetMilestoneIdx], 0);
      if (milestoneCur < 1) {
        for (var ni = 0; ni < tierList.length; ni++) {
          var curN = tierList[ni];
          if (curN.index > targetMilestoneIdx) break;
          var curLv = toNum(noticesArr[curN.index], 0);
          if (curN.index === targetMilestoneIdx) {
            var mCost = noticeLevelCost(curN, curLv);
            return {
              index: curN.index,
              tier: curN.tier,
              name: curN.name,
              effect: curN.effect,
              currentLevel: curLv,
              targetLevel: 1,
              maxLevel: noticeMaxCap(curN),
              nextCost: mCost,
              tokensToTarget: mCost,
              unlocksName: null,
              goalLabel: goalLabel,
              reason: curN.reason || ''
            };
          }
          var nxtN = tierList[ni + 1];
          var reqLv = nxtN ? toNum(nxtN.unlockPrevLv, 1) : 1;
          if (curLv < reqLv) {
            var tokSum = 0;
            for (var lk = curLv; lk < reqLv; lk++) tokSum += noticeLevelCost(curN, lk);
            return {
              index: curN.index,
              tier: curN.tier,
              name: curN.name,
              effect: curN.effect,
              currentLevel: curLv,
              targetLevel: reqLv,
              maxLevel: noticeMaxCap(curN),
              nextCost: noticeLevelCost(curN, curLv),
              tokensToTarget: tokSum,
              unlocksName: nxtN ? (nxtN.name + ' (' + nxtN.effect + ')') : null,
              goalLabel: goalLabel,
              reason: curN.reason || ''
            };
          }
        }
      }
      // Milestone already owned: pick highest valueWeight / nextCost among unlocked non-maxed notices
      var bestPick = null;
      var bestScore = -1;
      for (var bi = 0; bi < tierList.length; bi++) {
        var bn = tierList[bi];
        var prevOk = bi === 0 || toNum(noticesArr[tierList[bi - 1].index], 0) >= toNum(bn.unlockPrevLv, 0);
        if (!prevOk) continue;
        var bLv = toNum(noticesArr[bn.index], 0);
        var bCap = noticeMaxCap(bn);
        if (bLv >= bCap) continue;
        var bCost = noticeLevelCost(bn, bLv);
        var score = toNum(bn.valueWeight, 1) / Math.max(1, bCost);
        if (score > bestScore) {
          bestScore = score;
          bestPick = {
            index: bn.index,
            tier: bn.tier,
            name: bn.name,
            effect: bn.effect,
            currentLevel: bLv,
            targetLevel: Math.min(bCap, bLv + 1),
            maxLevel: bCap,
            nextCost: bCost,
            tokensToTarget: bCost,
            unlocksName: null,
            goalLabel: 'Best Value Next Level',
            reason: bn.reason || ''
          };
        }
      }
      return bestPick;
    }

    var nextNotice = pickNoticeForTier(t1Notices, 14, 'Push to Remove W3 -30% Speed Mod');
    var nextNoticeT2 = t2Boat >= 1 ? pickNoticeForTier(t2Notices, 19, 'Push to Midas Drone Enhancement') : null;

    // Best Dock to Farm & Unlocked Dock Comparison
    var dockComparison = [];
    var allFish = (obefish && Array.isArray(obefish.fish)) ? obefish.fish : [];
    for (var dn = 1; dn <= maxDock; dn++) {
      var dMeta = docks[dn - 1] || { dock: dn, name: 'Dock ' + dn };
      var dFish = allFish.filter(function (f) { return f.dock === dn; });
      var totalFph = 0;
      var cardsOwned = 0;
      var cardsGilded = 0;
      var cardsPoly = 0;
      for (var df = 0; df < dFish.length; df++) {
        totalFph += toNum(fishPerHourByIndex[dFish[df].index], 0);
        var clv = toNum(cardArr[dFish[df].index], 0);
        if (clv >= 1) cardsOwned++;
        if (clv >= 2) cardsGilded++;
        if (clv >= 3) cardsPoly++;
      }
      var dTopUpg = obefishRankedUpgrades.find(function (u) { return u.dock === dn; }) || null;
      var dIsBoat = fallbackBoatUpgrade && fallbackBoatUpgrade.dock === dn;
      var tribLv = toNum(tribArr[dn - 1], 0);
      var bestFor = dTopUpg
        ? ('Upgrade: ' + dTopUpg.name + ' (' + dTopUpg.estTimeLabel + ')')
        : (dIsBoat
            ? ('Boat Lv ' + (fallbackBoatUpgrade.currentLevel + 1) + ' (' + fallbackBoatUpgrade.estTimeLabel + ')')
            : (cardsGilded < dFish.length && dFish.length > 0
                ? ('Gild Cards (' + cardsGilded + '/' + dFish.length + ')')
                : (tribLv === 0 ? 'Legendary Hunt' : (tribLv === 1 ? 'Tribute 1' : 'Notice / Farm'))));
      dockComparison.push({
        dock: dn,
        name: dMeta.name || ('Dock ' + dn),
        totalFishPerHr: totalFph,
        fishPerHrLabel: formatCompactNumber(totalFph) + '/hr',
        cardsOwned: cardsOwned,
        cardsGilded: cardsGilded,
        cardsPoly: cardsPoly,
        fishCount: dFish.length || 4,
        bestFor: bestFor,
        isRecommended: false
      });
    }

    var bestDock = null;
    var nextBoatNote = fallbackBoatUpgrade
      ? ('Next Boat: ' + formatCompactNumber(fallbackBoatUpgrade.fishCost) + ' ' + fallbackBoatUpgrade.fishName +
          ' on Dock ' + fallbackBoatUpgrade.dock + ' (~' + fallbackBoatUpgrade.estTimeLabel + ')')
      : null;

    if (maxDock >= 4 && poseidonLevel >= 20 && toNum(cardArr[0], 0) < 3) {
      bestDock = {
        dock: 1,
        name: (docks[0] && docks[0].name) || 'Lake (T1)',
        targetFish: 'Guppy',
        estTimeLabel: null,
        reason: 'Polychrome Guppy for Poseidon +166% Drone Fishing Power (Slow Method).',
        nextBoatNote: nextBoatNote
      };
    } else if (efficientFishUpgrades.length > 0) {
      var topU = efficientFishUpgrades[0];
      bestDock = {
        dock: topU.dock,
        name: (docks[topU.dock - 1] && docks[topU.dock - 1].name) || ('Dock ' + topU.dock),
        targetFish: formatCompactNumber(topU.fishCost) + ' ' + topU.fishName,
        estTimeLabel: topU.estTimeLabel,
        reason: 'Fastest ROI upgrade: ' + topU.name + ' (+' + topU.growthPct.toFixed(1) + '% Fish/hr).',
        nextBoatNote: (fallbackBoatUpgrade && fallbackBoatUpgrade.dock !== topU.dock) ? nextBoatNote : null
      };
    } else if (fallbackBoatUpgrade) {
      bestDock = {
        dock: fallbackBoatUpgrade.dock,
        name: (docks[fallbackBoatUpgrade.dock - 1] && docks[fallbackBoatUpgrade.dock - 1].name) || ('Dock ' + fallbackBoatUpgrade.dock),
        targetFish: formatCompactNumber(fallbackBoatUpgrade.fishCost) + ' ' + fallbackBoatUpgrade.fishName,
        estTimeLabel: fallbackBoatUpgrade.estTimeLabel,
        reason: 'Unlock Dock ' + (maxDock + 1) + ' for higher fish and upgrades.',
        nextBoatNote: null
      };
    } else {
      var targetTribDock = nextTribute ? (toNum(nextTribute.dock, 0) + 1) : maxDock;
      bestDock = {
        dock: targetTribDock,
        name: (docks[targetTribDock - 1] && docks[targetTribDock - 1].name) || ('Dock ' + targetTribDock),
        targetFish: nextTribute ? nextTribute.name : 'Highest unlocked dock',
        estTimeLabel: null,
        reason: nextTribute ? ('Push Legendary/Tribute: ' + nextTribute.name + '.') : 'Farm Notices and Polychrome cards.',
        nextBoatNote: null
      };
    }

    for (var dc = 0; dc < dockComparison.length; dc++) {
      if (dockComparison[dc].dock === bestDock.dock) {
        dockComparison[dc].isRecommended = true;
      }
    }

    return {
      unlocked: true,
      unlockObelisk: unlockObelisk,
      nextAction: nextAction,
      dockStage: dockStage,
      dock4Branch: dock4Branch,
      nextNotice: nextNotice,
      nextNoticeT2: nextNoticeT2,
      bestDock: bestDock,
      dockComparison: dockComparison,
      nextUpgrade: nextUpgrade,
      nextEnhance: nextEnhance,
      nextTribute: nextTribute,
      obefishRankedUpgrades: obefishRankedUpgrades,
      obefishRankedEnhances: obefishRankedEnhances,
      noticeTip: noticeTip,
      activeExportBuffs: activeExportBuffs,
      normalizedBuffNote: activeExportBuffs.length > 0
        ? 'Temporary export buffs stripped for sustained ETAs: ' + activeExportBuffs.join(', ') + '.'
        : null,
      externalTools: [
        { label: "Let's Go Fishing Sheet ↗", url: 'https://docs.google.com/spreadsheets/d/1HcEtCtFqJp4zIG9xg-jMf1JaDdPGO6EqV0Fk2GEff_E/edit?usp=drivesdk' }
      ],
      cost: cost,
      reason: reason,
      queue: queue,
      sourceUrl: sourceUrl
    };
  }

  /* ------------------------------------------------------------------------ */
  /* Headline Next Step Selector (with Composite Sub-Step Decomposition)       */
  /* ------------------------------------------------------------------------ */

  function decomposeCompositeStep(ctx, domains) {
    var gemId = domains.gem.manualToggleId;
    var s = ctx.statsLower || {};
    var platDone = ctx.statsLower ? countStatues(ctx.statsLower, 3, 1) : 0;

    if (gemId === 't3-plat-strat' && domains.gem.platStratBudget) {
      var pb = domains.gem.platStratBudget;
      var picks = Array.isArray(pb.affordablePicks) ? pb.affordablePicks : [];
      if (picks.length > 0) {
        var first = picks[0];
        var rem = picks.slice(1, 3).map(function (p) { return prefixAction('Buy', p.title) + ' (' + p.costDisplay + ')'; });
        rem.push('Farm ' + pb.tinRemainingQ + 'q Tin Bars (ETA ' + pb.etaLabel + ')');
        rem.push('Platinize Statue #' + (platDone + 1) + '→9 (' + pb.gemReserve.toLocaleString('en-US') + ' Gems reserved)');
        return {
          domain: 'gem',
          badge: 'Gems • Sub-step',
          parentStep: domains.gem.nextAction,
          subStepLabel: 'Sub-step 1 of ' + (picks.length + 2),
          title: prefixAction('Buy', first.title),
          cost: first.costDisplay,
          reason: first.reason || ('Fits inside your ' + pb.spendableNow.toLocaleString('en-US') + ' Gem safe budget while keeping ' + pb.gemReserve.toLocaleString('en-US') + ' Gems reserved.'),
          remainingSubSteps: rem,
          targetId: first.id
        };
      }
      return {
        domain: 'gem',
        badge: 'Gems • Sub-step',
        parentStep: domains.gem.nextAction,
        subStepLabel: 'Sub-step: Farm & Hold',
        title: 'Farm ' + pb.tinRemainingQ + 'q Tin Bars & hold ' + pb.gemReserve.toLocaleString('en-US') + ' Gems',
        cost: 'ETA ' + pb.etaLabel + ' (' + pb.tinBarsPerHrLabel + ')',
        reason: 'Save Gems until your ' + pb.gemReserve.toLocaleString('en-US') + ' Gem reserve for Statue #' + (platDone + 1) + '→9 is covered.',
        remainingSubSteps: ['Platinize final W1 Statue (' + pb.platDone + '/9 done)'],
        targetId: gemId
      };
    }

    if (gemId === 't4-defeat-ob42') {
      var obTitle = (domains.obelisk && domains.obelisk.hasExportStats && domains.obelisk.nextAction)
        ? domains.obelisk.nextAction
        : ('Reset Contracts (Stargazing / Speed / Pickaxe Dmg) & push OB ' + (ctx.obeliskLevel + 1) + ' → OB 42');
      return {
        domain: 'obelisk',
        badge: 'W3 Unlock Path',
        parentStep: domains.gem.nextAction,
        subStepLabel: 'Next: Unlock World 3',
        title: obTitle,
        cost: (domains.obelisk && domains.obelisk.hasExportStats && domains.obelisk.cost) ? domains.obelisk.cost : 'OB 42 Milestone',
        reason: domains.gem.reason,
        remainingSubSteps: [
          'Build World 3 Construct (7,500 Gems)',
          'Quick W3 Dip: 63,663 Jurassic Veins → Telescope Lv 14 → Orion Star'
        ],
        targetId: gemId
      };
    }

    if (gemId === 't4-world-3') {
      return {
        domain: 'construct',
        badge: 'W3 Quick Dip • OB 42+',
        parentStep: 'Quick W3 Dip (OB 42+)',
        subStepLabel: 'Sub-step 1 of 4',
        title: 'Build World 3 Construct (7,500 Gems)',
        cost: domains.gem.cost,
        reason: domains.gem.reason,
        remainingSubSteps: [
          'Unlock Veins up to Jurassic',
          'Gather 63,663 Jurassic Veins → Telescope Lv 14',
          'Purchase Orion Star Access (3,500 Gems)'
        ],
        targetId: gemId
      };
    }

    if (gemId === 't4-orion-star') {
      var sg = domains.stargazing;
      var vu = sg.veinUpgrades || {};
      var vList = Array.isArray(vu.veinsList) ? vu.veinsList : [];
      var rCount = vu.researchedCount || 0;
      var regArr = toArray(s.stars_regular_upgrades_array);
      var teleLv = toNum(regArr[0], 0);
      var orionDone = ctx.statsLower ? toNum(toArray(s.stars_star_level_array)[13], 0) >= 1 : false;
      var orionSteps = [
        { done: ctx.world >= 3, label: 'Build World 3 Monument' }
      ];
      if (hasVeinResearchData(ctx) && rCount < 12) {
        for (var vi = rCount; vi < 12; vi++) {
          var vEntry = vList.find(function (vv) { return vv.index === vi; });
          orionSteps.push({
            done: false,
            label: 'Research ' + (vEntry ? vEntry.name : ('Vein #' + (vi + 1))) + ' (Construct)'
          });
        }
      } else {
        orionSteps.push({ done: rCount >= 12, label: 'Research Jurassic Vein (Construct)' });
      }
      orionSteps.push({ done: teleLv >= 14, label: 'Farm 63,663 Jurassic Veins → Telescope Lv 14' });
      orionSteps.push({ done: orionDone, label: 'Discover Orion Star' });
      var idx = orionSteps.findIndex(function (st) { return !st.done; });
      if (idx < 0) idx = orionSteps.length - 1;
      var orionRem = orionSteps.slice(idx + 1).map(function (st) { return st.label; });
      var hasUnfinishedPreW3 = Array.isArray(domains.gem.queue) && domains.gem.queue.some(function (q) {
        return !q.w3QuickDip && q.minObelisk <= 41;
      });
      if (hasUnfinishedPreW3) {
        orionRem.push('Resume remaining OB 37–42 checklist steps');
      }
      return {
        domain: 'stargazing',
        badge: 'W3 Quick Dip • Sub-step',
        parentStep: domains.gem.nextAction,
        subStepLabel: 'Sub-step ' + (idx + 1) + ' of ' + orionSteps.length,
        title: orionSteps[idx].label,
        cost: domains.gem.cost,
        reason: domains.gem.reason,
        remainingSubSteps: orionRem,
        targetId: gemId
      };
    }

    if (gemId === 't4-fishing-enhance') {
      var fishSteps = [
        'Disable Minnie\'s DLC & invest ~200k gems via Let\'s Go Fishing sheet (ticks from lootbugs at 25–50k)',
        'Polychrome D1 Guppy card once at 999% for Poseidon idol',
        'Go for W3 Debuff removal notice (buy 5–9 lvls Token Multiplier if short on 3 D6 fish tokens)'
      ];
      return {
        domain: 'fishing',
        badge: 'Fishing • Sub-step',
        parentStep: domains.gem.nextAction,
        subStepLabel: 'Sub-step 1 of ' + fishSteps.length,
        title: fishSteps[0],
        cost: domains.gem.cost,
        reason: domains.gem.reason,
        remainingSubSteps: fishSteps.slice(1),
        targetId: gemId
      };
    }

    if (gemId === 't4-arch-gem-upgrades') {
      var owned = (ctx.manualState && ctx.manualState.ownedArchUpgrades) || {};
      var archSteps = [
        {
          done: Boolean(owned['gem-fragment-gain']) || getArchUpgradeLevel(ctx.manualState, { id: 'gem-fragment-gain', maxLevel: 25 }) >= 25,
          label: 'Fragment Gain & Loot Mod Chance (20,790 Gems) — THEN pause & rush Dio 5 (Lv 50 condition)!'
        },
        {
          done: Boolean(owned['gem-max-stamina']) || getArchUpgradeLevel(ctx.manualState, { id: 'gem-max-stamina', maxLevel: 50 }) >= 50,
          label: 'Max Stamina & Stamina Mod Chance (39,320 Gems)'
        },
        {
          done: Boolean(owned['gem-arch-exp']) || getArchUpgradeLevel(ctx.manualState, { id: 'gem-arch-exp', maxLevel: 25 }) >= 25,
          label: 'Arch Exp Gain & Exp Mod Chance (18,217 Gems)'
        },
        { done: false, label: 'Spend saved Archaeology Seconds' }
      ];
      var ai = archSteps.findIndex(function (st) { return !st.done; });
      if (ai < 0) ai = archSteps.length - 1;
      return {
        domain: 'archaeology',
        badge: 'Arch • Sub-step',
        parentStep: domains.gem.nextAction,
        subStepLabel: 'Sub-step ' + (ai + 1) + ' of ' + archSteps.length,
        title: prefixAction('Buy', archSteps[ai].label),
        cost: archSteps[ai].label.includes('Gems') ? archSteps[ai].label.match(/\(([^)]+)\)/)[1] : 'Saved Seconds',
        reason: 'Keep Arch seconds paused until Fragment, Stamina & XP are all maxed.',
        remainingSubSteps: archSteps.slice(ai + 1).map(function (st) { return st.label; }),
        targetId: gemId
      };
    }

    if (gemId === 't5-tributes-p1') {
      var tr = toArray(s.fishing_legendary_tribute_levels_array);
      var tSteps = [
        { done: toNum(tr[0], 0) >= 1, label: 'Dock 1 Tribute 1' },
        { done: toNum(tr[1], 0) >= 1, label: 'Dock 2 Tribute 1' },
        { done: false, label: 'Gild Dock 2 Legendary Card' },
        { done: false, label: 'Gild Dock 1 Legendary Card' },
        { done: toNum(tr[0], 0) >= 2, label: 'Dock 1 Tribute 2' }
      ];
      var ti = tSteps.findIndex(function (st) { return !st.done; });
      if (ti < 0) ti = tSteps.length - 1;
      return {
        domain: 'fishing',
        badge: 'Fishing • Sub-step',
        parentStep: domains.gem.nextAction,
        subStepLabel: 'Sub-step ' + (ti + 1) + ' of ' + tSteps.length,
        title: tSteps[ti].label,
        cost: domains.gem.cost,
        reason: domains.gem.reason,
        remainingSubSteps: tSteps.slice(ti + 1).map(function (st) { return st.label; }),
        targetId: gemId
      };
    }

    if (gemId === 't2-gild-bomb-cards') {
      return {
        domain: 'gem',
        badge: 'Gems • Sub-step',
        parentStep: domains.gem.nextAction,
        subStepLabel: 'Sub-step 1 of 4',
        title: 'Gild Gem Bomb Card',
        cost: domains.gem.cost,
        reason: 'Gild bomb cards in order: Gem → Cherry → Battery → D20.',
        remainingSubSteps: ['Gild Cherry Bomb Card', 'Gild Battery Bomb Card', 'Gild D20 Bomb Card'],
        targetId: gemId
      };
    }

    if (gemId === 't2-start-statues' || gemId === 't3-gild-9-statues' || gemId === 't5-w3-statues') {
      var minTier = gemId === 't3-gild-9-statues' ? 2 : 1;
      var setNum = gemId === 't5-w3-statues' ? 2 : 1;
      var doneCount = ctx.statsLower ? countStatues(ctx.statsLower, minTier, setNum) : 0;
      var verb = gemId === 't3-gild-9-statues' ? 'Gild' : 'Build';
      var wLabel = setNum === 2 ? 'World 3' : 'World 1';
      return {
        domain: 'gem',
        badge: 'Gems • Sub-step',
        parentStep: domains.gem.nextAction,
        subStepLabel: 'Sub-step ' + (Math.min(9, doneCount + 1)) + ' of 9',
        title: verb + ' ' + wLabel + ' Statue #' + Math.min(9, doneCount + 1) + '/9',
        cost: domains.gem.cost,
        reason: domains.gem.reason,
        remainingSubSteps: doneCount < 8 ? ['Finish remaining ' + (8 - doneCount) + ' ' + wLabel + ' statue(s)'] : [],
        targetId: gemId
      };
    }

    return null;
  }

  function buildDomainSummaries(domains) {
    var sgAction = (domains.stargazing && domains.stargazing.unlocked && domains.stargazing.nextRegular)
      ? domains.stargazing.nextAction
      : (domains.bestStar ? domains.bestStar.nextAction : '—');
    var items = [
      { domain: 'gem', icon: '💎', label: 'Gems', action: domains.gem.nextAction },
      { domain: 'obelisk', icon: '⛏️', label: 'OB ' + domains.obelisk.targetObelisk, action: domains.obelisk.canBeatWithItems ? ('Beat OB ' + domains.obelisk.targetObelisk + ' (' + (domains.obelisk.minItemsMode === 'none' ? 'No Items' : (domains.obelisk.minItemsMode === 'basic' ? 'Rock+Primal' : 'All Items')) + ')') : domains.obelisk.nextAction },
      { domain: 'construct', icon: '🏗️', label: 'Construct', action: domains.construct ? domains.construct.nextAction : '—' },
      { domain: 'skillTree', icon: '🌳', label: 'Skill', action: domains.skillTree.nextAction },
      { domain: 'stargazing', icon: '🔭', label: 'Stargazing', action: sgAction },
      { domain: 'archaeology', icon: '🏺', label: 'Arch', action: domains.archaeology.nextAction },
      { domain: 'fishing', icon: '🎣', label: 'Fish', action: domains.fishing.nextAction }
    ];
    return items.map(function (it) {
      var act = String(it.action || '—');
      return {
        domain: it.domain,
        icon: it.icon,
        label: it.label,
        action: act.length > 34 ? act.slice(0, 32) + '…' : act
      };
    });
  }

  function selectHeadlineNextStep(ctx, domains) {
    var domainSummaries = buildDomainSummaries(domains);

    function finish(h) {
      return Object.assign({
        parentStep: null,
        subStepLabel: null,
        remainingSubSteps: [],
        domainSummaries: domainSummaries
      }, h);
    }

    // 1. Defeat next Obelisk right now if pickaxe damage + items is already enough!
    if (domains.obelisk && domains.obelisk.hasExportStats && domains.obelisk.canBeatWithItems) {
      var obMilestoneTag = domains.obelisk.targetObelisk === 42
        ? ' • Unlocks W3'
        : (domains.obelisk.targetObelisk === 37 ? ' • Unlocks Fishing' : '');
      return finish({
        domain: 'obelisk',
        badge: 'OB ' + domains.obelisk.targetObelisk + (domains.obelisk.minItemsMode === 'none' ? ' Ready!' : ' Ready (Items)') + obMilestoneTag,
        title: domains.obelisk.withItemsTitle,
        cost: domains.obelisk.withItemsCost,
        reason: domains.obelisk.withItemsReason,
        targetId: null
      });
    }

    // 2. Critical early/mid Skill-Tree unlocks (with prereq sub-step decomposition)
    if (ctx.obeliskLevel >= 4 && domains.skillTree.unlocked && domains.skillTree.manualToggleId) {
      var sName = domains.skillTree.nextAction;
      var sPath = Array.isArray(domains.skillTree.pathToGoal) ? domains.skillTree.pathToGoal : [];
      if (sName === 'Gems & Chests' || sName === 'Auto-Bomber' || sName === 'This Is Gonna Take A While..' || sName === "Three's A Crowd") {
        if (sPath.length > 1) {
          return finish({
            domain: 'skillTree',
            badge: 'Skill-Tree • Sub-step',
            parentStep: prefixAction('Unlock', sPath[sPath.length - 1].name),
            subStepLabel: 'Sub-step 1 of ' + sPath.length,
            title: prefixAction('Buy', sPath[0].name),
            cost: domains.skillTree.cost,
            reason: domains.skillTree.reason,
            remainingSubSteps: sPath.slice(1).map(function (p) { return p.name; }),
            targetId: domains.skillTree.manualToggleId
          });
        }
        return finish({
          domain: 'skillTree',
          badge: 'Skill-Tree',
          title: prefixAction('Unlock', sName),
          cost: domains.skillTree.cost,
          reason: domains.skillTree.reason,
          targetId: domains.skillTree.manualToggleId
        });
      }
    }

    // 3. Cthulhu Tribute 2 (4th Mining Drone)
    if (domains.fishing.unlocked && domains.fishing.nextTribute && domains.fishing.nextTribute.index === 5 && domains.fishing.nextTribute.currentRank < 3) {
      return finish({
        domain: 'fishing',
        badge: 'Fishing • Sub-step',
        parentStep: 'Cthulhu Tribute 2 (+1 Mining Drone)',
        subStepLabel: 'Rank ' + (domains.fishing.nextTribute.currentRank + 1) + ' of 3',
        title: 'Push Cthulhu Tribute 2 (+1 Mining Drone)',
        cost: '750k Gems + Fish',
        reason: 'Cthulhu (Dock 6) Tribute 2 unlocks the 4th Mining Drone.',
        targetId: null
      });
    }

    // 4. Composite Gem guide step decomposition
    if (domains.gem && domains.gem.nextVeinResearch) {
      return finish({
        domain: 'construct',
        badge: domains.gem.w3QuickDipActive ? 'W3 Quick Dip • Vein' : 'Vein Research',
        title: domains.gem.nextAction,
        cost: domains.gem.cost,
        reason: domains.gem.reason,
        targetId: domains.gem.manualToggleId
      });
    }

    var decomposed = decomposeCompositeStep(ctx, domains);
    if (decomposed) {
      return finish(decomposed);
    }

    if (domains.gem.manualToggleId) {
      var gemBadge = domains.gem.nextIsCode
        ? (domains.gem.w3QuickDipActive ? 'W3 Quick Dip • Code' : 'Free Code')
        : (domains.gem.w3QuickDipActive ? 'W3 Quick Dip' : 'Gems');
      return finish({
        domain: 'gem',
        badge: gemBadge,
        title: domains.gem.nextAction,
        cost: domains.gem.cost,
        reason: domains.gem.reason,
        targetId: domains.gem.manualToggleId
      });
    }

    if (domains.bestStar.unlocked && domains.bestStar.starName) {
      return finish({
        domain: 'bestStar',
        badge: 'Stargazing',
        title: domains.bestStar.nextAction,
        cost: formatCompactNumber(domains.bestStar.nextCost) + ' Stars (' + domains.bestStar.estTimeLabel + ')',
        reason: domains.bestStar.reason,
        targetId: null
      });
    }

    if (domains.skillTree.unlocked && domains.skillTree.manualToggleId) {
      return finish({
        domain: 'skillTree',
        badge: 'Skill-Tree',
        title: domains.skillTree.nextAction,
        cost: domains.skillTree.cost,
        reason: domains.skillTree.reason,
        targetId: domains.skillTree.manualToggleId
      });
    }

    return finish({
      domain: 'gem',
      badge: 'Advisor',
      title: domains.gem.nextAction,
      cost: domains.gem.cost,
      reason: domains.gem.reason,
      targetId: null
    });
  }

  /**
   * 2. Compute full Next Steps recommendations across all 6 domains.
   */
  function applyStatsLevelOverrides(statsLower, manualState) {
    if (!statsLower) return null;
    var lo = manualState && manualState.levelOverrides;
    if (!lo || typeof lo !== 'object') return statsLower;
    var s = Object.assign({}, statsLower);

    function mergeArray(arrKey, ovMap) {
      if (!ovMap || typeof ovMap !== 'object') return;
      var keys = Object.keys(ovMap);
      if (keys.length === 0) return;
      var arr = toArray(s[arrKey]).slice();
      for (var i = 0; i < keys.length; i++) {
        var idx = Number(keys[i]);
        if (!Number.isInteger(idx) || idx < 0) continue;
        var val = Math.max(0, Math.floor(toNum(ovMap[keys[i]], 0)));
        while (arr.length <= idx) arr.push(0);
        arr[idx] = Math.max(toNum(arr[idx], 0), val);
      }
      s[arrKey] = arr;
    }

    mergeArray('stars_star_level_array', lo.stars);
    mergeArray('stars_regular_upgrades_array', lo.starRegular);
    mergeArray('stars_super_star_upgrades_array', lo.starSuper);
    if (lo.petQuest && typeof lo.petQuest === 'object') {
      var pqArr = toArray(s.pet_quest_array).slice();
      var pqKeys = Object.keys(lo.petQuest);
      for (var pqi = 0; pqi < pqKeys.length; pqi++) {
        var pqIdx = Number(pqKeys[pqi]);
        if (!Number.isInteger(pqIdx) || pqIdx < 0) continue;
        while (pqArr.length <= pqIdx) pqArr.push(0);
        pqArr[pqIdx] = Math.max(0, Math.floor(toNum(lo.petQuest[pqKeys[pqi]], 0)));
      }
      s.pet_quest_array = pqArr;
    }
    mergeArray('fishing_upgrades_array', lo.fishingUpgrades);
    mergeArray('fishing_enhance_array', lo.fishingEnhances);
    mergeArray('fishing_notices_array', lo.fishingNotices);
    mergeArray('idols_array', lo.archIdols);

    if (Number.isFinite(Number(lo.veinResearched)) && Number(lo.veinResearched) > 0) {
      s.vein_researched_array = Math.max(toNum(s.vein_researched_array, 0), Math.floor(Number(lo.veinResearched)));
    }
    if (Number.isFinite(Number(lo.vein2xSpawn)) && Number(lo.vein2xSpawn) > 0) {
      s.vein_2x_spawn_array = Math.max(toNum(s.vein_2x_spawn_array, 0), Math.floor(Number(lo.vein2xSpawn)));
    }
    var manualWorld = getManualWorldOverride(manualState);
    if (manualWorld > 0) {
      s.worlds_unlocked = Math.max(toNum(s.worlds_unlocked, 1), manualWorld);
    }

    return s;
  }

  var CHALLENGE_UPGRADES_CATALOG = [
    // Regular (indices 0..17, 49 challenges = 490 coins)
    { index: 0, tier: 'regular', name: 'Bar Upgrade Costs', bonus: '-5%/lv', maxLevel: 3, coinCost: 10, minChallenges: 1, priorityRank: 14, priorityTier: 'B', note: 'Reduces early bar upgrade costs.' },
    { index: 1, tier: 'regular', name: 'Chain Bomb Amount', bonus: '+1/lv', maxLevel: 3, coinCost: 10, minChallenges: 2, priorityRank: 16, priorityTier: 'C', note: 'Helps Chain Bomb stack challenges (1, 17, 26).' },
    { index: 2, tier: 'regular', name: 'Pickaxe Super Crit Damage', bonus: '+10%/lv', maxLevel: 3, coinCost: 10, minChallenges: 3, priorityRank: 17, priorityTier: 'C', note: 'Decent early DPS; outscaled by bottom upgrades.' },
    { index: 3, tier: 'regular', name: 'Exp Gain & PP Gain', bonus: '+10%/lv', maxLevel: 3, coinCost: 10, minChallenges: 4, priorityRank: 13, priorityTier: 'B', note: 'Speeds up prestiges & Dwarf leveling.' },
    { index: 4, tier: 'regular', name: 'Bomb Capacity', bonus: '+3', maxLevel: 1, coinCost: 20, minChallenges: 6, priorityRank: 15, priorityTier: 'C', note: 'Small flat bump; minor once Battery scales.' },
    { index: 5, tier: 'regular', name: 'Bomb Crit Damage', bonus: '+20%/lv', maxLevel: 3, coinCost: 10, minChallenges: 7, priorityRank: 18, priorityTier: 'C', note: 'Lowest priority; finish last.' },
    { index: 6, tier: 'regular', name: 'Pickaxe Damage / Challenge', bonus: '+1%/lv', maxLevel: 3, coinCost: 10, minChallenges: 8, priorityRank: 12, priorityTier: 'B', note: 'Scales permanently from +1% up to +100%/lv.' },
    { index: 7, tier: 'regular', name: 'Skill Bit Chance', bonus: '+1%', maxLevel: 1, coinCost: 20, minChallenges: 10, priorityRank: 11, priorityTier: 'B', note: 'Accelerates Skill Tree unlocks.' },
    { index: 8, tier: 'regular', name: 'Ore Sell Price', bonus: '+15%/lv', maxLevel: 3, coinCost: 10, minChallenges: 11, priorityRank: 10, priorityTier: 'B', note: 'Boosts Gold & early Gold challenges.' },
    { index: 9, tier: 'regular', name: 'Double Craft Chance', bonus: '+3%/lv', maxLevel: 3, coinCost: 10, minChallenges: 12, priorityRank: 9, priorityTier: 'B', note: 'Strong bar crafting multiplier.' },
    { index: 10, tier: 'regular', name: 'Bomb Super & Ultra Crit Chance', bonus: '+25% / +5%', maxLevel: 1, coinCost: 30, minChallenges: 15, priorityRank: 8, priorityTier: 'A', note: 'Big jump for Bomb, D20 & Transmuter damage.' },
    { index: 11, tier: 'regular', name: 'Pickaxe Dmg / Skill Node', bonus: '+1%/lv', maxLevel: 3, coinCost: 10, minChallenges: 16, priorityRank: 7, priorityTier: 'A', note: 'Scales with every Skill Tree node unlocked.' },
    { index: 12, tier: 'regular', name: 'Pickaxe Super Crit Chance', bonus: '+2%/lv', maxLevel: 3, coinCost: 10, minChallenges: 17, priorityRank: 6, priorityTier: 'A', note: 'High DPS scaling for OB pushes.' },
    { index: 13, tier: 'regular', name: 'Obelisk Armor', bonus: '-12%', maxLevel: 1, coinCost: 30, minChallenges: 20, priorityRank: 3, priorityTier: 'S', note: 'Directly breaks OB19+ armor walls.' },
    { index: 14, tier: 'regular', name: 'Golden Vein Multi', bonus: '+5%/lv', maxLevel: 3, coinCost: 10, minChallenges: 21, priorityRank: 5, priorityTier: 'A', note: 'Strong vein, Statue & Monument speedup.' },
    { index: 15, tier: 'regular', name: 'Pickaxe & Bomb Super Crit', bonus: '+2%/lv', maxLevel: 3, coinCost: 10, minChallenges: 22, priorityRank: 4, priorityTier: 'A', note: 'Dual DPS scaling for pickaxe & bombs.' },
    { index: 16, tier: 'regular', name: 'Bar Craft Costs', bonus: '-5%/lv', maxLevel: 2, coinCost: 10, minChallenges: 23, priorityRank: 2, priorityTier: 'S', note: 'Cuts every bar recipe cost — huge W1/W2 boost.' },
    { index: 17, tier: 'regular', name: 'Gems from Freebie Pack', bonus: '+1 Gem', maxLevel: 1, coinCost: 10, minChallenges: 24, priorityRank: 1, priorityTier: 'S', note: 'Best Regular upgrade: permanent gem income!' },

    // Extreme (indices 18..26, 26 challenges = 260 coins)
    { index: 18, tier: 'extreme', name: 'Pickaxe Dmg / Obelisk Lv', bonus: '+2%/lv', maxLevel: 3, coinCost: 10, minChallenges: 1, priorityRank: 7, priorityTier: 'B', note: 'Steady permanent DPS scaling per OB.' },
    { index: 19, tier: 'extreme', name: 'Golden Floor Multiplier', bonus: '+1x/lv', maxLevel: 2, coinCost: 10, minChallenges: 2, priorityRank: 8, priorityTier: 'B', note: 'Helpful early gold/ore farm multiplier.' },
    { index: 20, tier: 'extreme', name: 'Lootbug Spawn Rate', bonus: '+10%', maxLevel: 1, coinCost: 30, minChallenges: 5, priorityRank: 5, priorityTier: 'A', note: 'More gems, 2x ore, & freebie buffs.' },
    { index: 21, tier: 'extreme', name: 'Banked Freebie Cap', bonus: '+1 Cap', maxLevel: 1, coinCost: 30, minChallenges: 8, priorityRank: 4, priorityTier: 'A', note: 'More offline/idle freebie gems & loot.' },
    { index: 22, tier: 'extreme', name: 'Super Star Spawn Rate', bonus: '+10%', maxLevel: 1, coinCost: 30, minChallenges: 11, priorityRank: 3, priorityTier: 'S', note: 'Breaks Stargazing / Super Star bottlenecks.' },
    { index: 23, tier: 'extreme', name: 'Pet Level Cap', bonus: '+1 Cap', maxLevel: 1, coinCost: 30, minChallenges: 14, priorityRank: 2, priorityTier: 'S', note: 'Permanent +1 cap to every pet bonus.' },
    { index: 24, tier: 'extreme', name: 'Rainbow Floor Multiplier', bonus: '+5%/lv', maxLevel: 3, coinCost: 10, minChallenges: 15, priorityRank: 6, priorityTier: 'A', note: 'Strong multiplicative floor rewards.' },
    { index: 25, tier: 'extreme', name: 'Bomb Ultra Crit Chance', bonus: '+4%/lv', maxLevel: 3, coinCost: 10, minChallenges: 16, priorityRank: 9, priorityTier: 'C', note: 'Niche burst damage; finish last.' },
    { index: 26, tier: 'extreme', name: 'Galactic Rainbow Chance', bonus: '+2%', maxLevel: 1, coinCost: 30, minChallenges: 19, priorityRank: 1, priorityTier: 'S', note: 'Best Extreme upgrade: massive ore/bar/vein spike.' },

    // Divine (indices 27..51, 25 challenges = 250 coins — 1 level each, 10 coins each)
    { index: 27, tier: 'divine', name: 'Super Star Supergiant Chance', bonus: '+1.50%', maxLevel: 1, coinCost: 10, minChallenges: 1, priorityRank: 1, priorityTier: 'S', note: 'Unlocked with DC1.' },
    { index: 28, tier: 'divine', name: 'Shiny Fish Multiplier', bonus: '+10%', maxLevel: 1, coinCost: 10, minChallenges: 2, priorityRank: 2, priorityTier: 'A', note: 'Unlocked with DC2.' },
    { index: 29, tier: 'divine', name: 'Golden Ore Chance', bonus: '+1%', maxLevel: 1, coinCost: 10, minChallenges: 3, priorityRank: 3, priorityTier: 'B', note: 'Unlocked with DC3.' },
    { index: 30, tier: 'divine', name: 'Star Supergiant Chance', bonus: '+2%', maxLevel: 1, coinCost: 10, minChallenges: 4, priorityRank: 4, priorityTier: 'A', note: 'Unlocked with DC4.' },
    { index: 31, tier: 'divine', name: 'Star Spawn Rate', bonus: '+10%', maxLevel: 1, coinCost: 10, minChallenges: 5, priorityRank: 5, priorityTier: 'S', note: 'Unlocked with DC5.' },
    { index: 32, tier: 'divine', name: 'Golden Frog Chance', bonus: '+1%', maxLevel: 1, coinCost: 10, minChallenges: 6, priorityRank: 6, priorityTier: 'A', note: 'Unlocked with DC6.' },
    { index: 33, tier: 'divine', name: 'Super Stonks Chance', bonus: '+1%', maxLevel: 1, coinCost: 10, minChallenges: 7, priorityRank: 7, priorityTier: 'A', note: 'Unlocked with DC7.' },
    { index: 34, tier: 'divine', name: 'Novagiant Combo Multi', bonus: '+20%', maxLevel: 1, coinCost: 10, minChallenges: 8, priorityRank: 8, priorityTier: 'B', note: 'Unlocked with DC8.' },
    { index: 35, tier: 'divine', name: 'Divine Relic Caps', bonus: '+2', maxLevel: 1, coinCost: 10, minChallenges: 9, priorityRank: 9, priorityTier: 'S', note: 'Unlocked with DC9.' },
    { index: 36, tier: 'divine', name: 'Unlock: Golden Starfruit', bonus: 'Unlock', maxLevel: 1, coinCost: 10, minChallenges: 10, priorityRank: 10, priorityTier: 'S', note: 'Unlocked with DC10.' },
    { index: 37, tier: 'divine', name: 'Big Lootfrog Chance', bonus: '+0.50%', maxLevel: 1, coinCost: 10, minChallenges: 11, priorityRank: 11, priorityTier: 'B', note: 'Unlocked with DC11.' },
    { index: 38, tier: 'divine', name: 'All Stonks Multiplier', bonus: '1.15x', maxLevel: 1, coinCost: 10, minChallenges: 12, priorityRank: 12, priorityTier: 'S', note: 'Unlocked with DC12.' },
    { index: 39, tier: 'divine', name: 'Dwarf & Prism Drone Cap', bonus: '+5 / +5', maxLevel: 1, coinCost: 10, minChallenges: 13, priorityRank: 13, priorityTier: 'S', note: 'Unlocked with DC13.' },
    { index: 40, tier: 'divine', name: 'Archaeology Fragment Gain', bonus: '+10%', maxLevel: 1, coinCost: 10, minChallenges: 14, priorityRank: 14, priorityTier: 'A', note: 'Unlocked with DC14.' },
    { index: 41, tier: 'divine', name: 'Galactic Portal Multiplier', bonus: '+15%', maxLevel: 1, coinCost: 10, minChallenges: 15, priorityRank: 15, priorityTier: 'A', note: 'Unlocked with DC15.' },
    { index: 42, tier: 'divine', name: 'Radiant Star Multiplier', bonus: '+12%', maxLevel: 1, coinCost: 10, minChallenges: 16, priorityRank: 16, priorityTier: 'S', note: 'Unlocked with DC16.' },
    { index: 43, tier: 'divine', name: 'Infernal Card Multiplier', bonus: '+5%', maxLevel: 1, coinCost: 10, minChallenges: 17, priorityRank: 17, priorityTier: 'A', note: 'Unlocked with DC17.' },
    { index: 44, tier: 'divine', name: 'Minotaur Drone Grade Cap', bonus: '+3', maxLevel: 1, coinCost: 10, minChallenges: 18, priorityRank: 18, priorityTier: 'B', note: 'Unlocked with DC18.' },
    { index: 45, tier: 'divine', name: 'Blind Wizard Chance', bonus: '+1%', maxLevel: 1, coinCost: 10, minChallenges: 19, priorityRank: 19, priorityTier: 'A', note: 'Unlocked with DC19.' },
    { index: 46, tier: 'divine', name: 'Golden Void Portal Chance', bonus: '+10%', maxLevel: 1, coinCost: 10, minChallenges: 20, priorityRank: 20, priorityTier: 'B', note: 'Unlocked with DC20.' },
    { index: 47, tier: 'divine', name: 'Unlock Spell: Draconic Hoard', bonus: 'Unlock', maxLevel: 1, coinCost: 10, minChallenges: 21, priorityRank: 21, priorityTier: 'S', note: 'Unlocked with DC21.' },
    { index: 48, tier: 'divine', name: 'Rainbow Ore Multi', bonus: '+12.5%', maxLevel: 1, coinCost: 10, minChallenges: 22, priorityRank: 22, priorityTier: 'B', note: 'Unlocked with DC22.' },
    { index: 49, tier: 'divine', name: 'Super Star Supergiant Multi', bonus: '+7.5%', maxLevel: 1, coinCost: 10, minChallenges: 23, priorityRank: 23, priorityTier: 'A', note: 'Unlocked with DC23.' },
    { index: 50, tier: 'divine', name: 'Arcanist Spell Power', bonus: '+4%', maxLevel: 1, coinCost: 10, minChallenges: 24, priorityRank: 24, priorityTier: 'B', note: 'Unlocked with DC24.' },
    { index: 51, tier: 'divine', name: 'All Shiny Essence Loot', bonus: '+2', maxLevel: 1, coinCost: 10, minChallenges: 25, priorityRank: 25, priorityTier: 'B', note: 'Unlocked with DC25.' }
  ];

  var CHALLENGE_TIER_META = [
    { id: 'regular', label: 'Regular', coinLabel: 'Challenge Coins', totalChallenges: 49, totalCoins: 490 },
    { id: 'extreme', label: 'Extreme', coinLabel: 'Extreme Coins', totalChallenges: 26, totalCoins: 260 },
    { id: 'divine', label: 'Divine', coinLabel: 'Divine Coins', totalChallenges: 25, totalCoins: 250 }
  ];

  var CHALLENGE_MILESTONES = [
    { label: 'OB 10', text: 'Unlock Regular Challenges (49 total, 10 coins each).' },
    { label: 'C24', text: 'Buy +1 Gem from Freebie Pack immediately when unlocked.' },
    { label: 'C39', text: 'Stop before World 2 Monument (Chain Grade 5 needed for C40).' },
    { label: 'C49', text: 'Finish all 49 Regular Challenges to unlock Extreme Challenges.' },
    { label: 'EC19 (68/100)', text: 'Recommended checkpoint before World 3 Monument (OB 42).' },
    { label: 'EC26 (75/100)', text: 'Finish all 26 Extreme Challenges to unlock Divine Challenges.' }
  ];

  function buildChallengesRecommendation(ctx) {
    var unlocked = ctx.obeliskLevel >= 10;
    var s = ctx.statsLower || {};
    var arr = toArray(s.challenge_upgrades_array);
    var lo = (ctx.manualState && ctx.manualState.levelOverrides && ctx.manualState.levelOverrides.challenges) || {};

    var tierMap = {};
    var tiers = CHALLENGE_TIER_META.map(function (meta) {
      var t = {
        id: meta.id,
        label: meta.label,
        coinLabel: meta.coinLabel,
        totalChallenges: meta.totalChallenges,
        totalCoins: meta.totalCoins,
        maxedCount: 0,
        totalUpgrades: 0,
        coinsSpent: 0,
        upgrades: []
      };
      tierMap[meta.id] = t;
      return t;
    });

    for (var i = 0; i < CHALLENGE_UPGRADES_CATALOG.length; i++) {
      var u = CHALLENGE_UPGRADES_CATALOG[i];
      var baseLv = toNum(arr[u.index], 0);
      var hasOverride = Object.prototype.hasOwnProperty.call(lo, u.index) || Object.prototype.hasOwnProperty.call(lo, String(u.index));
      var rawLv = hasOverride ? toNum(lo[u.index] !== undefined ? lo[u.index] : lo[String(u.index)], baseLv) : baseLv;
      var lv = Math.max(0, Math.min(u.maxLevel, Math.floor(rawLv)));
      var t = tierMap[u.tier];
      t.totalUpgrades += 1;
      if (lv >= u.maxLevel) t.maxedCount += 1;
      t.coinsSpent += lv * u.coinCost;
      t.upgrades.push({
        index: u.index,
        tier: u.tier,
        name: u.name,
        bonus: u.bonus,
        maxLevel: u.maxLevel,
        currentLevel: lv,
        isManual: hasOverride,
        isMaxed: lv >= u.maxLevel,
        coinCost: u.coinCost,
        minChallenges: u.minChallenges,
        priorityRank: u.priorityRank,
        priorityTier: u.priorityTier,
        note: u.note
      });
    }

    tiers.forEach(function (t) {
      t.upgrades.sort(function (a, b) {
        return a.priorityRank - b.priorityRank;
      });
    });

    var activeTier = tierMap.regular;
    if (tierMap.regular.maxedCount >= tierMap.regular.totalUpgrades) {
      activeTier = tierMap.extreme;
    }
    if (tierMap.regular.maxedCount >= tierMap.regular.totalUpgrades && tierMap.extreme.maxedCount >= tierMap.extreme.totalUpgrades) {
      activeTier = tierMap.divine;
    }

    var nextUpgrade = null;
    for (var j = 0; j < activeTier.upgrades.length; j++) {
      if (!activeTier.upgrades[j].isMaxed) {
        nextUpgrade = activeTier.upgrades[j];
        break;
      }
    }

    var totalMaxed = tierMap.regular.maxedCount + tierMap.extreme.maxedCount + tierMap.divine.maxedCount;
    var totalUpgrades = CHALLENGE_UPGRADES_CATALOG.length;
    var allMaxed = totalMaxed >= totalUpgrades;

    return {
      unlocked: unlocked,
      unlockObelisk: 10,
      activeTierId: activeTier.id,
      activeTierLabel: activeTier.label,
      activeTierMaxed: activeTier.maxedCount,
      activeTierTotal: activeTier.totalUpgrades,
      totalMaxed: totalMaxed,
      totalUpgrades: totalUpgrades,
      allMaxed: allMaxed,
      nextAction: !unlocked
        ? 'Reach Obelisk 10 to unlock Challenges'
        : allMaxed
          ? 'All 52 Challenge Upgrades maxed!'
          : nextUpgrade
            ? nextUpgrade.name + ' (' + nextUpgrade.currentLevel + '/' + nextUpgrade.maxLevel + ')'
            : 'All ' + activeTier.label + ' upgrades maxed',
      cost: !unlocked
        ? 'OB 10'
        : nextUpgrade
          ? nextUpgrade.coinCost + ' ' + activeTier.coinLabel + ' • Min ' + nextUpgrade.minChallenges + ' ' + activeTier.label
          : '—',
      reason: !unlocked
        ? 'Challenges unlock at OB10. Always buy the bottom-most unlocked upgrade first to reach the strongest bonuses.'
        : nextUpgrade
          ? 'Priority #' + nextUpgrade.priorityRank + ' (' + nextUpgrade.priorityTier + '-tier) in ' + activeTier.label + ': ' + nextUpgrade.bonus + ' — ' + nextUpgrade.note
          : 'All Challenge upgrades complete across Regular, Extreme, and Divine.',
      nextUpgrade: nextUpgrade,
      ruleOfThumb: 'Always unlock the bottom-most upgrade available first to reach the strongest bonuses, then max by priority order below.',
      tiers: tiers,
      milestones: CHALLENGE_MILESTONES
    };
  }

  function getManualWorldOverride(manualState) {
    var lo = (manualState && manualState.levelOverrides) || {};
    var w = Number.isFinite(Number(lo.worldsUnlocked)) ? Math.max(0, Math.floor(Number(lo.worldsUnlocked))) : 0;
    if (hasManualFlag(manualState, 'ownedGems', 't2-world-2')) w = Math.max(w, 2);
    if (hasManualFlag(manualState, 'ownedGems', 't4-world-3')) w = Math.max(w, 3);
    if (hasManualFlag(manualState, 'ownedGems', 't5-world-4')) w = Math.max(w, 4);
    return w;
  }

  function applyDroneConfigOverrides(statsLower, droneConfig) {
    if (!statsLower || !droneConfig || typeof droneConfig !== 'object') return statsLower;
    var s = Object.assign({}, statsLower);
    if (droneConfig.fueled && typeof droneConfig.fueled === 'object') {
      for (var i = 0; i < DRONE_FUEL_PARAMS.length; i++) {
        var dp = DRONE_FUEL_PARAMS[i];
        var isFueled = Boolean(droneConfig.fueled[dp.key]);
        s['is_drone_' + dp.key + '_equipped_and_fueled'] = isFueled;
        if (dp.key === 'chain' && isFueled) {
          s.is_drone_chain_equipped = true;
        }
      }
    }
    if (droneConfig.grades && typeof droneConfig.grades === 'object') {
      for (var j = 0; j < DRONE_FUEL_PARAMS.length; j++) {
        var dpg = DRONE_FUEL_PARAMS[j];
        var gv = droneConfig.grades[dpg.key];
        if (gv !== undefined && Number.isFinite(Number(gv))) {
          s[dpg.key + '_fuel_grade'] = Math.max(0, Math.min(50, Math.floor(Number(gv))));
        }
      }
    }
    return s;
  }

  function applySkillTreeOverrides(statsLower, manualState, catalog) {
    var owned = manualState && manualState.ownedSkills;
    if (!owned || typeof owned !== 'object' || Array.isArray(owned) || owned instanceof Set) {
      return statsLower;
    }
    var keys = Object.keys(owned);
    if (keys.length === 0) return statsLower;
    var nodes = (catalog && catalog.skillTree && Array.isArray(catalog.skillTree.nodes))
      ? catalog.skillTree.nodes
      : [];
    if (nodes.length === 0) return statsLower;
    var s = statsLower ? Object.assign({}, statsLower) : {};
    var arr = toArray(s.skill_tree_nodes_array).slice();
    var byId = {};
    for (var i = 0; i < nodes.length; i++) {
      byId[nodes[i].id] = nodes[i];
    }
    for (var k = 0; k < keys.length; k++) {
      var id = keys[k];
      var node = byId[id];
      if (!node || typeof node.index !== 'number' || node.index < 0) continue;
      var rawVal = owned[id];
      var val = typeof rawVal === 'boolean'
        ? (rawVal ? 1 : 0)
        : Math.max(0, Math.floor(toNum(rawVal, 0)));
      while (arr.length <= node.index) arr.push(0);
      arr[node.index] = val;
    }
    s.skill_tree_nodes_array = arr;
    return s;
  }

  /* ------------------------------------------------------------------------ */
  /* Domain 7–11: Arcanist, Drones & Coal, Black Hole, Divine Relics, Events  */
  /* ------------------------------------------------------------------------ */

  function normalizeEvalCtx(ctx) {
    var raw = (ctx && typeof ctx === 'object') ? ctx : {};
    var statsLower = raw.statsLower || extractStatsLower(raw.exportStats || raw) || null;
    var obeliskLevel = toNum(
      raw.obeliskLevel,
      statsLower ? toNum(statsLower.obelisk_level, 0) : 0
    );
    var world = toNum(
      raw.world,
      statsLower
        ? toNum(statsLower.worlds_unlocked, inferWorldFromObelisk(obeliskLevel))
        : inferWorldFromObelisk(obeliskLevel)
    );
    return {
      obeliskLevel: obeliskLevel,
      world: world,
      statsLower: statsLower
    };
  }

  function readFirstNumericKey(statsLower, keys) {
    if (!statsLower) return { value: null, key: null };
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (Object.prototype.hasOwnProperty.call(statsLower, k) && statsLower[k] !== null && statsLower[k] !== undefined) {
        var n = toNum(statsLower[k], NaN);
        if (Number.isFinite(n)) {
          return { value: n, key: k };
        }
      }
    }
    return { value: null, key: null };
  }

  function evaluateArcanist(ctx, catalog) {
    var nctx = normalizeEvalCtx(ctx);
    var ob = nctx.obeliskLevel;
    var s = nctx.statsLower;
    var cat = (catalog && catalog.arcanist) ? catalog.arcanist : null;
    var ssArr = s ? toArray(s.stars_super_star_upgrades_array) : [];
    var petArr = s ? toArray(s.pet_array) : [];
    var bhLevel = s ? toNum(s.black_hole_level, 0) : 0;
    var currentFloor = s ? toNum(s.current_floor, 0) : 0;
    var ssManaRegen = toNum(ssArr[20], 0);
    var ssBlueGiant = toNum(ssArr[21], 0);
    var rhinoOwned = s ? toNum(petArr[15], 0) > 0 : false;
    var unlocked = ob >= 70;
    var status = unlocked ? 'unlocked' : ((ob >= 55 || bhLevel >= 12) ? 'preparing' : 'locked');

    var readinessChecklist = [
      {
        id: 'ob70',
        label: 'Obelisk Level 70',
        current: ob,
        target: 70,
        ready: ob >= 70,
        detail: ob >= 70 ? 'Arcanist unlocked.' : 'Need OB ' + (70 - ob) + ' more levels.'
      },
      {
        id: 'bh18',
        label: 'Black Hole Lv 18–19',
        current: bhLevel,
        target: 18,
        ready: bhLevel >= 18,
        detail: 'BH18 unlocks Hyperion Idol; BH19 unlocks the first Arcanist BH upgrade.'
      },
      {
        id: 'rhino',
        label: 'Rhino Pet',
        current: rhinoOwned ? toNum(petArr[15], 1) : 0,
        target: 1,
        ready: s ? rhinoOwned : null,
        detail: 'Key pet for late W4 push through Floors 121–132.'
      },
      {
        id: 'floors121_132',
        label: 'Floors 121–132 Push',
        current: s ? currentFloor : null,
        target: 132,
        ready: s ? currentFloor >= 121 : null,
        detail: 'Target range for Arcanist progression (with DC13 + DC16).'
      },
      {
        id: 'bearInfernal',
        label: 'Bear Infernal Note',
        current: null,
        target: null,
        ready: null,
        detail: 'Ensure Bomb Bear drone is Infernal-ready for the W4 floor push.'
      },
      {
        id: 'dc13_dc16',
        label: 'DC13 + DC16 Setup',
        current: null,
        target: null,
        ready: null,
        detail: 'Pair DC13 + DC16 drone cards during the Floors 121–132 push.'
      }
    ];

    var spellPriorities = (cat && Array.isArray(cat.spells) && cat.spells.length > 0)
      ? cat.spells.slice()
      : [
          {
            rank: 1,
            name: 'Blue Giant',
            source: 'Super Star Upgrade [21]',
            priority: 'Core',
            unlocked: ssBlueGiant > 0,
            note: ssBlueGiant > 0
              ? 'Unlocked (SS [21] Lv ' + ssBlueGiant + '). Prioritize in rotation for burst scaling.'
              : 'Unlock via stars_super_star_upgrades_array[21] (Unlock Spell: Blue Giant).'
          },
          {
            rank: 2,
            name: 'Mana Regen & Efficiency Spells',
            source: 'Arcanist Spellbook',
            priority: 'High',
            unlocked: unlocked,
            note: 'Sustain continuous uptime before chasing lower-frequency situational casts.'
          },
          {
            rank: 3,
            name: 'Economy / Push Buff Spells',
            source: 'Arcanist Spellbook',
            priority: 'Medium',
            unlocked: unlocked,
            note: 'Pair with active floor pushes (Floors 121–132) and idol/star windows.'
          }
        ];

    var manaUpgrades = [
      {
        id: 'ss-20-arcanist-mana-regen',
        name: 'Arcanist Mana Regen (SS [20])',
        key: 'stars_super_star_upgrades_array[20]',
        currentLevel: s ? ssManaRegen : null,
        priority: 'Top',
        note: 'Primary mana regen bottleneck; level early once available.'
      },
      {
        id: 'arcanist-mana-cap',
        name: 'Arcanist Mana Cap Upgrades',
        key: 'arcanist',
        currentLevel: null,
        priority: 'High',
        note: 'Raise mana cap to prevent capping overnight and fit full spell rotations.'
      },
      {
        id: 'arcanist-bh19',
        name: 'BH19 Arcanist Upgrade',
        key: 'black_hole_level',
        currentLevel: s ? bhLevel : null,
        priority: 'Milestone',
        note: bhLevel >= 19
          ? 'Unlocked at BH19+.'
          : 'Unlocks at Black Hole Lv 19 (currently BH ' + bhLevel + ').'
      }
    ];

    var castRotationTips = (cat && Array.isArray(cat.castRotationTips) && cat.castRotationTips.length > 0)
      ? cat.castRotationTips.slice()
      : [
          'Lead with core buff spells before firing Blue Giant so multipliers stack.',
          'Avoid overflowing mana cap: queue high-value casts when regen pushes above 80% cap.',
          'Sync active casts with Floors 121–132 pushes, Bear Infernal, and Rhino pet active.'
        ];

    return {
      unlocked: unlocked,
      obeliskLevel: ob,
      unlockObelisk: 70,
      status: status,
      hasExportStats: Boolean(s),
      blackHoleLevel: bhLevel,
      ssArcanistManaRegenLevel: ssManaRegen,
      ssBlueGiantLevel: ssBlueGiant,
      blueGiantUnlocked: ssBlueGiant > 0,
      readinessChecklist: readinessChecklist,
      spellPriorities: spellPriorities,
      manaUpgrades: manaUpgrades,
      castRotationTips: castRotationTips,
      summary: unlocked
        ? 'Arcanist unlocked (OB ' + ob + '). Prioritize SS [20] Mana Regen (Lv ' + ssManaRegen + ') and Blue Giant (SS [21]).'
        : 'Arcanist unlocks at OB70 (currently OB ' + ob + '). Prep BH18/19, Rhino pet, Bear Infernal, and Floors 121–132.'
    };
  }

  function evaluateDronesAndCoal(ctx, catalog) {
    var nctx = normalizeEvalCtx(ctx);
    var ob = nctx.obeliskLevel;
    var s = nctx.statsLower;
    var cat = (catalog && catalog.dronesAndCoal) ? catalog.dronesAndCoal : null;
    var genFound = readFirstNumericKey(s, ['coal_generator_level', 'generator_level', 'coal_gen_level']);
    var generatorLevel = genFound.value;

    var priorityOrder = (cat && Array.isArray(cat.priorityOrder) && cat.priorityOrder.length > 0)
      ? cat.priorityOrder.slice()
      : [
          { rank: 1, name: 'Coal Production', priority: 'Highest', note: 'Core post-Dio-5 bottleneck — fuels faster generator progression.' },
          { rank: 2, name: 'Drone Suit Upgrade Cap', priority: 'High', note: 'Raises max drone suit level and grade ceilings.' },
          { rank: 3, name: 'Fuel Duration', priority: 'Medium', note: 'Extends uptime per fuel charge across active drones.' },
          { rank: 4, name: 'Fuel Save Chance', priority: 'Medium', note: 'Cuts effective gem/fuel burn per refill.' },
          { rank: 5, name: 'Coal Capacity', priority: 'As Needed', note: 'Bump only when hitting cap between check-ins or overnight.' }
        ];

    var milestoneDefs = [
      { level: 16, label: 'Generator Lv 16', note: 'Early post-Dio-5 efficiency checkpoint.' },
      { level: 20, label: 'Generator Lv 20', note: 'Mid-tier coal scaling threshold.' },
      { level: 22, label: 'Generator Lv 22 → 30', note: 'Late-game generator push toward Lv 30 cap.' },
      { level: 30, label: 'Generator Lv 30', note: 'Major late-game generator milestone.' }
    ];
    var generatorMilestones = milestoneDefs.map(function (m) {
      return {
        level: m.level,
        label: m.label,
        note: m.note,
        reached: generatorLevel !== null ? generatorLevel >= m.level : null
      };
    });

    var ownedArr = s ? toArray(s.drones_suit_owned_array) : [];
    var suitLvArr = s ? toArray(s.drones_suit_level_array) : [];
    var droneSlots = s
      ? Math.max(1, toNum(s.drone_count, 1))
      : (ob >= 26 ? 3 : (ob >= 8 ? 2 : 1));
    var drones = [];
    var fueledDrones = [];

    for (var i = 0; i < DRONE_FUEL_PARAMS.length; i++) {
      var dp = DRONE_FUEL_PARAMS[i];
      var owned = s ? toNum(ownedArr[i], 0) > 0 : ob >= dp.minOb;
      var fueled = s ? Boolean(s['is_drone_' + dp.key + '_equipped_and_fueled']) : false;
      var grade = s ? toNum(s[dp.key + '_fuel_grade'], 0) : null;
      var suitLevel = s ? toNum(suitLvArr[i], 0) : null;
      var entry = {
        key: dp.key,
        label: dp.label,
        index: i,
        owned: owned,
        fueled: fueled,
        grade: grade,
        suitLevel: suitLevel
      };
      drones.push(entry);
      if (fueled) fueledDrones.push(entry);
    }

    var fuelStats = {
      fuelDurationMulti: s ? toNum(s.coal_fuel_duration_multi, null) : null,
      fuelSaveChancePct: s ? toNum(s.coal_fuel_save_chance, null) : null,
      coalCapacity: readFirstNumericKey(s, ['coal_capacity', 'coal_cap']).value
    };

    var coalUnlocked = ob >= 18 || Boolean(s && (toNum(s.coal_fuel_duration_multi, 0) > 0 || toNum(s.coal_fuel_save_chance, 0) > 0));

    return {
      unlocked: ob >= 1,
      coalUnlocked: coalUnlocked,
      obeliskLevel: ob,
      hasExportStats: Boolean(s),
      droneSlots: droneSlots,
      fueledCount: fueledDrones.length,
      generatorLevel: generatorLevel,
      priorityOrder: priorityOrder,
      generatorMilestones: generatorMilestones,
      fuelStats: fuelStats,
      drones: drones,
      fueledDrones: fueledDrones,
      summary: s
        ? fueledDrones.length + '/' + droneSlots + ' drone slot(s) fueled. Priority: Coal Production > Drone Suit Cap > Fuel Duration > Fuel Save.'
        : 'Priority: Coal Production > Drone Suit Cap > Fuel Duration > Fuel Save (+ Coal Capacity as needed). Generator: Lv 16 → 20 → 22–30.'
    };
  }

  function evaluateBlackHole(ctx, catalog) {
    var nctx = normalizeEvalCtx(ctx);
    var ob = nctx.obeliskLevel;
    var s = nctx.statsLower;
    var cat = (catalog && catalog.blackHole) ? catalog.blackHole : null;
    var bhLevel = s ? toNum(s.black_hole_level, 0) : 0;
    var ssArr = s ? toArray(s.stars_super_star_upgrades_array) : [];
    var ss12 = toNum(ssArr[12], 0);
    var unlocked = ob >= 60 || ss12 > 0 || bhLevel > 0;

    var baseMilestones = (cat && Array.isArray(cat.milestones) && cat.milestones.length > 0)
      ? cat.milestones
      : [
          { level: 7, label: 'BH7', reward: '+5 Orion / Draco', note: 'Early star cap bump for Orion and Draco.' },
          { level: 12, label: 'BH12', reward: 'Mr. Nibbles Cap +2', note: 'Helps break through the Butterfly wall.' },
          { level: 14, label: 'BH14', reward: 'W4 Monument rec', note: 'Recommended level before pushing W4 Monuments.' },
          { level: 15, label: 'BH15', reward: '+40 Scorpio', note: 'Large Scorpio level cap expansion.' },
          { level: 18, label: 'BH18', reward: 'Hyperion Idol', note: 'Unlocks Hyperion Idol.' },
          { level: 19, label: 'BH19', reward: 'First Arcanist BH upgrade', note: 'Unlocks the first Arcanist Black Hole upgrade.' }
        ];

    var nextMilestone = null;
    var milestones = baseMilestones.map(function (m) {
      var reached = bhLevel >= m.level;
      var remaining = reached ? 0 : (m.level - bhLevel);
      var isNext = false;
      if (!reached && !nextMilestone) {
        isNext = true;
      }
      var item = {
        level: m.level,
        label: m.label || ('BH' + m.level),
        reward: m.reward || '',
        note: m.note || '',
        reached: reached,
        isNext: isNext,
        remainingLevels: remaining
      };
      if (isNext) {
        nextMilestone = item;
      }
      return item;
    });

    var status = !unlocked ? 'locked' : (nextMilestone ? 'active' : 'maxed_tracked');

    return {
      unlocked: unlocked,
      obeliskLevel: ob,
      blackHoleLevel: bhLevel,
      ssUnlockLevel: ss12,
      status: status,
      hasExportStats: Boolean(s),
      nextMilestone: nextMilestone,
      milestones: milestones,
      summary: !unlocked
        ? 'Black Hole unlocks at OB60 or SS [12] > 0 (currently OB ' + ob + ', BH ' + bhLevel + ').'
        : (nextMilestone
          ? 'BH ' + bhLevel + ' active. Next: ' + nextMilestone.label + ' (' + nextMilestone.reward + ', ' + nextMilestone.remainingLevels + ' lv away).'
          : 'BH ' + bhLevel + ' — all tracked milestones through BH19 reached.')
    };
  }

  function evaluateDivineRelics(ctx, catalog) {
    var nctx = normalizeEvalCtx(ctx);
    var ob = nctx.obeliskLevel;
    var s = nctx.statsLower;
    var cat = (catalog && catalog.divineRelics) ? catalog.divineRelics : null;

    var chestFound = readFirstNumericKey(s, ['relic_chests', 'relic_chest_count', 'relic_chests_owned', 'relic_chests_opened']);
    var divineFound = readFirstNumericKey(s, ['divine_relics', 'divine_relic_count', 'divine_relics_count', 'divine_relics_found']);
    var relicChests = chestFound.value;
    var divineRelicsFound = divineFound.value;

    var readinessMin = 100000;
    var readinessIdeal = 200000;
    var readinessStatus = 'unknown';
    if (relicChests !== null) {
      if (relicChests >= readinessIdeal) readinessStatus = 'ready_ideal';
      else if (relicChests >= readinessMin) readinessStatus = 'ready_min';
      else readinessStatus = 'saving';
    }

    var priorities = (cat && Array.isArray(cat.priorities) && cat.priorities.length > 0)
      ? cat.priorities.slice()
      : [
          { rank: 1, name: 'Supernova Multi', priority: 'High', isWarning: false, note: 'Top post-10 Divine relic target for star scaling.' },
          { rank: 2, name: 'Rainbow Floor Multi +20%', priority: 'High', isWarning: false, note: 'Strong economy and floor multiplier.' },
          { rank: 3, name: 'Fishing Ticks', priority: 'High', isWarning: false, note: 'High-value progression speed boost.' },
          { rank: 4, name: 'Rainbow Floor Chance +1%', priority: 'Keep Low', isWarning: true, note: 'Warning: keep low so rerolls stay focused on high-impact Multis and Fishing Ticks.' }
        ];

    var warnings = [
      'Keep Rainbow Floor Chance +1% low — avoid over-investing at the expense of Supernova Multi, Rainbow Floor Multi +20%, and Fishing Ticks.'
    ];

    return {
      unlocked: ob >= 20 || (relicChests !== null && relicChests > 0) || (divineRelicsFound !== null && divineRelicsFound > 0),
      obeliskLevel: ob,
      hasExportStats: Boolean(s),
      baseRate: '1/25,000',
      targetRerollRate: '1/12k–15k',
      chestThreshold: '100k–200k+',
      chestReadinessMin: readinessMin,
      chestReadinessIdeal: readinessIdeal,
      relicChests: relicChests,
      divineRelicsFound: divineRelicsFound,
      readinessStatus: readinessStatus,
      priorities: priorities,
      warnings: warnings,
      summary: 'Base 1/25,000 · Target reroll 1/12k–15k · Save 100k–200k+ chests before heavy rerolling.'
    };
  }

  function evaluateEventsAndGifts(ctx, catalog) {
    var nctx = normalizeEvalCtx(ctx);
    var ob = nctx.obeliskLevel;
    var s = nctx.statsLower;
    var cat = (catalog && catalog.eventsAndGifts) ? catalog.eventsAndGifts : null;

    var holdForOb60 = ob < 60;
    var giftFound = readFirstNumericKey(s, ['gifts', 'gift_count', 'presents', 'present_count', 'unopened_gifts']);

    var eventTargets = (cat && Array.isArray(cat.eventTargets) && cat.eventTargets.length > 0)
      ? cat.eventTargets.slice()
      : [
          {
            id: 'wave-50',
            target: 'Wave 50',
            reward: 'Miner + Lootbug skins',
            budgetNote: 'Mid-tier cosmetic/stat checkpoint',
            priority: 'Target'
          },
          {
            id: 'wave-100',
            target: 'Wave 100',
            reward: 'Bag skin + Corruption',
            budgetNote: 'Major post-V2.2.61 event finish',
            priority: 'Milestone'
          },
          {
            id: 'coin-income',
            target: 'Coin Income',
            reward: '495 gems',
            budgetNote: 'Core low-budget gem spend',
            priority: 'Low-Budget'
          },
          {
            id: 'five-boons',
            target: '5 Boons',
            reward: '1,500 gems',
            budgetNote: 'Best-value low-budget boon unlock',
            priority: 'Low-Budget'
          }
        ];

    return {
      obeliskLevel: ob,
      hasExportStats: Boolean(s),
      holdForOb60: holdForOb60,
      giftHoldAlert: holdForOb60
        ? 'Gifts become 20x better at OB60!'
        : 'OB60 reached — safe to open held gifts.',
      giftCount: giftFound.value,
      giftKeyFound: giftFound.key,
      patchNote: 'Post-V2.2.61',
      totalLowBudgetGems: 1995,
      eventTargets: eventTargets,
      summary: holdForOb60
        ? 'HOLD GIFTS: Gifts become 20x better at OB60! (currently OB ' + ob + '). Events: Wave 50/100, Coin Income (495) + 5 Boons (1,500).'
        : 'OB60+ reached (safe to open gifts). Events: Wave 50/100, Coin Income (495) + 5 Boons (1,500).'
    };
  }

  function computeRecommendations(input, progressionData, catalog) {
    var opts = input || {};
    var rawStatsLower = extractStatsLower(opts.exportStats);
    var statsLower = applyStatsLevelOverrides(rawStatsLower, opts.manualState);
    statsLower = applySkillTreeOverrides(statsLower, opts.manualState, catalog);
    statsLower = applyDroneConfigOverrides(statsLower, opts.platStrat && opts.platStrat.droneConfig);
    var obeliskLevel = toNum(opts.obeliskLevel, rawStatsLower ? toNum(rawStatsLower.obelisk_level, 0) : 0);
    var manualWorld = getManualWorldOverride(opts.manualState);
    var baseWorld = statsLower ? toNum(statsLower.worlds_unlocked, inferWorldFromObelisk(obeliskLevel)) : inferWorldFromObelisk(obeliskLevel);
    var world = Math.max(baseWorld, manualWorld);

    var skillPointsOwned = Math.max(
      0,
      Math.floor(
        toNum(
          opts.skillPointsOwned,
          statsLower ? toNum(statsLower.skill_points, toNum(statsLower.skill_points_owned, 0)) : 0
        )
      )
    );

    var ctx = {
      obeliskLevel: obeliskLevel,
      world: world,
      checkedSet: normalizeCheckedSet(opts.checkedSet),
      rawStatsLower: rawStatsLower,
      statsLower: statsLower,
      manualState: opts.manualState || {},
      starOptMode: opts.starOptMode || 'balanced',
      obeliskItemMode: opts.obeliskItemMode || 'all',
      obeliskTargetFights: opts.obeliskTargetFights === 3 ? 3 : 1,
      obeliskIncludeGems: opts.obeliskIncludeGems !== false,
      obeliskPolyCards: opts.obeliskPolyCards,
      skillPointsOwned: skillPointsOwned,
      archBuildAscension: opts.archBuildAscension !== undefined ? opts.archBuildAscension : 'auto',
      archBuildGoal: opts.archBuildGoal || 'all',
      platStrat: opts.platStrat || {},
      floorFarm: opts.floorFarm || {},
      contractOpt: opts.contractOpt || {}
    };

    var stargazing = buildStargazingRecommendation(ctx, catalog);
    var construct = buildConstructRecommendation(ctx, catalog, stargazing);
    var bestFloor = buildBestFloorRecommendation(ctx, catalog);
    var contracts = buildContractLoadoutRecommendation(ctx, catalog);
    var gem = buildGemRecommendation(ctx, catalog, stargazing);
    var skillTree = buildSkillTreeRecommendation(ctx, catalog);
    var bestStar = buildBestStarRecommendation(ctx, catalog);
    var obelisk = buildObeliskPickaxeRecommendation(ctx, catalog);
    var archaeology = buildArchaeologyRecommendation(ctx, catalog);
    var fishing = buildFishingRecommendation(ctx, catalog);
    var challenges = buildChallengesRecommendation(ctx);
    var arcanist = evaluateArcanist(ctx, catalog);
    var dronesCoal = evaluateDronesAndCoal(ctx, catalog);
    var blackHole = evaluateBlackHole(ctx, catalog);
    var divineRelics = evaluateDivineRelics(ctx, catalog);
    var eventsGifts = evaluateEventsAndGifts(ctx, catalog);

    var headlineNextStep = selectHeadlineNextStep(ctx, {
      gem: gem,
      obelisk: obelisk,
      construct: construct,
      bestFloor: bestFloor,
      contracts: contracts,
      skillTree: skillTree,
      bestStar: bestStar,
      stargazing: stargazing,
      archaeology: archaeology,
      fishing: fishing
    });

    var activeBuffs = [];
    if (statsLower) {
      var lbU = toArray(statsLower.lootbug_and_elixir_uptime_array);
      var itU = toArray(statsLower.item_uptime_array);
      var lbLabels = [[0, '2x Ore'], [2, '10x Bomb'], [3, '2x Star Spawn'], [8, '3x Super Star'], [9, '3x Fish Tick'], [11, '5x Arch Frags'], [12, '5x Fish Ticks']];
      var itLabels = [[3, 'Primal Meat'], [9, 'Chaos Totem'], [11, 'Eye of Newt'], [13, 'Blue Cow'], [14, 'Hamburger'], [16, 'Rainbow Lollipop']];
      for (var bi = 0; bi < lbLabels.length; bi++) {
        if (toNum(lbU[lbLabels[bi][0]], 0) > 0) activeBuffs.push(lbLabels[bi][1]);
      }
      for (var ii = 0; ii < itLabels.length; ii++) {
        if (toNum(itU[itLabels[ii][0]], 0) > 0) activeBuffs.push(itLabels[ii][1]);
      }
    }

    var saveMeta = statsLower
      ? {
          obeliskLevel: obeliskLevel,
          world: world,
          currentFloor: toNum(statsLower.current_floor, 1),
          version: (opts.exportStats && (opts.exportStats.version || (opts.exportStats.snapshot && opts.exportStats.snapshot.version))) || 'unknown',
          ageLabel: (opts.exportStats && opts.exportStats.summary && opts.exportStats.summary.ageLabel) || 'loaded',
          activeBuffs: activeBuffs
        }
      : {
          obeliskLevel: obeliskLevel,
          world: world,
          currentFloor: null,
          version: null,
          ageLabel: 'manual',
          activeBuffs: []
        };

    return {
      hasExportStats: Boolean(statsLower),
      saveMeta: saveMeta,
      headlineNextStep: headlineNextStep,
      gem: gem,
      construct: construct,
      bestFloor: bestFloor,
      contracts: contracts,
      skillTree: skillTree,
      bestStar: bestStar,
      stargazing: stargazing,
      obelisk: obelisk,
      archaeology: archaeology,
      fishing: fishing,
      challenges: challenges,
      arcanist: arcanist,
      dronesCoal: dronesCoal,
      blackHole: blackHole,
      divineRelics: divineRelics,
      eventsGifts: eventsGifts
    };
  }

  /**
   * 3. Return realistic sample ExportStats JSON objects for testing / demo.
   */
  function getSampleExportStats(presetName) {
    if (presetName === 'late_ob45') {
      var skillsLate = new Array(69).fill(0);
      for (var i = 0; i <= 47; i++) skillsLate[i] = 1;
      for (var j = 42; j <= 45; j++) skillsLate[j] = 3;
      skillsLate[48] = 2;

      var idolsLate = new Array(37).fill(0);
      idolsLate[0] = 180;
      idolsLate[5] = 120;
      idolsLate[7] = 5;   // Minos maxed
      idolsLate[9] = 14;  // Poseidon
      idolsLate[12] = 5;  // Dionysus maxed
      idolsLate[14] = 10; // Nyx

      return {
        version: 'v2.2.23',
        time: 46280.5,
        stats: {
          obelisk_level: 45,
          worlds_unlocked: 3,
          current_floor: 84,
          drone_count: 3,
          black_hole_level: 4,
          void_fuel_grade: 16,
          game_speed_multi: 2.15,
          star_spawn_rate: 8.5,
          star_auto_catch_chance: 85,
          star_double_spawn_chance: 45,
          star_triple_spawn_chance: 12,
          star_supernova_chance: 18,
          star_supernova_multi: 45,
          star_supergiant_chance: 5,
          star_supergiant_multi: 6,
          star_radiant_chance: 0,
          star_radiant_multi: 10,
          novagiant_combo_multi: 1.5,
          all_star_multi: 4.2,
          drones_suit_owned_array: [1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0],
          drones_suit_level_array: [15, 15, 15, 15, 15, 15, 15, 15, 10, 0, 0],
          gem_upgrades_array: [14, 9, 9, 6, 14, 6],
          pet_array: [20, 20, 15, 15, 15, 15, 15, 15, 15, 15, 15, 12, 10, 0, 0, 0],
          skill_tree_nodes_array: skillsLate,
          challenge_upgrades_array: new Array(52).fill(0).map(function (_, idx) { return idx < 22 ? 3 : 0; }),
          stars_star_level_array: [22, 20, 24, 22, 3, 25, 20, 50, 15, 20, 12, 4, 4, 15, 12, 8, 4, 2, 0, 0, 0, 0, 0],
          stars_regular_upgrades_array: [16, 15, 18, 16, 18, 15, 12, 10, 0, 0, 0, 0, 0, 0, 0, 0],
          stars_super_star_upgrades_array: [10, 10, 10, 10, 10, 2, 3, 3, 12, 5, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          vein_researched_array: 12,
          idols_array: idolsLate,
          fishing_upgrades_array: [35, 30, 4, 25, 18, 12, 12, 15, 12, 10, 10, 8, 0, 0, 0, 0, 0, 0],
          fishing_enhance_array: [25, 15, 10, 10, 10, 8, 6, 5, 4, 0, 0, 0, 0, 0, 0],
          fishing_notices_array: [15, 15, 12, 10, 1, 12, 8, 8, 6, 1, 5, 4, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          fishing_legendary_tribute_levels_array: [2, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0],
          statue_0_set1: 3, statue_1_set1: 3, statue_2_set1: 3,
          statue_3_set1: 3, statue_4_set1: 3, statue_5_set1: 3,
          statue_6_set1: 3, statue_7_set1: 3, statue_8_set1: 3,
          statue_0_set2: 1, statue_1_set2: 1, statue_2_set2: 1,
          statue_3_set2: 1, statue_4_set2: 1, statue_5_set2: 0,
          statue_6_set2: 0, statue_7_set2: 0, statue_8_set2: 0,
          statue_0_set3: 0, statue_1_set3: 0, statue_2_set3: 0,
          statue_3_set3: 0, statue_4_set3: 0, statue_5_set3: 0,
          statue_6_set3: 0, statue_7_set3: 0, statue_8_set3: 0
        }
      };
    }

    // Default: 'mid_ob28'
    var skillsMid = new Array(69).fill(0);
    for (var m = 0; m <= 36; m++) skillsMid[m] = 1;

    return {
      version: 'v2.2.23',
      time: 46280.25,
      stats: {
        obelisk_level: 28,
        worlds_unlocked: 2,
        current_floor: 58,
        drone_count: 2,
        black_hole_level: 0,
        void_fuel_grade: 4,
        game_speed_multi: 1.45,
        star_spawn_rate: 3.2,
        star_auto_catch_chance: 45,
        star_double_spawn_chance: 20,
        star_triple_spawn_chance: 5,
        star_supernova_chance: 4,
        star_supernova_multi: 15,
        star_supergiant_chance: 0,
        star_supergiant_multi: 3,
        star_radiant_chance: 0,
        star_radiant_multi: 10,
        novagiant_combo_multi: 1,
        all_star_multi: 1.6,
        drones_suit_owned_array: [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0],
        drones_suit_level_array: [10, 10, 10, 10, 10, 10, 10, 8, 0, 0, 0],
        gem_upgrades_array: [10, 5, 5, 2, 10, 2],
        pet_array: [15, 15, 10, 10, 10, 10, 10, 10, 10, 5, 0, 0, 0, 0, 0, 0],
        skill_tree_nodes_array: skillsMid,
        challenge_upgrades_array: new Array(52).fill(0).map(function (_, idx) { return idx < 15 ? 3 : 0; }),
        stars_star_level_array: [14, 12, 15, 8, 2, 10, 6, 18, 4, 6, 3, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        stars_regular_upgrades_array: [12, 10, 12, 8, 8, 4, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        stars_super_star_upgrades_array: [8, 6, 5, 5, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        idols_array: new Array(37).fill(0),
        fishing_upgrades_array: new Array(18).fill(0),
        fishing_enhance_array: new Array(15).fill(0),
        fishing_notices_array: new Array(23).fill(0),
        fishing_legendary_tribute_levels_array: new Array(11).fill(0),
        statue_0_set1: 2, statue_1_set1: 2, statue_2_set1: 2,
        statue_3_set1: 2, statue_4_set1: 2, statue_5_set1: 2,
        statue_6_set1: 2, statue_7_set1: 2, statue_8_set1: 2,
        statue_0_set2: 0, statue_1_set2: 0, statue_2_set2: 0,
        statue_3_set2: 0, statue_4_set2: 0, statue_5_set2: 0,
        statue_6_set2: 0, statue_7_set2: 0, statue_8_set2: 0,
        statue_0_set3: 0, statue_1_set3: 0, statue_2_set3: 0,
        statue_3_set3: 0, statue_4_set3: 0, statue_5_set3: 0,
        statue_6_set3: 0, statue_7_set3: 0, statue_8_set3: 0
      }
    };
  }

  var IOMAdvisor = {
    parseImportJson: parseImportJson,
    computeRecommendations: computeRecommendations,
    getSampleExportStats: getSampleExportStats,
    evaluateArcanist: evaluateArcanist,
    evaluateDronesAndCoal: evaluateDronesAndCoal,
    evaluateBlackHole: evaluateBlackHole,
    evaluateDivineRelics: evaluateDivineRelics,
    evaluateEventsAndGifts: evaluateEventsAndGifts
  };

  if (typeof window !== 'undefined') {
    window.IOMAdvisor = IOMAdvisor;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = IOMAdvisor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
