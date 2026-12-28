//! Single-run combat trace recorder for offline canvas playback.
//! Kept strictly separate from `combat.rs` so Monte Carlo sims and the
//! optimizer pay zero tracing overhead.

use crate::constants::*;
use crate::floor::{generate_floor, BlockInstance};
use crate::player::{compute_derived_stats, DerivedStats, PlayerInput};
use crate::rng::Rng;
use crate::SCHEMA_VERSION;

pub const MAX_TRACE_FLOORS: usize = 64;
pub const MAX_TRACE_EVENTS: usize = 1600;

pub const EV_FLOOR_START: u8 = 0;
pub const EV_MELEE_HIT: u8 = 1;
pub const EV_QUAKE_HIT: u8 = 2;
pub const EV_CROSSHAIR_HIT: u8 = 3;
pub const EV_BLOCK_KILL: u8 = 4;
pub const EV_SKILL_CAST: u8 = 5;
pub const EV_RUN_END: u8 = 6;

pub const FL_CRIT: u8 = 1 << 0;
pub const FL_SUPER: u8 = 1 << 1;
pub const FL_ULTRA: u8 = 1 << 2;
pub const FL_ENRAGE: u8 = 1 << 3;
pub const FL_FLURRY: u8 = 1 << 4;
pub const FL_QUAKE_ACTIVE: u8 = 1 << 5;
pub const FL_GLEAMING: u8 = 1 << 6;
pub const FL_GOLD_CROSSHAIR: u8 = 1 << 7;

#[repr(C)]
#[derive(Clone, Copy)]
pub struct ArchTraceFloor {
    pub rarities: [u8; NUM_SLOTS],
    pub mod_masks: [u8; NUM_SLOTS],
    pub gleaming: u8,
    pub is_boss: u8,
    pub floor_num: u16,
}

impl ArchTraceFloor {
    pub const fn zeroed() -> Self {
        Self {
            rarities: [255; NUM_SLOTS],
            mod_masks: [0; NUM_SLOTS],
            gleaming: 0,
            is_boss: 0,
            floor_num: 0,
        }
    }
}

#[repr(C)]
#[derive(Clone, Copy)]
pub struct ArchTraceEvent {
    pub kind: u8,
    pub slot: u8,
    pub rarity: u8,
    pub flags: u8,
    pub floor: u16,
    pub floor_idx: u16,
    pub hp_ratio: f32,
    pub stamina_ratio: f32,
    pub value: f32,
    pub time_sec: f32,
}

impl ArchTraceEvent {
    pub const fn zeroed() -> Self {
        Self {
            kind: 0,
            slot: 0,
            rarity: 255,
            flags: 0,
            floor: 0,
            floor_idx: 0,
            hp_ratio: 0.0,
            stamina_ratio: 0.0,
            value: 0.0,
            time_sec: 0.0,
        }
    }
}

#[repr(C)]
#[derive(Clone, Copy)]
pub struct ArchTraceOutput {
    pub schema_version: u8,
    pub truncated: u8,
    pub floor_count: u16,
    pub event_count: u32,
    pub final_floor: u32,
    pub final_time_sec: f32,
    pub seed: u64,
    pub floors: [ArchTraceFloor; MAX_TRACE_FLOORS],
    pub events: [ArchTraceEvent; MAX_TRACE_EVENTS],
}

impl ArchTraceOutput {
    pub const fn zeroed() -> Self {
        Self {
            schema_version: SCHEMA_VERSION,
            truncated: 0,
            floor_count: 0,
            event_count: 0,
            final_floor: 0,
            final_time_sec: 0.0,
            seed: 0,
            floors: [ArchTraceFloor::zeroed(); MAX_TRACE_FLOORS],
            events: [ArchTraceEvent::zeroed(); MAX_TRACE_EVENTS],
        }
    }

    #[inline]
    fn push_event(&mut self, ev: ArchTraceEvent) {
        let idx = self.event_count as usize;
        if idx < MAX_TRACE_EVENTS {
            self.events[idx] = ev;
            self.event_count += 1;
        } else {
            self.truncated = 1;
        }
    }
}

// Compile-time ABI size assertions matching our posted JS spec.
const _: () = {
    assert!(core::mem::size_of::<ArchTraceFloor>() == 52);
    assert!(core::mem::size_of::<ArchTraceEvent>() == 24);
    assert!(core::mem::size_of::<ArchTraceOutput>() == 41_752);
};

