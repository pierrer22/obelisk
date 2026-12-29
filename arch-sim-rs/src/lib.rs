//! Zero-dependency Rust/WASM Archaeology Simulator & Optimizer.
//!
//! Exports a fixed-size C-ABI binary buffer interface (zero JSON/serde bloat)
//! with ALL 28 external bonus rows included and negative external levels clamped.

pub mod combat;
pub mod constants;
pub mod floor;
pub mod optimizer;
pub mod player;
pub mod rng;
pub mod trace;

use combat::{run_monte_carlo, MonteCarloResult, StatSummary};
use constants::*;
use optimizer::optimize_stats;
use player::{compute_derived_stats, PlayerInput};
use trace::{run_trace, ArchTraceOutput};

pub const SCHEMA_VERSION: u8 = 1;
pub const ARCH_VERSION: u32 = 0x0001_0000; // v1.0.0

#[repr(C)]
#[derive(Clone, Copy)]
pub struct ArchStateInput {
    pub schema_version: u8,
    pub asc1_unlocked: u8,
    pub asc2_unlocked: u8,
    pub afk_auto_tap: u8,
    pub gm_quirks_enabled: u8,
    pub fixed_skill_tick_order: u8,
    pub opt_target: u8,
    pub opt_runs_per_eval: u8,
    pub arch_level: u32,
    pub current_max_floor: u32,
    pub hades_idol_level: u32,
    pub total_infernal_cards: u32,
    pub starting_speed_pool: u32,
    pub runs: u32,
    pub arch_ability_infernal_bonus: f64,
    pub atk_spd: f64,
    pub crosshair_interval: f64,
    pub seed: u64,
    pub max_floor_cap: u32,
    pub max_iterations: u32,
    pub pre_asc1_geoduck_cap_bps: u32,
    pub opt_total_points: u32,
    pub base_stats: [u32; NUM_STATS],
    pub opt_min_stats: [u32; NUM_STATS],
    pub opt_max_stats: [u32; NUM_STATS],
    pub upgrade_levels: [u32; NUM_UPGRADES],
    pub external_levels: [i32; NUM_EXTERNALS],
    pub cards: [u32; NUM_BLOCKS],
    pub sim_flags: u32, // bit0=hold_quake_full_floor, bit1=opt_random_seed_per_eval, bit2=card_ev_unowned_only, bit3=opt_require_pos_speed_delta
    pub frag_weights: [f64; NUM_RARITIES],
}

impl ArchStateInput {
    pub const fn zeroed() -> Self {
        Self {
            schema_version: SCHEMA_VERSION,
            asc1_unlocked: 0,
            asc2_unlocked: 0,
            afk_auto_tap: 1,
            gm_quirks_enabled: 1,
            fixed_skill_tick_order: 1,
            opt_target: 0,
            opt_runs_per_eval: 0,
            arch_level: 1,
            current_max_floor: 1,
            hades_idol_level: 0,
            total_infernal_cards: 0,
            starting_speed_pool: 0,
            runs: 0,
            arch_ability_infernal_bonus: 0.0,
            atk_spd: DEFAULT_ATK_SPD,
            crosshair_interval: DEFAULT_CROSSHAIR_INTERVAL,
            seed: 42,
            max_floor_cap: 0,
            max_iterations: 0,
            pre_asc1_geoduck_cap_bps: 0,
            opt_total_points: 0,
            base_stats: [0; NUM_STATS],
            opt_min_stats: [0; NUM_STATS],
            opt_max_stats: [0; NUM_STATS],
            upgrade_levels: [0; NUM_UPGRADES],
            external_levels: [0; NUM_EXTERNALS],
            cards: [0; NUM_BLOCKS],
            sim_flags: 0,
            frag_weights: [0.0; NUM_RARITIES],
        }
    }

