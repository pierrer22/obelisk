//! Exact player stat derivations for Idle Obelisk Miner Archaeology.
//!
//! Includes ALL 28 external bonus rows (`0..=27`), clamps negative external
//! levels to `>= 0`, and exposes a configurable pre-Asc1 Geoduck cap.

use crate::constants::*;

#[derive(Clone, Debug)]
pub struct PlayerInput {
    pub asc1_unlocked: bool,
    pub asc2_unlocked: bool,
    pub arch_level: u32,
    pub current_max_floor: u32,
    pub hades_idol_level: u32,
    pub total_infernal_cards: u32,
    pub starting_speed_pool: u32,
    pub arch_ability_infernal_bonus: f64,
    pub atk_spd: f64,
    pub crosshair_interval: f64,
    pub afk_auto_tap: bool,
    pub gm_quirks_enabled: bool,
    pub fixed_skill_tick_order: bool,
    pub hold_quake_full_floor: bool,
    pub opt_random_seed_per_eval: bool,
    pub card_ev_unowned_only: bool,
    pub opt_require_pos_speed_delta: bool,
    pub pre_asc1_geoduck_cap: f64,
    pub base_stats: [u32; NUM_STATS],
    pub upgrade_levels: [u32; NUM_UPGRADES],
    /// Already clamped to `>= 0`.
    pub external_levels: [u32; NUM_EXTERNALS],
    pub cards: [u32; NUM_BLOCKS],
}

impl Default for PlayerInput {
    fn default() -> Self {
        Self {
            asc1_unlocked: false,
            asc2_unlocked: false,
            arch_level: 1,
            current_max_floor: 1,
            hades_idol_level: 0,
            total_infernal_cards: 0,
            starting_speed_pool: 0,
            arch_ability_infernal_bonus: 0.0,
            atk_spd: DEFAULT_ATK_SPD,
            crosshair_interval: DEFAULT_CROSSHAIR_INTERVAL,
            afk_auto_tap: true,
            gm_quirks_enabled: true,
            fixed_skill_tick_order: true,
            hold_quake_full_floor: false,
            opt_random_seed_per_eval: false,
            card_ev_unowned_only: false,
            opt_require_pos_speed_delta: false,
            pre_asc1_geoduck_cap: 0.50,
            base_stats: [0; NUM_STATS],
            upgrade_levels: [0; NUM_UPGRADES],
            external_levels: [0; NUM_EXTERNALS],
            cards: [0; NUM_BLOCKS],
        }
    }
}

/// Precomputed derived player stats matching the `stats[36]` ABI output array.
#[derive(Clone, Copy, Debug, Default)]
pub struct DerivedStats {
    pub max_sta: f64,
    pub damage: f64,
    pub enraged_damage: f64,
    pub armor_pen: f64,
    pub crit_chance: f64,
    pub crit_dmg_mult: f64,
    pub enraged_crit_dmg_mult: f64,
    pub super_crit_chance: f64,
    pub super_crit_dmg_mult: f64,
    pub ultra_crit_chance: f64,
    pub ultra_crit_dmg_mult: f64,
    pub exp_gain_mult: f64,
    pub frag_loot_gain_mult: f64,
    pub infernal_multiplier: f64,
    pub exp_mod_chance: f64,
    pub exp_mod_gain: f64,
    pub loot_mod_chance: f64,
    pub loot_mod_gain: f64,
    pub speed_mod_chance: f64,
    pub speed_mod_gain: f64,
    pub stamina_mod_chance: f64,
    pub stamina_mod_gain: f64,
    pub gleaming_floor_chance: f64,
    pub gleaming_floor_multi: f64,
    pub ability_insta_charge: f64,
    pub crosshair_auto_tap: f64,
    pub gold_crosshair_chance: f64,
    pub gold_crosshair_mult: f64,
    pub enrage_charges: f64,
    pub enrage_cooldown: f64,
    pub flurry_duration: f64,
    pub flurry_cooldown: f64,
    pub flurry_sta_on_cast: f64,
    pub quake_attacks: f64,
    pub quake_cooldown: f64,
    pub geoduck_bonus: f64,
    // Internal helper fields not exported in stats[36]
    pub auto_enrage: bool,
    pub auto_flurry: bool,
    pub auto_quake: bool,
    pub poly_bonus: f64,
    pub stat_cap_bonus: u32,
}

