//! Fast 3-phase coordinate/hill-climb stat point allocator (`Coarse -> Fine -> Exact`).

use crate::combat::{run_monte_carlo, MonteCarloResult};
use crate::constants::*;
use crate::player::{stat_caps, PlayerInput};

#[derive(Clone, Debug)]
pub struct OptResult {
    pub target: u8,
    pub phase_reached: u8,
    pub evaluations: u32,
    pub best_stats: [u32; NUM_STATS],
    pub baseline_score: f64,
    pub best_score: f64,
    pub improvement_pct: f64,
}

#[inline]
pub fn weighted_frag_score(res: &MonteCarloResult, frag_weights: &[f64; NUM_RARITIES]) -> f64 {
    let mut sum = 0.0;
    for r in 0..NUM_RARITIES {
        let w = frag_weights[r];
        if w.is_finite() && w > 0.0 {
            sum += res.frag_per_min_mean[r] * w;
        }
    }
    sum
}

#[inline]
pub fn score_result(res: &MonteCarloResult, target: u8, frag_weights: &[f64; NUM_RARITIES]) -> f64 {
    match target {
        0 => res.highest_floor.mean,
        1 => res.xp_per_min.mean,
        2 => res.blocks_per_min.mean,
        3 => res.speed_pool_delta_per_min.mean,
        4..=10 => res.frag_per_min_mean[(target - 4) as usize],
        11 => res.card_base_ev_per_min,
        12 => res.card_poly_ev_per_min,
        13 => res.card_inf_ev_per_min,
        14 => res.card_base_ev_per_min + res.card_poly_ev_per_min + res.card_inf_ev_per_min,
        15 => weighted_frag_score(res, frag_weights),
        16 => {
            // Standalone fallback (when no baseline ref is supplied)
            0.5 * weighted_frag_score(res, frag_weights) + 0.5 * res.xp_per_min.mean
        }
        _ => res.highest_floor.mean,
    }
}

/// Applies hard constraint penalty when `require_pos_speed` is enabled so any
/// negative speed-pool delta ranks strictly below feasible (`>= 0`) solutions
/// while monotonically guiding hill-climbing toward feasibility.
#[inline]
pub fn score_with_constraints(
    res: &MonteCarloResult,
    target: u8,
    frag_weights: &[f64; NUM_RARITIES],
    require_pos_speed: bool,
) -> f64 {
    if require_pos_speed && res.speed_pool_delta_per_min.mean < 0.0 {
        -1e9 + res.speed_pool_delta_per_min.mean * 1e3
    } else {
        score_result(res, target, frag_weights)
    }
}

/// Variant supporting baseline-normalized scoring for Objective 16 (`All-Round: Weighted Frags + XP`).
#[inline]
pub fn score_with_constraints_ref(
    res: &MonteCarloResult,
    target: u8,
    frag_weights: &[f64; NUM_RARITIES],
    require_pos_speed: bool,
    all_round_ref: Option<(f64, f64)>,
) -> f64 {
    if require_pos_speed && res.speed_pool_delta_per_min.mean < 0.0 {
        return -1e9 + res.speed_pool_delta_per_min.mean * 1e3;
    }
    if target == 16 {
        if let Some((base_frag, base_xp)) = all_round_ref {
            let frag = weighted_frag_score(res, frag_weights);
            let xp = res.xp_per_min.mean;
            let f_norm = if base_frag > 1e-12 { frag / base_frag } else if frag > 0.0 { 1.0 } else { 0.0 };
            let x_norm = if base_xp > 1e-12 { xp / base_xp } else if xp > 0.0 { 1.0 } else { 0.0 };
            return 0.5 * f_norm + 0.5 * x_norm;
        }
    }
    score_result(res, target, frag_weights)
}

fn clamp_initial_stats(
    stats: &[u32; NUM_STATS],
    mins: &[u32; NUM_STATS],
    maxs: &[u32; NUM_STATS],
    total_points: u32,
) -> [u32; NUM_STATS] {
    let mut s = *stats;
    for i in 0..NUM_STATS {
        s[i] = s[i].max(mins[i]).min(maxs[i]);
    }
    let mut sum: u32 = s.iter().sum();

    // Add deficit up to maxs
    while sum < total_points {
        let mut moved = false;
        for i in 0..NUM_STATS {
            if sum >= total_points { break; }
            if s[i] < maxs[i] {
                s[i] += 1;
                sum += 1;
                moved = true;
            }
        }
        if !moved { break; }
    }
    // Remove excess down to mins
    while sum > total_points {
        let mut moved = false;
        for i in (0..NUM_STATS).rev() {
            if sum <= total_points { break; }
            if s[i] > mins[i] {
                s[i] -= 1;
                sum -= 1;
                moved = true;
            }
        }
        if !moved { break; }
    }
    s
}

