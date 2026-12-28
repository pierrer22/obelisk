//! 24-slot snake-order floor generation, boss overrides, and scaling quirks.

use crate::constants::*;
use crate::player::{card_bonuses, DerivedStats, PlayerInput};
use crate::rng::Rng;

#[derive(Clone, Copy, Debug)]
pub struct BlockInstance {
    pub block_id: u8,
    pub hp: f64,
    pub armor: f64,
    pub xp: f64,
    pub frag_type: u8,
    pub frag_amt: f64,
    pub mod_exp_multi: f64,
    pub mod_loot_multi: f64,
    pub mod_sta_gain: f64,
    pub mod_speed_active: bool,
    pub mod_speed_gain: f64,
}

#[derive(Clone, Debug)]
pub struct Floor {
    pub gleaming_multi: f64,
    pub grid: [Option<BlockInstance>; NUM_SLOTS],
}

/// Floor HP and Armor scaling multipliers with toggleable GM quirks:
/// - Floor 150 armor skip (when `gm_quirks_enabled == true`, armor is NOT scaled at 150).
/// - Floor 300 double-trigger (when `gm_quirks_enabled == true`, scales twice at 300).
#[inline]
pub fn floor_scalars(floor_id: u32, gm_quirks_enabled: bool) -> (f64, f64) {
    let mut hp = 1.0f64;
    let mut armor = 1.0f64;

    if floor_id >= 100 { hp *= 2.0; armor *= 1.5; }
    if floor_id >= 150 {
        hp *= 2.0;
        if !gm_quirks_enabled {
            armor *= 1.5;
        }
    }
    if floor_id >= 200 { hp *= 2.0; armor *= 1.5; }
    if floor_id >= 250 { hp *= 2.0; armor *= 1.5; }
    if floor_id >= 300 { hp *= 2.0; armor *= 1.5; }
    if floor_id >= 300 && gm_quirks_enabled {
        hp *= 2.0;
        armor *= 1.5;
    }
    if floor_id >= 350 { hp *= 2.0; armor *= 1.5; }
    if floor_id >= 400 { hp *= 2.0; armor *= 1.5; }
    if floor_id >= 450 { hp *= 2.0; armor *= 1.5; }
    if floor_id >= 500 { hp *= 2.0; armor *= 1.5; }

    (hp, armor)
}

#[inline]
fn create_block(
    block_id: u8,
    hp_scalar: f64,
    armor_scalar: f64,
    input: &PlayerInput,
    stats: &DerivedStats,
    rng: &mut Rng,
) -> BlockInstance {
    let idx = block_id as usize;
    let base = BLOCK_BASE_STATS[idx];
    let (hp_mult, exp_mult, loot_mult) = card_bonuses(input, stats.poly_bonus, idx);

    let hp = (base.hp * hp_scalar * hp_mult).round_ties_even();
    let armor = base.armor * armor_scalar;

    let raw_exp = base.xp * stats.exp_gain_mult * exp_mult;
    let floored_exp = ((raw_exp + 1e-9) * 1000.0).floor() / 1000.0;
    let xp = if floored_exp > 100.0 {
        (floored_exp + 1e-9).floor()
    } else {
        floored_exp
    };

    let raw_frag = base.frag_amt * stats.frag_loot_gain_mult * loot_mult;
    let frag_amt = ((raw_frag + 1e-9) * 1000.0 + 0.5).floor() / 1000.0;

    let mod_exp_multi = if rng.next_f64() < stats.exp_mod_chance {
        stats.exp_mod_gain
    } else {
        1.0
    };
    let mod_loot_multi = if rng.next_f64() < stats.loot_mod_chance {
        stats.loot_mod_gain
    } else {
        1.0
    };
    let mod_sta_gain = if rng.next_f64() < stats.stamina_mod_chance {
        stats.stamina_mod_gain
    } else {
        0.0
    };
    let mod_speed_active = rng.next_f64() < stats.speed_mod_chance;

    BlockInstance {
        block_id,
        hp,
        armor,
        xp,
        frag_type: base.frag_type,
        frag_amt,
        mod_exp_multi,
        mod_loot_multi,
        mod_sta_gain,
        mod_speed_active,
        mod_speed_gain: stats.speed_mod_gain,
    }
}

pub fn generate_floor(
    floor_id: u32,
    input: &PlayerInput,
    stats: &DerivedStats,
    rng: &mut Rng,
) -> Floor {
    let mut grid = [None; NUM_SLOTS];
    let (hp_scalar, armor_scalar) = floor_scalars(floor_id, input.gm_quirks_enabled);

    let is_gleaming = rng.next_f64() < stats.gleaming_floor_chance;
    let gleaming_multi = if is_gleaming { stats.gleaming_floor_multi } else { 1.0 };

    // Static boss / mixed gauntlet override
    if let Some(boss) = get_boss_floor(floor_id, input.asc2_unlocked) {
        match boss {
            BossFloor::Uniform(raw_id) => {
                let bid = if !input.asc1_unlocked { downgrade_divine(raw_id) } else { raw_id };
                for slot in &mut grid {
                    *slot = Some(create_block(bid, hp_scalar, armor_scalar, input, stats, rng));
                }
            }
            BossFloor::Mixed(ids) => {
                for (i, &raw_id) in ids.iter().enumerate() {
                    let bid = if !input.asc1_unlocked { downgrade_divine(raw_id) } else { raw_id };
                    grid[i] = Some(create_block(bid, hp_scalar, armor_scalar, input, stats, rng));
                }
            }
        }
        return Floor { gleaming_multi, grid };
    }

    // Find spawn probability bracket (descending order)
    let mut chances = &CHANCE_SETS[CHANCE_SETS.len() - 1].1;
    for &(min_f, ref c) in &CHANCE_SETS {
        if floor_id >= min_f {
            chances = c;
            break;
        }
    }

    // Top-down sequential binomial roll (Divine -> Dirt)
    for slot in &mut grid {
        for rarity in (0..NUM_RARITIES).rev() {
            if rarity == 6 && !input.asc1_unlocked {
                continue;
            }
            let unlocks = TIER_UNLOCKS[rarity];
            if floor_id < unlocks[0] {
                continue;
            }
            if rng.next_range(chances[rarity]) == 0 {
                let mut tier = 0usize;
                if floor_id >= unlocks[3] {
                    tier = 3;
                } else if floor_id >= unlocks[2] {
                    tier = 2;
                } else if floor_id >= unlocks[1] {
                    tier = 1;
                }
                if tier == 3 && !input.asc2_unlocked {
                    tier = 2;
                }
                let bid = (tier * NUM_RARITIES + rarity) as u8;
                *slot = Some(create_block(bid, hp_scalar, armor_scalar, input, stats, rng));
                break;
            }
        }
    }

    Floor { gleaming_multi, grid }
}