impl DerivedStats {
    pub fn to_array(&self) -> [f64; 36] {
        [
            self.max_sta,
            self.damage,
            self.enraged_damage,
            self.armor_pen,
            self.crit_chance,
            self.crit_dmg_mult,
            self.enraged_crit_dmg_mult,
            self.super_crit_chance,
            self.super_crit_dmg_mult,
            self.ultra_crit_chance,
            self.ultra_crit_dmg_mult,
            self.exp_gain_mult,
            self.frag_loot_gain_mult,
            self.infernal_multiplier,
            self.exp_mod_chance,
            self.exp_mod_gain,
            self.loot_mod_chance,
            self.loot_mod_gain,
            self.speed_mod_chance,
            self.speed_mod_gain,
            self.stamina_mod_chance,
            self.stamina_mod_gain,
            self.gleaming_floor_chance,
            self.gleaming_floor_multi,
            self.ability_insta_charge,
            self.crosshair_auto_tap,
            self.gold_crosshair_chance,
            self.gold_crosshair_mult,
            self.enrage_charges,
            self.enrage_cooldown,
            self.flurry_duration,
            self.flurry_cooldown,
            self.flurry_sta_on_cast,
            self.quake_attacks,
            self.quake_cooldown,
            self.geoduck_bonus,
        ]
    }
}

/// GameMaker standard rounding (0.5 rounds away from zero).
#[inline]
fn gm_round(val: f64) -> f64 {
    if val >= 0.0 {
        (val + 0.5).floor()
    } else {
        (val - 0.5).ceil()
    }
}

/// Python-style banker's rounding to `2` decimal places.
#[inline]
fn gm_mult2(val: f64) -> f64 {
    (val * 100.0).round_ties_even() / 100.0
}

#[inline]
fn is_asc1_locked_upgrade(row: usize) -> bool {
    matches!(row, 12 | 17 | 24 | 32 | 40 | 47 | 48 | 49 | 50 | 51 | 53 | 54)
}

#[inline]
fn is_asc2_locked_upgrade(row: usize) -> bool {
    matches!(row, 19 | 27 | 34 | 46 | 52 | 55)
}

#[inline]
fn clamped_upgrade_level(input: &PlayerInput, row: usize) -> u32 {
    let mut cap = INTERNAL_UPGRADE_CAPS[row];
    if cap == 0 {
        return 0;
    }
    if matches!(row, 3 | 4 | 5) {
        cap = cap.min(input.arch_level.saturating_add(4));
    }
    input.upgrade_levels[row].min(cap)
}

#[inline]
fn u_f(input: &PlayerInput, row: usize) -> f64 {
    if !input.asc1_unlocked && is_asc1_locked_upgrade(row) {
        return 0.0;
    }
    if !input.asc2_unlocked && is_asc2_locked_upgrade(row) {
        return 0.0;
    }
    let lvl = clamped_upgrade_level(input, row);
    if row == 42 {
        return if lvl == 0 { 1.0 } else { 1.25 };
    }
    (lvl as f64) * UPGRADE_MULTS[row].0
}

#[inline]
fn u_h(input: &PlayerInput, row: usize) -> f64 {
    if !input.asc1_unlocked && is_asc1_locked_upgrade(row) {
        return 0.0;
    }
    if !input.asc2_unlocked && is_asc2_locked_upgrade(row) {
        return 0.0;
    }
    let lvl = clamped_upgrade_level(input, row);
    (lvl as f64) * UPGRADE_MULTS[row].1
}

