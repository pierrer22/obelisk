(() => {
  'use strict';

  const PATH_ORDER = [
    0, 1, 2, 3, 4, 5,
    11, 10, 9, 8, 7, 6,
    12, 13, 14, 15, 16, 17,
    23, 22, 21, 20, 19, 18,
  ];

  const RARITY_COLORS = [
    '#8b6f4e', // 0 Dirt
    '#94a3b8', // 1 Common
    '#4ade80', // 2 Rare
    '#c084fc', // 3 Epic
    '#f5b841', // 4 Legendary
    '#f87171', // 5 Mythic
    '#34d399', // 6 Divine
  ];

  const RARITY_BG_DARK = [
    '#2a2219',
    '#1e2633',
    '#122c20',
    '#261838',
    '#2f2410',
    '#33161a',
    '#0e2f26',
  ];

  const RARITY_BG_LIGHT = [
    '#e8ddd0',
    '#e2e8f0',
    '#dcfce7',
    '#f3e8ff',
    '#fef3c7',
    '#fee2e2',
    '#d1fae5',
  ];

  const RARITY_SHORT = ['DRT', 'COM', 'RAR', 'EPC', 'LEG', 'MYT', 'DIV'];

  const EVENT_FLOOR_START = 0;
  const EVENT_MELEE_HIT = 1;
  const EVENT_QUAKE_HIT = 2;
  const EVENT_CROSSHAIR_HIT = 3;
  const EVENT_BLOCK_KILL = 4;
  const EVENT_SKILL_CAST = 5;
  const EVENT_RUN_END = 6;

  // Keep reference to active playback controller so re-renders stop old RAF loops cleanly.
  let activeController = null;

  function stopActivePlayback() {
    if (activeController && typeof activeController.destroy === 'function') {
      activeController.destroy();
    }
    activeController = null;
  }

  function isLightTheme() {
    return (
      typeof document !== 'undefined' &&
      document.documentElement &&
      document.documentElement.getAttribute('data-theme') === 'light'
    );
  }

  function prefersReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function fmtDmg(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return '0';
    if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
    if (n >= 1e4) return `${(n / 1e3).toFixed(1)}k`;
    if (n >= 100) return String(Math.round(n));
    return n.toFixed(0);
  }

  function fmtPct(frac) {
    const n = Number(frac);
    if (!Number.isFinite(n) || n <= 0) return '0%';
    if (n < 0.01) return `${(n * 100).toFixed(1)}%`;
    return `${(n * 100).toFixed(1)}%`;
  }

  function makeEl(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'className') node.className = v;
      else if (k === 'textContent') node.textContent = v;
      else if (k === 'style') node.setAttribute('style', v);
      else if (k.startsWith('on') && typeof v === 'function') {
        node.addEventListener(k.slice(2).toLowerCase(), v);
      } else if (v === true) {
        node.setAttribute(k, '');
      } else {
        node.setAttribute(k, String(v));
      }
    }
    const list = Array.isArray(children) ? children : [children];
    for (const c of list) {
      if (c === null || c === undefined || c === false) continue;
      if (typeof c === 'string' || typeof c === 'number') {
        node.appendChild(document.createTextNode(String(c)));
      } else {
        node.appendChild(c);
      }
    }
    return node;
  }

  function renderBreakdownCharts(simRes) {
    if (!simRes || !simRes.telemetry) return null;
    const t = simRes.telemetry;
    const meleeDmg = Math.max(0, Number(t.meleeDmg) || 0);
    const quakeDmg = Math.max(0, Number(t.quakeDmg) || 0);
    const crossDmg = Math.max(0, Number(t.crosshairDmg) || 0);
    const totalDmg = meleeDmg + quakeDmg + crossDmg;

    const dmgSplitEl =
      totalDmg > 0
        ? makeEl('div', { className: 'arch-viz-chart-card' }, [
            makeEl('div', { className: 'arch-viz-chart-head' }, [
              makeEl('span', { textContent: 'Damage Source Split' }),
              makeEl('span', { className: 'arch-viz-chart-sub', textContent: `${fmtDmg(totalDmg)} avg/run` }),
            ]),
            makeEl('div', { className: 'arch-viz-stack-bar' }, [
              meleeDmg > 0
                ? makeEl('div', {
                    className: 'arch-viz-seg is-melee',
                    style: `width:${(meleeDmg / totalDmg) * 100}%`,
                    title: `Melee: ${fmtPct(meleeDmg / totalDmg)}`,
                  })
                : null,
              quakeDmg > 0
                ? makeEl('div', {
                    className: 'arch-viz-seg is-quake',
                    style: `width:${(quakeDmg / totalDmg) * 100}%`,
                    title: `Quake AoE: ${fmtPct(quakeDmg / totalDmg)}`,
                  })
                : null,
              crossDmg > 0
                ? makeEl('div', {
                    className: 'arch-viz-seg is-cross',
                    style: `width:${(crossDmg / totalDmg) * 100}%`,
                    title: `Crosshair: ${fmtPct(crossDmg / totalDmg)}`,
                  })
                : null,
            ]),
            makeEl('div', { className: 'arch-viz-legend' }, [
              makeEl('span', { className: 'arch-viz-legend-item' }, [
                makeEl('span', { className: 'arch-viz-dot is-melee' }),
                `Melee ${fmtPct(meleeDmg / totalDmg)}`,
              ]),
              makeEl('span', { className: 'arch-viz-legend-item' }, [
                makeEl('span', { className: 'arch-viz-dot is-quake' }),
                `Quake ${fmtPct(quakeDmg / totalDmg)}`,
              ]),
              makeEl('span', { className: 'arch-viz-legend-item' }, [
                makeEl('span', { className: 'arch-viz-dot is-cross' }),
                `Crosshair ${fmtPct(crossDmg / totalDmg)}`,
              ]),
            ]),
          ])
        : null;

    const buildCritRow = (label, arr) => {
      if (!Array.isArray(arr)) return null;
      const tot = arr.reduce((a, b) => a + Math.max(0, Number(b) || 0), 0);
      if (tot <= 0) return null;
      const classes = ['is-norm', 'is-crit', 'is-super', 'is-ultra'];
      const names = ['Normal', 'Crit', 'Super', 'Ultra'];
      return makeEl('div', { className: 'arch-viz-crit-row' }, [
        makeEl('div', { className: 'arch-viz-crit-label', textContent: `${label} (${tot.toFixed(1)} hits)` }),
        makeEl(
          'div',
          { className: 'arch-viz-stack-bar is-thin' },
          arr.map((v, i) =>
            v > 0
              ? makeEl('div', {
                  className: `arch-viz-seg ${classes[i]}`,
                  style: `width:${(v / tot) * 100}%`,
                  title: `${names[i]}: ${fmtPct(v / tot)}`,
                })
              : null
          )
        ),
      ]);
    };

    const critMelee = buildCritRow('Melee', simRes.meleeHitCounts);
    const critQuake = buildCritRow('Quake AoE', simRes.quakeHitCounts);
    const critEl =
      critMelee || critQuake
        ? makeEl('div', { className: 'arch-viz-chart-card' }, [
            makeEl('div', { className: 'arch-viz-chart-head' }, [
              makeEl('span', { textContent: 'Crit Tier Breakdown' }),
            ]),
            critMelee,
            critQuake,
            makeEl('div', { className: 'arch-viz-legend' }, [
              makeEl('span', { className: 'arch-viz-legend-item' }, [makeEl('span', { className: 'arch-viz-dot is-norm' }), 'Normal']),
              makeEl('span', { className: 'arch-viz-legend-item' }, [makeEl('span', { className: 'arch-viz-dot is-crit' }), 'Crit']),
              makeEl('span', { className: 'arch-viz-legend-item' }, [makeEl('span', { className: 'arch-viz-dot is-super' }), 'Super']),
              makeEl('span', { className: 'arch-viz-legend-item' }, [makeEl('span', { className: 'arch-viz-dot is-ultra' }), 'Ultra']),
            ]),
          ])
        : null;

    const hf = simRes.highestFloor;
    const fMin = Number(simRes.highestFloorMin);
    const fMax = Number(simRes.highestFloorMax);
    const span = Math.max(1, fMax - fMin);
    const pos = (v) => `${Math.max(0, Math.min(100, ((Number(v) - fMin) / span) * 100))}%`;
    const ciLeft = Math.max(fMin, hf.mean - hf.ci95Half);
    const ciRight = Math.min(fMax, hf.mean + hf.ci95Half);
    const floorDistEl =
      hf && Number.isFinite(fMin) && Number.isFinite(fMax)
        ? makeEl('div', { className: 'arch-viz-chart-card' }, [
            makeEl('div', { className: 'arch-viz-chart-head' }, [
              makeEl('span', { textContent: 'Floor Distribution' }),
              makeEl('span', { className: 'arch-viz-chart-sub', textContent: `min ${fMin} · p50 ${Math.round(hf.p50)} · max ${fMax}` }),
            ]),
            makeEl('div', { className: 'arch-viz-range-track' }, [
              makeEl('div', {
                className: 'arch-viz-range-iqr',
                style: `left:${pos(hf.p10)};width:${Math.max(2, ((hf.p90 - hf.p10) / span) * 100)}%`,
                title: `p10–p90: ${Math.round(hf.p10)}–${Math.round(hf.p90)}`,
              }),
              makeEl('div', {
                className: 'arch-viz-range-ci',
                style: `left:${pos(ciLeft)};width:${Math.max(1.5, ((ciRight - ciLeft) / span) * 100)}%`,
                title: `95% CI: ${hf.mean.toFixed(2)} ± ${hf.ci95Half.toFixed(2)}`,
              }),
              makeEl('div', {
                className: 'arch-viz-range-p50',
                style: `left:${pos(hf.p50)}`,
                title: `p50: ${Math.round(hf.p50)}`,
              }),
            ]),
            makeEl('div', { className: 'arch-viz-range-labels' }, [
              makeEl('span', { textContent: `min ${fMin}` }),
              makeEl('span', { textContent: `p10 ${Math.round(hf.p10)}` }),
              makeEl('span', { textContent: `mean ${hf.mean.toFixed(1)}` }),
              makeEl('span', { textContent: `p90 ${Math.round(hf.p90)}` }),
              makeEl('span', { textContent: `max ${fMax}` }),
            ]),
          ])
        : null;

    if (!dmgSplitEl && !critEl && !floorDistEl) return null;
    return makeEl('div', { className: 'arch-viz-charts-grid' }, [dmgSplitEl, critEl, floorDistEl]);
  }

  function createPlaybackPanel({ trace, simRes, onRequestTrace, isOpenCheck }) {
    stopActivePlayback();

    const reduced = prefersReducedMotion();
    let currentTrace = trace || null;
    let eventIdx = 0;
    let playing = false;
    let speed = 2;
    let rafId = null;
    let lastFrameMs = 0;
    let eventAccum = 0;

    // Live simulation visual state
    let floorIdx = 0;
    let floorNum = 1;
    let hpRatios = new Float32Array(24).fill(1);
    let alive = new Uint8Array(24).fill(1);
    let staminaRatio = 1;
    let kills = 0;
    let curTimeSec = 0;
    let activeSlot = -1;
    let buffs = { enrage: false, flurry: false, quake: false };
    let pulseSlot = -1;
    let pulseTimer = 0;
    let goldFlashTimer = 0;
    let popups = [];
    let particles = [];
    let rings = [];

    const canvas = makeEl('canvas', { className: 'arch-viz-canvas' });
    const hudFloor = makeEl('span', { className: 'arch-viz-hud-pill', textContent: 'Floor —' });
    const hudTime = makeEl('span', { className: 'arch-viz-hud-pill', textContent: '0.0s' });
    const hudKills = makeEl('span', { className: 'arch-viz-hud-pill', textContent: '0 kills' });
    const buffEnr = makeEl('span', { className: 'arch-viz-buff is-enr', textContent: 'Enrage' });
    const buffFlu = makeEl('span', { className: 'arch-viz-buff is-flu', textContent: 'Flurry' });
    const buffQke = makeEl('span', { className: 'arch-viz-buff is-qke', textContent: 'Quake' });
    const staFill = makeEl('div', { className: 'arch-viz-sta-fill', style: 'width:100%' });
    const staText = makeEl('span', { className: 'arch-viz-sta-text', textContent: '100%' });
    const playBtn = makeEl('button', {
      type: 'button',
      className: 'btn btn-sm arch-sim-btn-run',
      textContent: '▶ Watch Run',
    });
    const replayBtn = makeEl('button', {
      type: 'button',
      className: 'btn btn-secondary btn-sm',
      textContent: '↺ Replay',
    });
    const scrubber = makeEl('input', {
      type: 'range',
      className: 'arch-viz-scrubber',
      min: '0',
      max: currentTrace && currentTrace.eventCount > 0 ? String(currentTrace.eventCount - 1) : '0',
      value: '0',
      ariaLabel: 'Simulation replay timeline',
    });
    const statusNote = makeEl('span', {
      className: 'arch-viz-status-note',
      textContent: currentTrace
        ? `${currentTrace.floorCount} floors · ${currentTrace.eventCount} events${currentTrace.truncated ? ' (truncated)' : ''}`
        : 'Click Watch Run to trace & animate a live simulated run',
    });

    const speedBtns = [1, 2, 4, 8].map((sp) => {
      const b = makeEl('button', {
        type: 'button',
        className: `mode-pill arch-viz-speed-btn ${speed === sp ? 'is-active' : ''}`.trim(),
        textContent: `${sp}×`,
        onClick: () => {
          speed = sp;
          for (const item of speedBtns) {
            item.btn.classList.toggle('is-active', item.sp === sp);
          }
        },
      });
      return { sp, btn: b };
    });

    function slotToRect(slot, width, height) {
      const pad = 10;
      const gap = 5;
      const cols = 6;
      const rows = 4;
      const cw = (width - pad * 2 - gap * (cols - 1)) / cols;
      const ch = (height - pad * 2 - gap * (rows - 1)) / rows;
      const r = Math.floor(slot / cols);
      const c = slot % cols;
      return {
        x: pad + c * (cw + gap),
        y: pad + r * (ch + gap),
        w: cw,
        h: ch,
      };
    }

    function resetSimState() {
      eventIdx = 0;
      eventAccum = 0;
      floorIdx = 0;
      floorNum = currentTrace && currentTrace.floors[0] ? currentTrace.floors[0].floorNum : 1;
      hpRatios.fill(1);
      alive.fill(1);
      staminaRatio = 1;
      kills = 0;
      curTimeSec = 0;
      activeSlot = -1;
      buffs = { enrage: false, flurry: false, quake: false };
      pulseSlot = -1;
      pulseTimer = 0;
      goldFlashTimer = 0;
      popups = [];
      particles = [];
      rings = [];
      if (currentTrace && currentTrace.floors[0]) {
        const fl = currentTrace.floors[0];
        for (let s = 0; s < 24; s += 1) {
          alive[s] = fl.rarities[s] === 255 ? 0 : 1;
          hpRatios[s] = alive[s] ? 1 : 0;
        }
      }
      scrubber.value = '0';
      updateHud();
    }

    function applyEvent(ev, spawnEffects) {
      if (!ev || !currentTrace) return;
      curTimeSec = ev.timeSec;
      staminaRatio = Math.max(0, Math.min(1, ev.staminaRatio));
      buffs.enrage = Boolean(ev.flags & 8);
      buffs.flurry = Boolean(ev.flags & 16);
      buffs.quake = Boolean(ev.flags & 32);

      if (ev.kind === EVENT_FLOOR_START) {
        floorIdx = ev.floorIdx;
        floorNum = ev.floor;
        const fl = currentTrace.floors[floorIdx];
        if (fl) {
          for (let s = 0; s < 24; s += 1) {
            alive[s] = fl.rarities[s] === 255 ? 0 : 1;
            hpRatios[s] = alive[s] ? 1 : 0;
          }
        }
        activeSlot = PATH_ORDER[0];
        return;
      }

      if (ev.kind === EVENT_RUN_END) {
        floorNum = ev.floor || floorNum;
        return;
      }

      const slot = ev.slot;
      const validSlot = slot >= 0 && slot < 24;
      const isCrit = Boolean(ev.flags & 1);
      const isSuper = Boolean(ev.flags & 2);
      const isUltra = Boolean(ev.flags & 4);
      const isGoldCross = Boolean(ev.flags & 128);

      const rectWidth = canvas.clientWidth || 360;
      const rectHeight = canvas.clientHeight || 220;

      if (ev.kind === EVENT_MELEE_HIT && validSlot) {
        activeSlot = slot;
        hpRatios[slot] = Math.max(0, Math.min(1, ev.hpRatio));
        pulseSlot = slot;
        pulseTimer = 0.16;
        if (spawnEffects && !reduced) {
          const r = slotToRect(slot, rectWidth, rectHeight);
          const color = isUltra ? '#38bdf8' : isSuper ? '#f5b841' : isCrit ? '#f87171' : '#f1f5f9';
          const tag = isUltra ? 'ULTRA ' : isSuper ? 'SUPER ' : isCrit ? 'CRIT ' : '';
          popups.push({
            x: r.x + r.w * 0.5,
            y: r.y + r.h * 0.3,
            text: `${tag}${fmtDmg(ev.value)}`,
            color,
            life: 0.72,
            maxLife: 0.72,
            big: isCrit || isSuper || isUltra,
          });
        }
      } else if (ev.kind === EVENT_QUAKE_HIT && validSlot) {
        hpRatios[slot] = Math.max(0, Math.min(1, ev.hpRatio));
        if (spawnEffects && !reduced) {
          const r = slotToRect(slot, rectWidth, rectHeight);
          rings.push({
            x: r.x + r.w * 0.5,
            y: r.y + r.h * 0.5,
            radius: 6,
            maxRadius: Math.max(r.w, r.h) * 1.15,
            life: 0.42,
            maxLife: 0.42,
          });
        }
      } else if (ev.kind === EVENT_CROSSHAIR_HIT && validSlot) {
        hpRatios[slot] = Math.max(0, Math.min(1, ev.hpRatio));
        if (isGoldCross) goldFlashTimer = 0.45;
        if (spawnEffects && !reduced) {
          const r = slotToRect(slot, rectWidth, rectHeight);
          popups.push({
            x: r.x + r.w * 0.5,
            y: r.y + r.h * 0.25,
            text: `${isGoldCross ? 'GOLD ⊕ ' : '⊕ '}${fmtDmg(ev.value)}`,
            color: isGoldCross ? '#f5b841' : '#34d399',
            life: 0.85,
            maxLife: 0.85,
            big: true,
          });
        }
      } else if (ev.kind === EVENT_BLOCK_KILL && validSlot) {
        alive[slot] = 0;
        hpRatios[slot] = 0;
        kills += 1;
        if (spawnEffects && !reduced) {
          const r = slotToRect(slot, rectWidth, rectHeight);
          const col = RARITY_COLORS[ev.rarity] || '#94a3b8';
          for (let i = 0; i < 6; i += 1) {
            const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
            const spd = 28 + Math.random() * 44;
            particles.push({
              x: r.x + r.w * 0.5,
              y: r.y + r.h * 0.5,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 12,
              size: 3 + Math.random() * 2,
              color: col,
              life: 0.45,
              maxLife: 0.45,
            });
          }
        }
      } else if (ev.kind === EVENT_SKILL_CAST && spawnEffects && !reduced) {
        const sName = ev.value === 1 ? 'ENRAGE!' : ev.value === 2 ? 'FLURRY!' : 'QUAKE!';
        const sCol = ev.value === 1 ? '#f87171' : ev.value === 2 ? '#38bdf8' : '#f5b841';
        popups.push({
          x: rectWidth * 0.5,
          y: 22,
          text: sName,
          color: sCol,
          life: 0.9,
          maxLife: 0.9,
          big: true,
        });
      }
    }

    function seekTo(targetIdx) {
      if (!currentTrace || currentTrace.eventCount === 0) return;
      const clamped = Math.max(0, Math.min(currentTrace.eventCount - 1, targetIdx));
      resetSimState();
      for (let i = 0; i <= clamped; i += 1) {
        applyEvent(currentTrace.events[i], false);
      }
      eventIdx = clamped + 1;
      scrubber.value = String(clamped);
      updateHud();
      draw();
    }

    function updateHud() {
      const fl = currentTrace && currentTrace.floors[floorIdx];
      const tag = fl && fl.isBoss ? ' 👑' : fl && fl.gleaming ? ' ✨' : '';
      hudFloor.textContent = `Floor ${floorNum}${tag}`;
      hudTime.textContent = `${curTimeSec.toFixed(1)}s`;
      hudKills.textContent = `${kills} kills`;
      buffEnr.classList.toggle('is-on', buffs.enrage);
      buffFlu.classList.toggle('is-on', buffs.flurry);
      buffQke.classList.toggle('is-on', buffs.quake);
      const pct = Math.round(staminaRatio * 100);
      staFill.style.width = `${pct}%`;
      staText.textContent = `${pct}%`;
    }

    function draw() {
      const cssW = canvas.clientWidth || 360;
      const cssH = canvas.clientHeight || 220;
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.save();
      ctx.scale(dpr, dpr);

      const light = isLightTheme();
      ctx.fillStyle = light ? '#f8fafc' : '#0c111a';
      ctx.fillRect(0, 0, cssW, cssH);

      const fl = currentTrace && currentTrace.floors[floorIdx];

      // Subtle snake connector line
      ctx.beginPath();
      for (let i = 0; i < PATH_ORDER.length; i += 1) {
        const r = slotToRect(PATH_ORDER[i], cssW, cssH);
        const cx = r.x + r.w * 0.5;
        const cy = r.y + r.h * 0.5;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.strokeStyle = light ? 'rgba(15,23,42,0.1)' : 'rgba(148,163,184,0.16)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw 24 grid blocks
      for (let slot = 0; slot < 24; slot += 1) {
        const r = slotToRect(slot, cssW, cssH);
        const rar = fl ? fl.rarities[slot] : 1;
        const modMask = fl ? fl.modMasks[slot] : 0;
        const isAlive = alive[slot] === 1 && rar !== 255;

        if (!isAlive) {
          ctx.fillStyle = light ? 'rgba(15,23,42,0.035)' : 'rgba(148,163,184,0.04)';
          ctx.fillRect(r.x, r.y, r.w, r.h);
          continue;
        }

        const scalePulse = slot === pulseSlot && pulseTimer > 0 ? 1 - (pulseTimer / 0.16) * 0.09 : 1;
        const dx = (r.w * (1 - scalePulse)) / 2;
        const dy = (r.h * (1 - scalePulse)) / 2;
        const bx = r.x + dx;
        const by = r.y + dy;
        const bw = r.w - dx * 2;
        const bh = r.h - dy * 2;

        const bgArr = light ? RARITY_BG_LIGHT : RARITY_BG_DARK;
        ctx.fillStyle = bgArr[rar] || bgArr[1];
        ctx.fillRect(bx, by, bw, bh);

        ctx.strokeStyle =
          slot === activeSlot
            ? '#38bdf8'
            : fl && fl.gleaming
            ? '#f5b841'
            : RARITY_COLORS[rar] || '#94a3b8';
        ctx.lineWidth = slot === activeSlot ? 2 : 1;
        ctx.strokeRect(bx + 0.5, by + 0.5, bw - 1, bh - 1);

        // Rarity label + block tier (T1..T4)
        const tier = fl && Array.isArray(fl.tiers) ? fl.tiers[slot] : 0;
        ctx.fillStyle = light ? '#0f172a' : '#e2e8f0';
        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(RARITY_SHORT[rar] || 'BLK', bx + bw * 0.5, by + bh * (tier > 0 ? 0.36 : 0.46));

        if (tier > 0) {
          ctx.fillStyle = light ? 'rgba(15,23,42,0.68)' : 'rgba(226,232,240,0.72)';
          ctx.font = '700 8.5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`T${tier}`, bx + bw * 0.5, by + bh * 0.64);
        }

        // Modifier corner dot
        if (modMask > 0) {
          const mCol =
            modMask & 1 ? '#38bdf8' : modMask & 2 ? '#f5b841' : modMask & 4 ? '#34d399' : '#c084fc';
          ctx.fillStyle = mCol;
          ctx.beginPath();
          ctx.arc(bx + bw - 6, by + 6, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        // HP bar
        const hp = Math.max(0, Math.min(1, hpRatios[slot]));
        const barH = 4;
        ctx.fillStyle = light ? 'rgba(15,23,42,0.16)' : 'rgba(0,0,0,0.45)';
        ctx.fillRect(bx + 2, by + bh - barH - 2, bw - 4, barH);
        ctx.fillStyle = hp > 0.5 ? '#34d399' : hp > 0.25 ? '#f59e0b' : '#f87171';
        ctx.fillRect(bx + 2, by + bh - barH - 2, (bw - 4) * hp, barH);
      }

      // Quake rings
      for (const ring of rings) {
        const a = Math.max(0, ring.life / ring.maxLife);
        ctx.strokeStyle = `rgba(245, 184, 65, ${a * 0.85})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Particles
      for (const p of particles) {
        const a = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      }
      ctx.globalAlpha = 1;

      // Floating damage popups
      for (const pop of popups) {
        const a = Math.max(0, pop.life / pop.maxLife);
        ctx.globalAlpha = a;
        ctx.font = `${pop.big ? '700 11px' : '600 9.5px'} "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
      }
      ctx.globalAlpha = 1;

      // Gold crosshair flash border
      if (goldFlashTimer > 0) {
        ctx.strokeStyle = `rgba(245, 184, 65, ${(goldFlashTimer / 0.45) * 0.7})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 2, cssW - 4, cssH - 4);
      }

      // Empty trace prompt
      if (!currentTrace || currentTrace.eventCount === 0) {
        ctx.fillStyle = light ? 'rgba(248,250,252,0.72)' : 'rgba(9,12,17,0.62)';
        ctx.fillRect(0, 0, cssW, cssH);
        ctx.fillStyle = light ? '#0f172a' : '#f1f5f9';
        ctx.font = '600 12px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Press ▶ Watch Run to animate a real WASM trace', cssW / 2, cssH / 2);
      }

      ctx.restore();
    }

    function stepFrame(nowMs) {
      if (!playing) return;
      if (typeof isOpenCheck === 'function' && !isOpenCheck()) {
        pause();
        return;
      }
      if (!canvas.isConnected) {
        destroy();
        return;
      }
      const dt = Math.min(0.08, Math.max(0, (nowMs - lastFrameMs) / 1000));
      lastFrameMs = nowMs;

      // Advance simulation events
      if (currentTrace && eventIdx < currentTrace.eventCount) {
        eventAccum += dt * 10 * speed;
        while (eventAccum >= 1 && eventIdx < currentTrace.eventCount) {
          applyEvent(currentTrace.events[eventIdx], true);
          eventIdx += 1;
          eventAccum -= 1;
        }
        scrubber.value = String(Math.max(0, eventIdx - 1));
        updateHud();
      } else if (currentTrace && eventIdx >= currentTrace.eventCount) {
        playing = false;
        playBtn.textContent = '▶ Watch Run';
      }

      // Update FX
      if (pulseTimer > 0) pulseTimer = Math.max(0, pulseTimer - dt);
      if (goldFlashTimer > 0) goldFlashTimer = Math.max(0, goldFlashTimer - dt);
      for (const pop of popups) {
        pop.y -= 26 * dt;
        pop.life -= dt;
      }
      popups = popups.filter((p) => p.life > 0);
      for (const pt of particles) {
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        pt.vy += 90 * dt;
        pt.life -= dt;
      }
      particles = particles.filter((p) => p.life > 0);
      for (const ring of rings) {
        ring.radius += (ring.maxRadius - ring.radius) * Math.min(1, dt * 10);
        ring.life -= dt;
      }
      rings = rings.filter((r) => r.life > 0);

      draw();
      if (playing) {
        rafId = requestAnimationFrame(stepFrame);
      }
    }

    function play() {
      if (!currentTrace || currentTrace.eventCount === 0) {
        if (typeof onRequestTrace === 'function') {
          const loaded = onRequestTrace();
          if (loaded && loaded.eventCount > 0) {
            currentTrace = loaded;
            scrubber.max = String(currentTrace.eventCount - 1);
            statusNote.textContent = `${currentTrace.floorCount} floors · ${currentTrace.eventCount} events${currentTrace.truncated ? ' (truncated)' : ''}`;
            resetSimState();
          } else {
            return;
          }
        } else {
          return;
        }
      }
      if (eventIdx >= currentTrace.eventCount) {
        resetSimState();
      }
      playing = true;
      playBtn.textContent = '⏸ Pause';
      lastFrameMs = performance.now();
      rafId = requestAnimationFrame(stepFrame);
    }

    function pause() {
      playing = false;
      playBtn.textContent = '▶ Watch Run';
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function destroy() {
      pause();
    }

    playBtn.addEventListener('click', () => {
      if (playing) pause();
      else play();
    });

    replayBtn.addEventListener('click', () => {
      if (!currentTrace) {
        play();
        return;
      }
      resetSimState();
      play();
    });

    scrubber.addEventListener('input', (ev) => {
      pause();
      seekTo(Number(ev.target.value) || 0);
    });

    resetSimState();
    setTimeout(draw, 0);

    const controller = { play, pause, destroy };
    activeController = controller;

    const chartsEl = renderBreakdownCharts(simRes);

    return makeEl('div', { className: 'arch-viz-wrap' }, [
      makeEl('div', { className: 'arch-viz-head' }, [
        makeEl('span', { className: 'arch-viz-title', textContent: '🎬 Live Simulation Playback' }),
        statusNote,
      ]),
      makeEl('div', { className: 'arch-viz-hud' }, [
        hudFloor,
        hudTime,
        hudKills,
        makeEl('div', { className: 'arch-viz-buffs' }, [buffEnr, buffFlu, buffQke]),
      ]),
      makeEl('div', { className: 'arch-viz-sta-bar' }, [
        staFill,
        staText,
      ]),
      canvas,
      makeEl('div', { className: 'arch-viz-controls' }, [
        playBtn,
        replayBtn,
        makeEl(
          'div',
          { className: 'arch-viz-speeds' },
          speedBtns.map((x) => x.btn)
        ),
      ]),
      scrubber,
      chartsEl,
    ]);
  }

  const api = {
    PATH_ORDER,
    RARITY_COLORS,
    createPlaybackPanel,
    renderBreakdownCharts,
    stopActivePlayback,
  };

  if (typeof window !== 'undefined') window.IOM_ARCH_VIZ = api;
  if (typeof globalThis !== 'undefined') globalThis.IOM_ARCH_VIZ = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
