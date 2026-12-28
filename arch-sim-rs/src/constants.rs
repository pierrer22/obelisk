//! Exact public game tables for Idle Obelisk Miner Archaeology.
//!
//! Canonical block IDs `0..28`:
//! `dirt1..div1` (0..6), `dirt2..div2` (7..13), `dirt3..div3` (14..20), `dirt4..div4` (21..27).
//!
//! No external telemetry or Discord webhooks are included anywhere in this crate.

pub const NUM_BLOCKS: usize = 28;
pub const NUM_RARITIES: usize = 7;
pub const NUM_STATS: usize = 7;
pub const NUM_SLOTS: usize = 24;
pub const NUM_UPGRADES: usize = 56;
pub const NUM_EXTERNALS: usize = 28;

pub const STAMINA_COST_PER_ORE: f64 = 0.0;
pub const STAMINA_COST_PER_HIT: f64 = 1.0;

pub const DEFAULT_ATK_SPD: f64 = 1.0;
pub const DEFAULT_CROSSHAIR_INTERVAL: f64 = 3.5;
pub const DEFAULT_MAX_FLOOR_CAP: u32 = 1_000;
pub const DEFAULT_MAX_ITERATIONS: u32 = 2_000_000;
pub const DEFAULT_RUNS: u32 = 50;
pub const DEFAULT_OPT_RUNS_PER_EVAL: u32 = 100;
pub const DEFAULT_PRE_ASC1_GEODUCK_CAP_BPS: u32 = 5_000; // 0.50

/// Base stat indices matching `[Str, Agi, Per, Int, Luck, Div, Corr]`.
pub const STAT_STR: usize = 0;
pub const STAT_AGI: usize = 1;
pub const STAT_PER: usize = 2;
pub const STAT_INT: usize = 3;
pub const STAT_LUCK: usize = 4;
pub const STAT_DIV: usize = 5;
pub const STAT_CORR: usize = 6;

pub const BASE_STAT_CAPS: [u32; NUM_STATS] = [50, 50, 25, 25, 25, 10, 10];

/// Snake traversal order for the 24-slot (4x6) grid.
pub const PATH_ORDER: [usize; NUM_SLOTS] = [
    0, 1, 2, 3, 4, 5,
    11, 10, 9, 8, 7, 6,
    12, 13, 14, 15, 16, 17,
    23, 22, 21, 20, 19, 18,
];

/// Canonical block IDs matching `BLOCK_IDS` in `wasm_state_codec.js`.
pub const BLOCK_NAMES: [&str; NUM_BLOCKS] = [
    "dirt1", "com1", "rare1", "epic1", "leg1", "myth1", "div1",
    "dirt2", "com2", "rare2", "epic2", "leg2", "myth2", "div2",
    "dirt3", "com3", "rare3", "epic3", "leg3", "myth3", "div3",
    "dirt4", "com4", "rare4", "epic4", "leg4", "myth4", "div4",
];

// Named BlockId constants for clarity in player formulas.
pub const BLK_DIRT1: usize = 0;
pub const BLK_COM1: usize = 1;
pub const BLK_RARE1: usize = 2;
pub const BLK_EPIC1: usize = 3;
pub const BLK_LEG1: usize = 4;
pub const BLK_MYTH1: usize = 5;
pub const BLK_DIV1: usize = 6;
pub const BLK_DIRT2: usize = 7;
pub const BLK_COM2: usize = 8;
pub const BLK_RARE2: usize = 9;
pub const BLK_EPIC2: usize = 10;
pub const BLK_LEG2: usize = 11;
pub const BLK_MYTH2: usize = 12;
pub const BLK_DIV2: usize = 13;
pub const BLK_DIRT3: usize = 14;
pub const BLK_COM3: usize = 15;
pub const BLK_RARE3: usize = 16;
pub const BLK_EPIC3: usize = 17;
pub const BLK_LEG3: usize = 18;
pub const BLK_MYTH3: usize = 19;
pub const BLK_DIV3: usize = 20;
pub const BLK_DIRT4: usize = 21;
pub const BLK_COM4: usize = 22;
pub const BLK_RARE4: usize = 23;
pub const BLK_EPIC4: usize = 24;
pub const BLK_LEG4: usize = 25;
pub const BLK_MYTH4: usize = 26;
pub const BLK_DIV4: usize = 27;