/// Builds a weighted feasible allocation respecting `[mins, maxs]` and summing to `total_points`.
fn weighted_initial_stats(
    weights: &[u32; NUM_STATS],
    mins: &[u32; NUM_STATS],
    maxs: &[u32; NUM_STATS],
    total_points: u32,
) -> [u32; NUM_STATS] {
    let mut s = *mins;
    let mut sum: u32 = s.iter().sum();
    if sum >= total_points {
        return clamp_initial_stats(&s, mins, maxs, total_points);
    }
    let wsum: f64 = weights.iter().map(|&w| w as f64).sum();
    if wsum > 0.0 {
        let rem = (total_points - sum) as f64;
        for i in 0..NUM_STATS {
            let add = ((rem * (weights[i] as f64) / wsum).floor() as u32)
                .min(maxs[i].saturating_sub(s[i]));
            s[i] += add;
            sum += add;
        }
    }
    // Distribute any leftover points round-robin to stats with highest weight first.
    while sum < total_points {
        let mut moved = false;
        for i in 0..NUM_STATS {
            if sum >= total_points { break; }
            if weights[i] > 0 && s[i] < maxs[i] {
                s[i] += 1;
                sum += 1;
                moved = true;
            }
        }
        if !moved {
            for i in 0..NUM_STATS {
                if sum >= total_points { break; }
                if s[i] < maxs[i] {
                    s[i] += 1;
                    sum += 1;
                    moved = true;
                }
            }
        }
        if !moved { break; }
    }
    s
}