#[derive(Default)]
struct TraceSkills {
    enrage_cd: f64,
    enrage_charges: i32,
    flurry_cd: f64,
    flurry_timer: f64,
    quake_cd: f64,
    quake_charges: i32,
}

impl TraceSkills {
    fn tick(
        &mut self,
        dt: f64,
        stats: &DerivedStats,
        allow_quake: bool,
        rng: &mut Rng,
        casts: &mut [u8; 3],
    ) -> f64 {
        let mut sta_restored = 0.0;
        *casts = [0; 3];

        if self.enrage_cd > 0.0 { self.enrage_cd -= dt; }
        if self.flurry_cd > 0.0 { self.flurry_cd -= dt; }
        if self.quake_cd > 0.0 { self.quake_cd -= dt; }
        if self.flurry_timer > 0.0 {
            self.flurry_timer = (self.flurry_timer - dt).max(0.0);
        }

        if stats.auto_enrage {
            let mut chain = 0;
            while self.enrage_cd <= 0.0 && chain < 100 {
                self.enrage_charges += stats.enrage_charges as i32;
                self.enrage_cd = stats.enrage_cooldown;
                casts[0] = 1;
                if rng.next_f64() < stats.ability_insta_charge {
                    self.enrage_cd = 0.0;
                    chain += 1;
                } else {
                    break;
                }
            }
        }

        if stats.auto_flurry {
            let mut chain = 0;
            while self.flurry_cd <= 0.0 && chain < 100 {
                self.flurry_timer += stats.flurry_duration;
                self.flurry_cd = stats.flurry_cooldown;
                casts[1] = 1;
                sta_restored += stats.flurry_sta_on_cast;
                if rng.next_f64() < stats.ability_insta_charge {
                    self.flurry_cd = 0.0;
                    chain += 1;
                } else {
                    break;
                }
            }
        }

        if stats.auto_quake && allow_quake {
            let mut chain = 0;
            while self.quake_cd <= 0.0 && chain < 100 {
                self.quake_charges += stats.quake_attacks as i32;
                self.quake_cd = stats.quake_cooldown;
                casts[2] = 1;
                if rng.next_f64() < stats.ability_insta_charge {
                    self.quake_cd = 0.0;
                    chain += 1;
                } else {
                    break;
                }
            }
        }

        sta_restored
    }

    #[inline]
    fn consume_attack(&mut self) -> bool {
        if self.enrage_charges > 0 {
            self.enrage_charges -= 1;
        }
        if self.quake_charges > 0 {
            self.quake_charges -= 1;
            true
        } else {
            false
        }
    }

    #[inline]
    fn buff_flags(&self, gleaming: bool) -> u8 {
        let mut f = 0u8;
        if self.enrage_charges > 0 { f |= FL_ENRAGE; }
        if self.flurry_timer > 0.0 { f |= FL_FLURRY; }
        if self.quake_charges > 0 { f |= FL_QUAKE_ACTIVE; }
        if gleaming { f |= FL_GLEAMING; }
        f
    }
}

#[inline]
fn roll_crit_with_flags(is_enrage: bool, stats: &DerivedStats, rng: &mut Rng) -> (f64, u8) {
    if rng.next_f64() < stats.crit_chance {
        let base_c = if is_enrage { stats.enraged_crit_dmg_mult } else { stats.crit_dmg_mult };
        if rng.next_f64() < stats.super_crit_chance {
            if rng.next_f64() < stats.ultra_crit_chance {
                (base_c * stats.super_crit_dmg_mult * stats.ultra_crit_dmg_mult, FL_CRIT | FL_SUPER | FL_ULTRA)
            } else {
                (base_c * stats.super_crit_dmg_mult, FL_CRIT | FL_SUPER)
            }
        } else {
            (base_c, FL_CRIT)
        }
    } else {
        (1.0, 0)
    }
}

#[inline]
fn apply_kill_sta_spd(block: &BlockInstance, max_sta: f64, stamina: &mut f64, speed_pool: &mut f64) {
    if block.mod_sta_gain > 0.0 {
        let gain = (max_sta - *stamina).max(0.0).min(block.mod_sta_gain);
        *stamina += gain;
    }
    if block.mod_speed_active {
        *speed_pool += block.mod_speed_gain;
    }
}