/// Returns card bonuses `(hp_mult, exp_mult, loot_mult)` for a canonical block ID.
#[inline]
pub fn card_bonuses(input: &PlayerInput, poly_bonus: f64, block_id: usize) -> (f64, f64, f64) {
    if is_tier4(block_id as u8) && !input.asc2_unlocked {
        return (1.0, 1.0, 1.0);
    }
    match input.cards[block_id] {
        0 => (1.0, 1.0, 1.0),
        1 => (0.90, 1.10, 1.10),
        2 => (0.80, 1.20, 1.20),
        _ => (1.0 - poly_bonus, 1.0 + poly_bonus, 1.0 + poly_bonus),
    }
}

/// Compute effective per-stat cap for the optimizer.
pub fn stat_caps(input: &PlayerInput) -> [u32; NUM_STATS] {
    let f45 = u_h(input, 45).round() as u32;
    let mut caps = BASE_STAT_CAPS;
    for c in &mut caps {
        *c = c.saturating_add(f45);
    }
    if !input.asc1_unlocked {
        caps[STAT_DIV] = 0;
    }
    if !input.asc2_unlocked {
        caps[STAT_CORR] = 0;
    }
    caps
}

/// Compute all derived player stats using exact formulas and ALL 28 external rows.
pub fn compute_derived_stats(input: &PlayerInput) -> DerivedStats {
    let ext = &input.external_levels;

    // Effective base stats (Div gated behind Asc1, Corr behind Asc2)
    let str_s = input.base_stats[STAT_STR] as f64;
    let agi_s = input.base_stats[STAT_AGI] as f64;
    let per_s = input.base_stats[STAT_PER] as f64;
    let int_s = input.base_stats[STAT_INT] as f64;
    let luck_s = input.base_stats[STAT_LUCK] as f64;
    let div_s = if input.asc1_unlocked { input.base_stats[STAT_DIV] as f64 } else { 0.0 };
    let corr_s = if input.asc2_unlocked { input.base_stats[STAT_CORR] as f64 } else { 0.0 };

    // External bonuses (all levels already clamped >= 0)
    let w4 = if input.asc1_unlocked { (ext[4] as f64) * 0.0001 } else { 0.0 };
    let w5 = (1.0 + ext[5] as f64) * 0.03;
    let geoduck_cap = if input.asc2_unlocked {
        0.75
    } else {
        input.pre_asc1_geoduck_cap.clamp(0.0, 1.0)
    };
    let w8 = ((ext[8] as f64) * 0.0025).min(geoduck_cap);
    let w9 = (ext[9] as f64) * 5.0;
    let w10 = (ext[10] as f64) * -10.0;
    let w11 = (ext[11] as f64) * 0.03;
    let w12 = (ext[12] as f64) * 0.01;
    let w13 = (ext[13] as f64) * 0.01;
    let w14 = ext[14] as f64;
    let w15 = ((ext[15] as f64) * 1.25).max(1.0);
    let w16 = ((ext[16] as f64) * 1.15).max(1.0);
    let w17 = (ext[17] as f64) * 0.05;
    let w18 = (ext[18] as f64) * 0.02;
    let w19 = (ext[19] as f64) * 0.02;
    let w20 = match ext[20] {
        0 => 0.0,
        1 => -0.03,
        2 => -0.06,
        3 => -0.10,
        _ => input.arch_ability_infernal_bonus,
    };

    // Hades idol: accept explicit hades_idol_level or external_levels[21]
    let hades_lvl = input.hades_idol_level.max(ext[21]);

    // Infernal cards & multiplier (ALL rows: 21 Hades, 22 Lynx, 23+24 Kromak/W4, 25 WQ22, 27 DC17)
    let arch_inf_cards = if input.asc1_unlocked {
        input.cards.iter().enumerate().filter(|&(i, &lvl)| {
            lvl >= 4 && (!is_tier4(i as u8) || input.asc2_unlocked)
        }).count() as f64
    } else {
        0.0
    };
    let arch_bonus = 1.0 + 0.04 * arch_inf_cards + 0.002 * (input.total_infernal_cards as f64);
    let hades_mult = 1.0 + if input.asc1_unlocked { (hades_lvl as f64) * 0.000045 } else { 0.0 };
    let lynx_mult = 1.0 + (ext[22] as f64) * 0.0025;
    let kromak_mult = 1.0 + if ext[23] > 0 { (ext[24] as f64) * 0.01 } else { 0.0 };
    let wq22_mult = if ext[25] > 0 { 1.02 } else { 1.0 };
    let dc17_mult = if ext[27] > 0 { 1.05 } else { 1.0 };

    let inf_mult = arch_bonus * hades_mult * lynx_mult * kromak_mult * wq22_mult * dc17_mult;

    // Infernal bonus cache for all 28 blocks
    let mut inf = [0.0f64; NUM_BLOCKS];
    if input.asc1_unlocked {
        for i in 0..NUM_BLOCKS {
            if is_tier4(i as u8) && !input.asc2_unlocked {
                continue;
            }
            if input.cards[i] >= 4 {
                inf[i] = INFERNAL_BASES[i] * inf_mult;
            }
        }
    }

    let max_floor_capped = (input.current_max_floor.min(100)) as f64;
    let bb_sta_mult = 1.0 + w13 * max_floor_capped;
    let bb_dmg_mult = 1.0 + w12 * max_floor_capped;

    // Max Stamina
    let max_sta = {
        let base_calc = 100.0
            + u_f(input, 14)
            + u_f(input, 23)
            + u_h(input, 39)
            + u_f(input, 3)
            + inf[BLK_LEG4].round_ties_even();
        let stat_calc = agi_s * (5.0 + u_f(input, 26));
        let asc2_calc = (1.0 + u_h(input, 28) + u_f(input, 54)) * (1.0 - 0.03 * corr_s);
        ((base_calc + stat_calc) * asc2_calc * bb_sta_mult * (1.0 + inf[BLK_EPIC3]))
            .round_ties_even()
            .max(1.0)
    };

    // Damage & Enraged Damage
    let dmg_base = u_f(input, 9)
        + u_f(input, 15)
        + u_f(input, 20)
        + u_f(input, 32)
        + u_f(input, 49)
        + inf[BLK_RARE2].round_ties_even()
        + str_s * (1.0 + u_f(input, 25))
        + div_s * (2.0 + u_f(input, 34))
        + 10.0;
    let dmg_mult1 = 1.0
        + u_f(input, 51)
        + u_f(input, 36)
        + str_s * (0.01 + u_f(input, 47) + u_h(input, 25))
        + inf[BLK_DIV1];
    let dmg_mult2 = (0.06 + u_f(input, 52)) * corr_s;
    let enrage_bonus_dmg = 0.2 + u_f(input, 18);

    let damage = (dmg_base * (dmg_mult1 + dmg_mult2) * bb_dmg_mult).round_ties_even();
    let enraged_damage =
        (dmg_base * (dmg_mult1 + dmg_mult2 + enrage_bonus_dmg) * bb_dmg_mult).round_ties_even();

    // Armor Pen
    let armor_pen = {
        let base_ap = u_f(input, 10)
            + u_f(input, 17)
            + u_h(input, 36)
            + per_s * (2.0 + u_h(input, 33))
            + inf[BLK_LEG3].round_ties_even();
        let upg_mult = 1.0 + 0.03 * int_s + u_f(input, 29);
        let card_mult = 1.0 + inf[BLK_RARE3];
        (base_ap * upg_mult * card_mult).round_ties_even()
    };

    // Crits (nested Base -> Super -> Ultra)
    let crit_chance = u_f(input, 13) + 0.02 * luck_s + 0.01 * agi_s + inf[BLK_COM4];
    let crit_inner = 1.0 + u_h(input, 13) + u_f(input, 30) + (0.03 + u_h(input, 47)) * str_s;
    let crit_card_prod = (1.0 + inf[BLK_COM1]) * (1.0 + inf[BLK_EPIC4]);
    let crit_dmg_mult = gm_mult2(1.5 * crit_inner * crit_card_prod);
    let enraged_crit_dmg_mult =
        gm_mult2(1.5 * (crit_inner * crit_card_prod + (1.0 + u_f(input, 18))));

    let super_crit_chance =
        u_h(input, 20) + u_f(input, 37) + (0.02 + 0.01 * u_f(input, 34)) * div_s + inf[BLK_EPIC2] + inf[BLK_COM4];
    let super_crit_dmg_mult = if super_crit_chance <= 0.0 {
        0.0
    } else {
        gm_mult2(2.0 * (1.0 + u_h(input, 30) + u_f(input, 53)) * (1.0 + inf[BLK_COM2]))
    };

    let ultra_crit_chance = u_h(input, 37) + u_h(input, 49) + inf[BLK_COM4];
    let ultra_crit_dmg_mult = if ultra_crit_chance <= 0.0 {
        0.0
    } else {
        gm_mult2(3.0 * (1.0 + u_f(input, 40)) * (1.0 + inf[BLK_COM3]))
    };

    // Skills & Crosshair
    let ability_insta_charge = w11 + u_f(input, 39) + u_f(input, 50) + inf[BLK_MYTH4];
    let crosshair_auto_tap =
        w17 + u_h(input, 48) + u_h(input, 54) + (0.02 + 0.01 * u_f(input, 34)) * div_s + inf[BLK_RARE1];
    let gold_crosshair_chance = w19 + u_f(input, 48) + 0.005 * luck_s + inf[BLK_LEG2];
    let gold_crosshair_mult = gm_mult2(3.0 * (1.0 + inf[BLK_EPIC1]));

    // XP & Fragment Gain Mults
    let exp_gain_mult = {
        let val = (1.0
            + u_f(input, 4)
            + u_f(input, 11)
            + u_f(input, 21)
            + u_f(input, 28)
            + u_h(input, 51)
            + int_s * (0.05 + u_f(input, 35)))
            * u_f(input, 45).max(1.0)
            * w16
            * (1.0 + inf[BLK_DIRT2]);
        gm_mult2(val)
    };

    let dc14_mult = if ext[26] > 0 { 1.1 } else { 1.0 };
    let frag_loot_gain_mult = {
        let val = (1.0 + u_f(input, 5) + u_h(input, 21) + per_s * 0.04)
            * (1.0 + w4)
            * (1.0 + w5)
            * (1.0 + w8)
            * u_f(input, 42)
            * w15
            * dc14_mult
            * (1.0 + inf[BLK_DIRT3])
            * (1.0 + inf[BLK_LEG1]);
        gm_mult2(val)
    };

    // Mod Chances & Gains
    let all_mod_mult = 1.0 + u_f(input, 55) + corr_s * (0.01 + u_h(input, 52));
    let exp_mod_chance = u_h(input, 38)
        + u_h(input, 4)
        + 0.002 * luck_s
        + (0.003 + u_h(input, 35)) * int_s
        + u_f(input, 24)
        + u_f(input, 44)
        + inf[BLK_DIV4];
    let exp_mod_gain = (3.0 + u_f(input, 38) + u_h(input, 53)) * all_mod_mult;

    let loot_mod_chance = u_h(input, 5)
        + u_f(input, 24)
        + u_f(input, 44)
        + w18
        + (0.003 + u_f(input, 33)) * per_s
        + 0.002 * luck_s
        + inf[BLK_MYTH2]
        + inf[BLK_DIV4];
    let loot_mod_gain = (2.0 + u_f(input, 16) + u_f(input, 27))
        * all_mod_mult
        * (1.0 + inf[BLK_DIRT1])
        * (1.0 + inf[BLK_RARE4]);

    let speed_mod_chance = u_f(input, 24)
        + u_f(input, 44)
        + (0.002 + u_h(input, 26)) * agi_s
        + 0.002 * luck_s
        + inf[BLK_DIV4];
    let speed_mod_gain = gm_round((10.0 + 15.0 * w14) * all_mod_mult);

    let stamina_mod_chance = u_h(input, 3)
        + u_h(input, 14)
        + u_f(input, 24)
        + u_f(input, 44)
        + u_h(input, 40)
        + u_h(input, 50)
        + 0.002 * luck_s
        + inf[BLK_MYTH3]
        + inf[BLK_DIV4];
    let stamina_mod_gain =
        ((3.0 + u_f(input, 43) + u_h(input, 23) + inf[BLK_DIV3].round_ties_even()) * all_mod_mult)
            .round_ties_even();

    // Gleaming Floor (Asc2 only)
    let gleaming_floor_chance = if input.asc2_unlocked {
        u_f(input, 19) + inf[BLK_MYTH1] + inf[BLK_DIV2]
    } else {
        0.0
    };
    let gleaming_floor_multi = if input.asc2_unlocked {
        (3.0 + u_f(input, 46)) * (1.0 + inf[BLK_DIRT4])
    } else {
        1.0
    };

    // Abilities (GM quirk: u_h(32) applies to Enrage, Flurry, and Quake cooldowns)
    let cd_h32 = if input.gm_quirks_enabled { u_h(input, 32) } else { 0.0 };
    let enrage_charges = 5.0 + w9;
    let enrage_cooldown =
        gm_round((60.0 + u_h(input, 18) + u_h(input, 29) + u_h(input, 32) + w10) * (1.0 + w20)).max(1.0);
    let flurry_duration = 5.0 + w9;
    let flurry_cooldown =
        gm_round((120.0 + u_h(input, 22) + u_h(input, 29) + cd_h32 + w10) * (1.0 + w20)).max(1.0);
    let flurry_sta_on_cast = 5.0 + u_f(input, 22);
    let quake_attacks = 5.0 + u_f(input, 31) + w9;
    let quake_cooldown =
        gm_round((180.0 + u_h(input, 29) + u_h(input, 31) + cd_h32 + w10) * (1.0 + w20)).max(1.0);

    let upg8 = clamped_upgrade_level(input, 8);
    let poly_bonus = 0.35 + u_f(input, 41);
    let stat_cap_bonus = u_h(input, 45).round() as u32;

    DerivedStats {
        max_sta,
        damage,
        enraged_damage,
        armor_pen,
        crit_chance,
        crit_dmg_mult,
        enraged_crit_dmg_mult,
        super_crit_chance,
        super_crit_dmg_mult,
        ultra_crit_chance,
        ultra_crit_dmg_mult,
        exp_gain_mult,
        frag_loot_gain_mult,
        infernal_multiplier: inf_mult,
        exp_mod_chance,
        exp_mod_gain,
        loot_mod_chance,
        loot_mod_gain,
        speed_mod_chance,
        speed_mod_gain,
        stamina_mod_chance,
        stamina_mod_gain,
        gleaming_floor_chance,
        gleaming_floor_multi,
        ability_insta_charge,
        crosshair_auto_tap,
        gold_crosshair_chance,
        gold_crosshair_mult,
        enrage_charges,
        enrage_cooldown,
        flurry_duration,
        flurry_cooldown,
        flurry_sta_on_cast,
        quake_attacks,
        quake_cooldown,
        geoduck_bonus: w8,
        auto_enrage: upg8 >= 1,
        auto_flurry: upg8 >= 2,
        auto_quake: upg8 >= 3,
        poly_bonus,
        stat_cap_bonus,
    }
}