    pub fn to_player_input(&self) -> PlayerInput {
        let mut ext = [0u32; NUM_EXTERNALS];
        for i in 0..NUM_EXTERNALS {
            ext[i] = self.external_levels[i].max(0) as u32;
        }
        let geoduck_cap = if self.pre_asc1_geoduck_cap_bps > 0 {
            (self.pre_asc1_geoduck_cap_bps as f64) / 10_000.0
        } else {
            (DEFAULT_PRE_ASC1_GEODUCK_CAP_BPS as f64) / 10_000.0
        };
        PlayerInput {
            asc1_unlocked: self.asc1_unlocked != 0,
            asc2_unlocked: self.asc2_unlocked != 0,
            arch_level: self.arch_level,
            current_max_floor: self.current_max_floor,
            hades_idol_level: self.hades_idol_level,
            total_infernal_cards: self.total_infernal_cards,
            starting_speed_pool: self.starting_speed_pool,
            arch_ability_infernal_bonus: self.arch_ability_infernal_bonus,
            atk_spd: if self.atk_spd > 0.0 { self.atk_spd } else { DEFAULT_ATK_SPD },
            crosshair_interval: if self.crosshair_interval > 0.0 {
                self.crosshair_interval
            } else {
                DEFAULT_CROSSHAIR_INTERVAL
            },
            afk_auto_tap: self.afk_auto_tap != 0,
            gm_quirks_enabled: self.gm_quirks_enabled != 0,
            fixed_skill_tick_order: self.fixed_skill_tick_order != 0,
            hold_quake_full_floor: (self.sim_flags & 1) != 0,
            opt_random_seed_per_eval: (self.sim_flags & 2) != 0,
            card_ev_unowned_only: (self.sim_flags & 4) != 0,
            opt_require_pos_speed_delta: (self.sim_flags & 8) != 0,
            pre_asc1_geoduck_cap: geoduck_cap,
            base_stats: self.base_stats,
            upgrade_levels: self.upgrade_levels,
            external_levels: ext,
            cards: self.cards,
        }
    }
}

#[repr(C)]
#[derive(Clone, Copy)]
pub struct AbiStatSummary {
    pub mean: f64,
    pub stddev: f64,
    pub ci95_half: f64,
    pub p10: f64,
    pub p50: f64,
    pub p90: f64,
}

impl AbiStatSummary {
    pub const fn zeroed() -> Self {
        Self { mean: 0.0, stddev: 0.0, ci95_half: 0.0, p10: 0.0, p50: 0.0, p90: 0.0 }
    }
    pub fn from_sim(s: StatSummary) -> Self {
        Self {
            mean: s.mean,
            stddev: s.stddev,
            ci95_half: s.ci95_half,
            p10: s.p10,
            p50: s.p50,
            p90: s.p90,
        }
    }
}

#[repr(C)]
#[derive(Clone, Copy)]
pub struct ArchSimOutput {
    pub schema_version: u8,
    pub flags: u8, // bit0=hit_floor_cap, bit1=hit_iter_cap, bit2=stats_only
    pub reserved: [u8; 2],
    pub runs_completed: u32,
    pub highest_floor_max: u32,
    pub highest_floor_min: u32,
    pub stats: [f64; 36],
    pub highest_floor: AbiStatSummary,
    pub xp_per_min: AbiStatSummary,
    pub blocks_per_min: AbiStatSummary,
    pub run_time_sec: AbiStatSummary,
    pub speed_pool_delta_per_min: AbiStatSummary,
    pub stamina_waste_pct: AbiStatSummary,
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

impl ArchSimOutput {
    pub const fn zeroed() -> Self {
        Self {
            schema_version: SCHEMA_VERSION,
            flags: 0,
            reserved: [0; 2],
            runs_completed: 0,
            highest_floor_max: 0,
            highest_floor_min: 0,
            stats: [0.0; 36],
            highest_floor: AbiStatSummary::zeroed(),
            xp_per_min: AbiStatSummary::zeroed(),
            blocks_per_min: AbiStatSummary::zeroed(),
            run_time_sec: AbiStatSummary::zeroed(),
            speed_pool_delta_per_min: AbiStatSummary::zeroed(),
            stamina_waste_pct: AbiStatSummary::zeroed(),
            frag_per_min_mean: [0.0; NUM_RARITIES],
            frag_per_min_p50: [0.0; NUM_RARITIES],
            card_base_ev_per_min: 0.0,
            card_poly_ev_per_min: 0.0,
            card_inf_ev_per_min: 0.0,
            telemetry_mean: [0.0; 12],
            melee_hit_counts_mean: [0.0; 4],
            quake_hit_counts_mean: [0.0; 4],
            div_tier_kills_mean: [0.0; 4],
            div_tier_frags_mean: [0.0; 4],
            specific_blocks_mined_mean: [0.0; NUM_BLOCKS],
            specific_blocks_frags_mean: [0.0; NUM_BLOCKS],
        }
    }