#[derive(Clone, Copy, Debug)]
pub struct BlockBaseStats {
    pub hp: f64,
    pub xp: f64,
    pub armor: f64,
    pub frag_type: u8,
    pub frag_amt: f64,
}

/// Exact `BLOCK_BASE_STATS` for all 28 blocks (4 tiers x 7 rarities).
pub const BLOCK_BASE_STATS: [BlockBaseStats; NUM_BLOCKS] = [
    // Tier 1
    BlockBaseStats { hp: 100.0,    xp: 0.05,  armor: 0.0,    frag_type: 0, frag_amt: 0.00 }, // dirt1
    BlockBaseStats { hp: 250.0,    xp: 0.15,  armor: 5.0,    frag_type: 1, frag_amt: 0.01 }, // com1
    BlockBaseStats { hp: 550.0,    xp: 0.35,  armor: 12.0,   frag_type: 2, frag_amt: 0.01 }, // rare1
    BlockBaseStats { hp: 1150.0,   xp: 1.0,   armor: 25.0,   frag_type: 3, frag_amt: 0.01 }, // epic1
    BlockBaseStats { hp: 1950.0,   xp: 3.5,   armor: 50.0,   frag_type: 4, frag_amt: 0.01 }, // leg1
    BlockBaseStats { hp: 3500.0,   xp: 7.5,   armor: 150.0,  frag_type: 5, frag_amt: 0.01 }, // myth1
    BlockBaseStats { hp: 25000.0,  xp: 20.0,  armor: 300.0,  frag_type: 6, frag_amt: 0.01 }, // div1
    // Tier 2
    BlockBaseStats { hp: 300.0,    xp: 0.15,  armor: 0.0,    frag_type: 0, frag_amt: 0.00 }, // dirt2
    BlockBaseStats { hp: 750.0,    xp: 0.45,  armor: 8.0,    frag_type: 1, frag_amt: 0.02 }, // com2
    BlockBaseStats { hp: 1650.0,   xp: 1.05,  armor: 20.0,   frag_type: 2, frag_amt: 0.02 }, // rare2
    BlockBaseStats { hp: 3450.0,   xp: 3.0,   armor: 41.0,   frag_type: 3, frag_amt: 0.02 }, // epic2
    BlockBaseStats { hp: 5850.0,   xp: 10.5,  armor: 83.0,   frag_type: 4, frag_amt: 0.02 }, // leg2
    BlockBaseStats { hp: 10500.0,  xp: 22.5,  armor: 248.0,  frag_type: 5, frag_amt: 0.02 }, // myth2
    BlockBaseStats { hp: 75000.0,  xp: 60.0,  armor: 495.0,  frag_type: 6, frag_amt: 0.02 }, // div2
    // Tier 3
    BlockBaseStats { hp: 900.0,    xp: 0.45,  armor: 0.0,    frag_type: 0, frag_amt: 0.00 }, // dirt3
    BlockBaseStats { hp: 2250.0,   xp: 1.35,  armor: 14.0,   frag_type: 1, frag_amt: 0.04 }, // com3
    BlockBaseStats { hp: 4950.0,   xp: 3.15,  armor: 33.0,   frag_type: 2, frag_amt: 0.04 }, // rare3
    BlockBaseStats { hp: 10350.0,  xp: 9.0,   armor: 68.0,   frag_type: 3, frag_amt: 0.04 }, // epic3
    BlockBaseStats { hp: 17550.0,  xp: 31.5,  armor: 136.0,  frag_type: 4, frag_amt: 0.04 }, // leg3
    BlockBaseStats { hp: 31500.0,  xp: 67.5,  armor: 408.0,  frag_type: 5, frag_amt: 0.04 }, // myth3
    BlockBaseStats { hp: 225000.0, xp: 180.0, armor: 817.0,  frag_type: 6, frag_amt: 0.04 }, // div3
    // Tier 4
    BlockBaseStats { hp: 2700.0,   xp: 1.35,  armor: 0.0,    frag_type: 0, frag_amt: 0.00 }, // dirt4
    BlockBaseStats { hp: 6750.0,   xp: 4.05,  armor: 22.0,   frag_type: 1, frag_amt: 0.08 }, // com4
    BlockBaseStats { hp: 14850.0,  xp: 9.45,  armor: 54.0,   frag_type: 2, frag_amt: 0.08 }, // rare4
    BlockBaseStats { hp: 31050.0,  xp: 27.0,  armor: 112.0,  frag_type: 3, frag_amt: 0.08 }, // epic4
    BlockBaseStats { hp: 52650.0,  xp: 94.5,  armor: 225.0,  frag_type: 4, frag_amt: 0.08 }, // leg4
    BlockBaseStats { hp: 94500.0,  xp: 202.5, armor: 674.0,  frag_type: 5, frag_amt: 0.08 }, // myth4
    BlockBaseStats { hp: 675000.0, xp: 540.0, armor: 1348.0, frag_type: 6, frag_amt: 0.08 }, // div4
];

