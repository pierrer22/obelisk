//! Seeded Monte Carlo combat simulator with fixes for:
//! - Early break from crosshair `while` loop when target block dies
//! - Configurable fixed vs GM-lag auto-cast skill tick ordering
//! - `max_floor_cap` and `max_iterations` safety guards against infinite runs
//! - Separate melee vs Quake AoE hit/crit telemetry
//! - Exported `div_tier_kills` and `div_tier_frags`

use crate::constants::*;
use crate::floor::{generate_floor, BlockInstance};
use crate::player::{compute_derived_stats, DerivedStats, PlayerInput};
use crate::rng::Rng;

#[derive(Clone, Debug, Default)]
pub struct SingleRunResult {
    pub highest_floor: u32,
    pub total_time: f64,
    pub total_xp: f64,
    pub blocks_mined: u32,
    pub speed_pool_delta: f64,
    pub stamina_spent: f64,
    pub stamina_refunded_flurry: f64,
    pub stamina_refunded_mods: f64,
    pub stamina_wasted_overcap: f64,
    pub melee_damage: f64,
    pub quake_damage: f64,
    pub crosshair_damage: f64,
    pub overkill_damage: f64,
    pub crosshair_spawns: u32,
    pub enrage_casts: u32,
    pub flurry_casts: u32,
    pub quake_casts: u32,
    pub melee_hit_counts: [u32; 4],
    pub quake_hit_counts: [u32; 4],
    pub total_frags: [f64; NUM_RARITIES],
    pub specific_blocks_mined: [u32; NUM_BLOCKS],
    pub specific_blocks_frags: [f64; NUM_BLOCKS],
    pub div_tier_kills: [u32; 4],
    pub div_tier_frags: [f64; 4],
    pub hit_floor_cap: bool,
    pub hit_iter_cap: bool,
}

#[derive(Clone, Copy, Debug, Default)]
pub struct StatSummary {
    pub mean: f64,
    pub stddev: f64,
    pub ci95_half: f64,
    pub p10: f64,
    pub p50: f64,
    pub p90: f64,
}

impl StatSummary {
    pub fn from_samples(samples: &mut [f64]) -> Self {
        let n = samples.len();
        if n == 0 {
            return Self::default();
        }
        let nf = n as f64;
        let mean = samples.iter().sum::<f64>() / nf;
        let var = if n > 1 {
            samples.iter().map(|&x| (x - mean) * (x - mean)).sum::<f64>() / (nf - 1.0)
        } else {
            0.0
        };
        let stddev = var.sqrt();
        let ci95_half = 1.96 * stddev / nf.sqrt();

        samples.sort_by(|a, b| a.total_cmp(b));
        let pct = |p: f64| -> f64 {
            if n == 1 {
                return samples[0];
            }
            let pos = p * (n - 1) as f64;
            let lo = pos.floor() as usize;
            let hi = pos.ceil() as usize;
            let frac = pos - lo as f64;
            samples[lo] * (1.0 - frac) + samples[hi] * frac
        };

        Self {
            mean,
            stddev,
            ci95_half,
            p10: pct(0.10),
            p50: pct(0.50),
            p90: pct(0.90),
        }
    }
}

#[derive(Clone, Debug, Default)]
pub struct MonteCarloResult {
    pub runs_completed: u32,
    pub any_hit_floor_cap: bool,
    pub any_hit_iter_cap: bool,
    pub highest_floor_min: u32,
    pub highest_floor_max: u32,
    pub stats: DerivedStats,
    pub highest_floor: StatSummary,
    pub xp_per_min: StatSummary,
    pub blocks_per_min: StatSummary,
    pub run_time_sec: StatSummary,
    pub speed_pool_delta_per_min: StatSummary,
    pub stamina_waste_pct: StatSummary,
    pub frag_per_min_mean: [f64; NUM_RARITIES],
    pub frag_per_min_p50: [f64; NUM_RARITIES],
    pub card_base_ev_per_min: f64,
    pub card_poly_ev_per_min: f64,
    pub card_inf_ev_per_min: f64,
    pub telemetry_mean: [f64; 12],
    pub melee_hit_counts_mean: [f64; 4],
    pub quake_hit_counts_mean: [f64; 4],
    pub div_tier_kills_mean: [f64; 4],
    pub div_tier_frags_mean: [f64; 4],
    pub specific_blocks_mined_mean: [f64; NUM_BLOCKS],
    pub specific_blocks_frags_mean: [f64; NUM_BLOCKS],
}