/// SplitMix64 avalanche hash mixing a base seed with an evaluation index so
/// every candidate evaluation receives an independent PRNG stream.
#[inline]
pub fn mix_seed(base_seed: u64, eval_idx: u64) -> u64 {
    let mut z = base_seed.wrapping_add(eval_idx.wrapping_mul(0x9E37_79B9_7F4A_7C15));
    z = (z ^ (z >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
    z = (z ^ (z >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
    z ^ (z >> 31)
}

/// Runs multi-start 4-phase hill-climb (`step = 10 -> 5 -> 2 -> 1`) plus final
/// pairwise ±1 polish, keeping total stat points constant.
/// Uses CRN by default, or an independent mixed seed per evaluation when
/// `base_input.opt_random_seed_per_eval` is enabled.
pub fn optimize_stats(
    base_input: &PlayerInput,
    target: u8,
    runs_per_eval: u32,
    seed: u64,
    max_floor_cap: u32,
    max_iterations: u32,
    opt_total_points: u32,
    opt_min_stats: [u32; NUM_STATS],
    opt_max_stats: [u32; NUM_STATS],
    frag_weights: [f64; NUM_RARITIES],
) -> OptResult {
    let eval_runs = if runs_per_eval > 0 {
        runs_per_eval
    } else {
        DEFAULT_OPT_RUNS_PER_EVAL
    };

    let default_caps = stat_caps(base_input);
    let mut mins = [0u32; NUM_STATS];
    let mut maxs = [0u32; NUM_STATS];
    for i in 0..NUM_STATS {
        maxs[i] = if opt_max_stats[i] > 0 {
            opt_max_stats[i].min(default_caps[i])
        } else {
            default_caps[i]
        };
        mins[i] = opt_min_stats[i].min(maxs[i]);
    }

    let total_points = if opt_total_points > 0 {
        opt_total_points
    } else {
        base_input.base_stats.iter().sum()
    };

    let eval_seed = if seed == 0 { 0xA5A5_1234_5678_90EF } else { seed };
    let random_per_eval = base_input.opt_random_seed_per_eval;
    let require_pos_speed = base_input.opt_require_pos_speed_delta;
    let mut evals = 0u32;
    let baseline_stats = clamp_initial_stats(&base_input.base_stats, &mins, &maxs, total_points);
    let mut base_p = base_input.clone();
    base_p.base_stats = baseline_stats;
    evals += 1;
    let base_mc = run_monte_carlo(&base_p, eval_runs, eval_seed, max_floor_cap, max_iterations);
    let all_round_ref = if target == 16 {
        Some((weighted_frag_score(&base_mc, &frag_weights), base_mc.xp_per_min.mean))
    } else {
        None
    };

    let eval_with_seed = |cand: [u32; NUM_STATS], run_seed: u64, counter: &mut u32| -> f64 {
        let mut p = base_input.clone();
        p.base_stats = cand;
        *counter += 1;
        let mc = run_monte_carlo(&p, eval_runs, run_seed, max_floor_cap, max_iterations);
        score_with_constraints_ref(&mc, target, &frag_weights, require_pos_speed, all_round_ref)
    };
    let eval = |cand: [u32; NUM_STATS], counter: &mut u32| -> f64 {
        let run_seed = if random_per_eval {
            mix_seed(eval_seed, (*counter + 1) as u64)
        } else {
            eval_seed
        };
        eval_with_seed(cand, run_seed, counter)
    };

    let baseline_score = score_with_constraints_ref(&base_mc, target, &frag_weights, require_pos_speed, all_round_ref);
    let mut best_stats = baseline_stats;
    let mut best_score = baseline_score;

    // Multi-start seeds: balanced, offense-biased (Str/Per/Luck/Corr), stamina/crit-biased (Agi/Str/Luck/Div)
    let alt_starts = [
        weighted_initial_stats(&[2, 2, 2, 2, 2, 1, 1], &mins, &maxs, total_points), // balanced
        weighted_initial_stats(&[5, 2, 3, 1, 3, 2, 2], &mins, &maxs, total_points), // offense/loot
        weighted_initial_stats(&[3, 5, 2, 1, 3, 2, 0], &mins, &maxs, total_points), // stamina/sustain
    ];
    for start in alt_starts {
        if start == baseline_stats || start == best_stats {
            continue;
        }
        let sc = eval(start, &mut evals);
        if sc > best_score + 1e-12 {
            if random_per_eval {
                let vseed = mix_seed(eval_seed, (evals as u64).wrapping_add(0x517C_C1B7_2722_0A95));
                let cand_v = eval_with_seed(start, vseed, &mut evals);
                let inc_v = eval_with_seed(best_stats, vseed, &mut evals);
                if cand_v > inc_v + 1e-12 {
                    best_score = cand_v;
                    best_stats = start;
                }
            } else {
                best_score = sc;
                best_stats = start;
            }
        }
    }

    let mut phase_reached = 0u8;
    let steps = [10u32, 5u32, 2u32, 1u32];
    for _cycle in 0..3 {
        let mut cycle_improved = false;
        for (phase_idx, &step) in steps.iter().enumerate() {
            phase_reached = phase_reached.max((phase_idx + 1) as u8);
            let mut improved = true;
            let mut rounds = 0u32;
            while improved && rounds < 24 {
                improved = false;
                rounds += 1;
                let mut local_best = best_stats;
                let mut local_score = best_score;

                for from in 0..NUM_STATS {
                    if best_stats[from] < mins[from].saturating_add(step) {
                        continue;
                    }
                    for to in 0..NUM_STATS {
                        if from == to {
                            continue;
                        }
                        if best_stats[to].saturating_add(step) > maxs[to] {
                            continue;
                        }
                        let mut cand = best_stats;
                        cand[from] -= step;
                        cand[to] += step;
                        let sc = eval(cand, &mut evals);
                        if sc > local_score + 1e-12 {
                            if random_per_eval {
                                // Paired verification on a fresh shared seed to suppress single-seed noise.
                                let vseed = mix_seed(
                                    eval_seed,
                                    (evals as u64).wrapping_add(0x517C_C1B7_2722_0A95),
                                );
                                let cand_v = eval_with_seed(cand, vseed, &mut evals);
                                let inc_v = eval_with_seed(local_best, vseed, &mut evals);
                                if cand_v > inc_v + 1e-12 {
                                    local_score = cand_v;
                                    local_best = cand;
                                    improved = true;
                                }
                            } else {
                                local_score = sc;
                                local_best = cand;
                                improved = true;
                            }
                        }
                    }
                }

                if improved {
                    best_stats = local_best;
                    best_score = local_score;
                    cycle_improved = true;
                }
            }
        }
        if !cycle_improved {
            break;
        }
    }

    let improvement_pct = if baseline_score < -1e8 {
        if best_score >= -1e8 {
            100.0
        } else {
            0.0
        }
    } else if baseline_score.abs() > 1e-12 {
        100.0 * (best_score - baseline_score) / baseline_score.abs()
    } else if best_score > 0.0 {
        100.0
    } else {
        0.0
    };

    OptResult {
        target,
        phase_reached,
        evaluations: evals,
        best_stats,
        baseline_score,
        best_score,
        improvement_pct,
    }
}