/// Infernal card bonus bases (base_val for all 28 blocks in canonical order).
pub const INFERNAL_BASES: [f64; NUM_BLOCKS] = [
    // Tier 1
    0.1, 0.06, 0.05, 0.3, 0.04, 0.013, 0.1,
    // Tier 2
    0.12, 0.07, 20.0, 0.04, 0.05, 0.008, 0.0125,
    // Tier 3
    0.08, 0.08, 0.4, 0.05, 40.0, 0.007, 1.0,
    // Tier 4
    0.1, 0.015, 0.08, 0.1, 20.0, 0.01, 0.005,
];

/// `TIER_UNLOCKS[rarity]` = `[tier1_floor, tier2_floor, tier3_floor, tier4_floor]`.
pub const TIER_UNLOCKS: [[u32; 4]; NUM_RARITIES] = [
    [1, 12, 24, 81],    // dirt
    [1, 18, 30, 96],    // com
    [3, 26, 36, 111],   // rare
    [6, 30, 42, 126],   // epic
    [12, 32, 45, 136],  // leg
    [20, 35, 50, 141],  // myth
    [50, 75, 100, 150], // div
];

/// `CHANCE_SETS` ordered descending by `min_floor` (1-in-X chances for Dirt..Divine).
pub const CHANCE_SETS: [(u32, [u32; NUM_RARITIES]); 12] = [
    (150, [3, 6, 6, 6, 6, 10, 15]),
    (100, [3, 6, 7, 7, 7, 14, 30]),
    (70,  [3, 6, 7, 7, 8, 17, 40]),
    (60,  [3, 7, 7, 6, 8, 18, 45]),
    (50,  [3, 7, 7, 6, 8, 18, 50]),
    (30,  [3, 7, 9, 7, 8, 20, 21]),
    (25,  [3, 8, 8, 7, 9, 20, 21]),
    (20,  [3, 9, 9, 7, 11, 20, 21]),
    (15,  [3, 9, 9, 8, 13, 20, 21]),
    (10,  [3, 9, 9, 9, 14, 20, 21]),
    (5,   [3, 8, 8, 10, 14, 20, 21]),
    (1,   [3, 7, 9, 10, 14, 20, 21]),
];

/// Card drop odds (1 in X per block kill).
pub const CARD_ODDS_T1_3_BASE: f64 = 1_500.0;
pub const CARD_ODDS_T1_3_POLY: f64 = 7_500.0;
pub const CARD_ODDS_T1_3_INF: f64 = 75_000.0;

pub const CARD_ODDS_T4_BASE: f64 = 5_000.0;
pub const CARD_ODDS_T4_POLY: f64 = 35_000.0;
pub const CARD_ODDS_T4_INF: f64 = 75_000.0;