#[derive(Default)]
struct SkillState {
    enrage_cd: f64,
    enrage_charges: i32,
    flurry_cd: f64,
    flurry_timer: f64,
    quake_cd: f64,
    quake_charges: i32,
    total_enrage_casts: u32,
    total_flurry_casts: u32,
    total_quake_casts: u32,
}

impl SkillState {
    fn tick(&mut self, dt: f64, stats: &DerivedStats, allow_quake: bool, rng: &mut Rng) -> f64 {
        let mut sta_restored = 0.0;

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
                self.total_enrage_casts += 1;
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
                self.total_flurry_casts += 1;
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
                self.total_quake_casts += 1;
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
}

#[inline]
fn roll_crit(
    is_enrage: bool,
    stats: &DerivedStats,
    hit_counts: &mut [u32; 4],
    rng: &mut Rng,
) -> f64 {
    if rng.next_f64() < stats.crit_chance {
        let base_c = if is_enrage {
            stats.enraged_crit_dmg_mult
        } else {
            stats.crit_dmg_mult
        };
        if rng.next_f64() < stats.super_crit_chance {
            if rng.next_f64() < stats.ultra_crit_chance {
                hit_counts[3] += 1;
                base_c * stats.super_crit_dmg_mult * stats.ultra_crit_dmg_mult
            } else {
                hit_counts[2] += 1;
                base_c * stats.super_crit_dmg_mult
            }
        } else {
            hit_counts[1] += 1;
            base_c
        }
    } else {
        hit_counts[0] += 1;
        1.0
    }
}

#[inline]
fn process_kill_rewards(
    block: &BlockInstance,
    gleaming_multi: f64,
    max_sta: f64,
    stamina: &mut f64,
    speed_pool: &mut f64,
    res: &mut SingleRunResult,
) {
    res.total_xp += block.xp * block.mod_exp_multi * gleaming_multi;
    let loot_yield = block.frag_amt * block.mod_loot_multi * gleaming_multi;
    let ft = block.frag_type as usize;
    if ft < NUM_RARITIES {
        res.total_frags[ft] += loot_yield;
    }
    let bid = block.block_id as usize;
    res.specific_blocks_mined[bid] += 1;
    res.specific_blocks_frags[bid] += loot_yield;
    if block.block_id % 7 == 6 {
        let tier = (block.block_id / 7) as usize;
        if tier < 4 {
            res.div_tier_kills[tier] += 1;
            res.div_tier_frags[tier] += loot_yield;
        }
    }

    if block.mod_sta_gain > 0.0 {
        let actual_gain = (max_sta - *stamina).max(0.0).min(block.mod_sta_gain);
        *stamina += actual_gain;
        res.stamina_refunded_mods += actual_gain;
        res.stamina_wasted_overcap += block.mod_sta_gain - actual_gain;
    }
    if block.mod_speed_active {
        *speed_pool += block.mod_speed_gain;
    }
    res.blocks_mined += 1;
}

pub fn run_single_simulation(
    input: &PlayerInput,
    stats: &DerivedStats,
    max_floor_cap: u32,
    max_iterations: u32,
    rng: &mut Rng,
) -> SingleRunResult {
    let mut res = SingleRunResult::default();
    let mut skills = SkillState::default();
    let mut stamina = stats.max_sta;
    let starting_sp = input.starting_speed_pool as f64;
    let mut speed_pool = starting_sp;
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
    while stamina > 0.0 {
        if current_floor_id > floor_cap {
            res.hit_floor_cap = true;
            break;
        }
        if iters >= iter_cap {
            res.hit_iter_cap = true;
            break;
        }

        let mut floor = generate_floor(current_floor_id, input, stats, rng);
        let floor_block_count = floor.grid.iter().filter(|s| s.is_some()).count();
        let allow_quake = !input.hold_quake_full_floor || floor_block_count == NUM_SLOTS;
        res.highest_floor = current_floor_id;

        for pos in 0..NUM_SLOTS {
            if stamina <= 0.0 || iters >= iter_cap {
                break;
            }
            let slot_idx = PATH_ORDER[pos];
            let mut target_block = match floor.grid[slot_idx].take() {
                Some(b) if b.hp > 0.0 => b,
                _ => continue,
            };

            stamina -= STAMINA_COST_PER_ORE;
            res.stamina_spent += STAMINA_COST_PER_ORE;

            while target_block.hp > 0.0 && stamina > 0.0 {
                if iters >= iter_cap {
                    res.hit_iter_cap = true;
                    break;
                }
                iters += 1;

                let is_flurry_pre = skills.flurry_timer > 0.0;
                let is_enrage_pre = skills.enrage_charges > 0;
                let flurry_mult_pre = if is_flurry_pre { 2.0 } else { 1.0 };

                let current_atk_spd = if speed_pool > 0.0 {
                    speed_pool -= 1.0;
                    atk_spd * 2.0 * flurry_mult_pre
                } else {
                    atk_spd * flurry_mult_pre
                };

                let time_passed = 1.0 / current_atk_spd;
                res.total_time += time_passed;
                crosshair_timer += time_passed;

                // Optional fix: tick skills before reading active flags (removes 1-hit lag).
                let (is_enrage, mut flurry_sta_restored) = if input.fixed_skill_tick_order {
                    let sr = skills.tick(time_passed, stats, allow_quake, rng);
                    (skills.enrage_charges > 0, sr)
                } else {
                    (is_enrage_pre, 0.0)
                };

                // Crosshair spawn & tap logic (FIX: break early when block dies)
                while crosshair_timer >= crosshair_interval {
                    if target_block.hp <= 0.0 {
                        break;
                    }
                    crosshair_timer -= crosshair_interval;
                    res.crosshair_spawns += 1;

                    let should_tap = if input.afk_auto_tap {
                        rng.next_f64() < stats.crosshair_auto_tap
                    } else {
                        true
                    };
                    if should_tap {
                        let ch_base = if is_enrage { stats.enraged_damage } else { stats.damage };
                        let ch_eff_armor = (target_block.armor - stats.armor_pen).max(0.0);
                        let ch_dmg = if rng.next_f64() < stats.gold_crosshair_chance {
                            let ch_crit = roll_crit(is_enrage, stats, &mut res.melee_hit_counts, rng);
                            ((ch_base - ch_eff_armor) * stats.gold_crosshair_mult * ch_crit).max(1.0)
                        } else {
                            (ch_base - ch_eff_armor).max(1.0)
                        };
                        let eff = ch_dmg.min(target_block.hp);
                        res.overkill_damage += ch_dmg - eff;
                        res.crosshair_damage += ch_dmg;
                        target_block.hp -= ch_dmg;
                        if target_block.hp <= 0.0 {
                            break;
                        }
                    }
                }

                if target_block.hp <= 0.0 {
                    if flurry_sta_restored > 0.0 {
                        let gain = (stats.max_sta - stamina).max(0.0).min(flurry_sta_restored);
                        stamina += gain;
                        res.stamina_refunded_flurry += gain;
                        res.stamina_wasted_overcap += flurry_sta_restored - gain;
                    }
                    break;
                }

                // Legacy GM-lag ordering ticks skills here (after crosshair, before melee).
                if !input.fixed_skill_tick_order {
                    flurry_sta_restored = skills.tick(time_passed, stats, allow_quake, rng);
                }
                if flurry_sta_restored > 0.0 {
                    let gain = (stats.max_sta - stamina).max(0.0).min(flurry_sta_restored);
                    stamina += gain;
                    res.stamina_refunded_flurry += gain;
                    res.stamina_wasted_overcap += flurry_sta_restored - gain;
                }

                // Melee hit
                let crit_mult = roll_crit(is_enrage, stats, &mut res.melee_hit_counts, rng);
                let base_dmg = if is_enrage { stats.enraged_damage } else { stats.damage };
                let eff_armor = (target_block.armor - stats.armor_pen).max(0.0);
                let actual_dmg = ((base_dmg - eff_armor) * crit_mult).max(1.0);

                let eff_melee = actual_dmg.min(target_block.hp);
                res.overkill_damage += actual_dmg - eff_melee;
                res.melee_damage += actual_dmg;

                target_block.hp -= actual_dmg;
                stamina -= STAMINA_COST_PER_HIT;
                res.stamina_spent += STAMINA_COST_PER_HIT;

                // Quake AoE splash (separate hit/crit telemetry!)
                if skills.consume_attack() {
                    let q_base = base_dmg * 0.2;
                    for bg_pos in (pos + 1)..NUM_SLOTS {
                        let bg_idx = PATH_ORDER[bg_pos];
                        let mut killed = false;
                        if let Some(ref mut bg) = floor.grid[bg_idx] {
                            if bg.hp > 0.0 {
                                let q_crit = roll_crit(is_enrage, stats, &mut res.quake_hit_counts, rng);
                                let bg_eff_armor = (bg.armor - stats.armor_pen).max(0.0);
                                let q_dmg = ((q_base - bg_eff_armor) * q_crit).max(1.0);
                                let q_eff = q_dmg.min(bg.hp);
                                res.overkill_damage += q_dmg - q_eff;
                                res.quake_damage += q_dmg;
                                bg.hp -= q_dmg;
                                if bg.hp <= 0.0 {
                                    killed = true;
                                }
                            }
                        }
                        if killed {
                            if let Some(bg_owned) = floor.grid[bg_idx].take() {
                                process_kill_rewards(
                                    &bg_owned,
                                    floor.gleaming_multi,
                                    stats.max_sta,
                                    &mut stamina,
                                    &mut speed_pool,
                                    &mut res,
                                );
                            }
                        }
                    }
                }
            }

            if target_block.hp <= 0.0 {
                process_kill_rewards(
                    &target_block,
                    floor.gleaming_multi,
                    stats.max_sta,
                    &mut stamina,
                    &mut speed_pool,
                    &mut res,
                );
            }
        }

        current_floor_id += 1;
    }

    res.speed_pool_delta = speed_pool - starting_sp;
    res.enrage_casts = skills.total_enrage_casts;
    res.flurry_casts = skills.total_flurry_casts;
    res.quake_casts = skills.total_quake_casts;
    res
}

pub fn run_monte_carlo(
    input: &PlayerInput,
    runs: u32,
    seed: u64,
    max_floor_cap: u32,
    max_iterations: u32,
) -> MonteCarloResult {
    let stats = compute_derived_stats(input);
    let n = (if runs > 0 { runs } else { DEFAULT_RUNS }) as usize;
    let nf = n as f64;
    let mut rng = Rng::from_seed(seed);

    let mut highest_floors = Vec::with_capacity(n);
    let mut xp_rates = Vec::with_capacity(n);
    let mut block_rates = Vec::with_capacity(n);
    let mut run_times = Vec::with_capacity(n);
    let mut sp_rates = Vec::with_capacity(n);
    let mut waste_pcts = Vec::with_capacity(n);
    let mut frag_samples: [Vec<f64>; NUM_RARITIES] = core::array::from_fn(|_| Vec::with_capacity(n));

    let mut any_floor_cap = false;
    let mut any_iter_cap = false;
    let mut hf_min = u32::MAX;
    let mut hf_max = 0u32;

    let mut telemetry_sum = [0.0f64; 12];
    let mut melee_hits_sum = [0.0f64; 4];
    let mut quake_hits_sum = [0.0f64; 4];
    let mut div_kills_sum = [0.0f64; 4];
    let mut div_frags_sum = [0.0f64; 4];
    let mut blk_mined_sum = [0.0f64; NUM_BLOCKS];
    let mut blk_frags_sum = [0.0f64; NUM_BLOCKS];
    let mut card_base_sum = 0.0f64;
    let mut card_poly_sum = 0.0f64;
    let mut card_inf_sum = 0.0f64;

    for _ in 0..n {
        let r = run_single_simulation(input, &stats, max_floor_cap, max_iterations, &mut rng);
        let mins = if r.total_time > 0.0 { r.total_time / 60.0 } else { 1.0 };

        any_floor_cap |= r.hit_floor_cap;
        any_iter_cap |= r.hit_iter_cap;
        hf_min = hf_min.min(r.highest_floor);
        hf_max = hf_max.max(r.highest_floor);

        highest_floors.push(r.highest_floor as f64);
        xp_rates.push(r.total_xp / mins);
        block_rates.push((r.blocks_mined as f64) / mins);
        run_times.push(r.total_time);
        sp_rates.push(r.speed_pool_delta / mins);

        let total_sta_in = r.stamina_refunded_flurry + r.stamina_refunded_mods + r.stamina_wasted_overcap;
        let waste_pct = if total_sta_in > 0.0 {
            100.0 * r.stamina_wasted_overcap / total_sta_in
        } else {
            0.0
        };
        waste_pcts.push(waste_pct);

        for k in 0..NUM_RARITIES {
            frag_samples[k].push(r.total_frags[k] / mins);
        }

        telemetry_sum[0] += r.melee_damage;
        telemetry_sum[1] += r.quake_damage;
        telemetry_sum[2] += r.crosshair_damage;
        telemetry_sum[3] += r.overkill_damage;
        telemetry_sum[4] += r.stamina_spent;
        telemetry_sum[5] += r.stamina_refunded_flurry;
        telemetry_sum[6] += r.stamina_refunded_mods;
        telemetry_sum[7] += r.stamina_wasted_overcap;
        telemetry_sum[8] += r.crosshair_spawns as f64;
        telemetry_sum[9] += r.enrage_casts as f64;
        telemetry_sum[10] += r.flurry_casts as f64;
        telemetry_sum[11] += r.quake_casts as f64;

        for k in 0..4 {
            melee_hits_sum[k] += r.melee_hit_counts[k] as f64;
            quake_hits_sum[k] += r.quake_hit_counts[k] as f64;
            div_kills_sum[k] += r.div_tier_kills[k] as f64;
            div_frags_sum[k] += r.div_tier_frags[k];
        }

        let mut run_base_ev = 0.0f64;
        let mut run_poly_ev = 0.0f64;
        let mut run_inf_ev = 0.0f64;
        for b in 0..NUM_BLOCKS {
            let cnt = r.specific_blocks_mined[b] as f64;
            blk_mined_sum[b] += cnt;
            blk_frags_sum[b] += r.specific_blocks_frags[b];
            if cnt > 0.0 {
                let (ob, op, oi) = card_drop_odds(b as u8);
                let b_pm = cnt / mins;
                if !input.card_ev_unowned_only {
                    run_base_ev += b_pm / ob;
                    run_poly_ev += b_pm / op;
                    run_inf_ev += b_pm / oi;
                } else {
                    let lvl = input.cards[b];
                    if lvl < 1 { run_base_ev += b_pm / ob; }
                    if lvl < 3 { run_poly_ev += b_pm / op; }
                    if lvl < 4 { run_inf_ev += b_pm / oi; }
                }
            }
        }
        card_base_sum += run_base_ev;
        card_poly_sum += run_poly_ev;
        card_inf_sum += run_inf_ev;
    }

    let mut frag_per_min_mean = [0.0f64; NUM_RARITIES];
    let mut frag_per_min_p50 = [0.0f64; NUM_RARITIES];
    for k in 0..NUM_RARITIES {
        let s = StatSummary::from_samples(&mut frag_samples[k]);
        frag_per_min_mean[k] = s.mean;
        frag_per_min_p50[k] = s.p50;
    }

    for v in &mut telemetry_sum { *v /= nf; }
    for v in &mut melee_hits_sum { *v /= nf; }
    for v in &mut quake_hits_sum { *v /= nf; }
    for v in &mut div_kills_sum { *v /= nf; }
    for v in &mut div_frags_sum { *v /= nf; }
    for v in &mut blk_mined_sum { *v /= nf; }
    for v in &mut blk_frags_sum { *v /= nf; }

    MonteCarloResult {
        runs_completed: n as u32,
        any_hit_floor_cap: any_floor_cap,
        any_hit_iter_cap: any_iter_cap,
        highest_floor_min: if n > 0 { hf_min } else { 0 },
        highest_floor_max: hf_max,
        stats,
        highest_floor: StatSummary::from_samples(&mut highest_floors),
        xp_per_min: StatSummary::from_samples(&mut xp_rates),
        blocks_per_min: StatSummary::from_samples(&mut block_rates),
        run_time_sec: StatSummary::from_samples(&mut run_times),
        speed_pool_delta_per_min: StatSummary::from_samples(&mut sp_rates),
        stamina_waste_pct: StatSummary::from_samples(&mut waste_pcts),
        frag_per_min_mean,
        frag_per_min_p50,
        card_base_ev_per_min: card_base_sum / nf,
        card_poly_ev_per_min: card_poly_sum / nf,
        card_inf_ev_per_min: card_inf_sum / nf,
        telemetry_mean: telemetry_sum,
        melee_hit_counts_mean: melee_hits_sum,
        quake_hit_counts_mean: quake_hits_sum,
        div_tier_kills_mean: div_kills_sum,
        div_tier_frags_mean: div_frags_sum,
        specific_blocks_mined_mean: blk_mined_sum,
        specific_blocks_frags_mean: blk_frags_sum,
    }
}