/// Runs one deterministic simulation into `out` recording floor snapshots and combat events.
pub fn run_trace(
    input: &PlayerInput,
    seed: u64,
    max_floor_cap: u32,
    max_iterations: u32,
    out: &mut ArchTraceOutput,
) {
    *out = ArchTraceOutput::zeroed();
    out.schema_version = SCHEMA_VERSION;
    out.seed = seed;

    let stats = compute_derived_stats(input);
    let mut rng = Rng::from_seed(seed);
    let mut skills = TraceSkills::default();
    let mut stamina = stats.max_sta;
    let mut speed_pool = input.starting_speed_pool as f64;
    let mut total_time = 0.0f64;
    let mut crosshair_timer = 0.0f64;
    let atk_spd = if input.atk_spd > 0.0 { input.atk_spd } else { DEFAULT_ATK_SPD };
    let crosshair_interval = if input.crosshair_interval > 0.0 {
        input.crosshair_interval
    } else {
        DEFAULT_CROSSHAIR_INTERVAL
    };
    let floor_cap = if max_floor_cap > 0 { max_floor_cap } else { DEFAULT_MAX_FLOOR_CAP };
    let iter_cap = if max_iterations > 0 { max_iterations } else { DEFAULT_MAX_ITERATIONS };
    let mut iters = 0u32;
    let mut current_floor_id = 1u32;

    while stamina > 0.0 && out.truncated == 0 {
        if current_floor_id > floor_cap || iters >= iter_cap {
            out.truncated = 1;
            break;
        }

        let mut floor = generate_floor(current_floor_id, input, &stats, &mut rng);
        let floor_block_count = floor.grid.iter().filter(|s| s.is_some()).count();
        let allow_quake = !input.hold_quake_full_floor || floor_block_count == NUM_SLOTS;
        out.final_floor = current_floor_id;
        let gleaming = floor.gleaming_multi > 1.0001;
        let is_boss = get_boss_floor(current_floor_id, input.asc2_unlocked).is_some();

        let floor_idx = out.floor_count as usize;
        if floor_idx >= MAX_TRACE_FLOORS {
            out.truncated = 1;
            break;
        }
        let mut max_hps = [1.0f64; NUM_SLOTS];
        let mut tf = ArchTraceFloor::zeroed();
        tf.gleaming = if gleaming { 1 } else { 0 };
        tf.is_boss = if is_boss { 1 } else { 0 };
        tf.floor_num = current_floor_id.min(u16::MAX as u32) as u16;
        for (s, slot_opt) in floor.grid.iter().enumerate() {
            if let Some(b) = slot_opt {
                tf.rarities[s] = b.block_id % 7;
                let mut mask = ((b.block_id / 7).min(3)) << 4;
                if b.mod_exp_multi > 1.0 { mask |= 1; }
                if b.mod_loot_multi > 1.0 { mask |= 2; }
                if b.mod_sta_gain > 0.0 { mask |= 4; }
                if b.mod_speed_active { mask |= 8; }
                tf.mod_masks[s] = mask;
                max_hps[s] = b.hp.max(1.0);
            }
        }
        out.floors[floor_idx] = tf;
        out.floor_count += 1;

        out.push_event(ArchTraceEvent {
            kind: EV_FLOOR_START,
            slot: 0,
            rarity: 255,
            flags: if gleaming { FL_GLEAMING } else { 0 },
            floor: tf.floor_num,
            floor_idx: floor_idx as u16,
            hp_ratio: 1.0,
            stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
            value: 0.0,
            time_sec: total_time as f32,
        });

        for pos in 0..NUM_SLOTS {
            if stamina <= 0.0 || iters >= iter_cap || out.truncated != 0 {
                break;
            }
            let slot_idx = PATH_ORDER[pos];
            let mut target_block = match floor.grid[slot_idx].take() {
                Some(b) if b.hp > 0.0 => b,
                _ => continue,
            };
            let rarity = target_block.block_id % 7;
            let max_hp = max_hps[slot_idx];

            while target_block.hp > 0.0 && stamina > 0.0 && out.truncated == 0 {
                if iters >= iter_cap {
                    out.truncated = 1;
                    break;
                }
                iters += 1;

                let flurry_mult_pre = if skills.flurry_timer > 0.0 { 2.0 } else { 1.0 };
                let current_atk_spd = if speed_pool > 0.0 {
                    speed_pool -= 1.0;
                    atk_spd * 2.0 * flurry_mult_pre
                } else {
                    atk_spd * flurry_mult_pre
                };
                let time_passed = 1.0 / current_atk_spd;
                total_time += time_passed;
                crosshair_timer += time_passed;

                let mut casts = [0u8; 3];
                let (is_enrage, mut flurry_sta) = if input.fixed_skill_tick_order {
                    let sr = skills.tick(time_passed, &stats, allow_quake, &mut rng, &mut casts);
                    (skills.enrage_charges > 0, sr)
                } else {
                    (skills.enrage_charges > 0, 0.0)
                };

                for (ci, &did_cast) in casts.iter().enumerate() {
                    if did_cast != 0 {
                        out.push_event(ArchTraceEvent {
                            kind: EV_SKILL_CAST,
                            slot: slot_idx as u8,
                            rarity,
                            flags: skills.buff_flags(gleaming),
                            floor: tf.floor_num,
                            floor_idx: floor_idx as u16,
                            hp_ratio: (target_block.hp / max_hp).clamp(0.0, 1.0) as f32,
                            stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
                            value: (ci + 1) as f32,
                            time_sec: total_time as f32,
                        });
                    }
                }

                // Crosshair spawns
                while crosshair_timer >= crosshair_interval && target_block.hp > 0.0 && out.truncated == 0 {
                    crosshair_timer -= crosshair_interval;
                    let should_tap = if input.afk_auto_tap {
                        rng.next_f64() < stats.crosshair_auto_tap
                    } else {
                        true
                    };
                    if should_tap {
                        let ch_base = if is_enrage { stats.enraged_damage } else { stats.damage };
                        let ch_eff_armor = (target_block.armor - stats.armor_pen).max(0.0);
                        let (ch_dmg, ch_flags) = if rng.next_f64() < stats.gold_crosshair_chance {
                            let (c_mult, c_fl) = roll_crit_with_flags(is_enrage, &stats, &mut rng);
                            (((ch_base - ch_eff_armor) * stats.gold_crosshair_mult * c_mult).max(1.0), c_fl | FL_GOLD_CROSSHAIR)
                        } else {
                            ((ch_base - ch_eff_armor).max(1.0), 0)
                        };
                        target_block.hp -= ch_dmg;
                        out.push_event(ArchTraceEvent {
                            kind: EV_CROSSHAIR_HIT,
                            slot: slot_idx as u8,
                            rarity,
                            flags: skills.buff_flags(gleaming) | ch_flags,
                            floor: tf.floor_num,
                            floor_idx: floor_idx as u16,
                            hp_ratio: (target_block.hp / max_hp).clamp(0.0, 1.0) as f32,
                            stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
                            value: ch_dmg as f32,
                            time_sec: total_time as f32,
                        });
                    }
                }

                if target_block.hp <= 0.0 {
                    if flurry_sta > 0.0 {
                        stamina = (stamina + flurry_sta).min(stats.max_sta);
                    }
                    break;
                }

                if !input.fixed_skill_tick_order {
                    flurry_sta = skills.tick(time_passed, &stats, allow_quake, &mut rng, &mut casts);
                    for (ci, &did_cast) in casts.iter().enumerate() {
                        if did_cast != 0 {
                            out.push_event(ArchTraceEvent {
                                kind: EV_SKILL_CAST,
                                slot: slot_idx as u8,
                                rarity,
                                flags: skills.buff_flags(gleaming),
                                floor: tf.floor_num,
                                floor_idx: floor_idx as u16,
                                hp_ratio: (target_block.hp / max_hp).clamp(0.0, 1.0) as f32,
                                stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
                                value: (ci + 1) as f32,
                                time_sec: total_time as f32,
                            });
                        }
                    }
                }
                if flurry_sta > 0.0 {
                    stamina = (stamina + flurry_sta).min(stats.max_sta);
                }

                // Melee hit
                let (crit_mult, crit_flags) = roll_crit_with_flags(is_enrage, &stats, &mut rng);
                let base_dmg = if is_enrage { stats.enraged_damage } else { stats.damage };
                let eff_armor = (target_block.armor - stats.armor_pen).max(0.0);
                let actual_dmg = ((base_dmg - eff_armor) * crit_mult).max(1.0);
                target_block.hp -= actual_dmg;
                stamina -= STAMINA_COST_PER_HIT;

                out.push_event(ArchTraceEvent {
                    kind: EV_MELEE_HIT,
                    slot: slot_idx as u8,
                    rarity,
                    flags: skills.buff_flags(gleaming) | crit_flags,
                    floor: tf.floor_num,
                    floor_idx: floor_idx as u16,
                    hp_ratio: (target_block.hp / max_hp).clamp(0.0, 1.0) as f32,
                    stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
                    value: actual_dmg as f32,
                    time_sec: total_time as f32,
                });

                // Quake AoE splash
                if skills.consume_attack() {
                    let q_base = base_dmg * 0.2;
                    for bg_pos in (pos + 1)..NUM_SLOTS {
                        if out.truncated != 0 { break; }
                        let bg_idx = PATH_ORDER[bg_pos];
                        let mut killed_ev: Option<(u8, f32)> = None;
                        let mut hit_ev: Option<(u8, u8, f32, f32)> = None;
                        if let Some(ref mut bg) = floor.grid[bg_idx] {
                            if bg.hp > 0.0 {
                                let (q_crit, q_fl) = roll_crit_with_flags(is_enrage, &stats, &mut rng);
                                let bg_eff_armor = (bg.armor - stats.armor_pen).max(0.0);
                                let q_dmg = ((q_base - bg_eff_armor) * q_crit).max(1.0);
                                bg.hp -= q_dmg;
                                let bg_rar = bg.block_id % 7;
                                let hp_r = (bg.hp / max_hps[bg_idx]).clamp(0.0, 1.0) as f32;
                                hit_ev = Some((bg_rar, q_fl, hp_r, q_dmg as f32));
                                if bg.hp <= 0.0 {
                                    killed_ev = Some((bg_rar, q_dmg as f32));
                                }
                            }
                        }
                        if let Some((bg_rar, q_fl, hp_r, q_val)) = hit_ev {
                            out.push_event(ArchTraceEvent {
                                kind: EV_QUAKE_HIT,
                                slot: bg_idx as u8,
                                rarity: bg_rar,
                                flags: skills.buff_flags(gleaming) | q_fl,
                                floor: tf.floor_num,
                                floor_idx: floor_idx as u16,
                                hp_ratio: hp_r,
                                stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
                                value: q_val,
                                time_sec: total_time as f32,
                            });
                        }
                        if let Some((bg_rar, _)) = killed_ev {
                            if let Some(bg_owned) = floor.grid[bg_idx].take() {
                                apply_kill_sta_spd(&bg_owned, stats.max_sta, &mut stamina, &mut speed_pool);
                                out.push_event(ArchTraceEvent {
                                    kind: EV_BLOCK_KILL,
                                    slot: bg_idx as u8,
                                    rarity: bg_rar,
                                    flags: skills.buff_flags(gleaming),
                                    floor: tf.floor_num,
                                    floor_idx: floor_idx as u16,
                                    hp_ratio: 0.0,
                                    stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
                                    value: 0.0,
                                    time_sec: total_time as f32,
                                });
                            }
                        }
                    }
                }
            }

            if target_block.hp <= 0.0 {
                apply_kill_sta_spd(&target_block, stats.max_sta, &mut stamina, &mut speed_pool);
                out.push_event(ArchTraceEvent {
                    kind: EV_BLOCK_KILL,
                    slot: slot_idx as u8,
                    rarity,
                    flags: skills.buff_flags(gleaming),
                    floor: tf.floor_num,
                    floor_idx: floor_idx as u16,
                    hp_ratio: 0.0,
                    stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
                    value: 0.0,
                    time_sec: total_time as f32,
                });
            }
        }

        current_floor_id += 1;
    }

    out.final_time_sec = total_time as f32;
    if (out.event_count as usize) < MAX_TRACE_EVENTS {
        out.push_event(ArchTraceEvent {
            kind: EV_RUN_END,
            slot: 0,
            rarity: 255,
            flags: 0,
            floor: out.final_floor.min(u16::MAX as u32) as u16,
            floor_idx: out.floor_count.saturating_sub(1),
            hp_ratio: 0.0,
            stamina_ratio: (stamina / stats.max_sta).clamp(0.0, 1.0) as f32,
            value: 0.0,
            time_sec: total_time as f32,
        });
    }
}