/// Internal upgrade level caps indexed by row (0..55). `0` = unused row.
pub const INTERNAL_UPGRADE_CAPS: [u32; NUM_UPGRADES] = [
    0, 0, 0, 50, 25, 25, 0, 0,    // 0..7   (3=Gem Sta, 4=Gem Exp, 5=Gem Loot)
    3, 25, 25, 25, 5, 25, 20, 20, // 8..15  (8=Unlock Ability)
    10, 15, 15, 30, 25, 20, 10, 5,// 16..23
    30, 5, 5, 30, 15, 10, 20, 10, // 24..31
    5, 5, 5, 5, 20, 20, 20, 20,   // 32..39
    20, 1, 1, 1, 1, 1, 30, 1,     // 40..47
    5, 5, 25, 5, 10, 40, 50, 10,  // 48..55
];

/// Upgrade multiplier table `(f_mult, h_mult)` indexed by row `0..55`.
/// Note: row 42 is special (`1.0` if lvl == 0 else `1.25`), handled in `player.rs`.
pub const UPGRADE_MULTS: [(f64, f64); NUM_UPGRADES] = [
    (0.0, 0.0),      // 0
    (0.0, 0.0),      // 1
    (0.0, 0.0),      // 2
    (2.0, 0.0005),   // 3  Gem Stamina
    (0.05, 0.0005),  // 4  Gem Exp
    (0.02, 0.0005),  // 5  Gem Loot
    (0.0, 0.0),      // 6
    (0.0, 0.0),      // 7
    (0.0, 0.0),      // 8  Unlock Ability (raw level 0..3)
    (1.0, 0.0),      // 9  Flat Damage
    (1.0, 0.0),      // 10 Armor Pen
    (0.02, 0.0),     // 11 Exp Gain
    (1.0, 0.0),      // 12 Stat Points
    (0.0025, 0.01),  // 13 Crit Chance / Damage
    (2.0, 0.0005),   // 14 Max Sta / Sta Mod Chance
    (2.0, 0.0),      // 15 Flat Damage
    (0.3, 0.0),      // 16 Loot Mod Gain
    (3.0, 0.0),      // 17 Unlock Fairy / Armor Pen
    (0.02, -1.0),    // 18 Enrage&Crit Dmg / Enrage CD
    (0.001, 0.0),    // 19 Gleaming Floor Chance
    (2.0, 0.0035),   // 20 Flat Dmg / Super Crit Chance
    (0.03, 0.02),    // 21 Exp Gain / Fragment Gain
    (1.0, -1.0),     // 22 Flurry Sta Gain / Flurry CD
    (4.0, 1.0),      // 23 Max Sta / Sta Mod Gain
    (0.0002, 0.0),   // 24 All Mod Chances
    (0.2, 0.001),    // 25 Flat Dmg / Damage Up
    (1.0, 0.0002),   // 26 Max Sta / Mod Chance
    (0.05, 0.0),     // 27 Unlock Ability Fairy / Loot Mod Gain
    (0.05, 0.01),    // 28 Exp Gain / Max Sta
    (0.02, -1.0),    // 29 Armor Pen / Ability Cooldowns
    (0.02, 0.02),    // 30 Crit Dmg / Super Crit Dmg
    (1.0, -2.0),     // 31 Quake Atks / Cooldown
    (3.0, -1.0),     // 32 Flat Dmg / Enrage CD (GM bug: also Flurry & Quake)
    (0.0001, 1.0),   // 33 Mod Chance / Armor Pen
    (0.2, 0.0),      // 34 Buff Divinity
    (0.01, 0.0001),  // 35 Exp Gain / Mod Ch
    (0.02, 3.0),     // 36 Damage Up / Armor Pen
    (0.0035, 0.01),  // 37 Super Crit / Ultra Crit Chance
    (0.1, 0.001),    // 38 Exp Mod Gain / Chance
    (0.003, 4.0),    // 39 Ability Insta Chance / Max Sta
    (0.02, 0.0003),  // 40 Ultra Crit Dmg / Sta Mod Chance
    (0.15, 0.0),     // 41 Poly Card Bonus
    (0.0, 0.0),      // 42 Frag Gain Mult (special: 1.0 or 1.25)
    (2.0, 0.0),      // 43 Sta Mod Gain
    (0.015, 0.0),    // 44 All Mod Chances
    (2.0, 5.0),      // 45 Exp Gain / All Stat Cap Inc
    (0.03, 0.0),     // 46 Gleaming Floor Multi
    (0.01, 0.01),    // 47 Damage Up / Crit Dmg Up
    (0.01, 0.01),    // 48 Gold Crosshair Ch / Auto-Tap Ch
    (3.0, 0.005),    // 49 Flat Dmg / Ultra Crit Chance
    (0.001, 0.001),  // 50 Ability Insta Ch / Sta Mod Ch
    (0.1, 0.1),      // 51 Dmg Up / Exp Gain
    (0.002, 0.0002), // 52 Corruption Buff: Dmg Up / Mod Multi Up
    (0.005, 0.02),   // 53 Super Crit Dmg / Exp Mod Gain
    (0.005, 0.002),  // 54 Max Sta / Crosshair Auto-Tap Ch
    (0.02, 0.0),     // 55 All Mod Multipliers
];