    pub fn fill_from_mc(&mut self, mc: &MonteCarloResult) {
        self.schema_version = SCHEMA_VERSION;
        let mut flags = 0u8;
        if mc.any_hit_floor_cap { flags |= 1; }
        if mc.any_hit_iter_cap { flags |= 2; }
        self.flags = flags;
        self.reserved = [0; 2];
        self.runs_completed = mc.runs_completed;
        self.highest_floor_max = mc.highest_floor_max;
        self.highest_floor_min = mc.highest_floor_min;
        self.stats = mc.stats.to_array();
        self.highest_floor = AbiStatSummary::from_sim(mc.highest_floor);
        self.xp_per_min = AbiStatSummary::from_sim(mc.xp_per_min);
        self.blocks_per_min = AbiStatSummary::from_sim(mc.blocks_per_min);
        self.run_time_sec = AbiStatSummary::from_sim(mc.run_time_sec);
        self.speed_pool_delta_per_min = AbiStatSummary::from_sim(mc.speed_pool_delta_per_min);
        self.stamina_waste_pct = AbiStatSummary::from_sim(mc.stamina_waste_pct);
        self.frag_per_min_mean = mc.frag_per_min_mean;
        self.frag_per_min_p50 = mc.frag_per_min_p50;
        self.card_base_ev_per_min = mc.card_base_ev_per_min;
        self.card_poly_ev_per_min = mc.card_poly_ev_per_min;
        self.card_inf_ev_per_min = mc.card_inf_ev_per_min;
        self.telemetry_mean = mc.telemetry_mean;
        self.melee_hit_counts_mean = mc.melee_hit_counts_mean;
        self.quake_hit_counts_mean = mc.quake_hit_counts_mean;
        self.div_tier_kills_mean = mc.div_tier_kills_mean;
        self.div_tier_frags_mean = mc.div_tier_frags_mean;
        self.specific_blocks_mined_mean = mc.specific_blocks_mined_mean;
        self.specific_blocks_frags_mean = mc.specific_blocks_frags_mean;
    }
}

#[repr(C)]
#[derive(Clone, Copy)]
pub struct ArchOptOutput {
    pub schema_version: u8,
    pub target: u8,
    pub phase_reached: u8,
    pub reserved: u8,
    pub evaluations: u32,
    pub best_stats: [u32; NUM_STATS],
    pub reserved2: u32,
    pub baseline_score: f64,
    pub best_score: f64,
    pub improvement_pct: f64,
}

impl ArchOptOutput {
    pub const fn zeroed() -> Self {
        Self {
            schema_version: SCHEMA_VERSION,
            target: 0,
            phase_reached: 0,
            reserved: 0,
            evaluations: 0,
            best_stats: [0; NUM_STATS],
            reserved2: 0,
            baseline_score: 0.0,
            best_score: 0.0,
            improvement_pct: 0.0,
        }
    }
}

// Compile-time ABI layout verification matching our posted JS spec.
const _: () = {
    assert!(core::mem::size_of::<ArchStateInput>() == 672);
    assert!(core::mem::size_of::<ArchSimOutput>() == 1400);
    assert!(core::mem::size_of::<ArchOptOutput>() == 64);
};

static mut STATE_BUF: ArchStateInput = ArchStateInput::zeroed();
static mut OUT_BUF: ArchSimOutput = ArchSimOutput::zeroed();
static mut OPT_OUT_BUF: ArchOptOutput = ArchOptOutput::zeroed();
static mut TRACE_BUF: ArchTraceOutput = ArchTraceOutput::zeroed();

#[no_mangle]
pub extern "C" fn arch_trace_ptr() -> *const u8 {
    core::ptr::addr_of!(TRACE_BUF) as *const u8
}

#[no_mangle]
pub extern "C" fn arch_trace_len() -> usize {
    core::mem::size_of::<ArchTraceOutput>()
}

#[no_mangle]
pub extern "C" fn arch_trace_run() -> u32 {
    unsafe {
        let state = *core::ptr::addr_of!(STATE_BUF);
        if state.schema_version != SCHEMA_VERSION {
            return 1;
        }
        let p = state.to_player_input();
        run_trace(
            &p,
            state.seed,
            state.max_floor_cap,
            state.max_iterations,
            &mut *core::ptr::addr_of_mut!(TRACE_BUF),
        );
        0
    }
}

#[no_mangle]
pub extern "C" fn arch_version() -> u32 {
    ARCH_VERSION
}

#[no_mangle]
pub extern "C" fn arch_state_ptr() -> *mut u8 {
    core::ptr::addr_of_mut!(STATE_BUF) as *mut u8
}

#[no_mangle]
pub extern "C" fn arch_state_len() -> usize {
    core::mem::size_of::<ArchStateInput>()
}

#[no_mangle]
pub extern "C" fn arch_out_ptr() -> *const u8 {
    core::ptr::addr_of!(OUT_BUF) as *const u8
}

#[no_mangle]
pub extern "C" fn arch_out_len() -> usize {
    core::mem::size_of::<ArchSimOutput>()
}

#[no_mangle]
pub extern "C" fn arch_opt_out_ptr() -> *const u8 {
    core::ptr::addr_of!(OPT_OUT_BUF) as *const u8
}

#[no_mangle]
pub extern "C" fn arch_opt_out_len() -> usize {
    core::mem::size_of::<ArchOptOutput>()
}

#[no_mangle]
pub extern "C" fn arch_calc_stats() -> u32 {
    unsafe {
        let state = *core::ptr::addr_of!(STATE_BUF);
        if state.schema_version != SCHEMA_VERSION {
            return 1;
        }
        let p = state.to_player_input();
        let derived = compute_derived_stats(&p);
        let mut out = ArchSimOutput::zeroed();
        out.schema_version = SCHEMA_VERSION;
        out.flags = 4; // stats_only
        out.stats = derived.to_array();
        *core::ptr::addr_of_mut!(OUT_BUF) = out;
        0
    }
}

#[no_mangle]
pub extern "C" fn arch_run_sim() -> u32 {
    unsafe {
        let state = *core::ptr::addr_of!(STATE_BUF);
        if state.schema_version != SCHEMA_VERSION {
            return 1;
        }
        let p = state.to_player_input();
        let mc = run_monte_carlo(&p, state.runs, state.seed, state.max_floor_cap, state.max_iterations);
        let mut out = ArchSimOutput::zeroed();
        out.fill_from_mc(&mc);
        *core::ptr::addr_of_mut!(OUT_BUF) = out;
        0
    }
}

#[no_mangle]
pub extern "C" fn arch_optimize_stats() -> u32 {
    unsafe {
        let state = *core::ptr::addr_of!(STATE_BUF);
        if state.schema_version != SCHEMA_VERSION {
            return 1;
        }
        let p = state.to_player_input();
        let opt = optimize_stats(
            &p,
            state.opt_target,
            state.opt_runs_per_eval as u32,
            state.seed,
            state.max_floor_cap,
            state.max_iterations,
            state.opt_total_points,
            state.opt_min_stats,
            state.opt_max_stats,
            state.frag_weights,
        );
        let mut opt_out = ArchOptOutput::zeroed();
        opt_out.schema_version = SCHEMA_VERSION;
        opt_out.target = opt.target;
        opt_out.phase_reached = opt.phase_reached;
        opt_out.evaluations = opt.evaluations;
        opt_out.best_stats = opt.best_stats;
        opt_out.baseline_score = opt.baseline_score;
        opt_out.best_score = opt.best_score;
        opt_out.improvement_pct = opt.improvement_pct;
        *core::ptr::addr_of_mut!(OPT_OUT_BUF) = opt_out;

        // Also run a full Monte Carlo sim of the best_stats so UI gets CIs immediately.
        // When opt_random_seed_per_eval is set, use an independent confirmation seed to avoid selection bias.
        let final_seed = if p.opt_random_seed_per_eval {
            optimizer::mix_seed(state.seed, 0xCAFE_BABE_DEAD_BEEFu64)
        } else {
            state.seed
        };
        let mut best_p = p;
        best_p.base_stats = opt.best_stats;
        let mc = run_monte_carlo(
            &best_p,
            state.runs,
            final_seed,
            state.max_floor_cap,
            state.max_iterations,
        );
        let mut sim_out = ArchSimOutput::zeroed();
        sim_out.fill_from_mc(&mc);
        *core::ptr::addr_of_mut!(OUT_BUF) = sim_out;
        0
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::combat::run_single_simulation;
    use crate::floor::floor_scalars;
    use crate::rng::Rng;

    fn sample_late_game_input() -> PlayerInput {
        let mut p = PlayerInput::default();
        p.asc1_unlocked = true;
        p.asc2_unlocked = true;
        p.arch_level = 50;
        p.current_max_floor = 120;
        p.total_infernal_cards = 25;
        p.starting_speed_pool = 100;
        p.base_stats = [30, 30, 15, 15, 15, 5, 5];
        p.upgrade_levels[3] = 20;
        p.upgrade_levels[4] = 15;
        p.upgrade_levels[5] = 15;
        p.upgrade_levels[8] = 3; // Auto Enrage, Flurry, Quake
        p.upgrade_levels[9] = 25;
        p.upgrade_levels[10] = 25;
        p.upgrade_levels[13] = 25;
        p.upgrade_levels[14] = 20;
        p.upgrade_levels[15] = 20;
        p.upgrade_levels[20] = 25;
        p.upgrade_levels[21] = 20;
        p.upgrade_levels[22] = 10;
        p.upgrade_levels[31] = 10;
        p.upgrade_levels[32] = 5;
        p.upgrade_levels[37] = 20;
        p.upgrade_levels[39] = 20;
        p.upgrade_levels[48] = 5;
        // Infernal cards across tiers
        p.cards[BLK_RARE2] = 4;
        p.cards[BLK_LEG4] = 4;
        p.cards[BLK_EPIC3] = 4;
        p.cards[BLK_DIV1] = 4;
        p.cards[BLK_COM1] = 4;
        p
    }

    #[test]
    fn regression_all_external_rows_22_to_27_affect_stats() {
        let base = sample_late_game_input();
        let d0 = compute_derived_stats(&base);

        // Row 22: Lynx Star (+0.25%/lvl infernal mult)
        let mut p22 = base.clone();
        p22.external_levels[22] = 40;
        let d22 = compute_derived_stats(&p22);
        assert!(d22.infernal_multiplier > d0.infernal_multiplier * 1.09, "row 22 Lynx Star must boost infernal_multiplier");

        // Row 23 + 24: Kromak Statue + W4 Statues Gilded (+1%/statue)
        let mut p23_24 = base.clone();
        p23_24.external_levels[23] = 1;
        p23_24.external_levels[24] = 9;
        let d23_24 = compute_derived_stats(&p23_24);
        assert!(d23_24.infernal_multiplier > d0.infernal_multiplier * 1.08, "rows 23+24 Kromak/W4 must boost infernal_multiplier");

        // Row 23 = 0 with Row 24 = 9 must give no Kromak bonus
        let mut p24_only = base.clone();
        p24_only.external_levels[23] = 0;
        p24_only.external_levels[24] = 9;
        assert!((compute_derived_stats(&p24_only).infernal_multiplier - d0.infernal_multiplier).abs() < 1e-12);

        // Row 25: World Quest 22 (+2% infernal mult)
        let mut p25 = base.clone();
        p25.external_levels[25] = 1;
        let d25 = compute_derived_stats(&p25);
        assert!((d25.infernal_multiplier / d0.infernal_multiplier - 1.02).abs() < 1e-9, "row 25 WQ22 must multiply by 1.02");

        // Row 26: Divine Challenge 14 (+10% fragment gain)
        let mut p26 = base.clone();
        p26.external_levels[26] = 1;
        let d26 = compute_derived_stats(&p26);
        assert!(d26.frag_loot_gain_mult > d0.frag_loot_gain_mult * 1.09, "row 26 DC14 must boost frag_loot_gain_mult");

        // Row 27: Divine Challenge 17 (+5% infernal mult)
        let mut p27 = base.clone();
        p27.external_levels[27] = 1;
        let d27 = compute_derived_stats(&p27);
        assert!((d27.infernal_multiplier / d0.infernal_multiplier - 1.05).abs() < 1e-9, "row 27 DC17 must multiply by 1.05");
    }

    #[test]
    fn negative_external_levels_clamped_to_zero() {
        let mut state = ArchStateInput::zeroed();
        state.asc1_unlocked = 1;
        state.asc2_unlocked = 1;
        state.current_max_floor = 100;
        for i in 0..NUM_EXTERNALS {
            state.external_levels[i] = -5;
        }
        let p = state.to_player_input();
        assert!(p.external_levels.iter().all(|&v| v == 0));

        let mut zero_state = ArchStateInput::zeroed();
        zero_state.asc1_unlocked = 1;
        zero_state.asc2_unlocked = 1;
        zero_state.current_max_floor = 100;
        let d_neg = compute_derived_stats(&p);
        let d_zero = compute_derived_stats(&zero_state.to_player_input());
        assert_eq!(d_neg.to_array(), d_zero.to_array());
    }

    #[test]
    fn gm_quirks_toggle_floor_150_and_300_and_h32() {
        // Floor 150: quirks ON skips armor scaling (1.5 vs 2.25)
        let (hp_q, arm_q) = floor_scalars(150, true);
        let (hp_f, arm_f) = floor_scalars(150, false);
        assert_eq!(hp_q, hp_f);
        assert_eq!(arm_q, 1.5);
        assert_eq!(arm_f, 2.25);

        // Floor 300: quirks ON double-triggers HP (2x vs 1x); armor cancels the F150 skip (both 1.5^5).
        let (hp300_q, arm300_q) = floor_scalars(300, true);
        let (hp300_f, arm300_f) = floor_scalars(300, false);
        assert_eq!(hp300_q, hp300_f * 2.0);
        assert!((arm300_q - 1.5f64.powi(5)).abs() < 1e-9);
        assert!((arm300_f - 1.5f64.powi(5)).abs() < 1e-9);

        // Upgrade 32 cooldown quirk: affects Flurry/Quake when gm_quirks_enabled=true
        let mut p_q = sample_late_game_input();
        p_q.gm_quirks_enabled = true;
        let mut p_f = p_q.clone();
        p_f.gm_quirks_enabled = false;
        let d_q = compute_derived_stats(&p_q);
        let d_f = compute_derived_stats(&p_f);
        assert_eq!(d_q.enrage_cooldown, d_f.enrage_cooldown);
        assert!(d_q.flurry_cooldown < d_f.flurry_cooldown);
        assert!(d_q.quake_cooldown < d_f.quake_cooldown);
    }

    #[test]
    fn infinite_run_safety_cap_stops_run() {
        let mut p = sample_late_game_input();
        p.upgrade_levels[3] = 50;
        p.upgrade_levels[14] = 20;
        p.upgrade_levels[23] = 5;
        p.upgrade_levels[39] = 20;
        p.base_stats = [50, 50, 25, 25, 25, 10, 10];
        let stats = compute_derived_stats(&p);
        let mut rng = Rng::from_seed(123);
        let res = run_single_simulation(&p, &stats, 5, 50_000, &mut rng);
        assert!(res.hit_floor_cap || res.hit_iter_cap);
        assert!(res.highest_floor <= 5);
    }

    #[test]
    fn deterministic_seed_reproducibility() {
        let p = sample_late_game_input();
        let a = run_monte_carlo(&p, 25, 999_999, 1000, 2_000_000);
        let b = run_monte_carlo(&p, 25, 999_999, 1000, 2_000_000);
        assert_eq!(a.highest_floor.mean, b.highest_floor.mean);
        assert_eq!(a.xp_per_min.mean, b.xp_per_min.mean);
        assert_eq!(a.frag_per_min_mean, b.frag_per_min_mean);
    }

    #[test]
    fn optimizer_improves_over_bad_baseline() {
        let mut p = sample_late_game_input();
        // Deliberately bad baseline: dump points into Corr (reduces max stamina) & Int instead of Str/Agi
        p.base_stats = [2, 2, 2, 25, 2, 2, 10];
        let opt = optimize_stats(&p, 0, 12, 777, 1000, 500_000, 45, [0; 7], [0; 7], [0.0; NUM_RARITIES]);
        assert!(opt.best_score >= opt.baseline_score);
        assert!(opt.best_score > 0.0);
        assert_eq!(opt.best_stats.iter().sum::<u32>(), 45);
        assert!(opt.evaluations > 10);
    }

    #[test]
    fn crosshair_early_break_and_quake_separate_telemetry() {
        // Part 1: slow attacks + fast manual crosshair intervals -> crosshair kills break cleanly
        let mut p_ch = sample_late_game_input();
        p_ch.afk_auto_tap = false;
        p_ch.atk_spd = 0.2;
        p_ch.crosshair_interval = 0.5;
        let stats_ch = compute_derived_stats(&p_ch);
        let mut rng_ch = Rng::from_seed(42);
        let res_ch = run_single_simulation(&p_ch, &stats_ch, 30, 100_000, &mut rng_ch);
        assert!(res_ch.crosshair_damage > 0.0);
        assert!(res_ch.blocks_mined > 0);

        // Part 2: standard run with auto-Quake -> melee and Quake hit telemetry tracked separately
        let p = sample_late_game_input();
        let stats = compute_derived_stats(&p);
        let mut rng = Rng::from_seed(42);
        let res = run_single_simulation(&p, &stats, 30, 100_000, &mut rng);
        let melee_total: u32 = res.melee_hit_counts.iter().sum();
        let quake_total: u32 = res.quake_hit_counts.iter().sum();
        assert!(melee_total > 0);
        assert!(quake_total > 0, "Quake AoE hits should be tracked separately from melee");
    }

    #[test]
    fn pre_asc1_geoduck_cap_configurable() {
        let mut p = PlayerInput::default();
        p.asc1_unlocked = false;
        p.asc2_unlocked = false;
        p.external_levels[8] = 1000; // raw 2.50
        p.pre_asc1_geoduck_cap = 0.50;
        assert!((compute_derived_stats(&p).geoduck_bonus - 0.50).abs() < 1e-12);
        p.pre_asc1_geoduck_cap = 0.75;
        assert!((compute_derived_stats(&p).geoduck_bonus - 0.75).abs() < 1e-12);
    }

    #[test]
    fn card_level_above_4_treated_as_infernal() {
        let mut p4 = sample_late_game_input();
        p4.cards[BLK_RARE2] = 4;
        p4.cards[BLK_LEG4] = 4;
        p4.cards[BLK_DIV1] = 4;

        let mut p5 = p4.clone();
        p5.cards[BLK_RARE2] = 5;
        p5.cards[BLK_LEG4] = 5;
        p5.cards[BLK_DIV1] = 5;

        let d4 = compute_derived_stats(&p4);
        let d5 = compute_derived_stats(&p5);
        assert_eq!(d4.to_array(), d5.to_array());
    }

    #[test]
    fn weighted_fragments_objective_scoring_and_opt() {
        let mut mc = MonteCarloResult::default();
        mc.frag_per_min_mean = [0.0, 10.0, 5.0, 4.0, 2.0, 1.0, 0.5];
        let weights = [0.0, 0.0, 0.0, 0.15, 0.35, 1.0, 0.0];
        let expected = 4.0 * 0.15 + 2.0 * 0.35 + 1.0 * 1.0;
        let got = optimizer::score_result(&mc, 15, &weights);
        assert!((got - expected).abs() < 1e-12);

        // Zero weights and negative weights return 0.0 (no NaN)
        assert_eq!(optimizer::score_result(&mc, 15, &[0.0; NUM_RARITIES]), 0.0);
        assert_eq!(optimizer::score_result(&mc, 15, &[-1.0; NUM_RARITIES]), 0.0);

        // End-to-end optimizer run with opt_target = 15
        let mut p = sample_late_game_input();
        p.base_stats = [2, 2, 2, 25, 2, 2, 10];
        let opt = optimize_stats(&p, 15, 10, 42, 1000, 500_000, 45, [0; 7], [0; 7], weights);
        assert!(opt.best_score.is_finite());
        assert!(opt.best_score >= opt.baseline_score);
        assert_eq!(opt.best_stats.iter().sum::<u32>(), 45);
    }

    #[test]
    fn trace_run_populates_deterministic_events() {
        let p = sample_late_game_input();
        let mut t1 = Box::new(ArchTraceOutput::zeroed());
        let mut t2 = Box::new(ArchTraceOutput::zeroed());
        run_trace(&p, 12345, 200, 100_000, &mut t1);
        run_trace(&p, 12345, 200, 100_000, &mut t2);

        assert!(t1.floor_count > 0);
        assert!(t1.event_count > 0);
        assert_eq!(t1.floor_count, t2.floor_count);
        assert_eq!(t1.event_count, t2.event_count);
        assert_eq!(t1.final_floor, t2.final_floor);
        let mut saw_t1 = false;
        let mut saw_higher_tier = false;
        for f in 0..(t1.floor_count as usize) {
            let fl = &t1.floors[f];
            for s in 0..NUM_SLOTS {
                if fl.rarities[s] != 255 {
                    let tier0 = (fl.mod_masks[s] >> 4) & 0x03;
                    assert!(tier0 <= 3);
                    if fl.floor_num == 1 {
                        assert_eq!(tier0, 0, "Floor 1 blocks must be Tier 1 (tier0 == 0)");
                        saw_t1 = true;
                    } else if tier0 >= 1 {
                        saw_higher_tier = true;
                    }
                }
            }
        }
        assert!(saw_t1, "Expected at least one Tier 1 block on Floor 1");
        assert!(saw_higher_tier || t1.final_floor < 12, "Expected Tier 2+ block on floor >= 12");
        for i in 0..(t1.event_count as usize) {
            assert!(t1.events[i].slot < NUM_SLOTS as u8);
            assert_eq!(t1.events[i].kind, t2.events[i].kind);
            assert_eq!(t1.events[i].value, t2.events[i].value);
        }
    }

    #[test]
    fn hold_quake_only_casts_on_full_24_block_floors() {
        let mut p = sample_late_game_input();
        p.hold_quake_full_floor = true;
        let mut tr = Box::new(ArchTraceOutput::zeroed());
        run_trace(&p, 777, 200, 100_000, &mut tr);

        assert!(tr.floor_count > 0);
        let mut quake_casts = 0u32;
        for i in 0..(tr.event_count as usize) {
            let ev = &tr.events[i];
            if ev.kind == trace::EV_SKILL_CAST && (ev.value - 3.0).abs() < 0.01 {
                let fl = &tr.floors[ev.floor_idx as usize];
                let block_count = fl.rarities.iter().filter(|&&r| r != 255).count();
                assert_eq!(
                    block_count, NUM_SLOTS,
                    "Quake cast on floor {} with only {} blocks!",
                    ev.floor, block_count
                );
                quake_casts += 1;
            }
        }
        // Sanity check: boss floor 11 has 24 blocks, so if reached Quake casts at least once;
        // regardless, compare against hold=false which casts immediately on floor 1 (<24 blocks).
        let mut p_off = p.clone();
        p_off.hold_quake_full_floor = false;
        let mut tr_off = Box::new(ArchTraceOutput::zeroed());
        run_trace(&p_off, 777, 200, 100_000, &mut tr_off);
        let first_quake_off = (0..(tr_off.event_count as usize))
            .find(|&i| tr_off.events[i].kind == trace::EV_SKILL_CAST && (tr_off.events[i].value - 3.0).abs() < 0.01)
            .map(|i| tr_off.events[i].floor);
        assert_eq!(first_quake_off, Some(1));
        if tr.final_floor >= 11 {
            assert!(quake_casts > 0, "Expected Quake to fire on a 24-block floor once reached");
        }
    }

    #[test]
    fn random_seed_per_eval_optimizer_runs_cleanly_with_combined_flags() {
        let mut state = ArchStateInput::zeroed();
        state.asc1_unlocked = 1;
        state.asc2_unlocked = 1;
        state.arch_level = 50;
        state.current_max_floor = 120;
        state.starting_speed_pool = 100;
        state.base_stats = [10, 10, 10, 10, 10, 5, 5];
        state.upgrade_levels[3] = 20;
        state.upgrade_levels[8] = 3;
        state.upgrade_levels[9] = 25;
        state.sim_flags = 3; // bit0=hold_quake_full_floor + bit1=opt_random_seed_per_eval
        let p = state.to_player_input();
        assert!(p.hold_quake_full_floor);
        assert!(p.opt_random_seed_per_eval);

        let opt = optimize_stats(&p, 0, 16, 42, 1000, 500_000, 60, [0; 7], [0; 7], [0.0; NUM_RARITIES]);
        assert!(opt.best_score.is_finite());
        assert!(opt.baseline_score.is_finite());
        assert!(opt.best_score >= opt.baseline_score);
        assert_eq!(opt.best_stats.iter().sum::<u32>(), 60);
        // Distinct mixed seeds
        assert_ne!(optimizer::mix_seed(42, 1), optimizer::mix_seed(42, 2));
        assert_ne!(optimizer::mix_seed(42, 1), optimizer::mix_seed(43, 1));
    }

    #[test]
    fn card_ev_unowned_only_filters_by_card_level() {
        let mut p_all = sample_late_game_input();
        p_all.cards = [4; NUM_BLOCKS];
        p_all.card_ev_unowned_only = false;
        let r_all = run_monte_carlo(&p_all, 10, 42, 1000, 500_000);
        assert!(r_all.card_base_ev_per_min > 0.0);
        assert!(r_all.card_poly_ev_per_min > 0.0);
        assert!(r_all.card_inf_ev_per_min > 0.0);

        let mut p_unowned = p_all.clone();
        p_unowned.card_ev_unowned_only = true;
        let r_zero = run_monte_carlo(&p_unowned, 10, 42, 1000, 500_000);
        assert_eq!(r_zero.card_base_ev_per_min, 0.0);
        assert_eq!(r_zero.card_poly_ev_per_min, 0.0);
        assert_eq!(r_zero.card_inf_ev_per_min, 0.0);

        // Partial ownership: level 2 owns Base (<1 is false), still needs Poly (<3) and Infernal (<4).
        let mut p_mid = p_unowned.clone();
        p_mid.cards = [2; NUM_BLOCKS];
        let r_mid = run_monte_carlo(&p_mid, 10, 42, 1000, 500_000);
        assert_eq!(r_mid.card_base_ev_per_min, 0.0);
        assert!(r_mid.card_poly_ev_per_min > 0.0);
        assert!(r_mid.card_inf_ev_per_min > 0.0);

        // Check ABI flag bit 2 mapping
        let mut state = ArchStateInput::zeroed();
        state.sim_flags = 4;
        assert!(state.to_player_input().card_ev_unowned_only);
    }

    #[test]
    fn require_pos_speed_delta_constraint_penalizes_negative_deltas() {
        let mut feasible = MonteCarloResult::default();
        feasible.highest_floor.mean = 0.0;
        feasible.speed_pool_delta_per_min.mean = 0.0;

        let mut slightly_neg = MonteCarloResult::default();
        slightly_neg.highest_floor.mean = 100.0;
        slightly_neg.speed_pool_delta_per_min.mean = -1.5;

        let mut very_neg = MonteCarloResult::default();
        very_neg.highest_floor.mean = 200.0;
        very_neg.speed_pool_delta_per_min.mean = -10.0;

        let w = [0.0; NUM_RARITIES];
        let s_ok = optimizer::score_with_constraints(&feasible, 0, &w, true);
        let s_slight = optimizer::score_with_constraints(&slightly_neg, 0, &w, true);
        let s_very = optimizer::score_with_constraints(&very_neg, 0, &w, true);

        assert!(s_ok > s_slight, "feasible 0.0 must beat penalized negative speed delta");
        assert!(s_slight > s_very, "less-negative speed delta must beat more-negative");

        // Disabled -> returns raw score
        assert_eq!(optimizer::score_with_constraints(&very_neg, 0, &w, false), 200.0);

        // ABI bit 3 mapping
        let mut state = ArchStateInput::zeroed();
        state.sim_flags = 8;
        assert!(state.to_player_input().opt_require_pos_speed_delta);
    }
}