/// Returns whether a static boss / mixed floor exists for `floor_id` under `asc2`.
/// If uniform boss floor, returns `Some(BossFloor::Uniform(block_id))`.
/// If mixed gauntlet floor, returns `Some(BossFloor::Mixed([u8; 24]))`.
#[derive(Clone, Copy, Debug)]
pub enum BossFloor {
    Uniform(u8),
    Mixed([u8; NUM_SLOTS]),
}

const MIXED_34: [u8; NUM_SLOTS] = [
    BLK_COM3 as u8, BLK_COM3 as u8, BLK_COM3 as u8, BLK_COM3 as u8, BLK_COM3 as u8, BLK_COM3 as u8,
    BLK_COM3 as u8, BLK_COM3 as u8, BLK_MYTH1 as u8, BLK_MYTH1 as u8, BLK_COM3 as u8, BLK_COM3 as u8,
    BLK_COM3 as u8, BLK_COM3 as u8, BLK_MYTH1 as u8, BLK_MYTH1 as u8, BLK_COM3 as u8, BLK_COM3 as u8,
    BLK_COM3 as u8, BLK_COM3 as u8, BLK_COM3 as u8, BLK_COM3 as u8, BLK_COM3 as u8, BLK_COM3 as u8,
];

const MIXED_49: [u8; NUM_SLOTS] = [
    BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8,
    BLK_COM3 as u8,  BLK_COM3 as u8,  BLK_COM3 as u8,  BLK_COM3 as u8,  BLK_COM3 as u8,  BLK_COM3 as u8,
    BLK_RARE3 as u8, BLK_RARE3 as u8, BLK_RARE3 as u8, BLK_RARE3 as u8, BLK_RARE3 as u8, BLK_RARE3 as u8,
    BLK_MYTH2 as u8, BLK_MYTH2 as u8, BLK_MYTH2 as u8, BLK_MYTH2 as u8, BLK_MYTH2 as u8, BLK_MYTH2 as u8,
];

const MIXED_74: [u8; NUM_SLOTS] = [
    BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8,
    BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8,
    BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIRT3 as u8,
    BLK_DIRT3 as u8, BLK_DIRT3 as u8, BLK_DIV1 as u8,  BLK_DIV1 as u8,  BLK_DIRT3 as u8, BLK_DIRT3 as u8,
];

const MIXED_99_ASC1: [u8; NUM_SLOTS] = [
    BLK_COM3 as u8, BLK_RARE3 as u8, BLK_EPIC3 as u8, BLK_LEG3 as u8, BLK_MYTH3 as u8, BLK_DIV2 as u8,
    BLK_COM3 as u8, BLK_RARE3 as u8, BLK_EPIC3 as u8, BLK_LEG3 as u8, BLK_MYTH3 as u8, BLK_DIV2 as u8,
    BLK_COM3 as u8, BLK_RARE3 as u8, BLK_EPIC3 as u8, BLK_LEG3 as u8, BLK_MYTH3 as u8, BLK_DIV2 as u8,
    BLK_COM3 as u8, BLK_RARE3 as u8, BLK_EPIC3 as u8, BLK_LEG3 as u8, BLK_MYTH3 as u8, BLK_DIV2 as u8,
];

const MIXED_99_ASC2: [u8; NUM_SLOTS] = [
    BLK_COM4 as u8, BLK_RARE3 as u8, BLK_EPIC3 as u8, BLK_LEG3 as u8, BLK_MYTH3 as u8, BLK_DIV2 as u8,
    BLK_COM4 as u8, BLK_RARE3 as u8, BLK_EPIC3 as u8, BLK_LEG3 as u8, BLK_MYTH3 as u8, BLK_DIV2 as u8,
    BLK_COM4 as u8, BLK_RARE3 as u8, BLK_EPIC3 as u8, BLK_LEG3 as u8, BLK_MYTH3 as u8, BLK_DIV2 as u8,
    BLK_COM4 as u8, BLK_RARE3 as u8, BLK_EPIC3 as u8, BLK_LEG3 as u8, BLK_MYTH3 as u8, BLK_DIV2 as u8,
];

pub fn get_boss_floor(floor_id: u32, asc2_unlocked: bool) -> Option<BossFloor> {
    match floor_id {
        11 => Some(BossFloor::Uniform(BLK_DIRT1 as u8)),
        17 => Some(BossFloor::Uniform(BLK_COM1 as u8)),
        23 => Some(BossFloor::Uniform(BLK_DIRT2 as u8)),
        25 => Some(BossFloor::Uniform(BLK_RARE1 as u8)),
        29 => Some(BossFloor::Uniform(BLK_EPIC1 as u8)),
        31 => Some(BossFloor::Uniform(BLK_LEG1 as u8)),
        34 => Some(BossFloor::Mixed(MIXED_34)),
        35 => Some(BossFloor::Uniform(BLK_RARE2 as u8)),
        41 => Some(BossFloor::Uniform(BLK_EPIC2 as u8)),
        44 => Some(BossFloor::Uniform(BLK_LEG2 as u8)),
        49 => Some(BossFloor::Mixed(MIXED_49)),
        74 => Some(BossFloor::Mixed(MIXED_74)),
        80 if asc2_unlocked => Some(BossFloor::Uniform(BLK_DIRT3 as u8)),
        95 if asc2_unlocked => Some(BossFloor::Uniform(BLK_COM3 as u8)),
        98 => Some(BossFloor::Uniform(BLK_MYTH3 as u8)),
        99 => Some(BossFloor::Mixed(if asc2_unlocked { MIXED_99_ASC2 } else { MIXED_99_ASC1 })),
        110 if asc2_unlocked => Some(BossFloor::Uniform(BLK_RARE3 as u8)),
        125 if asc2_unlocked => Some(BossFloor::Uniform(BLK_EPIC3 as u8)),
        135 if asc2_unlocked => Some(BossFloor::Uniform(BLK_LEG3 as u8)),
        140 if asc2_unlocked => Some(BossFloor::Uniform(BLK_MYTH3 as u8)),
        149 if asc2_unlocked => Some(BossFloor::Uniform(BLK_DIV3 as u8)),
        _ => None,
    }
}

/// Downgrades `div*` (rarity 6) to `myth*` (rarity 5) for pre-Asc1 players.
#[inline]
pub fn downgrade_divine(block_id: u8) -> u8 {
    if block_id % 7 == 6 {
        block_id - 1
    } else {
        block_id
    }
}

#[inline]
pub fn is_tier4(block_id: u8) -> bool {
    block_id >= 21
}

/// Returns card drop odds `(base, poly, inf)` for a block ID.
#[inline]
pub fn card_drop_odds(block_id: u8) -> (f64, f64, f64) {
    if is_tier4(block_id) {
        (CARD_ODDS_T4_BASE, CARD_ODDS_T4_POLY, CARD_ODDS_T4_INF)
    } else {
        (CARD_ODDS_T1_3_BASE, CARD_ODDS_T1_3_POLY, CARD_ODDS_T1_3_INF)
    }
}
