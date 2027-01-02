(() => {
  'use strict';

  const STORAGE_KEY = 'iom_checklist_v1';
  const DEFAULT_ADVISOR_CARD_ORDER = [
    'gem',
    'construct',
    'skillTree',
    'obelisk',
    'bestFloor',
    'contracts',
    'challenges',
    'stargazing',
    'archaeology',
    'fishing',
    'drones-coal',
    'black-hole',
    'arcanist',
    'divine-relics',
    'events-gifts',
  ];
  const ADVISOR_CARD_META = {
    gem: { icon: '💎', label: 'Gem Spending' },
    construct: { icon: '🏗️', label: 'Construct' },
    skillTree: { icon: '🌳', label: 'Skill Tree' },
    obelisk: { icon: '⛏️', label: 'Obelisk Pickaxe Plan' },
    bestFloor: { icon: '🗺️', label: 'Best Floor to Farm' },
    contracts: { icon: '📜', label: 'Contract Loadout' },
    challenges: { icon: '🏆', label: 'Challenges' },
    stargazing: { icon: '🔭', label: 'Stargazing' },
    archaeology: { icon: '🏺', label: 'Archaeology' },
    fishing: { icon: '🎣', label: 'Fishing' },
    'drones-coal': { icon: '🤖', label: 'Drones & Coal' },
    'black-hole': { icon: '🕳️', label: 'Black Hole' },
    arcanist: { icon: '🔮', label: 'Arcanist' },
    'divine-relics': { icon: '✨', label: 'Divine Relics' },
    'events-gifts': { icon: '🎁', label: 'Events & Gifts' },
  };
  const DEFAULT_LOOTBUG_BUYS = {
    ore2x: true,
    bomb10x: true,
    gameSpeed2x: false,
    relicChest: false,
    itemChest: false,
    vein3x: false,
    cherryCharges: false,
    star2x: false,
    autoCatch: false,
    archSeconds: false,
    fishingTicks: false,
  };
  function normalizeLootbugBuys(raw, fallbackSpendLootbugs) {
    const out = {};
    const hasExplicit = raw && typeof raw === 'object';
    for (const key of Object.keys(DEFAULT_LOOTBUG_BUYS)) {
      if (hasExplicit) {
        out[key] = Boolean(raw[key]);
      } else if (fallbackSpendLootbugs === false) {
        out[key] = false;
      } else {
        out[key] = Boolean(DEFAULT_LOOTBUG_BUYS[key]);
      }
    }
    return out;
  }
  function normalizeDroneConfig(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const fueled = {};
    const grades = {};
    if (raw.fueled && typeof raw.fueled === 'object') {
      for (const [k, v] of Object.entries(raw.fueled)) {
        fueled[k] = Boolean(v);
      }
    }
    if (raw.grades && typeof raw.grades === 'object') {
      for (const [k, v] of Object.entries(raw.grades)) {
        const n = Number(v);
        if (Number.isFinite(n)) grades[k] = Math.max(0, Math.min(50, Math.floor(n)));
      }
    }
    return { fueled, grades };
  }
  function buildCurrentDroneConfigSnapshot(droneOptions) {
    const fueled = {};
    const grades = {};
    if (Array.isArray(droneOptions)) {
      for (const opt of droneOptions) {
        fueled[opt.key] = Boolean(opt.fueled);
        grades[opt.key] = Math.max(0, Math.min(50, Math.floor(Number(opt.grade) || 0)));
      }
    }
    return { fueled, grades };
  }
  const PRIORITY_ORDER = { critical: 0, high: 1, recommended: 2, optional: 3 };
  const PRIORITY_LABELS = {
    critical: 'Critical',
    high: 'High',
    recommended: 'Recommended',
    optional: 'Optional',
  };

  const state = {
    data: null,
    catalog: null,
    checkedSet: new Set(),
    obeliskLevel: 0,
    theme: 'dark',
    activeTab: 'advisor',
    exportStats: null,
    manualState: {
      ownedGems: {},
      ownedGemsAtImport: {},
      ownedSkills: {},
      ownedArchUpgrades: {},
      levelOverrides: {},
    },
    starOptMode: 'balanced',
    obeliskItemMode: 'all',
    obeliskTargetFights: 1,
    obeliskIncludeGems: true,
    obeliskPolyCards: null,
    skillPointsOwned: 0,
    platStrat: {
      tinOwnedQ: 0,
      currentGems: 0,
      claimingMode: 'typical',
      tinCardTier: 'poly',
      bopCardTier: 'gilded',
      spendLootbugs: true,
      lootbugBuys: { ...DEFAULT_LOOTBUG_BUYS },
      droneConfig: null,
      cherryTarget: 'auto',
      polyBombCards: { gem: false, cherry: false, battery: false, d20: false },
    },
    floorFarm: {
      mode: 'ore',
      targetOre: 'Tin',
      targetVein: 'Volcano Vein',
      showW4Floors: false,
      vmMorphAll: 10,
      vmMakeGold: 10,
    },
    contractOpt: {
      points: null,
      build: 'vein_star',
      showAll: false,
    },

    // Ephemeral UI state
    advisorCardOrder: DEFAULT_ADVISOR_CARD_ORDER.slice(),
    phaseDrawerUserToggled: false,
    manualInputsOpen: true,
    advisorDetailsOpen: {},
    advisorDetailsScroll: {},
    archBuildAscension: 'auto',
    archBuildGoal: 'all',
    archUpgradeFilter: 'All Frags',
    archShowAllLevels: false,
    archShowDoneLevels: false,
    archSimCfg: null,
    archSimResult: null,
    archSimOptResult: null,
    archSimOptRunning: false,
    archSimOptStopRequested: false,
    archSimOptStatus: '',
    archSimOptProgress: 0,
    archSimSimpleProgress: 0,
    archSimNextRunning: false,
    archSimNextStatus: '',
    archSimNextProgress: 0,
    archSimTrace: null,
    archSimStatus: 'idle',
    archSimError: null,
    archSimExtActiveOnly: false,
    archSimExtShowUnused: false,
    archSimIntActiveOnly: false,
    archSimIntShowLocked: false,
    archSimIntHideMaxed: false,
    archSimOpenDrawers: (() => {
      const defaults = {
        main: false,
        assumptions: false,
        externals: false,
        internals: false,
        cards: false,
      };
      try {
        const raw = localStorage.getItem('iom_arch_sim_drawers_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            for (const k of Object.keys(defaults)) {
              defaults[k] = Boolean(parsed[k]);
            }
          }
        }
      } catch {
        // Ignore storage errors (private mode / quota)
      }
      return defaults;
    })(),
    skillTreeSearch: '',
    skillTreeFilter: 'all',
    expandedPhases: new Set(),
    expandedItems: new Set(),
    expandedGuides: new Set(),
    filters: {
      search: '',
      category: 'all',
      priority: 'all',
      hideCompleted: false,
      currentPhaseOnly: false,
    },
    guideFilters: {
      search: '',
      category: 'all',
    },
  };

  let toastTimer = null;
  let draggingCardId = null;
  let dragAllowedCardId = null;

  function getAdvisorColumnCount() {
    if (typeof window !== 'undefined' && window.innerWidth >= 1440) return 3;
    return 2;
  }
  let lastAdvisorColCount = getAdvisorColumnCount();
  let advisorResizeTimer = null;

  function normalizeAdvisorCardOrder(raw) {
    const out = [];
    if (Array.isArray(raw)) {
      for (const id of raw) {
        if (typeof id === 'string' && DEFAULT_ADVISOR_CARD_ORDER.includes(id) && !out.includes(id)) {
          out.push(id);
        }
      }
    }
    for (const id of DEFAULT_ADVISOR_CARD_ORDER) {
      if (!out.includes(id)) out.push(id);
    }
    return out;
  }

  function isDefaultAdvisorCardOrder(order) {
    const norm = normalizeAdvisorCardOrder(order);
    return norm.length === DEFAULT_ADVISOR_CARD_ORDER.length && norm.every((id, i) => id === DEFAULT_ADVISOR_CARD_ORDER[i]);
  }

  function moveAdvisorCard(cardId, delta) {
    const order = normalizeAdvisorCardOrder(state.advisorCardOrder);
    const idx = order.indexOf(cardId);
    if (idx === -1) return;
    const nextIdx = Math.max(0, Math.min(order.length - 1, idx + delta));
    if (nextIdx === idx) return;
    order.splice(idx, 1);
    order.splice(nextIdx, 0, cardId);
    state.advisorCardOrder = order;
    saveState();
    renderAdvisorTab(computeAdvisorRecs());
    const moved = $(`advisor-card-${cardId}`);
    if (moved) {
      moved.classList.add('is-highlighted');
      setTimeout(() => moved.classList.remove('is-highlighted'), 700);
    }
  }

  function reorderAdvisorCard(sourceId, targetId, placeAfter) {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const order = normalizeAdvisorCardOrder(state.advisorCardOrder);
    const srcIdx = order.indexOf(sourceId);
    if (srcIdx === -1) return;
    order.splice(srcIdx, 1);
    const targetIdx = order.indexOf(targetId);
    if (targetIdx === -1) return;
    const insertIdx = placeAfter ? targetIdx + 1 : targetIdx;
    order.splice(insertIdx, 0, sourceId);
    state.advisorCardOrder = order;
    saveState();
    renderAdvisorTab(computeAdvisorRecs());
  }

  function resetAdvisorCardOrder() {
    state.advisorCardOrder = DEFAULT_ADVISOR_CARD_ORDER.slice();
    saveState();
    renderAdvisorTab(computeAdvisorRecs());
    showToast('Card order reset to default.');
  }

  function clearCardDragClasses() {
    const grid = $('advisor-grid');
    if (!grid) return;
    grid.querySelectorAll('.advisor-card').forEach((c) => {
      c.classList.remove('is-dragging', 'is-drop-before', 'is-drop-after');
      c.removeAttribute('draggable');
    });
  }

  function decorateReorderableCard(cardEl, cardId, index, total) {
    cardEl.dataset.cardId = cardId;
    cardEl.style.order = String(index);

    const header = cardEl.querySelector('.advisor-card-header');
    if (!header) return;

    const titleEl = header.querySelector('.advisor-card-title');
    const otherChildren = Array.from(header.children).filter((ch) => ch !== titleEl);

    header.replaceChildren();
    if (titleEl) {
      const handle = el('span', {
        className: 'card-drag-handle',
        title: 'Drag to reorder card',
        'aria-hidden': 'true',
        textContent: '⋮⋮',
      });
      header.appendChild(el('div', { className: 'card-title-group' }, [handle, titleEl]));
    }

    const cardLabel = (ADVISOR_CARD_META[cardId] && ADVISOR_CARD_META[cardId].label) || '';
    const moveUpLabel = cardLabel ? `Move ${cardLabel} card up` : 'Move card up';
    const moveDownLabel = cardLabel ? `Move ${cardLabel} card down` : 'Move card down';

    const orderControls = el('div', { className: 'card-order-controls' }, [
      el('button', {
        type: 'button',
        className: 'card-order-btn',
        title: moveUpLabel,
        'aria-label': moveUpLabel,
        textContent: '↑',
        disabled: index === 0,
        onClick: (e) => {
          e.preventDefault();
          e.stopPropagation();
          moveAdvisorCard(cardId, -1);
        },
      }),
      el('button', {
        type: 'button',
        className: 'card-order-btn',
        title: moveDownLabel,
        'aria-label': moveDownLabel,
        textContent: '↓',
        disabled: index === total - 1,
        onClick: (e) => {
          e.preventDefault();
          e.stopPropagation();
          moveAdvisorCard(cardId, 1);
        },
      }),
    ]);

    header.appendChild(el('div', { className: 'card-header-right' }, [...otherChildren, orderControls]));

    const allowDrag = (e) => {
      if (e.target.closest('button, input, select, a, label')) {
        dragAllowedCardId = null;
        cardEl.removeAttribute('draggable');
        return;
      }
      dragAllowedCardId = cardId;
      cardEl.setAttribute('draggable', 'true');
    };
    const clearAllow = () => {
      if (!draggingCardId) {
        dragAllowedCardId = null;
        cardEl.removeAttribute('draggable');
      }
    };

    header.addEventListener('pointerdown', allowDrag);
    header.addEventListener('mousedown', allowDrag);
    header.addEventListener('pointerup', clearAllow);
    header.addEventListener('mouseup', clearAllow);

    cardEl.addEventListener('dragstart', (e) => {
      if (dragAllowedCardId !== cardId) {
        e.preventDefault();
        return;
      }
      draggingCardId = cardId;
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', cardId);
      }
      cardEl.classList.add('is-dragging');
    });

    cardEl.addEventListener('dragend', () => {
      draggingCardId = null;
      dragAllowedCardId = null;
      clearCardDragClasses();
    });

    cardEl.addEventListener('dragover', (e) => {
      if (!draggingCardId || draggingCardId === cardId) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      const rect = cardEl.getBoundingClientRect();
      const placeAfter = e.clientY > rect.top + rect.height / 2;
      const grid = $('advisor-grid');
      if (grid) {
        grid.querySelectorAll('.advisor-card').forEach((other) => {
          if (other !== cardEl) other.classList.remove('is-drop-before', 'is-drop-after');
        });
      }
      cardEl.classList.toggle('is-drop-after', placeAfter);
      cardEl.classList.toggle('is-drop-before', !placeAfter);
    });

    cardEl.addEventListener('dragleave', (e) => {
      if (!cardEl.contains(e.relatedTarget)) {
        cardEl.classList.remove('is-drop-before', 'is-drop-after');
      }
    });

    cardEl.addEventListener('drop', (e) => {
      if (!draggingCardId || draggingCardId === cardId) return;
      e.preventDefault();
      const rect = cardEl.getBoundingClientRect();
      const placeAfter = e.clientY > rect.top + rect.height / 2;
      const src = draggingCardId;
      draggingCardId = null;
      dragAllowedCardId = null;
      clearCardDragClasses();
      if (src && src !== cardId) {
        reorderAdvisorCard(src, cardId, placeAfter);
      }
    });
  }

  // ---------- DOM Helpers ----------
  function $(id) {
    return document.getElementById(id);
  }

  function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, val] of Object.entries(props)) {
      if (val === null || val === undefined || val === false) continue;
      if (key === 'className') {
        node.className = val;
      } else if (key === 'textContent') {
        node.textContent = val;
      } else if (key === 'dataset') {
        for (const [dk, dv] of Object.entries(val)) {
          node.dataset[dk] = dv;
        }
      } else if (key.startsWith('on') && typeof val === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (val === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(val));
      }
    }
    if (tag === 'input' && props.type === 'number' && !props.inputmode && !props.inputMode) {
      const stepStr = props.step !== undefined && props.step !== null ? String(props.step) : '';
      const isDecimal = stepStr === 'any' || stepStr.includes('.');
      node.setAttribute('inputmode', isDecimal ? 'decimal' : 'numeric');
      if (!isDecimal && !props.pattern) {
        node.setAttribute('pattern', '[0-9]*');
      }
    }
    const list = Array.isArray(children) ? children : [children];
    for (const child of list) {
      if (child === null || child === undefined || child === false) continue;
      if (typeof child === 'string' || typeof child === 'number') {
        node.appendChild(document.createTextNode(String(child)));
      } else {
        node.appendChild(child);
      }
    }
    if (tag === 'select' && props.value !== undefined && props.value !== null) {
      node.value = String(props.value);
    }
    return node;
  }

  let undoSnapshot = null;

  function captureUndoSnapshot() {
    try {
      undoSnapshot = JSON.stringify({
        manualState: state.manualState,
        skillPointsOwned: state.skillPointsOwned,
        checkedIds: Array.from(state.checkedSet),
      });
    } catch (e) {
      undoSnapshot = null;
    }
  }

  function performUndo() {
    if (!undoSnapshot) return;
    try {
      const snap = JSON.parse(undoSnapshot);
      state.manualState = snap.manualState;
      state.skillPointsOwned = snap.skillPointsOwned;
      state.checkedSet = new Set(snap.checkedIds || []);
    } catch (e) {
      return;
    }
    undoSnapshot = null;
    saveState();
    renderAll();
    showToast('Undone');
  }

  function showToast(message, canUndo) {
    const toast = $('toast');
    if (!toast) return;
    toast.textContent = '';
    const msg = document.createElement('span');
    msg.textContent = message;
    toast.appendChild(msg);
    const withUndo = Boolean(canUndo && undoSnapshot);
    if (withUndo) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo-btn';
      btn.textContent = 'Undo';
      btn.addEventListener('click', () => {
        performUndo();
      });
      toast.appendChild(btn);
    }
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.hidden = true;
    }, withUndo ? 8000 : 2600);
  }

  async function copyCodeToClipboard(code) {
    if (!code) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(code);
        showToast(`Copied code: ${code}`);
        return;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(`Copied code: ${code}`);
    } catch {
      showToast(`Code: ${code}`);
    }
  }

  // ---------- Persistence ----------
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.checkedIds)) {
        state.checkedSet = new Set(parsed.checkedIds.filter((x) => typeof x === 'string'));
      }
      if (typeof parsed.obeliskLevel === 'number' && Number.isFinite(parsed.obeliskLevel)) {
        state.obeliskLevel = Math.max(0, Math.floor(parsed.obeliskLevel));
      }
      if (parsed.theme === 'light' || parsed.theme === 'dark') {
        state.theme = parsed.theme;
      }
      if (
        parsed.activeTab === 'advisor' ||
        parsed.activeTab === 'checklist' ||
        parsed.activeTab === 'guides' ||
        parsed.activeTab === 'archsim'
      ) {
        state.activeTab = parsed.activeTab;
      }
      if (parsed.exportStats && typeof parsed.exportStats === 'object') {
        state.exportStats = parsed.exportStats;
      }
      if (parsed.manualState && typeof parsed.manualState === 'object') {
        state.manualState = {
          ownedGems: { ...(parsed.manualState.ownedGems || {}) },
          ownedGemsAtImport: { ...(parsed.manualState.ownedGemsAtImport || {}) },
          ownedSkills: { ...(parsed.manualState.ownedSkills || {}) },
          ownedArchUpgrades: { ...(parsed.manualState.ownedArchUpgrades || {}) },
          levelOverrides: parsed.manualState.levelOverrides && typeof parsed.manualState.levelOverrides === 'object'
            ? JSON.parse(JSON.stringify(parsed.manualState.levelOverrides))
            : {},
        };
      }
      if (
        parsed.starOptMode === 'balanced' ||
        parsed.starOptMode === 'gem_income' ||
        parsed.starOptMode === 'star_economy' ||
        parsed.starOptMode === 'fastest_level'
      ) {
        state.starOptMode = parsed.starOptMode;
      }
      if (
        parsed.obeliskItemMode === 'none' ||
        parsed.obeliskItemMode === 'basic' ||
        parsed.obeliskItemMode === 'all'
      ) {
        state.obeliskItemMode = parsed.obeliskItemMode;
      }
      if (parsed.obeliskTargetFights === 1 || parsed.obeliskTargetFights === 3) {
        state.obeliskTargetFights = parsed.obeliskTargetFights;
      }
      if (typeof parsed.obeliskIncludeGems === 'boolean') {
        state.obeliskIncludeGems = parsed.obeliskIncludeGems;
      }
      if (parsed.obeliskPolyCards !== null && parsed.obeliskPolyCards !== undefined && Number.isFinite(Number(parsed.obeliskPolyCards))) {
        state.obeliskPolyCards = Math.max(0, Math.floor(Number(parsed.obeliskPolyCards)));
      }
      if (Number.isFinite(Number(parsed.skillPointsOwned))) {
        state.skillPointsOwned = Math.max(0, Math.floor(Number(parsed.skillPointsOwned)));
      }
      if (Array.isArray(parsed.advisorCardOrder)) {
        state.advisorCardOrder = normalizeAdvisorCardOrder(parsed.advisorCardOrder);
      }
      if (parsed.floorFarm && typeof parsed.floorFarm === 'object') {
        state.floorFarm = {
          mode: parsed.floorFarm.mode === 'vein' ? 'vein' : 'ore',
          targetOre: typeof parsed.floorFarm.targetOre === 'string' ? parsed.floorFarm.targetOre : 'Tin',
          targetVein: typeof parsed.floorFarm.targetVein === 'string' ? parsed.floorFarm.targetVein : 'Volcano Vein',
          showW4Floors: Boolean(parsed.floorFarm.showW4Floors),
          vmMorphAll: Number.isFinite(Number(parsed.floorFarm.vmMorphAll)) ? Math.max(0, Math.min(100, Number(parsed.floorFarm.vmMorphAll))) : 10,
          vmMakeGold: Number.isFinite(Number(parsed.floorFarm.vmMakeGold)) ? Math.max(0, Math.min(100, Number(parsed.floorFarm.vmMakeGold))) : 10,
        };
      }
      if (parsed.contractOpt && typeof parsed.contractOpt === 'object') {
        const validBuilds = ['vein_star', 'ore_bar', 'obelisk', 'gem_bomb', 'balanced'];
        const rawPts = parsed.contractOpt.points;
        state.contractOpt = {
          points: (rawPts !== null && rawPts !== undefined && rawPts !== '' && Number.isFinite(Number(rawPts)) && Number(rawPts) >= 0) ? Math.floor(Number(rawPts)) : null,
          build: validBuilds.includes(parsed.contractOpt.build) ? parsed.contractOpt.build : 'vein_star',
          showAll: Boolean(parsed.contractOpt.showAll),
        };
      }
      if (parsed.platStrat && typeof parsed.platStrat === 'object') {
        state.platStrat = {
          tinOwnedQ:
            parsed.platStrat.tinOwnedQ !== undefined
              ? Math.max(0, Number(parsed.platStrat.tinOwnedQ) || 0)
              : Math.max(0, Math.round((10 - (Number(parsed.platStrat.tinRemainingQ ?? 10) || 0)) * 1000) / 1000),
          currentGems: Math.max(0, Number(parsed.platStrat.currentGems ?? 0) || 0),
          claimingMode:
            parsed.platStrat.claimingMode === 'casual' || parsed.platStrat.claimingMode === 'active247'
              ? parsed.platStrat.claimingMode
              : 'typical',
          tinCardTier:
            parsed.platStrat.tinCardTier === 'gilded' || parsed.platStrat.tinCardTier === 'base'
              ? parsed.platStrat.tinCardTier
              : 'poly',
          bopCardTier:
            parsed.platStrat.bopCardTier === 'poly' || parsed.platStrat.bopCardTier === 'standard'
              ? parsed.platStrat.bopCardTier
              : 'gilded',
          spendLootbugs: parsed.platStrat.spendLootbugs !== false,
          lootbugBuys: normalizeLootbugBuys(parsed.platStrat.lootbugBuys, parsed.platStrat.spendLootbugs),
          droneConfig: normalizeDroneConfig(parsed.platStrat.droneConfig),
          cherryTarget:
            parsed.platStrat.cherryTarget === 'gem' || parsed.platStrat.cherryTarget === 'battery'
              ? parsed.platStrat.cherryTarget
              : 'auto',
          polyBombCards: {
            gem: Boolean(parsed.platStrat.polyBombCards && parsed.platStrat.polyBombCards.gem),
            cherry: Boolean(parsed.platStrat.polyBombCards && parsed.platStrat.polyBombCards.cherry),
            battery: Boolean(parsed.platStrat.polyBombCards && parsed.platStrat.polyBombCards.battery),
            d20: Boolean(parsed.platStrat.polyBombCards && parsed.platStrat.polyBombCards.d20),
          },
        };
      }
    } catch {
      // Ignore malformed localStorage
    }
  }

  const ARCH_SIM_FILTERS_KEY = 'iom_arch_sim_filters_v1';
  const ARCH_SIM_FILTER_KEYS = [
    'archSimExtActiveOnly',
    'archSimExtShowUnused',
    'archSimIntActiveOnly',
    'archSimIntShowLocked',
    'archSimIntHideMaxed',
  ];

  function loadArchSimFilters() {
    try {
      const raw = localStorage.getItem(ARCH_SIM_FILTERS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return;
      for (const k of ARCH_SIM_FILTER_KEYS) {
        if (k in parsed) state[k] = Boolean(parsed[k]);
      }
    } catch {
      // Ignore storage errors (private mode / quota)
    }
  }

  function saveArchSimFilters() {
    try {
      const out = {};
      for (const k of ARCH_SIM_FILTER_KEYS) {
        out[k] = Boolean(state[k]);
      }
      localStorage.setItem(ARCH_SIM_FILTERS_KEY, JSON.stringify(out));
    } catch {
      // Ignore storage errors (private mode / quota)
    }
  }

  function saveState() {
    try {
      const payload = {
        checkedIds: Array.from(state.checkedSet),
        obeliskLevel: state.obeliskLevel,
        theme: state.theme,
        activeTab: state.activeTab,
        exportStats: state.exportStats,
        manualState: state.manualState,
        starOptMode: state.starOptMode,
        obeliskItemMode: state.obeliskItemMode,
        obeliskTargetFights: state.obeliskTargetFights,
        obeliskIncludeGems: state.obeliskIncludeGems,
        obeliskPolyCards: state.obeliskPolyCards,
        skillPointsOwned: state.skillPointsOwned,
        archBuildAscension: state.archBuildAscension,
        archBuildGoal: state.archBuildGoal,
        advisorCardOrder: state.advisorCardOrder,
        floorFarm: state.floorFarm,
        contractOpt: state.contractOpt,
        platStrat: state.platStrat,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    const btn = $('btn-theme');
    if (btn) {
      btn.textContent = state.theme === 'dark' ? '☀ Light' : '☾ Dark';
    }
  }

  // ---------- Data Loading ----------
  async function loadProgressionData() {
    if (window.IOM_DATA && Array.isArray(window.IOM_DATA.phases)) {
      return window.IOM_DATA;
    }

    const res = await fetch('data/progression.json', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} while loading data/progression.json`);
    }
    const json = await res.json();
    if (!json || !Array.isArray(json.phases)) {
      throw new Error('Invalid progression data schema');
    }
    return json;
  }

  async function loadAdvisorCatalog() {
    if (window.IOM_ADVISOR_CATALOG && typeof window.IOM_ADVISOR_CATALOG === 'object') {
      return window.IOM_ADVISOR_CATALOG;
    }

    const res = await fetch('data/advisor_catalog.json', { cache: 'no-store' });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} while loading data/advisor_catalog.json`);
    }
    const json = await res.json();
    if (!json || typeof json !== 'object') {
      throw new Error('Invalid advisor catalog schema');
    }
    return json;
  }

  function showStatusState(title, message, showRetry = false) {
    $('workspace').hidden = true;
    $('status-state').hidden = false;
    $('status-title').textContent = title;
    $('status-message').textContent = message;
    $('btn-retry-load').hidden = !showRetry;
  }

  // ---------- Domain Helpers ----------
  function getMaxObelisk() {
    const max = state.data?.meta?.maxObelisk;
    const baseMax = typeof max === 'number' && max > 0 ? max : 60;
    return Math.max(baseMax, state.obeliskLevel || 0);
  }

  function formatCompactNumber(num) {
    if (!Number.isFinite(num)) return '0';
    const abs = Math.abs(num);
    if (abs < 1000) return Math.round(num).toLocaleString('en-US');
    const suffixes = [
      { v: 1e24, s: 'sp' },
      { v: 1e21, s: 'sx' },
      { v: 1e18, s: 'qi' },
      { v: 1e15, s: 'q' },
      { v: 1e12, s: 't' },
      { v: 1e9, s: 'b' },
      { v: 1e6, s: 'm' },
      { v: 1e3, s: 'k' },
    ];
    for (const s of suffixes) {
      if (abs >= s.v) {
        const scaled = num / s.v;
        const decimals = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
        return scaled.toFixed(decimals).replace(/\.0+$/, '') + s.s;
      }
    }
    return String(Math.round(num));
  }

  function getFreshAgeLabel(snapshot, fallbackLabel) {
    if (snapshot && snapshot.exportedAtIso) {
      const ms = Date.parse(snapshot.exportedAtIso);
      if (Number.isFinite(ms)) {
        const diff = Date.now() - ms;
        if (diff < 60000) return 'just now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
        return `${Math.floor(diff / 86400000)}d ago`;
      }
    }
    return fallbackLabel || 'loaded';
  }

  function computeAdvisorRecs() {
    if (!window.IOMAdvisor || !state.catalog) return null;
    return window.IOMAdvisor.computeRecommendations(
      {
        obeliskLevel: state.obeliskLevel,
        checkedSet: state.checkedSet,
        exportStats: state.exportStats,
        manualState: state.manualState,
        starOptMode: state.starOptMode,
        obeliskItemMode: state.obeliskItemMode,
        obeliskTargetFights: state.obeliskTargetFights,
        obeliskIncludeGems: state.obeliskIncludeGems,
        obeliskPolyCards: state.obeliskPolyCards,
        skillPointsOwned: state.skillPointsOwned,
        archBuildAscension: state.archBuildAscension,
        archBuildGoal: state.archBuildGoal,
        advisorCardOrder: state.advisorCardOrder,
        platStrat: state.platStrat,
        floorFarm: {
          ...state.floorFarm,
          vmMorphAll: (Number(state.floorFarm.vmMorphAll) || 0) / 100,
          vmMakeGold: (Number(state.floorFarm.vmMakeGold) || 0) / 100,
        },
        contractOpt: state.contractOpt,
      },
      state.data,
      state.catalog
    );
  }

  function getSortedPhases() {
    const phases = state.data?.phases || [];
    return [...phases].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  function getCategoryMap() {
    const map = new Map();
    for (const cat of state.data?.meta?.categories || []) {
      map.set(cat.id, cat);
    }
    return map;
  }

  function getActivePhase() {
    const phases = getSortedPhases();
    if (phases.length === 0) return null;
    const ob = state.obeliskLevel;

    const exact = phases.find((p) => ob >= (p.obeliskMin ?? 0) && ob <= (p.obeliskMax ?? Infinity));
    if (exact) return exact;

    let candidate = phases[0];
    for (const p of phases) {
      if ((p.obeliskMin ?? 0) <= ob) candidate = p;
    }
    return candidate;
  }

  function formatObeliskRange(range) {
    if (!Array.isArray(range) || range.length < 2) return 'OB ?';
    const [min, max] = range;
    const maxOb = getMaxObelisk();
    if (min === max) return `OB ${min}`;
    if (max >= maxOb) return `OB ${min}+`;
    return `OB ${min}–${max}`;
  }

  function isItemRelevantToObelisk(item, ob, activePhase, itemPhase) {
    if (Array.isArray(item.obeliskRange) && item.obeliskRange.length === 2) {
      return ob >= item.obeliskRange[0] && ob <= item.obeliskRange[1];
    }
    return activePhase && itemPhase && itemPhase.id === activePhase.id;
  }

  function toggleItemChecked(itemId) {
    if (state.checkedSet.has(itemId)) {
      state.checkedSet.delete(itemId);
    } else {
      state.checkedSet.add(itemId);
    }
    saveState();
    renderAll();
  }

  function hasActiveChecklistFilters() {
    const f = state.filters;
    return Boolean(
      f.search.trim() ||
        f.category !== 'all' ||
        f.priority !== 'all' ||
        f.hideCompleted ||
        f.currentPhaseOnly
    );
  }

  function itemMatchesFilters(item, phase, activePhase) {
    const f = state.filters;
    if (f.currentPhaseOnly && activePhase && phase.id !== activePhase.id) {
      return false;
    }
    if (f.hideCompleted && state.checkedSet.has(item.id)) {
      return false;
    }
    if (f.category !== 'all' && item.category !== f.category) {
      return false;
    }
    if (f.priority !== 'all' && item.priority !== f.priority) {
      return false;
    }
    if (f.search.trim()) {
      const q = f.search.trim().toLowerCase();
      const hay = `${item.title || ''} ${item.details || ''} ${item.category || ''} ${item.sourceTitle || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  // ---------- Rendering ----------
  function renderCategoryBadge(categoryId, catMap) {
    const cat = catMap.get(categoryId);
    const label = cat ? cat.label : categoryId;
    const color = cat ? cat.color : '#94a3b8';
    return el('span', { className: 'cat-chip' }, [
      el('span', { className: 'cat-dot', style: `background:${color}` }),
      label,
    ]);
  }

  function renderPriorityBadge(priority) {
    const p = PRIORITY_LABELS[priority] ? priority : 'optional';
    return el('span', {
      className: `badge badge-priority-${p}`,
      textContent: PRIORITY_LABELS[p],
    });
  }

  function renderHero() {
    const phases = getSortedPhases();
    const activePhase = getActivePhase();
    const catMap = getCategoryMap();
    const maxOb = getMaxObelisk();

    $('obelisk-number').max = String(maxOb);
    $('obelisk-slider').max = String(maxOb);
    $('obelisk-max-display').textContent = String(maxOb);
    $('obelisk-number').value = String(state.obeliskLevel);
    $('obelisk-slider').value = String(state.obeliskLevel);

    // Overall progress
    let totalItems = 0;
    let totalChecked = 0;
    for (const p of phases) {
      for (const item of p.items || []) {
        totalItems += 1;
        if (state.checkedSet.has(item.id)) totalChecked += 1;
      }
    }
    const pct = totalItems > 0 ? Math.round((totalChecked / totalItems) * 100) : 0;
    $('hero-overall-progress').textContent = `${totalChecked} / ${totalItems} (${pct}%)`;
    $('tab-checklist-count').textContent = `${totalChecked}/${totalItems}`;
    $('tab-guides-count').textContent = String((state.data?.guides || []).length);

    if (!activePhase) return;

    $('hero-heading').textContent = `Phase ${activePhase.order}: ${activePhase.title}`;
    $('hero-world-badge').textContent = activePhase.world || 'World ?';
    $('hero-ob-range-badge').textContent = formatObeliskRange([
      activePhase.obeliskMin ?? 0,
      activePhase.obeliskMax ?? maxOb,
    ]);
    $('hero-phase-summary').textContent = activePhase.summary || '';

    // Catch-up alert: earlier phases with unchecked critical items
    const catchupPhases = phases
      .filter((p) => (p.order ?? 0) < (activePhase.order ?? 0))
      .map((p) => ({
        phase: p,
        remaining: (p.items || []).filter(
          (item) => item.priority === 'critical' && !state.checkedSet.has(item.id)
        ).length,
      }))
      .filter((entry) => entry.remaining > 0);

    const catchupAlert = $('catchup-alert');
    const catchupList = $('catchup-list');
    const catchupPill = $('hero-catchup-pill');
    catchupList.replaceChildren();
    if (catchupPhases.length > 0) {
      catchupAlert.hidden = false;
      if (catchupPill) {
        const totalCrit = catchupPhases.reduce((acc, e) => acc + e.remaining, 0);
        catchupPill.textContent = `⚠ ${totalCrit} catch-up`;
        catchupPill.hidden = false;
      }
      for (const entry of catchupPhases) {
        const chip = el(
          'button',
          {
            type: 'button',
            className: 'catchup-chip',
            onClick: () => jumpToPhase(entry.phase.id),
          },
          [
            `Phase ${entry.phase.order}: ${entry.phase.title}`,
            el('span', { className: 'catchup-chip-count', textContent: `${entry.remaining} critical` }),
          ]
        );
        catchupList.appendChild(chip);
      }
    } else {
      catchupAlert.hidden = true;
      if (catchupPill) catchupPill.hidden = true;
    }

    // Top 5 unchecked critical/high items for current Obelisk level
    const focusCandidates = [];
    for (const p of phases) {
      for (const item of p.items || []) {
        if (state.checkedSet.has(item.id)) continue;
        if (item.priority !== 'critical' && item.priority !== 'high') continue;
        if (!isItemRelevantToObelisk(item, state.obeliskLevel, activePhase, p)) continue;
        focusCandidates.push({ item, phase: p });
      }
    }

    focusCandidates.sort((a, b) => {
      const aActive = a.phase.id === activePhase.id ? 0 : 1;
      const bActive = b.phase.id === activePhase.id ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;

      const pa = PRIORITY_ORDER[a.item.priority] ?? 9;
      const pb = PRIORITY_ORDER[b.item.priority] ?? 9;
      if (pa !== pb) return pa - pb;

      return (a.phase.order ?? 0) - (b.phase.order ?? 0);
    });

    const topFocus = focusCandidates.slice(0, 5);
    const focusList = $('hero-focus-list');
    focusList.replaceChildren();

    if (topFocus.length === 0) {
      $('hero-focus-empty').hidden = false;
      $('focus-count-badge').textContent = '0 left';
    } else {
      $('hero-focus-empty').hidden = true;
      $('focus-count-badge').textContent = `Top ${topFocus.length}`;
      for (const { item } of topFocus) {
        const cbId = `focus-cb-${item.id}`;
        const checkbox = el('input', {
          type: 'checkbox',
          id: cbId,
          className: 'item-checkbox',
          checked: state.checkedSet.has(item.id),
          onChange: () => toggleItemChecked(item.id),
        });
        const li = el('li', { className: 'focus-item' }, [
          checkbox,
          el('div', { className: 'focus-item-body' }, [
            el('label', { for: cbId, className: 'focus-item-title', textContent: item.title }),
            el('div', { className: 'focus-item-meta' }, [
              renderPriorityBadge(item.priority),
              renderCategoryBadge(item.category, catMap),
              el('span', { className: 'badge badge-ob', textContent: formatObeliskRange(item.obeliskRange) }),
            ]),
          ]),
        ]);
        focusList.appendChild(li);
      }
    }

    // Skip / Avoid right now
    const avoidItems = activePhase.avoid || [];
    const avoidList = $('hero-avoid-list');
    avoidList.replaceChildren();
    if (avoidItems.length === 0) {
      $('hero-avoid-empty').hidden = false;
    } else {
      $('hero-avoid-empty').hidden = true;
      for (const text of avoidItems) {
        avoidList.appendChild(el('li', { textContent: text }));
      }
    }
  }

  function renderCategoryPills(containerId, activeCategory, onSelect) {
    const container = $(containerId);
    container.replaceChildren();

    const allPill = el('button', {
      type: 'button',
      className: `cat-pill ${activeCategory === 'all' ? 'is-active' : ''}`,
      textContent: 'All',
      onClick: () => onSelect('all'),
    });
    container.appendChild(allPill);

    for (const cat of state.data?.meta?.categories || []) {
      const pill = el(
        'button',
        {
          type: 'button',
          className: `cat-pill ${activeCategory === cat.id ? 'is-active' : ''}`,
          onClick: () => onSelect(cat.id),
        },
        [
          el('span', { className: 'cat-dot', style: `background:${cat.color}` }),
          cat.label,
        ]
      );
      container.appendChild(pill);
    }
  }

  function renderChecklistTab() {
    const phases = getSortedPhases();
    const activePhase = getActivePhase();
    const catMap = getCategoryMap();

    $('btn-clear-filters').hidden = !hasActiveChecklistFilters();

    renderCategoryPills('category-pills', state.filters.category, (catId) => {
      state.filters.category = catId;
      renderChecklistTab();
    });

    const container = $('phases-container');
    container.replaceChildren();
    let visiblePhaseCount = 0;

    for (const phase of phases) {
      const allItems = phase.items || [];
      const matchingItems = allItems.filter((item) => itemMatchesFilters(item, phase, activePhase));

      if (matchingItems.length === 0) continue;
      visiblePhaseCount += 1;

      const isCurrent = activePhase && phase.id === activePhase.id;
      const isExpanded = state.expandedPhases.has(phase.id);
      const doneCount = allItems.filter((i) => state.checkedSet.has(i.id)).length;
      const pct = allItems.length > 0 ? Math.round((doneCount / allItems.length) * 100) : 0;

      const headerLeft = el('div', { className: 'phase-header-left' }, [
        el('span', { className: 'phase-chevron', 'aria-hidden': 'true', textContent: '▶' }),
        el('h3', { className: 'phase-title', textContent: `Phase ${phase.order}: ${phase.title}` }),
        el('span', { className: 'badge badge-world', textContent: phase.world || '' }),
        el('span', {
          className: 'badge badge-ob',
          textContent: formatObeliskRange([phase.obeliskMin ?? 0, phase.obeliskMax ?? getMaxObelisk()]),
        }),
        isCurrent ? el('span', { className: 'badge badge-current', textContent: 'Current Phase' }) : null,
      ]);

      const headerRight = el('div', { className: 'phase-header-right' }, [
        el('div', { className: 'phase-progress-wrap' }, [
          el('div', { className: 'phase-progress-bar', title: `${pct}% complete` }, [
            el('div', { className: 'phase-progress-fill', style: `width:${pct}%` }),
          ]),
          el('span', { className: 'phase-count-badge', textContent: `${doneCount}/${allItems.length}` }),
        ]),
      ]);

      const headerBtn = el(
        'button',
        {
          type: 'button',
          className: 'phase-header',
          'aria-expanded': String(isExpanded),
          onClick: () => {
            if (state.expandedPhases.has(phase.id)) {
              state.expandedPhases.delete(phase.id);
            } else {
              state.expandedPhases.add(phase.id);
            }
            renderChecklistTab();
          },
        },
        [headerLeft, headerRight]
      );

      const listEl = el('ul', { className: 'checklist-list' });
      for (const item of matchingItems) {
        const checked = state.checkedSet.has(item.id);
        const detailsOpen = state.expandedItems.has(item.id);
        const cbId = `item-cb-${item.id}`;

        const checkbox = el('input', {
          type: 'checkbox',
          id: cbId,
          className: 'item-checkbox',
          checked,
          onChange: () => toggleItemChecked(item.id),
        });

        const detailsBtn = el('button', {
          type: 'button',
          className: 'item-details-btn',
          'aria-expanded': String(detailsOpen),
          textContent: detailsOpen ? 'Hide' : 'Details',
          onClick: () => {
            if (state.expandedItems.has(item.id)) {
              state.expandedItems.delete(item.id);
            } else {
              state.expandedItems.add(item.id);
            }
            renderChecklistTab();
          },
        });

        const rowMain = el('div', { className: 'checklist-row-main' }, [
          checkbox,
          el('div', { className: 'item-content' }, [
            el('div', { className: 'item-title-line' }, [
              el('label', { for: cbId, className: 'item-title', textContent: item.title }),
              detailsBtn,
            ]),
            el('div', { className: 'item-badges' }, [
              renderPriorityBadge(item.priority),
              renderCategoryBadge(item.category, catMap),
              el('span', { className: 'badge badge-ob', textContent: formatObeliskRange(item.obeliskRange) }),
              item.repeatable
                ? el('span', { className: 'badge badge-repeatable', textContent: '↻ Repeatable' })
                : null,
            ]),
          ]),
        ]);

        let detailsEl = null;
        if (detailsOpen) {
          detailsEl = el('div', { className: 'item-details' }, [
            item.details ? el('p', { textContent: item.details }) : null,
            item.sourceUrl
              ? el('a', {
                  href: item.sourceUrl,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'item-source-link',
                  textContent: `${item.sourceTitle || 'Wiki Source'} ↗`,
                })
              : null,
          ]);
        }

        const row = el(
          'li',
          { className: `checklist-row ${checked ? 'is-checked' : ''}` },
          [rowMain, detailsEl]
        );
        listEl.appendChild(row);
      }

      const bodyEl = isExpanded
        ? el('div', { className: 'phase-body' }, [
            phase.summary ? el('p', { className: 'phase-summary', textContent: phase.summary }) : null,
            listEl,
          ])
        : null;

      const card = el(
        'article',
        {
          id: `phase-card-${phase.id}`,
          className: `phase-card ${isCurrent ? 'is-current-phase' : ''} ${isExpanded ? 'is-expanded' : ''}`,
        },
        [headerBtn, bodyEl]
      );
      container.appendChild(card);
    }

    $('checklist-no-results').hidden = visiblePhaseCount > 0;
  }

  function renderGuidesTab() {
    const guides = state.data?.guides || [];
    const catMap = getCategoryMap();

    renderCategoryPills('guide-category-pills', state.guideFilters.category, (catId) => {
      state.guideFilters.category = catId;
      renderGuidesTab();
    });

    const q = state.guideFilters.search.trim().toLowerCase();
    const filtered = guides.filter((g) => {
      if (state.guideFilters.category !== 'all' && g.category !== state.guideFilters.category) {
        return false;
      }
      if (!q) return true;
      const sectionText = (g.sections || [])
        .map((s) => `${s.heading || ''} ${s.obeliskNote || ''} ${(s.bullets || []).join(' ')}`)
        .join(' ');
      const hay = `${g.title || ''} ${g.summary || ''} ${g.category || ''} ${sectionText}`.toLowerCase();
      return hay.includes(q);
    });

    const container = $('guides-container');
    container.replaceChildren();

    const extTools = [
      { label: 'Arch Simulator', url: 'https://iom-arch-optimizer-web.pages.dev/#/welcome', desc: 'Simulates & optimizes Archaeology builds' },
      { label: 'Arch Hits Calc', url: 'https://aizome.itch.io/iom-archaeology-calculator', desc: 'Block hit counts from your stats' },
      { label: 'Obelisk Fight Calc', url: 'https://idle-obelisk-ledger.vercel.app/', desc: 'Damage & Obelisk fight planner' },
      { label: 'Transmuter vs BoP', url: 'https://tabatkins.com/obelisk/transmuter/', desc: 'Compare ore & bar bomb returns' },
      { label: 'Cherry Calc', url: 'https://tabatkins.com/obelisk/cherry/', desc: 'Gem Bomb vs D20 cherry charges' },
      { label: 'Relic Solver', url: 'https://iomreliccalc.me/', desc: 'Divine relic odds calculator' },
      { label: 'Event Upgrade Planner', url: 'https://thexdutch2.github.io/IOM-EventUpgradePlanner', desc: 'Optimize bimonthly event waves' },
      { label: "Let's Go Fishing", url: 'https://docs.google.com/spreadsheets/d/1HcEtCtFqJp4zIG9xg-jMf1JaDdPGO6EqV0Fk2GEff_E/edit?usp=drivesdk', desc: 'Fishing upgrade & gem ROI sheet' },
      { label: 'Working With ExportStats', url: 'https://shminer.miraheze.org/wiki/Guides/Working_With_ExportStats', desc: 'Export JSON schema & array index wiki' },
    ];
    if (
      state.guideFilters.category === 'all' &&
      (!q || extTools.some((t) => `${t.label} ${t.desc}`.toLowerCase().includes(q)))
    ) {
      container.appendChild(
        el('article', { className: 'guide-card ext-tools-card' }, [
          el('div', { className: 'guide-card-header' }, [
            el('div', {}, [
              el('h3', { className: 'guide-card-title', textContent: 'Official Calculators & Simulators' }),
              el('p', { className: 'guide-card-summary', textContent: 'Verified community tools linked from Idle Obelisk Miner Wiki External Resources.' }),
            ]),
          ]),
          el(
            'div',
            { className: 'ext-tools-grid' },
            extTools
              .filter((t) => !q || `${t.label} ${t.desc}`.toLowerCase().includes(q))
              .map((t) =>
                el('a', {
                  href: t.url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'ext-tool-link',
                }, [
                  el('strong', { textContent: `${t.label} ↗` }),
                  el('span', { textContent: t.desc }),
                ])
              )
          ),
        ])
      );
    }

    for (const guide of filtered) {
      const isExpanded = state.expandedGuides.has(guide.id);

      const headerBtn = el(
        'button',
        {
          type: 'button',
          className: 'guide-header',
          'aria-expanded': String(isExpanded),
          onClick: () => {
            if (state.expandedGuides.has(guide.id)) {
              state.expandedGuides.delete(guide.id);
            } else {
              state.expandedGuides.add(guide.id);
            }
            renderGuidesTab();
          },
        },
        [
          el('div', {}, [
            el('div', { className: 'guide-title-row' }, [
              el('span', { className: 'phase-chevron', 'aria-hidden': 'true', textContent: '▶' }),
              el('h3', { className: 'guide-title', textContent: guide.title }),
              renderCategoryBadge(guide.category, catMap),
            ]),
            guide.summary ? el('p', { className: 'guide-summary', textContent: guide.summary }) : null,
          ]),
        ]
      );

      let bodyEl = null;
      if (isExpanded) {
        const sections = (guide.sections || []).map((sec) =>
          el('div', { className: 'guide-section' }, [
            el('div', { className: 'guide-section-header' }, [
              el('h4', { textContent: sec.heading || 'Notes' }),
              sec.obeliskNote
                ? el('span', { className: 'badge badge-ob', textContent: sec.obeliskNote })
                : null,
            ]),
            el(
              'ul',
              { className: 'guide-bullets' },
              (sec.bullets || []).map((b) => el('li', { textContent: b }))
            ),
          ])
        );

        bodyEl = el('div', { className: 'guide-body' }, [
          guide.sourceUrl
            ? el('div', { className: 'guide-source-bar' }, [
                el('a', {
                  href: guide.sourceUrl,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'item-source-link',
                  textContent: 'Open Wiki Guide ↗',
                }),
              ])
            : null,
          ...sections,
        ]);
      }

      const card = el(
        'article',
        { className: `guide-card ${isExpanded ? 'is-expanded' : ''}` },
        [headerBtn, bodyEl]
      );
      container.appendChild(card);
    }

    $('guides-no-results').hidden = filtered.length > 0;
  }

  function renderSaveStatusBar(recs) {
    const bar = $('save-status-bar');
    if (!bar) return;
    if (!state.exportStats || !recs || !recs.hasExportStats) {
      bar.hidden = true;
      return;
    }
    const meta = recs.saveMeta || {};
    const age = getFreshAgeLabel(state.exportStats.snapshot, meta.ageLabel);
    const floorPart = meta.currentFloor ? ` • Floor ${meta.currentFloor}` : '';
    $('save-status-text').textContent =
      `ExportStats: ${meta.version || 'unknown'} • OB ${meta.obeliskLevel ?? state.obeliskLevel} • World ${meta.world ?? 1}${floorPart} • exported ${age}`;
    bar.hidden = false;
  }

  function jumpToAdvisorDomain(domain) {
    state.activeTab = 'advisor';
    saveState();
    renderTabs();
    const mapped = domain === 'bestStar' ? 'stargazing' : (domain || 'gem');
    const target = $(`advisor-card-${mapped}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      target.classList.add('is-highlighted');
      setTimeout(() => target.classList.remove('is-highlighted'), 1800);
    }
  }

  function renderDoThisNext(recs) {
    const banner = $('do-this-next-banner');
    if (!banner) return;
    const h = recs && recs.headlineNextStep;
    if (!h) {
      banner.hidden = true;
      return;
    }
    $('do-next-domain-badge').textContent = h.badge || 'Advisor';
    $('do-next-cost').textContent = h.cost || 'Varies';
    const subBadge = $('do-next-substep-badge');
    if (subBadge) {
      if (h.subStepLabel) {
        subBadge.textContent = h.subStepLabel;
        subBadge.hidden = false;
      } else {
        subBadge.hidden = true;
      }
    }
    const parentEl = $('do-next-parent');
    if (parentEl) {
      if (h.parentStep) {
        parentEl.textContent = `Part of: ${h.parentStep}`;
        parentEl.hidden = false;
      } else {
        parentEl.hidden = true;
      }
    }
    $('do-next-title').textContent = h.title || '';
    $('do-next-reason').textContent = h.reason || '';

    const subListEl = $('do-next-substeps');
    if (subListEl) {
      const rem = Array.isArray(h.remainingSubSteps) ? h.remainingSubSteps.slice(0, 3) : [];
      subListEl.replaceChildren();
      if (rem.length > 0) {
        subListEl.appendChild(el('li', { className: 'do-next-substeps-label', textContent: 'Up next:' }));
        rem.forEach((stepText, idx) => {
          subListEl.appendChild(el('li', { textContent: idx < rem.length - 1 ? `${stepText} →` : stepText }));
        });
        subListEl.hidden = false;
      } else {
        subListEl.hidden = true;
      }
    }

    const stripEl = $('do-next-domain-strip');
    if (stripEl) {
      const summaries = Array.isArray(h.domainSummaries) ? h.domainSummaries : [];
      stripEl.replaceChildren();
      if (summaries.length > 0) {
        for (const s of summaries) {
          stripEl.appendChild(
            el(
              'button',
              {
                type: 'button',
                className: 'domain-summary-pill',
                title: `Jump to ${s.label}`,
                onClick: () => jumpToAdvisorDomain(s.domain),
              },
              [
                el('span', { textContent: `${s.icon} ` }),
                el('strong', { textContent: `${s.label}:` }),
                el('span', { textContent: ` ${s.action}` }),
              ]
            )
          );
        }
        stripEl.hidden = false;
      } else {
        stripEl.hidden = true;
      }
    }

    $('btn-do-next-jump').dataset.domain = h.domain || 'gem';
    banner.hidden = false;
  }

  function getStarFloorEntries(starIdOrName, fallbackFloors) {
    if (Array.isArray(fallbackFloors) && fallbackFloors.length > 0) {
      return fallbackFloors.map((fl) =>
        typeof fl === 'number' ? { label: `F${fl}`, floor: fl } : { label: `F${fl.floor}`, floor: fl.floor }
      );
    }
    const stars = state.catalog?.stargazing?.stars || [];
    const found = stars.find((s) => s.id === starIdOrName || s.name === starIdOrName);
    if (!found || !found.floors) return [];
    if (Array.isArray(found.floors)) {
      return found.floors.map((fl) =>
        typeof fl === 'number' ? { label: `F${fl}`, floor: fl } : { label: `F${fl.floor}`, floor: fl.floor }
      );
    }
    if (typeof found.floors === 'object') {
      return Object.entries(found.floors).map(([slot, fl]) => ({
        label: `${slot}: F${fl}`,
        floor: fl,
      }));
    }
    return [];
  }

  function toggleManualOwned(bucket, id, label) {
    if (!id) return;
    captureUndoSnapshot();
    if (!state.manualState[bucket]) state.manualState[bucket] = {};
    const nextVal = !state.manualState[bucket][id];
    if (nextVal) {
      state.manualState[bucket][id] = true;
    } else {
      delete state.manualState[bucket][id];
    }
    saveState();
    renderAll();
    showToast(`${nextVal ? 'Marked owned' : 'Unmarked'}: ${label || id}`, true);
  }

  function markSkillOwned(id, targetLevel, label, spCostToDeduct) {
    if (!id) return;
    captureUndoSnapshot();
    const bucket = state.manualState.ownedSkills || (state.manualState.ownedSkills = {});
    const desired = typeof targetLevel === 'number' && targetLevel > 1 ? targetLevel : 1;
    const prev = bucket[id] === true ? 1 : Number(bucket[id]) || 0;
    bucket[id] = Math.max(prev + 1, desired);
    let spNote = '';
    if (spCostToDeduct > 0 && state.skillPointsOwned > 0) {
      const used = Math.min(state.skillPointsOwned, spCostToDeduct);
      state.skillPointsOwned -= used;
      spNote = ` (-${used} SP → ${state.skillPointsOwned} SP left)`;
    }
    saveState();
    renderAll();
    const lvSuffix = desired > 1 ? ` (Lv ${bucket[id]})` : '';
    showToast(`Marked owned: ${label || id}${lvSuffix}${spNote}`, true);
  }

  function setSkillNodeLevel(id, nextLevel, label) {
    if (!id) return;
    captureUndoSnapshot();
    const bucket = state.manualState.ownedSkills || (state.manualState.ownedSkills = {});
    const clamped = Math.max(0, Math.floor(Number(nextLevel) || 0));
    bucket[id] = clamped;
    saveState();
    renderAll();
    const statusText = clamped === 0 ? 'Unowned' : clamped === 1 ? 'Owned' : `Lv ${clamped}`;
    showToast(`Skill Tree: ${label || id} → ${statusText}`, true);
  }

  function clearSkillNodeOverride(id, label) {
    if (!id || !state.manualState.ownedSkills) return;
    captureUndoSnapshot();
    delete state.manualState.ownedSkills[id];
    saveState();
    renderAll();
    showToast(`Reverted skill to save: ${label || id}`, true);
  }

  function clearAllSkillOverrides() {
    captureUndoSnapshot();
    state.manualState.ownedSkills = {};
    saveState();
    renderAll();
    showToast('Reset manual Skill Tree overrides to save defaults.', true);
  }

  function setLevelOverride(bucket, key, value, label) {
    captureUndoSnapshot();
    if (!state.manualState.levelOverrides || typeof state.manualState.levelOverrides !== 'object') {
      state.manualState.levelOverrides = {};
    }
    const lo = state.manualState.levelOverrides;
    if (key === null || key === undefined) {
      lo[bucket] = value;
    } else {
      if (!lo[bucket] || typeof lo[bucket] !== 'object') lo[bucket] = {};
      lo[bucket][String(key)] = value;
    }
    saveState();
    renderAll();
    showToast(`Checked off: ${label || bucket}`, true);
  }

  function clearLevelOverrides(buckets, label) {
    captureUndoSnapshot();
    const lo = state.manualState.levelOverrides;
    if (lo && typeof lo === 'object') {
      for (const b of buckets) delete lo[b];
    }
    saveState();
    renderAll();
    showToast(`Reset manual checks: ${label || 'selected card'}`, true);
  }

  function setArchUpgradeLevel(id, level, maxLevel, label) {
    captureUndoSnapshot();
    const maxLv = Math.max(1, Math.floor(Number(maxLevel) || 1));
    const clamped = Math.max(0, Math.min(maxLv, Math.floor(Number(level) || 0)));
    if (!state.manualState.levelOverrides || typeof state.manualState.levelOverrides !== 'object') {
      state.manualState.levelOverrides = {};
    }
    if (!state.manualState.levelOverrides.archUpgrades || typeof state.manualState.levelOverrides.archUpgrades !== 'object') {
      state.manualState.levelOverrides.archUpgrades = {};
    }
    if (!state.manualState.ownedArchUpgrades || typeof state.manualState.ownedArchUpgrades !== 'object') {
      state.manualState.ownedArchUpgrades = {};
    }
    state.manualState.levelOverrides.archUpgrades[id] = clamped;
    if (clamped >= maxLv) {
      state.manualState.ownedArchUpgrades[id] = true;
    } else {
      delete state.manualState.ownedArchUpgrades[id];
    }
    // Keep Arch Simulator upgrade levels in sync with checklist changes
    const archBridge = window.IOM_ARCH_SIM;
    if (archBridge && Array.isArray(archBridge.INTERNAL_UPGRADE_DEFS) && state.archSimCfg && Array.isArray(state.archSimCfg.upgradeLevels)) {
      let simChanged = false;
      for (const def of archBridge.INTERNAL_UPGRADE_DEFS) {
        if (def.catalogId === id && state.archSimCfg.upgradeLevels[def.row] !== clamped) {
          state.archSimCfg.upgradeLevels[def.row] = clamped;
          simChanged = true;
        }
      }
      if (simChanged && typeof archBridge.saveArchSimConfig === 'function') {
        archBridge.saveArchSimConfig(state.archSimCfg);
      }
    }
    saveState();
    renderAll();
    showToast(`${label || id} → Lv ${clamped}/${maxLv}`, true);
  }

  function clearArchManualChecks() {
    captureUndoSnapshot();
    if (state.manualState.levelOverrides && typeof state.manualState.levelOverrides === 'object') {
      delete state.manualState.levelOverrides.archUpgrades;
    }
    state.manualState.ownedArchUpgrades = {};
    saveState();
    renderAll();
    showToast('Reset manual checks: Archaeology', true);
  }

  function hasAnyLevelOverride(buckets) {
    const lo = state.manualState && state.manualState.levelOverrides;
    if (!lo || typeof lo !== 'object') return false;
    return buckets.some((b) => {
      const val = lo[b];
      if (val === undefined || val === null) return false;
      if (typeof val === 'number') return val > 0;
      if (typeof val === 'object') return Object.keys(val).length > 0;
      return Boolean(val);
    });
  }

  function applyObeliskCheckAction(action) {
    if (!action) return;
    if (action.kind === 'regular') {
      setLevelOverride('regularUpgrades', action.index, action.targetLevel, `${action.label} → Lv ${action.targetLevel}`);
    } else if (action.kind === 'gem_upgrade') {
      setLevelOverride('gemUpgrades', action.index, action.targetLevel, `${action.label} → Lv ${action.targetLevel}`);
    } else if (action.kind === 'challenge') {
      setLevelOverride('challenges', action.index, 1, action.label);
    } else if (action.kind === 'owned_gem') {
      if (action.markAlreadyOwned) {
        if (!state.manualState.ownedGems) state.manualState.ownedGems = {};
        if (!state.manualState.ownedGemsAtImport) state.manualState.ownedGemsAtImport = {};
        captureUndoSnapshot();
        state.manualState.ownedGems[action.id] = true;
        state.manualState.ownedGemsAtImport[action.id] = true;
        saveState();
        renderAll();
        showToast(`${action.label} marked already owned (no double-count)`, true);
      } else {
        toggleManualOwned('ownedGems', action.id, action.label);
      }
    } else if (action.kind === 'skill') {
      markSkillOwned(action.id, 1, action.label, action.spCost || 0);
    }
  }

  function renderAdvisorQueueAndFooter(rec) {
    const queueItems = Array.isArray(rec.queue) ? rec.queue : [];
    const queueEl =
      queueItems.length > 0
        ? el('details', { className: 'advisor-queue-details' }, [
            el('summary', { textContent: `Next in Queue (${queueItems.length})` }),
            el(
              'ul',
              { className: 'advisor-queue-list' },
              queueItems.map((q) => {
                const title = q.title || q.name || 'Step';
                const cost = q.cost ? ` — ${q.cost}` : '';
                return el('li', {}, [el('strong', { textContent: title }), cost]);
              })
            ),
          ])
        : null;

    const footerLinks = el('div', { className: 'advisor-footer-links' }, [
      ...(Array.isArray(rec.externalTools)
        ? rec.externalTools.map((t) =>
            el('a', {
              href: t.url,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'item-source-link',
              textContent: t.label,
            })
          )
        : []),
      rec.sourceUrl
        ? el('a', {
            href: rec.sourceUrl,
            target: '_blank',
            rel: 'noopener noreferrer',
            className: 'item-source-link',
            textContent: 'Wiki Guide ↗',
          })
        : null,
    ]);

    const footerEl = el('div', { className: 'advisor-card-footer' }, [
      el('span', { className: 'badge badge-ob', textContent: `Unlocks OB ${rec.unlockObelisk ?? 0}` }),
      footerLinks,
    ]);

    return [queueEl, footerEl];
  }

  function renderExplicitNextBox(action, cost, why) {
    return el('div', { className: 'explicit-next-box' }, [
      el('span', { className: 'explicit-next-label', textContent: 'Next action' }),
      el('div', { className: 'explicit-next-action', textContent: action || 'None' }),
      cost
        ? el('div', { className: 'explicit-next-meta-row' }, [
            el('span', { className: 'badge badge-ob', textContent: `Cost: ${cost}` }),
          ])
        : null,
      why ? el('p', { className: 'explicit-next-why', textContent: why }) : null,
    ]);
  }

  function updatePlatStratField(key, value) {
    state.platStrat = { ...state.platStrat, [key]: value };
    saveState();
    renderAll();
  }

  function updateFloorFarmField(key, value) {
    state.floorFarm = { ...state.floorFarm, [key]: value };
    saveState();
    renderAll();
  }

  function updateContractOptField(key, value) {
    state.contractOpt = { ...state.contractOpt, [key]: value };
    saveState();
    renderAll();
  }

  function applyRecommendedFloorDrones(drones, droneOptions) {
    const base = buildCurrentDroneConfigSnapshot(droneOptions);
    for (const k of Object.keys(base.fueled)) base.fueled[k] = false;
    if (Array.isArray(drones)) {
      for (const d of drones) {
        if (d && d.key) base.fueled[d.key] = true;
      }
    }
    state.platStrat = { ...state.platStrat, droneConfig: base };
    saveState();
    renderAll();
    showToast('Applied recommended drone loadout.');
  }

  function togglePlatPolyBomb(key, checked) {
    const cur = state.platStrat.polyBombCards || {};
    state.platStrat = {
      ...state.platStrat,
      polyBombCards: { ...cur, [key]: Boolean(checked) },
    };
    saveState();
    renderAll();
  }

  function toggleLootbugBuy(key, checked) {
    const cur = normalizeLootbugBuys(state.platStrat.lootbugBuys, state.platStrat.spendLootbugs);
    const next = { ...cur, [key]: Boolean(checked) };
    state.platStrat = {
      ...state.platStrat,
      lootbugBuys: next,
      spendLootbugs: Object.values(next).some(Boolean),
    };
    saveState();
    renderAll();
  }

  function togglePlatCoreLootbugs(checked) {
    const cur = normalizeLootbugBuys(state.platStrat.lootbugBuys, state.platStrat.spendLootbugs);
    const next = { ...cur, ore2x: Boolean(checked), bomb10x: Boolean(checked) };
    state.platStrat = {
      ...state.platStrat,
      lootbugBuys: next,
      spendLootbugs: Object.values(next).some(Boolean),
    };
    saveState();
    renderAll();
  }

  function applyLootbugPreset(preset, availableKeys) {
    const next = {};
    for (const key of Object.keys(DEFAULT_LOOTBUG_BUYS)) {
      if (preset === 'none') {
        next[key] = false;
      } else if (preset === 'plat') {
        next[key] = key === 'ore2x' || key === 'bomb10x';
      } else if (preset === 'all') {
        next[key] = Array.isArray(availableKeys) ? availableKeys.includes(key) : true;
      } else {
        next[key] = Boolean(DEFAULT_LOOTBUG_BUYS[key]);
      }
    }
    state.platStrat = {
      ...state.platStrat,
      lootbugBuys: next,
      spendLootbugs: Object.values(next).some(Boolean),
    };
    saveState();
    renderAll();
  }

  function toggleDroneFueled(key, checked, droneOptions) {
    const base = normalizeDroneConfig(state.platStrat.droneConfig) || buildCurrentDroneConfigSnapshot(droneOptions);
    base.fueled[key] = Boolean(checked);
    state.platStrat = { ...state.platStrat, droneConfig: base };
    saveState();
    renderAll();
  }

  function setDroneFuelGrade(key, grade, droneOptions) {
    const base = normalizeDroneConfig(state.platStrat.droneConfig) || buildCurrentDroneConfigSnapshot(droneOptions);
    base.grades[key] = Math.max(0, Math.min(50, Math.floor(Number(grade) || 0)));
    state.platStrat = { ...state.platStrat, droneConfig: base };
    saveState();
    renderAll();
  }

  function applyDronePreset(preset, droneOptions) {
    if (preset === 'save') {
      state.platStrat = { ...state.platStrat, droneConfig: null };
      saveState();
      renderAll();
      showToast('Drone config synced to imported save.');
      return;
    }
    const base = buildCurrentDroneConfigSnapshot(droneOptions);
    for (const k of Object.keys(base.fueled)) base.fueled[k] = false;
    if (preset === 'elixir') {
      if (Object.prototype.hasOwnProperty.call(base.fueled, 'elixir')) base.fueled.elixir = true;
    } else if (preset === 'plat') {
      if (Object.prototype.hasOwnProperty.call(base.fueled, 'elixir')) base.fueled.elixir = true;
      if (Object.prototype.hasOwnProperty.call(base.fueled, 'void')) base.fueled.void = true;
    }
    state.platStrat = { ...state.platStrat, droneConfig: base };
    saveState();
    renderAll();
  }

  function markPlatMeantimeBought(pick) {
    if (!pick || !pick.id) return;
    if (!state.manualState.ownedGems) state.manualState.ownedGems = {};
    if (!state.manualState.ownedGemsAtImport) state.manualState.ownedGemsAtImport = {};
    state.manualState.ownedGems[pick.id] = true;
    delete state.manualState.ownedGemsAtImport[pick.id];
    if (pick.skillId) {
      if (!state.manualState.ownedSkills) state.manualState.ownedSkills = {};
      state.manualState.ownedSkills[pick.skillId] = true;
    }
    saveState();
    renderAll();
    showToast(`Marked bought: ${pick.title}`);
  }

  function unmarkPlatGoalBoost(boostId) {
    if (!boostId) return;
    if (state.manualState.ownedGems) delete state.manualState.ownedGems[boostId];
    if (state.manualState.ownedGemsAtImport) delete state.manualState.ownedGemsAtImport[boostId];
    saveState();
    renderAll();
  }

  function bakePlatGoalBoostsIntoSave() {
    state.manualState.ownedGemsAtImport = { ...(state.manualState.ownedGems || {}) };
    saveState();
    renderAll();
    showToast('Marked current bought goals as already included in your save.');
  }

  function renderGemIncomeBox(gi) {
    if (!gi) return null;
    const claimLabel =
      gi.claimingMode === 'casual'
        ? 'Casual ~8h'
        : gi.claimingMode === 'active247'
        ? '24/7 Active'
        : 'Typical ~14h';
    const isNegative = gi.rawNetGemsPerDay < 0;
    const netDayText = `${(isNegative ? gi.rawNetGemsPerDay : gi.netGemsPerDay).toLocaleString('en-US')} 💎`;
    const netHrVal = isNegative ? Math.round(gi.rawNetGemsPerDay / 24) : gi.netGemsPerHr;

    const metrics = el('div', { className: 'gem-income-metrics' }, [
      el('div', { className: `plat-metric-pill ${isNegative ? 'is-warn' : 'is-highlight'}` }, [
        el('span', { className: 'plat-metric-label', textContent: 'Net / Day' }),
        el('strong', { textContent: netDayText }),
      ]),
      el('div', { className: 'plat-metric-pill' }, [
        el('span', { className: 'plat-metric-label', textContent: `Net / Hour • 10x ${gi.uptime10xPct ?? 0}%` }),
        el('strong', { textContent: `${netHrVal.toLocaleString('en-US')} 💎/hr` }),
      ]),
      gi.nextStepCostGems > 0
        ? el('div', { className: 'plat-metric-pill' }, [
            el('span', {
              className: 'plat-metric-label',
              textContent:
                gi.nextStepGemsNeeded > 0
                  ? `Next ETA (${gi.nextStepGemsNeeded.toLocaleString('en-US')} 💎 left)`
                  : `Next ETA (covered ${gi.nextStepCostGems.toLocaleString('en-US')})`,
            }),
            el('strong', { textContent: gi.nextStepEtaLabel || '—' }),
          ])
        : el('div', { className: 'plat-metric-pill' }, [
            el('span', { className: 'plat-metric-label', textContent: 'Bomb Cap / Day' }),
            el('strong', { textContent: `+${(gi.bombCapPerDay || 0).toLocaleString('en-US')}/d` }),
          ]),
      el('div', { className: 'plat-metric-pill' }, [
        el('span', {
          className: 'plat-metric-label',
          textContent: `Bank Fill (Cap ${gi.bankCap} • ${Number(gi.gemsPerPack || 0).toFixed(1)}/pk)`,
        }),
        el('strong', { textContent: gi.bankFillLabel || '—' }),
      ]),
    ]);

    const rows = [
      el('div', { className: 'gem-income-row' }, [
        el('span', { className: 'gem-income-src', textContent: `Freebies (${Number(gi.packsPerHr || 0).toFixed(1)} pk/hr)` }),
        el('strong', { className: 'gem-income-amt is-pos', textContent: `+${gi.freebieGemsPerDay.toLocaleString('en-US')}/d` }),
      ]),
    ];
    if (gi.hasLootbugs) {
      rows.push(
        el('div', { className: 'gem-income-row' }, [
          el('span', {
            className: 'gem-income-src',
            textContent: `Free Lootbugs (${gi.bugsPerDay.toLocaleString('en-US')}/d${gi.bearSpawnBonusPct > 0 ? ` • Bear +${gi.bearSpawnBonusPct}%` : ''})`,
          }),
          el('strong', { className: 'gem-income-amt is-pos', textContent: `+${gi.freeLbGemsPerDay.toLocaleString('en-US')}/d` }),
        ])
      );
    }
    if (gi.hasGemBomb) {
      rows.push(
        el('div', { className: 'gem-income-row' }, [
          el('span', {
            className: 'gem-income-src',
            textContent: `Gem Bombs (Cherry→${gi.cherryTarget === 'gem' ? 'Gem' : 'Bat'}${gi.froggerBombGemsPerDay > 0 ? ` • Frogger +${gi.froggerBombGemsPerDay.toLocaleString('en-US')}` : ''} • +${(gi.bombCapPerDay || 0).toLocaleString('en-US')} cap)`,
          }),
          el('strong', { className: 'gem-income-amt is-pos', textContent: `+${gi.gemBombGemsPerDay.toLocaleString('en-US')}/d` }),
        ])
      );
    }
    if (gi.fuelGemsPerDay > 0 || gi.fueledDroneCount > 0) {
      const fueledDroneList = Array.isArray(gi.droneOptions) ? gi.droneOptions.filter((o) => o.fueled) : [];
      const droneLabel =
        fueledDroneList.length > 0
          ? `Drone Fuel (${fueledDroneList.map((o) => `${o.label} −${o.fuelGemsPerDay.toLocaleString('en-US')}`).join(' • ')})`
          : `Drone Fuel (${gi.fueledDroneCount} fueled)`;
      rows.push(
        el('div', { className: 'gem-income-row' }, [
          el('span', {
            className: 'gem-income-src',
            textContent: droneLabel,
          }),
          el('strong', { className: 'gem-income-amt is-neg', textContent: `−${gi.fuelGemsPerDay.toLocaleString('en-US')}/d` }),
        ])
      );
    }
    const activeLbOpts = Array.isArray(gi.lootbugOptions)
      ? gi.lootbugOptions.filter((o) => o.enabled && o.spendPerDay > 0)
      : [];
    if (gi.hasLootbugs && activeLbOpts.length > 0) {
      const lbDetails = activeLbOpts
        .map((o) => {
          const base = `${o.label} −${o.spendPerDay.toLocaleString('en-US')}`;
          if (o.key === 'bomb10x' && gi.lb10xBombGemsPerDay > 0) {
            return `${base} → +${gi.lb10xBombGemsPerDay.toLocaleString('en-US')} 💎`;
          }
          return base;
        })
        .join(' • ');
      rows.push(
        el('div', { className: 'gem-income-row' }, [
          el('span', {
            className: 'gem-income-src',
            textContent: `Lootbug Spend (${lbDetails})`,
          }),
          el('strong', { className: 'gem-income-amt is-neg', textContent: `−${gi.lootbugSpendPerDay.toLocaleString('en-US')}/d` }),
        ])
      );
    }

    return el('div', { id: 'gem-income-box', className: 'gem-income-box' }, [
      el('div', { className: 'gem-income-header' }, [
        el('strong', { textContent: '💰 Gem Income' }),
        el('span', {
          className: 'badge badge-muted',
          textContent: `${claimLabel} • ${Number(gi.effGameSpeed || 0).toFixed(2)}x spd (2x on) • Gross ${gi.grossGemsPerDay.toLocaleString('en-US')}/d`,
        }),
      ]),
      metrics,
      el('div', { className: 'gem-income-breakdown' }, rows),
    ]);
  }

  function renderPlatStratBudgetBox(pb) {
    if (!pb || !pb.active) return null;

    const controls = el('div', { className: 'plat-budget-controls' }, [
      el('label', { className: 'plat-ctrl-field' }, [
        el('span', { textContent: 'Tin Bars (q)' }),
        el('input', {
          type: 'number',
          id: 'plat-tin-owned',
          min: '0',
          max: '100',
          step: '0.1',
          value: String(pb.tinOwnedQ ?? 0),
          onChange: (e) => updatePlatStratField('tinOwnedQ', Math.max(0, Number(e.target.value) || 0)),
        }),
      ]),
      el('label', { className: 'plat-ctrl-field' }, [
        el('span', { textContent: 'Current Gems' }),
        el('input', {
          type: 'number',
          id: 'plat-current-gems',
          min: '0',
          step: '50',
          value: String(pb.currentGems),
          onChange: (e) => updatePlatStratField('currentGems', Math.max(0, Math.floor(Number(e.target.value) || 0))),
        }),
      ]),
      el('label', { className: 'plat-ctrl-field' }, [
        el('span', { textContent: 'Claiming' }),
        el(
          'select',
          {
            id: 'plat-claiming-mode',
            onChange: (e) => updatePlatStratField('claimingMode', e.target.value),
          },
          [
            el('option', { value: 'casual', textContent: 'Casual (~8h + cap)', selected: pb.claimingMode === 'casual' }),
            el('option', { value: 'typical', textContent: 'Typical (~14h + cap)', selected: pb.claimingMode === 'typical' }),
            el('option', { value: 'active247', textContent: '24/7 Active', selected: pb.claimingMode === 'active247' }),
          ]
        ),
      ]),
      el('label', { className: 'plat-ctrl-field' }, [
        el('span', { textContent: 'Tin Cards' }),
        el(
          'select',
          {
            id: 'plat-tin-cards',
            onChange: (e) => updatePlatStratField('tinCardTier', e.target.value),
          },
          [
            el('option', { value: 'poly', textContent: 'Both Poly (16x)', selected: pb.tinCardTier === 'poly' }),
            el('option', { value: 'gilded', textContent: 'Both Gilded (4x)', selected: pb.tinCardTier === 'gilded' }),
            el('option', { value: 'base', textContent: 'Base (1x)', selected: pb.tinCardTier === 'base' }),
          ]
        ),
      ]),
      el('label', { className: 'plat-ctrl-field' }, [
        el('span', { textContent: 'BoP Card' }),
        el(
          'select',
          {
            id: 'plat-bop-card',
            onChange: (e) => updatePlatStratField('bopCardTier', e.target.value),
          },
          [
            el('option', { value: 'standard', textContent: 'Standard (1.5x)', selected: pb.bopCardTier === 'standard' }),
            el('option', { value: 'gilded', textContent: 'Gilded (2x)', selected: pb.bopCardTier === 'gilded' || !pb.bopCardTier }),
            el('option', { value: 'poly', textContent: 'Poly (3x)', selected: pb.bopCardTier === 'poly' }),
          ]
        ),
      ]),
    ]);

    const metrics = el('div', { className: 'plat-budget-metrics' }, [
      el('div', { className: 'plat-metric-pill' }, [
        el('span', { className: 'plat-metric-label', textContent: `Reserve (${pb.platRemaining} left)` }),
        el('strong', { textContent: `${pb.gemReserve.toLocaleString('en-US')} 💎` }),
      ]),
      el('div', { className: 'plat-metric-pill' }, [
        el('span', {
          className: 'plat-metric-label',
          textContent: `Est. Tin ETA (${pb.tinRemainingQ}q left • ${pb.tinBarsPerHrLabel || ''})`,
        }),
        el('strong', { textContent: pb.etaLabel }),
      ]),
      el('div', { className: 'plat-metric-pill' }, [
        el('span', { className: 'plat-metric-label', textContent: `Net (${pb.netGemsPerDay.toLocaleString('en-US')}/d)` }),
        el('strong', { textContent: `+${pb.netGemsEarned.toLocaleString('en-US')} 💎` }),
      ]),
      el('div', { className: 'plat-metric-pill is-highlight' }, [
        el('span', { className: 'plat-metric-label', textContent: 'Spendable Now' }),
        el('strong', { textContent: `${pb.spendableNow.toLocaleString('en-US')} 💎` }),
      ]),
    ]);

    const picks = Array.isArray(pb.affordablePicks) ? pb.affordablePicks : [];
    const picksBody =
      picks.length > 0
        ? el(
            'ul',
            { className: 'plat-meantime-list' },
            picks.map((pick) =>
              el('li', { className: 'plat-meantime-item' }, [
                el('div', { className: 'plat-meantime-main' }, [
                  el('div', { className: 'plat-meantime-head' }, [
                    el('span', { className: 'plat-tag', textContent: pick.tag }),
                    el('strong', { textContent: pick.title }),
                    el('span', { className: 'badge badge-muted', textContent: pick.costDisplay }),
                  ]),
                  pick.reason ? el('p', { className: 'plat-meantime-why', textContent: pick.reason }) : null,
                ]),
                el('button', {
                  type: 'button',
                  className: 'btn btn-secondary btn-sm',
                  textContent: '✓ Bought',
                  onClick: () => markPlatMeantimeBought(pick),
                }),
              ])
            )
          )
        : el('p', {
            className: 'plat-hold-note',
            textContent: `Hold gems — save until your ${pb.gemReserve.toLocaleString('en-US')} Gem Plat Statue reserve is covered.`,
          });

    const coreLbOn = Boolean(pb.lootbugBuys && pb.lootbugBuys.ore2x && pb.lootbugBuys.bomb10x);
    const extraLbCount = Array.isArray(pb.lootbugOptions)
      ? pb.lootbugOptions.filter((o) => o.enabled && o.key !== 'ore2x' && o.key !== 'bomb10x').length
      : 0;
    const lootbugToggle = el('label', { className: 'arch-check-row', style: 'margin-top: 0.1rem;' }, [
      el('input', {
        type: 'checkbox',
        id: 'plat-spend-lootbugs',
        checked: coreLbOn,
        onChange: (e) => togglePlatCoreLootbugs(e.target.checked),
      }),
      el('span', {
        textContent: coreLbOn
          ? `Buy Lootbug 2x Ore + 10x Bomb (−${(pb.lootbugSpendPerDay || 0).toLocaleString('en-US')} 💎/d total LB spend${extraLbCount > 0 ? ` incl. ${extraLbCount} extra` : ''}, +${(pb.lb10xBombGemsPerDay || 0).toLocaleString('en-US')} 💎/d from 10x Gem Bombs, 10x uptime ${pb.uptime10xPct ?? 0}%)`
          : `Buy Lootbug 2x Ore + 10x Bomb (off — 10x uptime ${pb.uptime10xPct ?? 0}% via Elixir only${pb.lootbugSpendPerDay > 0 ? `, −${pb.lootbugSpendPerDay.toLocaleString('en-US')} 💎/d other LB buys` : ''})`,
      }),
    ]);

    const cherryToggle = el('label', { className: 'arch-check-row', style: 'margin-top: 0.1rem;' }, [
      el('input', {
        type: 'checkbox',
        id: 'plat-cherry-to-gem',
        checked: pb.cherryTarget === 'gem',
        onChange: (e) => updatePlatStratField('cherryTarget', e.target.checked ? 'gem' : 'battery'),
      }),
      el('span', {
        textContent: `Dump Cherry into Gem Bomb (off = Battery; Bomb gems: +${(pb.gemBombGemsPerDay || 0).toLocaleString('en-US')} 💎/d)`,
      }),
    ]);

    const polyFlags = pb.polyBombCards || {};
    const polyBombsRow = el('div', { className: 'plat-poly-bombs-row' }, [
      el('span', { className: 'plat-poly-label', textContent: 'Poly (3x) Bomb Cards:' }),
      ...[
        { key: 'gem', label: 'Gem' },
        { key: 'cherry', label: 'Cherry' },
        { key: 'battery', label: 'Battery' },
        { key: 'd20', label: 'D20' },
      ].map((b) =>
        el('label', { className: `plat-poly-chip ${polyFlags[b.key] ? 'is-active' : ''}` }, [
          el('input', {
            type: 'checkbox',
            checked: Boolean(polyFlags[b.key]),
            onChange: (e) => togglePlatPolyBomb(b.key, e.target.checked),
          }),
          el('span', { textContent: b.label }),
        ])
      ),
      el('span', {
        className: 'badge badge-muted',
        textContent: `Cap +${(pb.bombCapPerDay || 0).toLocaleString('en-US')}/d`,
      }),
    ]);

    const appliedBoosts = Array.isArray(pb.appliedGoalBoosts) ? pb.appliedGoalBoosts : [];
    const appliedBoostsEl =
      appliedBoosts.length > 0
        ? el('div', { className: 'plat-applied-boosts' }, [
            el('div', { className: 'plat-applied-boosts-head' }, [
              el('span', {
                textContent: `Active goal boosts since import (${appliedBoosts.length})${pb.tinGoalBoostPct > 0 ? ` • +${pb.tinGoalBoostPct}% Tin` : ''}`,
              }),
              el('button', {
                type: 'button',
                className: 'plat-boost-bake-btn',
                textContent: 'Already in save',
                onClick: bakePlatGoalBoostsIntoSave,
              }),
            ]),
            el(
              'div',
              { className: 'plat-boost-chips' },
              appliedBoosts.map((b) =>
                el('span', { className: 'plat-boost-chip', title: b.title }, [
                  el('span', { textContent: `${b.title.replace(/^Gild |^Buy /, '')}: ${b.effect}` }),
                  el('button', {
                    type: 'button',
                    className: 'plat-boost-remove',
                    'aria-label': `Undo ${b.title}`,
                    textContent: '×',
                    onClick: () => unmarkPlatGoalBoost(b.id),
                  }),
                ])
              )
            ),
          ])
        : null;

    return el('div', { id: 'plat-strat-budget-box', className: 'plat-budget-box' }, [
      el('div', { className: 'plat-budget-header' }, [
        el('strong', { textContent: `⏳ Plat Strat Meantime Budget (${pb.platDone}/9 Statues Platinized)` }),
        el('span', {
          className: 'badge badge-muted',
          textContent: `Income ${(pb.freebieGemsPerDay + (pb.freeLbGemsPerDay || 0) + (pb.gemBombGemsPerDay || 0)).toLocaleString('en-US')}/d − Fuel ${pb.fuelGemsPerDay.toLocaleString('en-US')}/d${pb.spendLootbugs ? ` − LB ${(pb.lootbugSpendPerDay || 0).toLocaleString('en-US')}/d` : ''}`,
        }),
      ]),
      controls,
      lootbugToggle,
      cherryToggle,
      polyBombsRow,
      appliedBoostsEl,
      metrics,
      el('div', { className: 'plat-meantime-section' }, [
        el('div', { className: 'plat-meantime-title', textContent: 'Buy in the Meantime (fits inside safe budget):' }),
        picksBody,
      ]),
      el('p', {
        className: 'plat-budget-footnote',
        textContent: `${pb.bopSaturated
          ? `Auto-Bomber capped at ${(pb.bopPerHr || 0).toLocaleString('en-US')}/hr (BoP supply ${(pb.bopSupplyPerHr || 0).toLocaleString('en-US')}/hr at ${pb.bopCardMult || 2}x card + 10x buff ${pb.uptime10xPct ?? 0}% + 2x speed ${pb.uptime2xSpeedPct ?? 0}% — won't run out).`
          : `BoP charge-limited at ${(pb.bopPerHr || 0).toLocaleString('en-US')}/hr (cap ${(pb.maxAutoBopPerHr || 0).toLocaleString('en-US')}/hr; ${pb.bopCardMult || 2}x card, 10x buff ${pb.uptime10xPct ?? 0}%, 2x speed ${pb.uptime2xSpeedPct ?? 0}%).`
        } Bank fills in ${pb.bankFillLabel}. Income: Freebie (${pb.freebieGemsPerDay.toLocaleString('en-US')}/d) + Free LB (${(pb.freeLbGemsPerDay || 0).toLocaleString('en-US')}/d) + Bombs (${(pb.gemBombGemsPerDay || 0).toLocaleString('en-US')}/d, D20 ${pb.d20MaxCharges ?? 40} chg, ${pb.totalBombs ?? 12} bombs (${pb.otherBombs ?? 11} other), offline capped) − Fuel${pb.spendLootbugs ? ` & LB (2x Ore −${(pb.lbSpendOreDay || 0).toLocaleString('en-US')}/d, 10x Bomb −${(pb.lbSpendBombDay || 0).toLocaleString('en-US')}/d → +${(pb.lb10xBombGemsPerDay || 0).toLocaleString('en-US')}/d bomb gems)` : ''}${pb.stopSpendingLabel ? `; stop spending ~${pb.stopSpendingLabel} before 10q Tin (time to earn ${pb.gemReserve.toLocaleString('en-US')} 💎 reserve at ${pb.netGemsPerDay.toLocaleString('en-US')}/d net).` : '; hold gems until your Plat Statue reserve is covered.'}`,
      }),
    ]);
  }

  function renderAdvisorTab(recs) {
    const ctaBar = document.querySelector('.advisor-cta-bar');
    const ctaTitle = $('advisor-cta-title');
    const ctaSub = $('advisor-cta-subtitle');
    const ctaBtn = $('btn-advisor-import');
    if (ctaBar) {
      ctaBar.hidden = Boolean(recs && recs.hasExportStats);
    }
    if ($('tab-advisor-count')) {
      $('tab-advisor-count').textContent = String(DEFAULT_ADVISOR_CARD_ORDER.length);
    }
    if (recs && recs.hasExportStats) {
      ctaTitle.textContent = `Personalized Advisor Active (OB ${recs.saveMeta.obeliskLevel}, World ${recs.saveMeta.world})`;
      ctaSub.textContent = 'Recommendations are synced to your imported ExportStats snapshot.';
      ctaBtn.textContent = 'Re-import Save';
    } else {
      ctaTitle.textContent = 'Personalized Progression Advisor';
      ctaSub.textContent =
        'Paste your ExportStats JSON from Options → Export Stats for exact star rates, skill prerequisites, and upgrade priorities.';
      ctaBtn.textContent = 'Import Save';
    }

    const grid = $('advisor-grid');
    grid.querySelectorAll('details[id]').forEach((d) => {
      state.advisorDetailsOpen[d.id] = Boolean(d.open);
      const scroller = d.querySelector('.codes-drawer-list, .gem-queue-list, .arch-checklist-list');
      if (scroller) state.advisorDetailsScroll[d.id] = scroller.scrollTop;
    });
    grid.replaceChildren();
    const layoutBar = $('advisor-layout-bar');
    if (layoutBar) layoutBar.replaceChildren();
    if (!recs) {
      const manualHostEmpty = $('advisor-manual-inputs');
      if (manualHostEmpty) manualHostEmpty.replaceChildren();
      grid.appendChild(el('p', { className: 'empty-inline', textContent: 'Advisor engine is loading…' }));
      return;
    }

    if (layoutBar) {
      layoutBar.appendChild(
        el('span', { className: 'advisor-layout-hint', textContent: 'Drag ⋮⋮ or click ↑↓ to reorder cards' })
      );
      if (!isDefaultAdvisorCardOrder(state.advisorCardOrder)) {
        layoutBar.appendChild(
          el('button', {
            type: 'button',
            id: 'btn-reset-card-order',
            className: 'advisor-layout-reset',
            textContent: '↺ Reset order',
            onClick: resetAdvisorCardOrder,
          })
        );
      }
    }

    // Consolidated Manual Inputs panel (fields not covered by ExportStats JSON)
    const manualHost = $('advisor-manual-inputs');
    if (manualHost) {
      manualHost.replaceChildren();
      const gi = recs.gem && recs.gem.gemIncome ? recs.gem.gemIncome : null;
      const pb = recs.gem && recs.gem.platStratBudget ? recs.gem.platStratBudget : null;
      const econSource = pb || gi;
      const polyCardsVal = (recs.obelisk && recs.obelisk.polyCards !== undefined && recs.obelisk.polyCards !== null)
        ? recs.obelisk.polyCards
        : (state.obeliskPolyCards ?? 0);
      const cs = recs.gem && recs.gem.codesSummary ? recs.gem.codesSummary : null;
      const cardGilds = (recs.gem && Array.isArray(recs.gem.cardGildChecklist)) ? recs.gem.cardGildChecklist : [];
      const cardGildDone = cardGilds.filter((c) => c.owned).length;
      const archUpgs = (recs.archaeology && recs.archaeology.unlocked && Array.isArray(recs.archaeology.upgradeChecklist))
        ? recs.archaeology.upgradeChecklist
        : [];
      const archDone = archUpgs.filter((u) => u.owned).length;

      const summaryBadges = [];
      if (state.skillPointsOwned > 0) {
        summaryBadges.push(el('span', { className: 'badge badge-ob', textContent: `SP: ${state.skillPointsOwned}` }));
      }
      summaryBadges.push(el('span', { className: 'badge badge-ob', textContent: `Poly: ${polyCardsVal} (${(1 + 0.03 * polyCardsVal).toFixed(2)}x)` }));
      if (econSource) {
        summaryBadges.push(el('span', { className: 'badge badge-world', textContent: `Gems: ${Number(econSource.currentGems || 0).toLocaleString('en-US')}` }));
      }
      if (gi) {
        summaryBadges.push(el('span', { className: 'badge badge-repeatable', textContent: `Net ${gi.netGemsPerDay.toLocaleString('en-US')}/d` }));
      }
      if (cs && cs.unredeemedCount > 0) {
        summaryBadges.push(el('span', { className: 'badge badge-current', textContent: `${cs.unredeemedCount} codes` }));
      }

      const fields = [
        el('label', { className: 'plat-ctrl-field' }, [
          el('span', { textContent: 'Skill Points Owned' }),
          el('input', {
            type: 'number',
            id: 'manual-skill-points-owned',
            min: '0',
            step: '1',
            value: String(state.skillPointsOwned || 0),
            onChange: (e) => {
              state.skillPointsOwned = Math.max(0, Math.floor(Number(e.target.value) || 0));
              saveState();
              renderAll();
            },
          }),
        ]),
        el('label', { className: 'plat-ctrl-field' }, [
          el('span', { textContent: 'Poly Cards Owned' }),
          el('input', {
            type: 'number',
            id: 'manual-poly-cards',
            min: '0',
            max: '500',
            step: '1',
            value: String(polyCardsVal),
            onInput: (e) => {
              const raw = e.target.value;
              if (raw === '') return;
              const cards = Math.max(0, Math.floor(Number(raw) || 0));
              const multEl = $('manual-poly-power-mult');
              if (multEl) multEl.value = (1 + 0.03 * cards).toFixed(2);
              const obEl = $('obelisk-poly-cards');
              if (obEl) obEl.value = String(cards);
            },
            onChange: (e) => {
              const raw = e.target.value;
              state.obeliskPolyCards = raw === '' ? null : Math.max(0, Math.floor(Number(raw) || 0));
              saveState();
              renderAll();
            },
          }),
        ]),
        el('label', { className: 'plat-ctrl-field', title: 'Polychrome Power multiplier (1 + 0.03 × Poly Cards)' }, [
          el('span', { textContent: 'Poly Power Mult (x)' }),
          el('input', {
            type: 'number',
            id: 'manual-poly-power-mult',
            min: '1',
            max: '16',
            step: '0.03',
            value: (1 + 0.03 * polyCardsVal).toFixed(2),
            onInput: (e) => {
              const mult = Number(e.target.value);
              if (!Number.isFinite(mult) || mult < 1) return;
              const cards = Math.max(0, Math.round((mult - 1) / 0.03));
              const cardsEl = $('manual-poly-cards');
              if (cardsEl) cardsEl.value = String(cards);
              const obEl = $('obelisk-poly-cards');
              if (obEl) obEl.value = String(cards);
            },
            onChange: (e) => {
              const raw = e.target.value;
              if (raw === '') {
                state.obeliskPolyCards = null;
              } else {
                const mult = Math.max(1, Number(raw) || 1);
                state.obeliskPolyCards = Math.max(0, Math.round((mult - 1) / 0.03));
              }
              saveState();
              renderAll();
            },
          }),
        ]),
      ];

      if (econSource) {
        fields.push(
          el('label', { className: 'plat-ctrl-field' }, [
            el('span', { textContent: 'Current Gems' }),
            el('input', {
              type: 'number',
              id: 'manual-plat-gems',
              min: '0',
              step: '100',
              value: String(econSource.currentGems ?? 0),
              onChange: (e) => updatePlatStratField('currentGems', Math.max(0, Math.floor(Number(e.target.value) || 0))),
            }),
          ]),
          el('label', { className: 'plat-ctrl-field' }, [
            el('span', { textContent: 'Claiming Mode' }),
            el('select', {
              id: 'manual-plat-claiming',
              onChange: (e) => updatePlatStratField('claimingMode', e.target.value),
            }, [
              el('option', { value: 'casual', textContent: 'Casual (~8h + cap)', selected: econSource.claimingMode === 'casual' }),
              el('option', { value: 'typical', textContent: 'Typical (~14h + cap)', selected: econSource.claimingMode === 'typical' }),
              el('option', { value: 'active247', textContent: '24/7 Active', selected: econSource.claimingMode === 'active247' }),
            ]),
          ])
        );
      }

      if (pb) {
        fields.push(
          el('label', { className: 'plat-ctrl-field' }, [
            el('span', { textContent: 'Tin Bars Owned (q)' }),
            el('input', {
              type: 'number',
              id: 'manual-plat-tin',
              min: '0',
              max: '10',
              step: '0.1',
              value: String(pb.tinOwnedQ ?? 0),
              onChange: (e) => updatePlatStratField('tinOwnedQ', Math.max(0, Math.min(10, Number(e.target.value) || 0))),
            }),
          ]),
          el('label', { className: 'plat-ctrl-field' }, [
            el('span', { textContent: 'Tin Ore + Bar Cards' }),
            el('select', {
              id: 'manual-plat-tin-tier',
              onChange: (e) => updatePlatStratField('tinCardTier', e.target.value),
            }, [
              el('option', { value: 'poly', textContent: 'Both Poly (16x)', selected: pb.tinCardTier === 'poly' }),
              el('option', { value: 'gilded', textContent: 'Both Gilded (4x)', selected: pb.tinCardTier === 'gilded' }),
              el('option', { value: 'base', textContent: 'Base (1x)', selected: pb.tinCardTier === 'base' }),
            ]),
          ]),
          el('label', { className: 'plat-ctrl-field' }, [
            el('span', { textContent: 'BoP Bomb Card' }),
            el('select', {
              id: 'manual-plat-bop-tier',
              onChange: (e) => updatePlatStratField('bopCardTier', e.target.value),
            }, [
              el('option', { value: 'standard', textContent: 'Standard (1.5x)', selected: pb.bopCardTier === 'standard' }),
              el('option', { value: 'gilded', textContent: 'Gilded (2x)', selected: pb.bopCardTier === 'gilded' || !pb.bopCardTier }),
              el('option', { value: 'poly', textContent: 'Poly (3x)', selected: pb.bopCardTier === 'poly' }),
            ]),
          ])
        );
      }

      const lbOpts = gi && gi.hasLootbugs && Array.isArray(gi.lootbugOptions) ? gi.lootbugOptions : [];
      const lbAvailKeys = lbOpts.map((o) => o.key);
      const lootbugBuysRow = lbOpts.length > 0
        ? el('div', { className: 'manual-lootbug-row' }, [
            el('div', { className: 'manual-lootbug-head' }, [
              el('span', { className: 'plat-poly-label', textContent: 'Lootbug Gem Buys:' }),
              el('div', { className: 'lb-preset-group' }, [
                el('button', {
                  type: 'button',
                  className: 'lb-preset-btn',
                  textContent: 'None',
                  onClick: () => applyLootbugPreset('none', lbAvailKeys),
                }),
                el('button', {
                  type: 'button',
                  className: 'lb-preset-btn',
                  textContent: 'Ore+10x',
                  onClick: () => applyLootbugPreset('plat', lbAvailKeys),
                }),
                el('button', {
                  type: 'button',
                  className: 'lb-preset-btn',
                  textContent: 'All',
                  onClick: () => applyLootbugPreset('all', lbAvailKeys),
                }),
              ]),
              el('span', {
                className: 'badge badge-muted',
                textContent: `−${(gi.lootbugSpendPerDay || 0).toLocaleString('en-US')} 💎/d`,
              }),
            ]),
            el(
              'div',
              { className: 'manual-lootbug-chips' },
              lbOpts.map((opt) =>
                el(
                  'label',
                  {
                    className: `plat-poly-chip ${opt.enabled ? 'is-active' : ''}`,
                    title: `${opt.buff} • ${opt.effCost}💎 (base ${opt.baseCost}💎) • weight ${opt.weight}/${opt.totalGemWeight} (~${opt.procsPerDay}/d${opt.enabled ? `, −${opt.spendPerDay.toLocaleString('en-US')}💎/d` : ''})`,
                  },
                  [
                    el('input', {
                      type: 'checkbox',
                      checked: Boolean(opt.enabled),
                      onChange: (e) => toggleLootbugBuy(opt.key, e.target.checked),
                    }),
                    el('span', { textContent: opt.label }),
                    el('span', { className: 'lb-chip-cost', textContent: `${opt.effCost}💎` }),
                  ]
                )
              )
            ),
          ])
        : null;

      const droneOpts = gi && Array.isArray(gi.droneOptions) ? gi.droneOptions : [];
      const hasVoidDrone = droneOpts.some((o) => o.key === 'void');
      const fueledDroneOpts = droneOpts.filter((o) => o.fueled);
      const droneSlots = (gi && gi.droneSlots) || 1;
      const droneConfigRow = droneOpts.length > 0
        ? el('div', { className: 'manual-drone-row' }, [
            el('div', { className: 'manual-drone-head' }, [
              el('span', { className: 'plat-poly-label', textContent: 'Fueled Drones:' }),
              el('div', { className: 'lb-preset-group' }, [
                el('button', {
                  type: 'button',
                  className: 'lb-preset-btn',
                  textContent: 'None',
                  onClick: () => applyDronePreset('none', droneOpts),
                }),
                el('button', {
                  type: 'button',
                  className: 'lb-preset-btn',
                  textContent: 'Elixir',
                  onClick: () => applyDronePreset('elixir', droneOpts),
                }),
                hasVoidDrone
                  ? el('button', {
                      type: 'button',
                      className: 'lb-preset-btn',
                      textContent: 'Elixir+Void',
                      onClick: () => applyDronePreset('plat', droneOpts),
                    })
                  : null,
                gi.droneConfigCustom && recs.hasExportStats
                  ? el('button', {
                      type: 'button',
                      className: 'lb-preset-btn',
                      textContent: '↺ From Save',
                      onClick: () => applyDronePreset('save', droneOpts),
                    })
                  : null,
              ]),
              el('span', {
                className: `badge ${gi.fueledDroneCount > droneSlots ? 'is-over-slots' : 'badge-muted'}`,
                textContent: `${gi.fueledDroneCount}/${droneSlots} slots`,
              }),
              el('span', {
                className: 'badge badge-muted',
                textContent: `−${(gi.fuelGemsPerDay || 0).toLocaleString('en-US')} 💎/d`,
              }),
            ]),
            el(
              'div',
              { className: 'manual-drone-chips' },
              droneOpts.map((opt) =>
                el(
                  'label',
                  {
                    className: `plat-poly-chip ${opt.fueled ? 'is-active' : ''}`,
                    title: `${opt.label} Drone • Grade ${opt.grade} • ~${opt.durationSec}s game (~${opt.realDurationSec}s real) • −${opt.fuelGemsPerDay.toLocaleString('en-US')} 💎/d${opt.effectSummary ? ` • ${opt.effectSummary}` : ''}`,
                  },
                  [
                    el('input', {
                      type: 'checkbox',
                      checked: Boolean(opt.fueled),
                      onChange: (e) => toggleDroneFueled(opt.key, e.target.checked, droneOpts),
                    }),
                    el('span', { textContent: opt.label }),
                    el('span', {
                      className: 'lb-chip-cost',
                      textContent: opt.fueled ? `−${opt.fuelGemsPerDay}💎` : `G${opt.grade}`,
                    }),
                  ]
                )
              )
            ),
            fueledDroneOpts.length > 0
              ? el('div', { className: 'manual-drone-grades' }, [
                  el('span', { className: 'plat-poly-label', textContent: 'Fuel Grades:' }),
                  ...fueledDroneOpts.map((opt) =>
                    el('label', { className: 'drone-grade-pill' }, [
                      el('span', { textContent: `${opt.label} G` }),
                      el('input', {
                        type: 'number',
                        className: 'drone-grade-input',
                        min: '0',
                        max: '50',
                        step: '1',
                        value: String(opt.grade),
                        'aria-label': `${opt.label} drone fuel grade`,
                        onChange: (e) => setDroneFuelGrade(opt.key, e.target.value, droneOpts),
                      }),
                    ])
                  ),
                ])
              : null,
          ])
        : null;

      const togglesRow = econSource
        ? el('div', { className: 'manual-inputs-toggles' }, [
            el('div', { className: 'plat-poly-bombs-row' }, [
              el('span', { className: 'plat-poly-label', textContent: 'Poly (3x) Bomb Cards:' }),
              ...[
                { key: 'gem', label: 'Gem' },
                { key: 'cherry', label: 'Cherry' },
                { key: 'battery', label: 'Battery' },
                { key: 'd20', label: 'D20' },
              ].map((b) =>
                el('label', { className: `plat-poly-chip ${(econSource.polyBombCards || {})[b.key] ? 'is-active' : ''}` }, [
                  el('input', {
                    type: 'checkbox',
                    checked: Boolean((econSource.polyBombCards || {})[b.key]),
                    onChange: (e) => togglePlatPolyBomb(b.key, e.target.checked),
                  }),
                  el('span', { textContent: b.label }),
                ])
              ),
            ]),
            el('label', { className: 'arch-check-row', style: 'margin: 0;' }, [
              el('input', {
                type: 'checkbox',
                id: 'manual-plat-cherry',
                checked: econSource.cherryTarget === 'gem',
                onChange: (e) => updatePlatStratField('cherryTarget', e.target.checked ? 'gem' : 'battery'),
              }),
              el('span', { textContent: 'Cherry → Gem Bomb' }),
            ]),
            lootbugBuysRow,
            droneConfigRow,
          ])
        : null;

      const openCardAndDrawer = (cardId, drawerId) => {
        state.advisorDetailsOpen[drawerId] = true;
        const drawer = $(drawerId);
        if (drawer) drawer.open = true;
        const cardEl = $(cardId);
        if (cardEl) {
          cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          cardEl.classList.add('is-highlighted');
          setTimeout(() => cardEl.classList.remove('is-highlighted'), 1600);
        }
      };

      const trackerButtons = [];
      if (cardGilds.length > 0) {
        trackerButtons.push(
          el('button', {
            type: 'button',
            className: 'manual-tracker-btn',
            textContent: `🃏 Card Gilds (${cardGildDone}/${cardGilds.length})`,
            onClick: () => openCardAndDrawer('advisor-card-gem', 'gem-unified-queue'),
          })
        );
      }
      if (cs) {
        trackerButtons.push(
          el('button', {
            type: 'button',
            className: 'manual-tracker-btn',
            textContent: `🎁 Codes (${cs.unredeemedCount} available)`,
            onClick: () => openCardAndDrawer('advisor-card-gem', 'gem-codes-drawer'),
          })
        );
      }
      const mcsTop = recs.gem && recs.gem.miscCardsSummary ? recs.gem.miscCardsSummary : null;
      if (mcsTop && mcsTop.totalObtainAvailable > 0) {
        trackerButtons.push(
          el('button', {
            type: 'button',
            className: 'manual-tracker-btn',
            textContent: `🃏 Misc Cards (${mcsTop.unobtainedCount} free • ${mcsTop.ungildedHighCount} gild)`,
            onClick: () => openCardAndDrawer('advisor-card-gem', 'gem-misc-cards-drawer'),
          })
        );
      }
      if (archUpgs.length > 0) {
        trackerButtons.push(
          el('button', {
            type: 'button',
            className: 'manual-tracker-btn',
            textContent: `🏺 Arch Upgrades (${archDone}/${archUpgs.length})`,
            onClick: () => openCardAndDrawer('advisor-card-archaeology', 'arch-upgrade-levels-drawer'),
          })
        );
      }

      const trackersStrip = trackerButtons.length > 0
        ? el('div', { className: 'manual-trackers-strip' }, [
            el('span', { className: 'manual-trackers-label', textContent: 'Manual checklists:' }),
            ...trackerButtons,
          ])
        : null;

      const panel = el('details', {
        id: 'manual-inputs-panel',
        className: 'manual-inputs-panel',
        open: Boolean(state.manualInputsOpen),
        onToggle: (e) => {
          state.manualInputsOpen = Boolean(e.currentTarget.open);
        },
      }, [
        el('summary', { className: 'manual-inputs-summary' }, [
          el('span', { className: 'manual-inputs-title', textContent: '⚙️ Manual Inputs (Not in ExportStats JSON)' }),
          el('div', { className: 'manual-inputs-badges' }, summaryBadges),
        ]),
        el('div', { className: 'manual-inputs-body' }, [
          el('div', { className: 'manual-inputs-grid' }, fields),
          togglesRow,
          trackersStrip,
        ]),
      ]);
      manualHost.appendChild(panel);
    }

    const cardMap = {};

    // 1. Gem Priority Card
    {
      const r = recs.gem;
      const priorityBannerEl = r.priorityBanner
        ? el('div', { className: `gem-priority-banner${r.w3QuickDipActive ? ' is-w3-dip' : ''}` }, [
            el('span', { textContent: r.priorityBanner }),
          ])
        : null;
      const deferredList = Array.isArray(r.deferredSteps) ? r.deferredSteps : [];
      const deferredEl =
        deferredList.length > 0
          ? el(
              'div',
              { className: 'gem-deferred-box' },
              deferredList.map((d) =>
                el('p', {
                  className: 'gem-deferred-note',
                  textContent: `Waiting on pet level: ${d.title} — ${d.note}`,
                })
              )
            )
          : null;

      const queueItems = Array.isArray(r.queue) ? r.queue : [];
      const unifiedQueueEl =
        queueItems.length > 0
          ? el('details', { className: 'advisor-queue-details', id: 'gem-unified-queue', open: true }, [
              el('summary', { textContent: `Next in Queue (${queueItems.length})` }),
              el(
                'div',
                { className: 'gem-queue-list' },
                queueItems.map((q) =>
                  el('label', { className: 'gem-queue-row', title: q.reason || '' }, [
                    el('input', {
                      type: 'checkbox',
                      checked: false,
                      onChange: () => {
                        if (q.isVeinResearch && q.targetResearchedCount) {
                          setLevelOverride('veinResearched', null, q.targetResearchedCount, `Researched ${q.veinName}`);
                        } else {
                          toggleManualOwned('ownedGems', q.manualToggleId || q.id, q.title);
                        }
                      },
                    }),
                    el('div', { className: 'gem-queue-body' }, [
                      el('div', { className: 'gem-queue-head' }, [
                        q.w3QuickDip
                          ? el('span', { className: 'badge badge-current', textContent: 'W3 Quick Dip' })
                          : q.isCodeUnlock
                          ? el('span', { className: 'badge badge-current', textContent: 'Code' })
                          : q.focusW3
                          ? el('span', { className: 'badge badge-world', textContent: 'W3 Path' })
                          : q.optional
                          ? el('span', { className: 'badge badge-priority-optional', textContent: 'Optional' })
                          : null,
                        q.isVeinResearch
                          ? el('span', { className: 'badge badge-repeatable', textContent: 'Vein Research' })
                          : q.isCardGild
                          ? el('span', { className: 'badge badge-repeatable', textContent: 'Card Gild' })
                          : null,
                        el('strong', { textContent: q.title }),
                        q.code
                          ? el('button', {
                              type: 'button',
                              className: 'code-copy-btn',
                              textContent: 'Copy',
                              title: `Copy ${q.code}`,
                              onClick: (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                copyCodeToClipboard(q.code);
                              },
                            })
                          : null,
                        q.cost ? el('span', { className: 'badge badge-muted', textContent: q.cost }) : null,
                      ]),
                    ]),
                  ])
                )
              ),
            ])
          : null;

      const gemFooterEl = el('div', { className: 'advisor-card-footer' }, [
        el('span', { className: 'badge badge-ob', textContent: `Unlocks OB ${r.unlockObelisk ?? 0}` }),
        el('div', { className: 'advisor-footer-links' }, [
          ...(Array.isArray(r.externalTools)
            ? r.externalTools.map((t) =>
                el('a', {
                  href: t.url,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                  className: 'item-source-link',
                  textContent: t.label,
                })
              )
            : []),
          r.sourceUrl
            ? el('a', {
                href: r.sourceUrl,
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'item-source-link',
                textContent: 'Wiki Guide ↗',
              })
            : null,
        ]),
      ]);

      const cs = r.codesSummary;
      const renderCodeRow = (c, isLocked) =>
        el('label', { className: `code-row ${c.redeemed ? 'is-redeemed' : ''} ${isLocked ? 'is-locked' : ''}` }, [
          !isLocked
            ? el('input', {
                type: 'checkbox',
                checked: Boolean(c.redeemed),
                onChange: () => toggleManualOwned('ownedGems', c.toggleId, `Code: ${c.code}`),
              })
            : null,
          el('div', { className: 'code-row-body' }, [
            el('div', { className: 'code-row-head' }, [
              el('span', { className: 'code-pill', textContent: c.code }),
              c.cloudSave ? el('span', { className: 'badge badge-ob', textContent: 'Cloud' }) : null,
              isLocked
                ? el('span', { className: 'badge badge-muted', textContent: c.requiresLabel })
                : c.founder
                ? el('span', { className: 'badge badge-priority-optional', textContent: c.requiresLabel })
                : el('button', {
                    type: 'button',
                    className: 'code-copy-btn',
                    textContent: 'Copy',
                    onClick: (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      copyCodeToClipboard(c.code);
                    },
                  }),
            ]),
            el('div', { className: 'advisor-subbox-note', textContent: c.reward }),
          ]),
        ]);

      const codesDrawerEl =
        cs && (cs.available.length > 0 || cs.upcoming.length > 0)
          ? el('details', { className: 'advisor-queue-details', id: 'gem-codes-drawer' }, [
              el('summary', {
                textContent: `🎁 Redeemable Codes (${cs.unredeemedCount} available • ${cs.redeemedCount}/${cs.totalAvailable} redeemed)`,
              }),
              el('div', { className: 'codes-drawer-list' }, [
                ...cs.available.map((c) => renderCodeRow(c, false)),
                cs.upcoming.length > 0
                  ? el('div', { className: 'codes-section-label', textContent: 'Upcoming (Locked)' })
                  : null,
                ...cs.upcoming.map((c) => renderCodeRow(c, true)),
                cs.founder && cs.founder.length > 0
                  ? el('div', { className: 'codes-section-label', textContent: 'Founder Only (Optional)' })
                  : null,
                ...(cs.founder || []).map((c) => renderCodeRow(c, false)),
              ]),
            ])
          : null;

      const mcs = r.miscCardsSummary;
      const renderMiscGildRow = (c) =>
        el('label', { className: `code-row ${c.gilded ? 'is-redeemed' : ''}` }, [
          el('input', {
            type: 'checkbox',
            checked: Boolean(c.gilded),
            onChange: () => toggleManualOwned('ownedGems', c.gildToggleId, `Gilded ${c.name} Misc Card`),
          }),
          el('div', { className: 'code-row-body' }, [
            el('div', { className: 'code-row-head' }, [
              el('span', { className: 'code-pill', textContent: c.name }),
              c.gemIncomeTag && c.gemIncomeTag !== 'No Direct Gem'
                ? el('span', {
                    className: `badge ${c.gemIncomeRank <= 2 ? 'badge-world' : 'badge-ob'}`,
                    textContent: c.gemIncomeTag,
                    title: c.gemIncomeNote || '',
                  })
                : null,
              el('span', { className: 'badge badge-ob', textContent: `Poly ${c.polyOdds}` }),
              el('span', { className: 'badge badge-muted', textContent: `${c.gildGemCost.toLocaleString('en-US')} Gems` }),
              !c.obtained && !c.gilded
                ? el('span', { className: 'badge badge-priority-optional', textContent: 'Need base' })
                : null,
            ]),
            el('div', {
              className: 'advisor-subbox-note',
              textContent: `${c.effectStandard} → ${c.effectGilded} → ${c.effectPoly}`,
            }),
          ]),
        ]);

      const renderMiscObtainRow = (c, isLocked) =>
        el('label', { className: `code-row ${c.obtained ? 'is-redeemed' : ''} ${isLocked ? 'is-locked' : ''}` }, [
          !isLocked
            ? el('input', {
                type: 'checkbox',
                checked: Boolean(c.obtained),
                onChange: () => toggleManualOwned('ownedGems', c.obtainToggleId, `Obtained ${c.name} Misc Card`),
              })
            : null,
          el('div', { className: 'code-row-body' }, [
            el('div', { className: 'code-row-head' }, [
              el('span', { className: 'code-pill', textContent: c.name }),
              isLocked
                ? el('span', { className: 'badge badge-muted', textContent: c.requiresLabel })
                : el('span', { className: 'badge badge-ob', textContent: c.stdOdds }),
              isLocked && c.gildTier !== 'skip'
                ? el('span', { className: 'badge badge-world', textContent: `Poly ${c.polyOdds}` })
                : null,
            ]),
            el('div', {
              className: 'advisor-subbox-note',
              textContent: `${c.howToObtain} • ${c.effectStandard}`,
            }),
          ]),
        ]);

      const miscCardsDrawerEl =
        mcs && (mcs.obtainAvailable.length > 0 || mcs.obtainUpcoming.length > 0)
          ? el('details', { className: 'advisor-queue-details', id: 'gem-misc-cards-drawer' }, [
              el('summary', {
                textContent: `🃏 Misc Cards (${mcs.unobtainedCount} to obtain • ${mcs.ungildedHighCount} worth gilding)`,
              }),
              el('div', { className: 'codes-drawer-list' }, [
                mcs.gildHighAvailable.length > 0
                  ? el('div', {
                      className: 'codes-section-label',
                      textContent: `Worth Gilding — Sorted by Gem Income (${mcs.remainingHighGems.toLocaleString('en-US')} Gems left)`,
                    })
                  : null,
                ...mcs.gildHighAvailable.map((c) => renderMiscGildRow(c)),
                mcs.gildPolyCountAvailable.length > 0
                  ? el('div', {
                      className: 'codes-section-label',
                      textContent: `Cheap Poly Card Count — Trivial to Polychrome (1,500 Gems each)`,
                    })
                  : null,
                ...mcs.gildPolyCountAvailable.map((c) => renderMiscGildRow(c)),
                mcs.obtainAvailable.length > 0
                  ? el('div', {
                      className: 'codes-section-label',
                      textContent: `Misc Cards to Obtain (Free — Unlocked Now)`,
                    })
                  : null,
                ...mcs.obtainAvailable.map((c) => renderMiscObtainRow(c, false)),
                mcs.obtainUpcoming.length > 0
                  ? el('div', { className: 'codes-section-label', textContent: 'Upcoming (Locked)' })
                  : null,
                ...mcs.obtainUpcoming.map((c) => renderMiscObtainRow(c, true)),
              ]),
            ])
          : null;

      const buildGemActions = () =>
        r.manualToggleId
          ? el('div', { className: 'advisor-card-actions' }, [
              el('button', {
                type: 'button',
                className: 'btn btn-secondary btn-sm',
                textContent: r.nextVeinResearch
                  ? '✓ Mark Researched'
                  : r.nextIsCode
                  ? '✓ Mark Redeemed'
                  : '✓ Mark Owned',
                onClick: () => {
                  if (r.nextVeinResearch && r.nextVeinResearch.targetResearchedCount) {
                    setLevelOverride('veinResearched', null, r.nextVeinResearch.targetResearchedCount, `Researched ${r.nextVeinResearch.name || r.nextVeinResearch.veinName}`);
                  } else {
                    toggleManualOwned('ownedGems', r.manualToggleId, r.nextAction);
                  }
                },
              }),
              r.nextIsCode && r.nextCode
                ? el('button', {
                    type: 'button',
                    className: 'btn btn-secondary btn-sm',
                    textContent: `📋 Copy ${r.nextCode}`,
                    onClick: () => copyCodeToClipboard(r.nextCode),
                  })
                : null,
            ])
          : null;

      const ownedGemsMap = (state.manualState && state.manualState.ownedGems) || {};
      const ownedAtImportMap = (state.manualState && state.manualState.ownedGemsAtImport) || {};
      const gemStepTitleById = {};
      const gemCatSteps = (window.IOM_ADVISOR_CATALOG && Array.isArray(window.IOM_ADVISOR_CATALOG.gemPriority))
        ? window.IOM_ADVISOR_CATALOG.gemPriority
        : [];
      for (const gs of gemCatSteps) {
        if (gs && gs.id) gemStepTitleById[gs.id] = gs.title || gs.id;
      }
      const rcgs = r.remainingCardGildsSummary;
      const remainingCardGildsEl =
        rcgs && Array.isArray(rcgs.rows) && rcgs.rows.length > 0
          ? el(
              'details',
              {
                className: 'advisor-queue-details',
                id: 'gem-remaining-card-gilds-drawer',
                open: rcgs.isActiveStep ? true : undefined,
              },
              [
                el('summary', {
                  textContent: `🗂 Ideal Category Gild Order (${rcgs.doneCount}/${rcgs.totalCount} done)`,
                }),
                el(
                  'div',
                  { className: 'codes-drawer-list' },
                  rcgs.rows.map((row) =>
                    el('label', { className: `code-row ${row.done ? 'is-redeemed' : ''}${row.unlocked ? '' : ' is-locked'}` }, [
                      el('input', {
                        type: 'checkbox',
                        checked: row.done,
                        onChange: () => toggleManualOwned('ownedGems', row.toggleId, row.name),
                      }),
                      el('div', { className: 'code-row-body' }, [
                        el('div', { className: 'code-row-head' }, [
                          el('span', { className: 'code-pill', textContent: `${row.order}. ${row.name}` }),
                          el('span', {
                            className: `badge ${row.progressLabel ? 'badge-world' : 'badge-muted'}`,
                            textContent: row.progressLabel || row.costLabel,
                          }),
                          !row.unlocked
                            ? el('span', { className: 'badge badge-priority-optional', textContent: 'World 4' })
                            : null,
                        ]),
                        el('div', {
                          className: 'advisor-subbox-note',
                          textContent: row.reason,
                        }),
                      ]),
                    ])
                  )
                ),
              ]
            )
          : null;

      const manualGemMarks = Object.keys(ownedGemsMap)
        .filter((id) => ownedGemsMap[id] && !ownedAtImportMap[id] && !id.startsWith('misc-obtain-') && !id.startsWith('misc-gild-') && !id.startsWith('cat-gild-'))
        .map((id) => ({ kind: 'ownedGems', id, title: gemStepTitleById[id] || id }));
      const loVeinResearched = (state.manualState && state.manualState.levelOverrides && state.manualState.levelOverrides.veinResearched) || 0;
      if (loVeinResearched > 0) {
        manualGemMarks.push({
          kind: 'veinResearched',
          id: 'veinResearched',
          title: `Vein Research manual override (${loVeinResearched} researched)`,
        });
      }

      const manualGemUndoDrawerEl =
        manualGemMarks.length > 0
          ? el('details', { className: 'advisor-queue-details', id: 'gem-manual-undo-drawer' }, [
              el('summary', { textContent: `↩ Marked Owned Manually (${manualGemMarks.length}) — Undo` }),
              el(
                'div',
                { className: 'arch-checklist-list' },
                manualGemMarks.map((item) =>
                  el('div', { className: 'arch-check-row', style: 'justify-content: space-between; gap: 0.4rem;' }, [
                    el('span', { textContent: item.title }),
                    el('button', {
                      type: 'button',
                      className: 'upgrade-reset-btn',
                      textContent: 'Undo',
                      onClick: () => {
                        if (item.kind === 'veinResearched') {
                          clearLevelOverrides(['veinResearched'], 'Vein Research');
                        } else {
                          toggleManualOwned('ownedGems', item.id, item.title);
                        }
                      },
                    }),
                  ])
                )
              ),
            ])
          : null;

      const gemIncomeEl = renderGemIncomeBox(r.gemIncome);
      const platBudgetEl = renderPlatStratBudgetBox(r.platStratBudget);
      const isWideGem = Boolean(platBudgetEl);
      const gemLeftCol = el('div', { className: 'gem-wide-left' }, [
        renderExplicitNextBox(r.nextAction, r.cost, r.reason),
        buildGemActions(),
        remainingCardGildsEl,
        manualGemUndoDrawerEl,
        gemIncomeEl,
        priorityBannerEl,
        deferredEl,
        unifiedQueueEl,
        codesDrawerEl,
        miscCardsDrawerEl,
        gemFooterEl,
      ]);

      const card = el(
        'article',
        { id: 'advisor-card-gem', className: `advisor-card ${isWideGem ? 'is-wide' : ''}` },
        isWideGem
          ? [
              el('div', { className: 'advisor-card-header' }, [
                el('h3', { className: 'advisor-card-title', textContent: '💎 Next Gem Purchase' }),
                el('span', { className: 'badge badge-world', textContent: r.currentStatus || 'Active' }),
              ]),
              el('div', { className: 'gem-wide-body' }, [gemLeftCol, platBudgetEl]),
            ]
          : [
              el('div', { className: 'advisor-card-header' }, [
                el('h3', { className: 'advisor-card-title', textContent: '💎 Next Gem Purchase' }),
                el('span', { className: 'badge badge-world', textContent: r.currentStatus || 'Active' }),
              ]),
              renderExplicitNextBox(r.nextAction, r.cost, r.reason),
              buildGemActions(),
              remainingCardGildsEl,
              manualGemUndoDrawerEl,
              gemIncomeEl,
              priorityBannerEl,
              deferredEl,
              unifiedQueueEl,
              codesDrawerEl,
              miscCardsDrawerEl,
              gemFooterEl,
            ]
      );
      cardMap.gem = { el: card, isWide: isWideGem };
    }

    // 2. Skill-Tree Card
    {
      const r = recs.skillTree;
      const hasMultiLevel =
        r.unlocked &&
        typeof r.currentLevel === 'number' &&
        typeof r.targetLevel === 'number' &&
        r.targetLevel > r.currentLevel;
      const actionText = hasMultiLevel
        ? `${r.nextAction} (Lv ${r.currentLevel} → Lv ${r.targetLevel})`
        : r.nextAction;
      const pathSteps = Array.isArray(r.pathToGoal) ? r.pathToGoal : [];
      const breadcrumbEl =
        pathSteps.length > 1
          ? el('div', { className: 'prereq-breadcrumb' }, [
              el('span', { textContent: 'Path:' }),
              ...pathSteps.flatMap((step, idx) => {
                const isLast = idx === pathSteps.length - 1;
                const prefix = idx === 0 ? 'Buy ' : '';
                const stepLvTag =
                  typeof step.currentLevel === 'number' &&
                  typeof step.targetLevel === 'number' &&
                  step.targetLevel > step.currentLevel &&
                  (step.targetLevel > 1 || step.currentLevel > 0)
                    ? ` (Lv ${step.currentLevel} → Lv ${step.targetLevel})`
                    : '';
                const label = isLast ? `unlocks ${step.name}${stepLvTag}` : `${step.name}${stepLvTag}`;
                const parts = [
                  el('span', {
                    className: `prereq-step ${isLast ? 'is-goal' : ''}`,
                    textContent: `${prefix}${label}`,
                  }),
                ];
                if (!isLast) parts.push(el('span', { textContent: '→' }));
                return parts;
              }),
            ])
          : null;

      const spControls = r.unlocked
        ? el('div', { className: 'skill-sp-controls' }, [
            el('label', { className: 'plat-ctrl-field skill-sp-field' }, [
              el('span', { textContent: 'Skill Points Owned' }),
              el('input', {
                type: 'number',
                id: 'skill-points-owned',
                min: '0',
                step: '1',
                value: String(state.skillPointsOwned || 0),
                onChange: (e) => {
                  state.skillPointsOwned = Math.max(0, Math.floor(Number(e.target.value) || 0));
                  saveState();
                  renderAll();
                },
              }),
            ]),
            el('span', {
              className: `badge ${r.canAffordWithSp ? 'badge-repeatable' : 'badge-muted'} skill-sp-hint`,
              textContent:
                state.skillPointsOwned > 0
                  ? r.canAffordWithSp
                    ? 'Ready to buy with SP!'
                    : `Saves ${(state.skillPointsOwned * 125).toLocaleString('en-US')} Gems (125/SP)`
                  : '1 SP = 125 Gems',
            }),
          ])
        : null;

      const skillNodesList = Array.isArray(r.nodesList) ? r.nodesList : [];
      const skillOverrideCount = skillNodesList.filter((n) => n.hasOverride).length;
      const skillOwnedTotal = skillNodesList.filter((n) => n.currentLevel > 0).length;
      const skillQuery = String(state.skillTreeSearch || '').trim().toLowerCase();
      const filteredSkillNodes = skillNodesList.filter((n) => {
        if (state.skillTreeFilter === 'owned' && n.currentLevel <= 0) return false;
        if (state.skillTreeFilter === 'unowned' && n.currentLevel > 0) return false;
        if (state.skillTreeFilter === 'edited' && !n.hasOverride) return false;
        if (skillQuery) {
          const hay = `${n.name} ${n.effect} ${n.id} ${n.tier}`.toLowerCase();
          if (!hay.includes(skillQuery)) return false;
        }
        return true;
      });

      const skillDrawerEl =
        r.unlocked && skillNodesList.length > 0
          ? el('details', { className: 'arch-checklist-details', id: 'skill-tree-nodes-drawer' }, [
              el('summary', {
                textContent: `✏️ Manage Skill Tree Nodes (${skillOwnedTotal}/${skillNodesList.length} owned${skillOverrideCount > 0 ? ` · ${skillOverrideCount} edited` : ''})`,
              }),
              el('div', { style: 'display:flex;flex-direction:column;gap:0.4rem;margin-top:0.45rem;' }, [
                el('div', { style: 'display:flex;flex-wrap:wrap;gap:0.35rem;align-items:center;' }, [
                  el('input', {
                    type: 'search',
                    className: 'arch-sim-input',
                    style: 'flex:1;min-width:140px;',
                    placeholder: 'Search skill name or effect…',
                    value: state.skillTreeSearch || '',
                    ariaLabel: 'Search Skill Tree nodes',
                    onInput: (ev) => {
                      state.skillTreeSearch = ev.target.value;
                      renderAll();
                    },
                  }),
                  skillOverrideCount > 0
                    ? el('button', {
                        type: 'button',
                        className: 'upgrade-reset-btn',
                        textContent: '↺ Reset manual',
                        onClick: clearAllSkillOverrides,
                      })
                    : null,
                ]),
                el(
                  'div',
                  { className: 'mode-pills' },
                  [
                    { id: 'all', label: `All (${skillNodesList.length})` },
                    { id: 'owned', label: `Owned (${skillOwnedTotal})` },
                    { id: 'unowned', label: `Unowned (${skillNodesList.length - skillOwnedTotal})` },
                    { id: 'edited', label: `Edited (${skillOverrideCount})` },
                  ].map((f) =>
                    el('button', {
                      type: 'button',
                      className: `mode-pill ${state.skillTreeFilter === f.id ? 'is-active' : ''}`,
                      textContent: f.label,
                      onClick: () => {
                        state.skillTreeFilter = f.id;
                        renderAll();
                      },
                    })
                  )
                ),
                el(
                  'div',
                  { className: 'arch-checklist-list', style: 'max-height:280px;' },
                  filteredSkillNodes.length > 0
                    ? filteredSkillNodes.map((sn) => {
                        const isOwned = sn.currentLevel > 0;
                        return el('div', { className: `arch-stepper-row ${isOwned ? 'is-owned' : ''}` }, [
                          el('div', { className: 'arch-stepper-info', style: 'flex-direction:column;align-items:flex-start;gap:0.1rem;' }, [
                            el('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:0.28rem;' }, [
                              sn.tier
                                ? el('span', { className: 'badge badge-muted', textContent: sn.tier })
                                : null,
                              el('span', { className: 'arch-stepper-name', style: 'white-space:normal;text-decoration:none;', textContent: sn.name }),
                              sn.hasOverride
                                ? el('span', { className: 'arch-ext-src-badge is-save', textContent: 'Manual' })
                                : null,
                            ]),
                            sn.effect
                              ? el('div', { className: 'advisor-subbox-note', style: 'font-size:0.68rem;', textContent: sn.effect })
                              : null,
                          ]),
                          el('div', { className: 'arch-stepper-controls' }, [
                            el('button', {
                              type: 'button',
                              className: `arch-stepper-btn ${isOwned ? 'is-max' : ''}`,
                              textContent: isOwned ? '✓ Owned' : '✗ Unowned',
                              title: isOwned ? `Mark ${sn.name} unowned` : `Mark ${sn.name} owned`,
                              onClick: () => setSkillNodeLevel(sn.id, isOwned ? 0 : 1, sn.name),
                            }),
                            sn.hasOverride
                              ? el('button', {
                                  type: 'button',
                                  className: 'arch-stepper-btn',
                                  textContent: '↺',
                                  title: `Revert ${sn.name} to imported save value`,
                                  onClick: () => clearSkillNodeOverride(sn.id, sn.name),
                                })
                              : null,
                          ]),
                        ]);
                      })
                    : [el('div', { className: 'advisor-subbox-note', textContent: 'No Skill Tree nodes match your filter.' })]
                ),
              ]),
            ])
          : null;

      const card = el(
        'article',
        { id: 'advisor-card-skillTree', className: `advisor-card ${r.unlocked ? '' : 'is-locked'}` },
        [
          el('div', { className: 'advisor-card-header' }, [
            el('h3', { className: 'advisor-card-title', textContent: '🌳 Next Skill Tree Purchase' }),
            el('span', {
              className: `badge ${r.unlocked ? 'badge-world' : 'badge-muted'}`,
              textContent: r.currentStatus || (r.unlocked ? 'Unlocked' : `Locked (OB ${r.unlockObelisk})`),
            }),
          ]),
          spControls,
          renderExplicitNextBox(actionText, r.cost, r.reason),
          breadcrumbEl,
          r.unlocked && r.manualToggleId
            ? el('div', { className: 'advisor-card-actions' }, [
                el('button', {
                  type: 'button',
                  className: 'btn btn-secondary btn-sm',
                  textContent: '✓ Mark Owned',
                  onClick: () => markSkillOwned(r.manualToggleId, r.targetLevel || 1, r.nextAction, r.nextSpCost || 0),
                }),
              ])
            : null,
          skillDrawerEl,
          ...renderAdvisorQueueAndFooter(r),
        ]
      );
      cardMap.skillTree = { el: card, isWide: false };
    }

    // 3. Unified Stargazing Card (Best Star to Farm + Stargazing Upgrades)
    {
      const bs = recs.bestStar;
      const r = recs.stargazing;

      // Subsection 1: Best Star to Farm
      const modes = [
        { id: 'balanced', label: 'Balanced' },
        { id: 'gem_income', label: 'Gem Income' },
        { id: 'star_economy', label: 'Star Economy' },
        { id: 'fastest_level', label: 'Fastest Level' },
      ];
      const modePills = el(
        'div',
        { className: 'mode-pills', role: 'group', 'aria-label': 'Star optimization mode' },
        modes.map((m) =>
          el('button', {
            type: 'button',
            className: `mode-pill ${state.starOptMode === m.id ? 'is-active' : ''}`,
            textContent: m.label,
            onClick: () => {
              state.starOptMode = m.id;
              saveState();
              renderAll();
            },
          })
        )
      );

      const topFloors = bs.starName ? getStarFloorEntries(bs.starName, bs.floors) : [];
      const floorBadgesEl =
        topFloors.length > 0
          ? el('div', { className: 'floor-badges' }, [
              el('span', { className: 'badge badge-muted', textContent: 'Park on:' }),
              ...topFloors.map((f) => el('span', { className: 'floor-badge', textContent: f.label })),
            ])
          : null;

      const costDisplay = bs.unlocked && bs.starName
        ? `${formatCompactNumber(bs.nextCost)} ${bs.starName} (Est. ${bs.estTimeLabel})`
        : `OB ${bs.unlockObelisk}`;

      const rankedRows = Array.isArray(bs.ranked) ? bs.ranked : [];
      const rankedTable =
        bs.unlocked && rankedRows.length > 0
          ? el('div', { className: 'ranked-stars-table-wrap' }, [
              el('table', { className: 'ranked-stars-table' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', { textContent: 'Star' }),
                    el('th', { textContent: 'Lv' }),
                    el('th', { textContent: 'Floors' }),
                    el('th', { textContent: 'Next Cost' }),
                    el('th', { textContent: 'Est. Time' }),
                    el('th', { textContent: 'Score' }),
                    el('th', { textContent: '' }),
                  ]),
                ]),
                el(
                  'tbody',
                  {},
                  rankedRows.map((row) => {
                    const fls = getStarFloorEntries(row.id || row.starName, row.floors);
                    const flStr = fls.length > 0 ? fls.map((f) => f.floor).join(', ') : '—';
                    return el('tr', {}, [
                      el('td', {}, el('strong', { textContent: row.starName })),
                      el('td', {}, [
                        el('span', {
                          textContent: `${row.currentLevel}/`,
                        }),
                        el('a', {
                          href: '#stargazing-upgrades',
                          className: 'star-cap-link',
                          title: row.capSourcesTooltip
                            ? `${row.capSourcesTooltip} — Click to jump to Stargazing Upgrades`
                            : 'Click to jump to Stargazing Upgrades',
                          textContent: String(row.capLevel),
                          onClick: (e) => {
                            e.preventDefault();
                            const target = document.getElementById('stargazing-upgrades');
                            if (target) {
                              target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                            }
                            const capDrawer = document.getElementById('stargazing-ss-cap-links');
                            if (capDrawer) capDrawer.open = true;
                          },
                        }),
                      ]),
                      el('td', { textContent: flStr }),
                      el('td', { textContent: formatCompactNumber(row.nextCost) }),
                      el('td', { textContent: row.estTimeLabel }),
                      el('td', {
                        textContent: String(Math.round(row.valuePerHour || 0)),
                        title: row.scoreBreakdown || '',
                      }),
                      el('td', {}, [
                        el('button', {
                          type: 'button',
                          className: 'upgrade-check-btn',
                          title: `Mark ${row.starName} Lv ${row.currentLevel + 1}`,
                          textContent: '+1',
                          onClick: () =>
                            setLevelOverride('stars', row.index, row.currentLevel + 1, `${row.starName} Lv ${row.currentLevel + 1}`),
                        }),
                      ]),
                    ]);
                  })
                ),
              ]),
            ])
          : null;

      const starActionsRow =
        bs.unlocked && ((bs.starName && typeof bs.starIndex === 'number') || hasAnyLevelOverride(['stars']))
          ? el('div', { className: 'advisor-card-actions' }, [
              bs.starName && typeof bs.starIndex === 'number'
                ? el('button', {
                    type: 'button',
                    className: 'btn btn-secondary btn-sm',
                    textContent: `✓ +1 Lv (${bs.starName} → Lv ${bs.currentLevel + 1})`,
                    onClick: () =>
                      setLevelOverride('stars', bs.starIndex, bs.currentLevel + 1, `${bs.starName} Lv ${bs.currentLevel + 1}`),
                  })
                : null,
              hasAnyLevelOverride(['stars'])
                ? el('button', {
                    type: 'button',
                    className: 'upgrade-reset-btn',
                    textContent: '↺ Reset',
                    onClick: () => clearLevelOverrides(['stars'], 'Stars'),
                  })
                : null,
            ])
          : null;

      const upcomingRows = Array.isArray(bs.upcoming) ? bs.upcoming : [];
      const readyUpcomingCount = upcomingRows.filter((row) => row.canDiscover && row.reachableCount > 0).length;
      const upcomingTableEl =
        bs.unlocked && upcomingRows.length > 0
          ? el('details', { className: 'advisor-queue-details', id: 'upcoming-stars-panel' }, [
              el('summary', {
                textContent: `Upcoming Stars (${upcomingRows.length})${readyUpcomingCount > 0 ? ` • ${readyUpcomingCount} ready to unlock` : ''}`,
              }),
              el('div', { className: 'ranked-stars-table-wrap', style: 'margin-top:0.4rem;' }, [
                el('table', { className: 'ranked-stars-table' }, [
                  el('thead', {}, [
                    el('tr', {}, [
                      el('th', { textContent: 'Star' }),
                      el('th', { textContent: 'Req' }),
                      el('th', { textContent: 'Floors' }),
                      el('th', { textContent: 'Unlock' }),
                      el('th', { textContent: 'Proj. Score' }),
                      el('th', { textContent: '' }),
                    ]),
                  ]),
                  el(
                    'tbody',
                    {},
                    upcomingRows.map((row) => {
                      const fls = getStarFloorEntries(row.id || row.starName, row.floors);
                      const flStr = fls.length > 0 ? fls.map((f) => f.floor).join(', ') : '—';
                      const reqLabel = row.canDiscover
                        ? (row.reachableCount > 0 ? 'Ready' : 'Floors')
                        : `Tel ${row.telescopeReq}`;
                      const reqClass = row.canDiscover && row.reachableCount > 0
                        ? 'badge badge-world'
                        : 'badge badge-muted';
                      return el('tr', {}, [
                        el('td', {}, el('strong', { textContent: row.starName })),
                        el('td', {}, el('span', { className: reqClass, textContent: reqLabel })),
                        el('td', { textContent: flStr }),
                        el('td', {
                          textContent: row.unlockCostDisplay || formatCompactNumber(row.unlockCost),
                          title: row.unlockTimeLabel || '',
                        }),
                        el('td', {
                          textContent: String(Math.round(row.valuePerHour || 0)),
                          title: row.scoreBreakdown || '',
                        }),
                        el('td', {}, [
                          el('button', {
                            type: 'button',
                            className: 'upgrade-check-btn',
                            title: `Mark ${row.starName} unlocked (Lv 1) — adds it to the active ranking`,
                            textContent: 'Unlock',
                            onClick: () =>
                              setLevelOverride('stars', row.index, 1, `${row.starName} unlocked (Lv 1)`),
                          }),
                        ]),
                      ]);
                    })
                  ),
                ]),
              ]),
            ])
          : null;

      const scoreHowEl =
        bs.unlocked && bs.scoreMethodSummary
          ? el('details', { className: 'advisor-queue-details', id: 'star-score-breakdown' }, [
              el('summary', { textContent: 'How Star Scores Work' }),
              el('p', { className: 'plat-budget-footnote', style: 'margin:0.35rem 0 0.4rem;', textContent: bs.scoreMethodSummary }),
              el(
                'ul',
                { className: 'advisor-queue-list' },
                rankedRows.map((row) =>
                  el('li', {}, [
                    el('strong', { textContent: `${row.starName}: ` }),
                    `${row.scoreBreakdown || `Score ${Math.round(row.valuePerHour || 0)}`}`,
                  ])
                )
              ),
            ])
          : null;

      const bestStarSection = el('div', { className: 'advisor-subsection', id: 'stargazing-next-star' }, [
        el('div', { className: 'advisor-subsection-header' }, [
          el('span', { textContent: '⭐ Best Star to Farm' }),
          el('span', {
            className: `badge ${bs.unlocked ? 'badge-world' : 'badge-muted'}`,
            textContent: bs.unlocked ? `Est. ${bs.estTimeLabel}` : `Locked (OB ${bs.unlockObelisk})`,
          }),
        ]),
        modePills,
        renderExplicitNextBox(bs.nextAction, costDisplay, bs.reason),
        starActionsRow,
        bs.normalizedBuffNote ? el('p', { className: 'arch-respec-note', textContent: bs.normalizedBuffNote }) : null,
        floorBadgesEl,
        rankedTable,
        upcomingTableEl,
        scoreHowEl,
      ]);

      // Subsection 2: Stargazing Upgrades
      const holdBadge =
        r.unlocked && r.holdSuperStars
          ? el('div', {
              className: 'hold-warning-badge',
              textContent: r.holdSuperStarsExplanation
                ? `⚠ ${r.holdSuperStarsExplanation}`
                : '⚠ HOLD SUPER STARS — Finish Regular Upgrades needing Super Stars first',
            })
          : null;

      const subGrid = r.unlocked
        ? el('div', { className: 'advisor-subgrid' }, [
            el('div', { className: 'advisor-subbox' }, [
              el('div', { className: 'subbox-header-row' }, [
                el('div', { className: 'advisor-subbox-label', textContent: 'Next Regular Upgrade' }),
                r.nextRegular
                  ? el('button', {
                      type: 'button',
                      className: 'upgrade-check-btn',
                      textContent: '✓ +1 Lv',
                      onClick: () =>
                        setLevelOverride(
                          'starRegular',
                          r.nextRegular.index,
                          r.nextRegular.currentLevel + 1,
                          `${r.nextRegular.name} Lv ${r.nextRegular.currentLevel + 1}`
                        ),
                    })
                  : null,
              ]),
              el('div', {
                className: 'advisor-subbox-title',
                textContent: r.nextRegular
                  ? `${r.nextRegular.name} (${r.nextRegular.currentLevel}/${r.nextRegular.maxLevel})`
                  : 'All Regular Maxed',
              }),
              r.nextRegular
                ? el('div', {
                    className: 'advisor-subbox-note',
                    textContent: `Next: ${r.nextRegular.nextCostLabel || r.nextRegular.costNote}`,
                  })
                : null,
            ]),
            el('div', { className: 'advisor-subbox' }, [
              el('div', { className: 'subbox-header-row' }, [
                el('div', { className: 'advisor-subbox-label', textContent: 'Next Super Star Upgrade' }),
                r.nextSuperStar
                  ? el('button', {
                      type: 'button',
                      className: 'upgrade-check-btn',
                      textContent: '✓ +1 Lv',
                      onClick: () =>
                        setLevelOverride(
                          'starSuper',
                          r.nextSuperStar.index,
                          r.nextSuperStar.currentLevel + 1,
                          `${r.nextSuperStar.name} Lv ${r.nextSuperStar.currentLevel + 1}`
                        ),
                    })
                  : null,
              ]),
              el('div', {
                className: 'advisor-subbox-title',
                textContent: r.nextSuperStar
                  ? `${r.nextSuperStar.name} (${r.nextSuperStar.currentLevel}/${r.nextSuperStar.maxLevel})`
                  : 'None unlocked / Maxed',
              }),
              r.nextSuperStar
                ? el('div', {
                    className: 'advisor-subbox-note',
                    textContent: r.holdSuperStars
                      ? `Skip Super Star tab until ${(r.holdSuperStarsCost || 0).toLocaleString('en-US')} SS saved for Regular milestones (${r.nextSuperStar.costNote})`
                      : r.nextSuperStar.reason || r.nextSuperStar.costNote,
                  })
                : null,
            ]),
          ])
        : null;

      const remainingVeins = Array.isArray(r.remainingVeinTotals) ? r.remainingVeinTotals : [];
      const nextLvCosts = Array.isArray(r.nextLevelCosts) ? r.nextLevelCosts : [];
      const veinsNeededDrawer =
        r.unlocked && remainingVeins.length > 0
          ? el('details', { className: 'advisor-queue-details', id: 'stargazing-veins-needed' }, [
              el('summary', {
                textContent: `Remaining Veins Needed (W${r.currentWorld || 2} Cap — ${remainingVeins.length} resources)`,
              }),
              nextLvCosts.length > 0
                ? el(
                    'ul',
                    { className: 'advisor-queue-list', style: 'margin-bottom:0.45rem;' },
                    nextLvCosts.map((nc) =>
                      el('li', {}, [
                        el('strong', { textContent: `${nc.name} Lv ${nc.nextLevel}: ` }),
                        nc.label,
                      ])
                    )
                  )
                : null,
              el('div', { className: 'ranked-stars-table-wrap' }, [
                el('table', { className: 'ranked-stars-table' }, [
                  el('thead', {}, [
                    el('tr', {}, [
                      el('th', { textContent: 'Resource' }),
                      el('th', { textContent: 'Total' }),
                      el('th', { textContent: 'Lvs' }),
                      el('th', { textContent: 'Used By' }),
                    ]),
                  ]),
                  el(
                    'tbody',
                    {},
                    remainingVeins.map((rv) =>
                      el('tr', {}, [
                        el('td', {}, el('strong', { textContent: rv.resource })),
                        el('td', { textContent: rv.totalLabel }),
                        el('td', { textContent: String(rv.levelsCount) }),
                        el('td', { textContent: rv.upgradesLabel }),
                      ])
                    )
                  ),
                ]),
              ]),
            ])
          : null;

      const ssCapLinks = Array.isArray(r.superStarCapLinks) ? r.superStarCapLinks : [];
      const ssCapLinksDrawer =
        r.unlocked && ssCapLinks.length > 0
          ? el('details', { className: 'advisor-queue-details', id: 'stargazing-ss-cap-links' }, [
              el('summary', {
                textContent: `Cap-Raising Super Star Upgrades (${ssCapLinks.filter((l) => l.currentLevel >= l.maxLevel).length}/${ssCapLinks.length} maxed)`,
              }),
              el('div', { className: 'ranked-stars-table-wrap ss-cap-table-wrap' }, [
                el('table', { className: 'ranked-stars-table ss-cap-table' }, [
                  el('thead', {}, [
                    el('tr', {}, [
                      el('th', { textContent: 'Cap Source' }),
                      el('th', { textContent: 'Lv' }),
                      el('th', { textContent: 'Increases Cap' }),
                      el('th', { textContent: '' }),
                    ]),
                  ]),
                  el(
                    'tbody',
                    {},
                    ssCapLinks.map((lnk) =>
                      el('tr', {}, [
                        el('td', { className: 'ss-cap-name-cell' }, [
                          el('strong', { textContent: lnk.name }),
                          !lnk.unlocked && lnk.currentLevel < lnk.maxLevel
                            ? el('span', { className: 'badge badge-muted', style: 'margin-left:0.35rem;', textContent: 'Locked' })
                            : null,
                        ]),
                        el('td', {
                          textContent:
                            lnk.overrideType === 'petQuest'
                              ? lnk.skinOwned
                                ? `R${lnk.rank}`
                                : 'Off'
                              : `${lnk.currentLevel}/${lnk.maxLevel}`,
                        }),
                        el('td', { className: 'ss-cap-target-cell' }, [
                          el('a', {
                            href: lnk.targetAnchor,
                            className: 'star-cap-link',
                            textContent: `${lnk.capTarget} (${lnk.bonusPerLevel})`,
                            onClick: (e) => {
                              const target = document.querySelector(lnk.targetAnchor);
                              if (target) {
                                e.preventDefault();
                                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                              }
                            },
                          }),
                        ]),
                        el('td', { className: 'ss-cap-action-cell' }, [
                          lnk.overrideType === 'petQuest'
                            ? el('div', { className: 'ss-quest-controls' }, [
                                el('label', { className: 'ss-quest-toggle-label' }, [
                                  el('input', {
                                    type: 'checkbox',
                                    checked: Boolean(lnk.skinOwned),
                                    onChange: (ev) => {
                                      const ownedNow = ev.target.checked;
                                      const encoded = ownedNow ? (Math.max(0, lnk.rank || 0) + 1) : 0;
                                      setLevelOverride(
                                        'petQuest',
                                        lnk.index,
                                        encoded,
                                        ownedNow ? `${lnk.name} ON (Rank ${Math.max(0, lnk.rank || 0)})` : `${lnk.name} OFF`
                                      );
                                    },
                                  }),
                                  el('span', { textContent: 'Skin' }),
                                ]),
                                lnk.skinOwned
                                  ? el('label', { className: 'ss-quest-rank-label' }, [
                                      el('span', { textContent: 'Rank' }),
                                      el('input', {
                                        type: 'number',
                                        min: '0',
                                        max: '99',
                                        step: '1',
                                        className: 'arch-lv-inline-input',
                                        value: String(lnk.rank || 0),
                                        title: 'Rank + 1 = level cap increase to Capricorn & Ophiuchus',
                                        onChange: (ev) => {
                                          const rankVal = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                                          setLevelOverride(
                                            'petQuest',
                                            lnk.index,
                                            rankVal + 1,
                                            `${lnk.name} Rank ${rankVal} (+${rankVal + 1} cap)`
                                          );
                                        },
                                      }),
                                    ])
                                  : null,
                              ])
                            : lnk.currentLevel < lnk.maxLevel
                              ? el('button', {
                                  type: 'button',
                                  className: 'upgrade-check-btn',
                                  title: `Mark ${lnk.name} Lv ${lnk.currentLevel + 1}`,
                                  textContent: '+1',
                                  onClick: () =>
                                    setLevelOverride(
                                      lnk.overrideType || 'starSuper',
                                      lnk.index,
                                      lnk.currentLevel + 1,
                                      `${lnk.name} Lv ${lnk.currentLevel + 1}`
                                    ),
                                })
                              : el('span', { className: 'badge badge-done', textContent: 'Max' }),
                        ]),
                      ])
                    )
                  ),
                ]),
              ]),
            ])
          : null;

      const upgradesSection = el('div', { className: 'advisor-subsection', id: 'stargazing-upgrades' }, [
        el('div', { className: 'advisor-subsection-header' }, [
          el('span', { textContent: '🔭 Stargazing Upgrades' }),
          r.holdSuperStars ? el('span', { className: 'badge badge-current', textContent: 'Hold SS' }) : null,
        ]),
        holdBadge,
        renderExplicitNextBox(r.nextAction, r.cost, r.reason),
        r.nextVeinResearchAction || hasAnyLevelOverride(['starRegular', 'starSuper'])
          ? el('div', { className: 'advisor-card-actions' }, [
              r.nextVeinResearchAction
                ? el('button', {
                    type: 'button',
                    className: 'btn btn-secondary btn-sm',
                    textContent: '✓ Mark Researched',
                    onClick: () =>
                      setLevelOverride(
                        'veinResearched',
                        null,
                        r.nextVeinResearchAction.targetResearchedCount,
                        `Researched ${r.nextVeinResearchAction.name}`
                      ),
                  })
                : null,
              hasAnyLevelOverride(['starRegular', 'starSuper'])
                ? el('button', {
                    type: 'button',
                    className: 'upgrade-reset-btn',
                    textContent: '↺ Reset manual checks',
                    onClick: () => clearLevelOverrides(['starRegular', 'starSuper'], 'Stargazing Upgrades'),
                  })
                : null,
            ])
          : null,
        subGrid,
        ssCapLinksDrawer,
        veinsNeededDrawer,
      ]);

      const mergedExtTools = [...(Array.isArray(bs.externalTools) ? bs.externalTools : []), ...(Array.isArray(r.externalTools) ? r.externalTools : [])];
      const sgFooterSource = Object.assign({}, r, { externalTools: mergedExtTools.length > 0 ? mergedExtTools : undefined });

      const card = el(
        'article',
        { id: 'advisor-card-stargazing', className: `advisor-card ${r.unlocked ? '' : 'is-locked'}` },
        [
          el('div', { className: 'advisor-card-header' }, [
            el('h3', { className: 'advisor-card-title', textContent: '🔭 Stargazing' }),
            el('span', {
              className: `badge ${r.unlocked ? 'badge-world' : 'badge-muted'}`,
              textContent: r.unlocked ? 'Unlocked' : `Locked (OB ${r.unlockObelisk})`,
            }),
          ]),
          bestStarSection,
          upgradesSection,
          ...renderAdvisorQueueAndFooter(sgFooterSource),
        ]
      );
      cardMap.stargazing = { el: card, isWide: false };
    }

    // 4. Construct Card (Vein Research & 2x Spawn, Statues & Monuments)
    if (recs.construct) {
      const c = recs.construct;
      const vu = c.veinUpgrades;
      const veinSectionEl =
        vu && vu.unlocked
          ? el('div', { className: 'advisor-subsection', id: 'construct-vein-upgrades' }, [
              el('div', { className: 'vein-section-header' }, [
                el('span', { textContent: '🪨 Vein Research & 2x Spawn' }),
                el('span', {
                  className: 'badge badge-muted',
                  textContent: `${vu.researchedCount}/${vu.totalVeins} unlocked • ${vu.spawn2xCount}/${vu.totalVeins} 2x`,
                }),
              ]),
              vu.veinBlocker
                ? el('div', { className: 'hold-warning-badge', textContent: `⚠ ${vu.veinBlocker}` })
                : null,
              vu.statsSummary
                ? el('div', { className: 'vein-stats-row' }, [
                    el('span', { className: 'badge badge-ob', textContent: `Spawn ${Number(vu.statsSummary.spawnRateMulti || 1).toFixed(2)}x` }),
                    el('span', { className: 'badge badge-ob', textContent: `Income ${Number(vu.statsSummary.incomeMulti || 1).toFixed(2)}x` }),
                    el('span', { className: 'badge badge-ob', textContent: `Gold ${Number(vu.statsSummary.goldenChance || 0).toFixed(1)}%` }),
                    el('span', { className: 'badge badge-ob', textContent: `Rainbow ${Number(vu.statsSummary.rainbowChance || 0).toFixed(1)}%` }),
                  ])
                : null,
              el('div', { className: 'advisor-subgrid' }, [
                el('div', { className: 'advisor-subbox' }, [
                  el('div', { className: 'subbox-header-row' }, [
                    el('div', { className: 'advisor-subbox-label', textContent: 'Next Vein Research' }),
                    vu.nextResearch && !vu.nextResearch.worldLocked
                      ? el('button', {
                          type: 'button',
                          className: 'upgrade-check-btn',
                          textContent: '✓ Researched',
                          onClick: () =>
                            setLevelOverride('veinResearched', null, vu.nextResearch.index + 1, `Researched ${vu.nextResearch.name}`),
                        })
                      : null,
                  ]),
                  el('div', {
                    className: 'advisor-subbox-title',
                    textContent: vu.nextResearch
                      ? `${vu.nextResearch.name} (W${vu.nextResearch.world}${vu.nextResearch.worldLocked ? ' — Locked' : ''})`
                      : 'All Veins Researched',
                  }),
                  vu.nextResearch
                    ? el('div', { className: 'advisor-subbox-note', textContent: vu.nextResearch.unlockCost })
                    : null,
                ]),
                el('div', { className: 'advisor-subbox' }, [
                  el('div', { className: 'subbox-header-row' }, [
                    el('div', { className: 'advisor-subbox-label', textContent: 'Next 2x Vein Spawn' }),
                    vu.next2xSpawn && !vu.next2xSpawn.worldLocked && !vu.next2xSpawn.needsResearch
                      ? el('button', {
                          type: 'button',
                          className: 'upgrade-check-btn',
                          textContent: '✓ Bought 2x',
                          onClick: () =>
                            setLevelOverride('vein2xSpawn', null, vu.next2xSpawn.index + 1, `2x Spawn ${vu.next2xSpawn.name}`),
                        })
                      : null,
                  ]),
                  el('div', {
                    className: 'advisor-subbox-title',
                    textContent: vu.next2xSpawn
                      ? `${vu.next2xSpawn.name} (W${vu.next2xSpawn.world}${vu.next2xSpawn.worldLocked ? ' — Locked' : ''})`
                      : 'All 2x Spawns Bought',
                  }),
                  vu.next2xSpawn
                    ? el('div', {
                        className: 'advisor-subbox-note',
                        textContent: `${vu.next2xSpawn.needsResearch ? 'Research first • ' : ''}${vu.next2xSpawn.spawn2xCost}`,
                      })
                    : null,
                ]),
              ]),
              Array.isArray(vu.veinsList) && vu.veinsList.length > 0
                ? el('details', { className: 'arch-checklist-details' }, [
                    el('summary', { textContent: `Vein Research & 2x Spawn (${vu.researchedCount}/${vu.veinsList.length} shown)` }),
                    el(
                      'div',
                      { className: 'arch-checklist-list' },
                      vu.veinsList.map((v) =>
                        el('div', { className: `arch-check-row ${v.researched && v.has2xSpawn ? 'is-owned' : ''}` }, [
                          el('span', {
                            textContent: `${v.researched ? '✅' : '⬜'} ${v.name} (W${v.world}) — ${v.has2xSpawn ? '2x ✓' : `2x: ${v.spawn2xCost}`}`,
                          }),
                        ])
                      )
                    ),
                  ])
                : null,
            ])
          : null;

      const statueSets = (c.statues && Array.isArray(c.statues.sets)) ? c.statues.sets : [];
      const tierIcon = (tier) => (tier >= 3 ? '💎' : tier === 2 ? '✨' : tier === 1 ? '🗿' : '⬜');
      const statuesSectionEl =
        c.unlocked && statueSets.length > 0
          ? el('div', { className: 'advisor-subsection', id: 'construct-statues' }, [
              el('div', { className: 'advisor-subsection-header' }, [
                el('span', { textContent: '🗿 Statues' }),
                c.statues.nextStatueStep
                  ? el('span', { className: 'badge badge-current', textContent: c.statues.nextStatueStep.cost })
                  : el('span', { className: 'badge badge-repeatable', textContent: 'Up to date' }),
              ]),
              el(
                'div',
                { className: 'construct-statue-grid' },
                statueSets.map((set) =>
                  el('div', { className: 'construct-statue-card' }, [
                    el('div', { className: 'advisor-subbox-label', textContent: set.label }),
                    el('div', { className: 'advisor-subbox-title', textContent: set.statusSummary }),
                  ])
                )
              ),
              el('details', { className: 'arch-checklist-details' }, [
                el('summary', { textContent: 'Statue Breakdown' }),
                el(
                  'div',
                  { className: 'arch-checklist-list' },
                  statueSets.flatMap((set) =>
                    set.items.map((st) =>
                      el('div', { className: `arch-check-row ${st.tier >= 3 ? 'is-owned' : ''}` }, [
                        el('span', {
                          textContent: `${tierIcon(st.tier)} [W${set.setNum === 1 ? 1 : set.setNum === 2 ? 3 : 4}] ${st.name} — ${st.tierLabel}`,
                        }),
                      ])
                    )
                  )
                ),
              ]),
            ])
          : null;

      const monumentsList = Array.isArray(c.monuments) ? c.monuments : [];
      const monumentsSectionEl =
        c.unlocked && monumentsList.length > 0
          ? el('div', { className: 'advisor-subsection', id: 'construct-monuments' }, [
              el('div', { className: 'advisor-subsection-header' }, [
                el('span', { textContent: '🏛️ Monuments' }),
                c.nextMonument
                  ? el('span', { className: 'badge badge-ob', textContent: `Next: W${c.nextMonument.targetWorld}` })
                  : el('span', { className: 'badge badge-repeatable', textContent: 'All Built ✓' }),
              ]),
              el(
                'div',
                { className: 'construct-monument-list' },
                monumentsList.map((m) =>
                  el('div', { className: `construct-monument-row ${m.built ? 'is-built' : ''}` }, [
                    el('div', { className: 'construct-monument-main' }, [
                      el('strong', { textContent: m.name }),
                      el('span', {
                        className: `badge ${m.built ? 'badge-repeatable' : m.missingVein ? 'badge-current' : m.obReady ? 'badge-world' : 'badge-muted'}`,
                        textContent: m.statusLabel,
                      }),
                      !m.built
                        ? el('button', {
                            type: 'button',
                            className: 'upgrade-check-btn',
                            textContent: '✓ Built',
                            title: `Mark ${m.name} built (unlocks World ${m.targetWorld})`,
                            onClick: () => setLevelOverride('worldsUnlocked', null, m.targetWorld, `Built ${m.name}`),
                          })
                        : null,
                    ]),
                    !m.built ? el('div', { className: 'advisor-subbox-note', textContent: m.cost }) : null,
                    m.built && m.unlockCode && !m.unlockCodeRedeemed
                      ? el('div', { className: 'construct-monument-code' }, [
                          el('span', { textContent: `🎁 ${m.unlockCode} (${m.unlockCodeReward})` }),
                          el('button', {
                            type: 'button',
                            className: 'code-copy-btn',
                            textContent: 'Copy',
                            onClick: () => copyCodeToClipboard(m.unlockCode),
                          }),
                          el('button', {
                            type: 'button',
                            className: 'upgrade-check-btn',
                            textContent: '✓ Redeemed',
                            onClick: () => toggleManualOwned('ownedGems', m.unlockCodeStepId, `Code: ${m.unlockCode}`),
                          }),
                        ])
                      : null,
                  ])
                )
              ),
            ])
          : null;

      const card = el(
        'article',
        { id: 'advisor-card-construct', className: `advisor-card ${c.unlocked ? '' : 'is-locked'}` },
        [
          el('div', { className: 'advisor-card-header' }, [
            el('h3', { className: 'advisor-card-title', textContent: '🏗️ Construct' }),
            el('span', {
              className: `badge ${c.unlocked ? 'badge-world' : 'badge-muted'}`,
              textContent: c.unlocked ? 'Unlocked' : `Locked (OB ${c.unlockObelisk})`,
            }),
          ]),
          renderExplicitNextBox(c.nextAction, c.cost, c.reason),
          c.nextVeinResearchAction || c.nextMonumentAction || hasAnyLevelOverride(['veinResearched', 'vein2xSpawn', 'worldsUnlocked'])
            ? el('div', { className: 'advisor-card-actions' }, [
                c.nextVeinResearchAction
                  ? el('button', {
                      type: 'button',
                      className: 'btn btn-secondary btn-sm',
                      textContent: '✓ Mark Researched',
                      onClick: () =>
                        setLevelOverride(
                          'veinResearched',
                          null,
                          c.nextVeinResearchAction.targetResearchedCount,
                          `Researched ${c.nextVeinResearchAction.name}`
                        ),
                    })
                  : null,
                c.nextMonumentAction
                  ? el('button', {
                      type: 'button',
                      className: 'btn btn-secondary btn-sm',
                      textContent: '✓ Mark Built',
                      onClick: () =>
                        setLevelOverride(
                          'worldsUnlocked',
                          null,
                          c.nextMonumentAction.targetWorld,
                          `Built ${c.nextMonumentAction.name}`
                        ),
                    })
                  : null,
                hasAnyLevelOverride(['veinResearched', 'vein2xSpawn', 'worldsUnlocked'])
                  ? el('button', {
                      type: 'button',
                      className: 'upgrade-reset-btn',
                      textContent: '↺ Reset manual checks',
                      onClick: () => clearLevelOverrides(['veinResearched', 'vein2xSpawn', 'worldsUnlocked'], 'Construct'),
                    })
                  : null,
              ])
            : null,
          veinSectionEl,
          statuesSectionEl,
          monumentsSectionEl,
          ...renderAdvisorQueueAndFooter(c),
        ]
      );
      cardMap.construct = { el: card, isWide: false };
    }

    // 4c. Best Floor to Farm Card (V3.4.5 Ore & Vein Optimizer)
    if (recs.bestFloor && recs.bestFloor.unlocked) {
      const bf = recs.bestFloor;
      const isVein = bf.mode === 'vein';
      const giOpts = (recs.gem && recs.gem.gemIncome && Array.isArray(recs.gem.gemIncome.droneOptions))
        ? recs.gem.gemIncome.droneOptions
        : [];

      const modePills = el('div', { className: 'mode-pills' }, [
        el('button', {
          type: 'button',
          className: `mode-pill ${!isVein ? 'is-active' : ''}`,
          textContent: '🪨 Ore',
          onClick: () => updateFloorFarmField('mode', 'ore'),
        }),
        el('button', {
          type: 'button',
          className: `mode-pill ${isVein ? 'is-active' : ''}`,
          textContent: '💎 Vein',
          onClick: () => updateFloorFarmField('mode', 'vein'),
        }),
      ]);

      const buildGroupedOptions = (items, selectedName) => {
        const groups = {};
        for (const it of items) {
          if (!groups[it.world]) groups[it.world] = [];
          groups[it.world].push(it);
        }
        return Object.keys(groups)
          .sort((a, b) => Number(a) - Number(b))
          .map((w) =>
            el(
              'optgroup',
              { label: `World ${w}` },
              groups[w].map((it) =>
                el('option', {
                  value: it.name,
                  textContent: it.name,
                  selected: it.name === selectedName,
                })
              )
            )
          );
      };

      const targetSelect = el(
        'select',
        {
          id: 'floor-farm-target',
          className: 'floor-farm-select',
          'aria-label': isVein ? 'Select vein to farm' : 'Select ore to farm',
          onChange: (e) => updateFloorFarmField(isVein ? 'targetVein' : 'targetOre', e.target.value),
        },
        isVein
          ? buildGroupedOptions(bf.availableVeins || [], bf.targetVein)
          : buildGroupedOptions(bf.availableOres || [], bf.targetOre)
      );

      const controlsChildren = [
        el('label', { className: 'plat-ctrl-field', style: 'flex: 1 1 160px;' }, [
          el('span', { textContent: isVein ? 'Target Vein' : 'Target Ore' }),
          targetSelect,
        ]),
      ];
      if (isVein) {
        controlsChildren.push(
          el('label', { className: 'plat-ctrl-field', style: 'width: 92px;' }, [
            el('span', { textContent: 'VM Morph %' }),
            el('input', {
              type: 'number',
              id: 'floor-farm-vm-morph',
              min: '0',
              max: '100',
              step: '1',
              value: String(state.floorFarm.vmMorphAll ?? 10),
              onChange: (e) => updateFloorFarmField('vmMorphAll', Math.max(0, Math.min(100, Number(e.target.value) || 0))),
            }),
          ]),
          el('label', { className: 'plat-ctrl-field', style: 'width: 92px;' }, [
            el('span', { textContent: 'VM Gold %' }),
            el('input', {
              type: 'number',
              id: 'floor-farm-vm-gold',
              min: '0',
              max: '100',
              step: '1',
              value: String(state.floorFarm.vmMakeGold ?? 10),
              onChange: (e) => updateFloorFarmField('vmMakeGold', Math.max(0, Math.min(100, Number(e.target.value) || 0))),
            }),
          ])
        );
      }
      if (bf.world >= 4 && (bf.targetWorld || 1) < 4) {
        controlsChildren.push(
          el('label', { className: 'arch-check-row', style: 'margin: 0; align-self: flex-end;' }, [
            el('input', {
              type: 'checkbox',
              id: 'floor-farm-show-w4',
              checked: Boolean(bf.showW4Floors),
              onChange: (e) => updateFloorFarmField('showW4Floors', e.target.checked),
            }),
            el('span', { textContent: 'Show W4 floors' }),
          ])
        );
      }

      const controlsRow = el('div', { className: 'floor-farm-controls' }, controlsChildren);

      const badgeRow = el('div', { className: 'floor-farm-badges' }, [
        el('span', {
          className: `badge ${bf.useVoidDrone ? 'badge-repeatable' : 'badge-muted'}`,
          textContent: bf.useVoidDrone
            ? `Void Drone: Yes${bf.voidGainPct > 0 ? ` (+${bf.voidGainPct}%)` : ''}`
            : 'Void Drone: No',
        }),
        !isVein && bf.bombAdvice
          ? el('span', {
              className: 'badge badge-world',
              textContent: `Use ${bf.bombAdvice}${bf.bombEdgePct > 0 ? ` (+${bf.bombEdgePct}%)` : ''}`,
            })
          : null,
        isVein && bf.estVeinsPerHr !== null
          ? el('span', {
              className: 'badge badge-ob',
              textContent: `Est. ${Number(bf.estVeinsPerHr).toLocaleString('en-US')}/hr`,
            })
          : null,
      ]);

      const warnings = [];
      if (bf.veinNotResearched) {
        warnings.push(
          el('div', { className: 'hold-warning-badge', textContent: `⚠ ${bf.targetVein} is not yet researched in Construct.` })
        );
      }
      if (bf.voidEstimated) {
        warnings.push(
          el('p', {
            className: 'advisor-subbox-note',
            textContent: `Void Drone wasn't equipped in your export — portal rate estimated (${bf.voidPortalChancePct}%).`,
          })
        );
      }
      if (bf.exportedNegFloor) {
        warnings.push(
          el('p', {
            className: 'advisor-subbox-note',
            textContent: `Exported on Floor ${bf.exportFloor} (negative modifier floor) — re-export on a neutral floor for exact stats.`,
          })
        );
      }

      const droneRec = bf.recommendedDrones || { slots: 1, drones: [] };
      const droneBox =
        droneRec.drones && droneRec.drones.length > 0
          ? el('div', { className: 'floor-drone-box' }, [
              el('div', { className: 'floor-drone-head' }, [
                el('span', { className: 'plat-poly-label', textContent: `Recommended Drones (${droneRec.drones.length}/${droneRec.slots} slots):` }),
                el('button', {
                  type: 'button',
                  className: 'lb-preset-btn',
                  textContent: '⚡ Apply Loadout',
                  title: 'Apply these fueled drones to Manual Inputs',
                  onClick: () => applyRecommendedFloorDrones(droneRec.drones, giOpts),
                }),
              ]),
              el(
                'div',
                { className: 'floor-drone-chips' },
                droneRec.drones.map((d) =>
                  el('span', { className: 'plat-poly-chip is-active', title: d.role }, [
                    el('strong', { textContent: d.label }),
                    el('span', { className: 'lb-chip-cost', textContent: d.role }),
                  ])
                )
              ),
            ])
          : null;

      const medals = ['🥇', '🥈', '🥉', '4', '5', '6'];
      const rankedRows = Array.isArray(bf.rankedFloors) ? bf.rankedFloors : [];
      const tableEl =
        rankedRows.length > 0
          ? el('div', { className: 'ranked-stars-table-wrap' }, [
              el('table', { className: 'ranked-stars-table' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', { textContent: 'Rank' }),
                    el('th', { textContent: 'Floor' }),
                    el('th', { textContent: isVein ? 'Veins/hr' : '% Perfect' }),
                    el('th', { textContent: 'vs Next' }),
                    el('th', { textContent: 'Notes' }),
                  ]),
                ]),
                el(
                  'tbody',
                  {},
                  rankedRows.map((row, idx) =>
                    el('tr', {}, [
                      el('td', { textContent: medals[idx] || String(row.rank) }),
                      el('td', {}, el('strong', { textContent: row.floorLabel })),
                      el('td', {
                        textContent: isVein
                          ? `${Number(row.veinsPerHr || 0).toLocaleString('en-US')} (${row.valuePct.toFixed(0)}%)`
                          : `${row.valuePct.toFixed(1)}%`,
                      }),
                      el('td', { textContent: row.pctOverNext !== null ? `+${row.pctOverNext.toFixed(1)}%` : '—' }),
                      el('td', {}, [
                        row.isNegative ? el('span', { className: 'floor-neg-tag', textContent: 'Neg' }) : null,
                        !row.canOneShot ? el('span', { className: 'floor-neg-tag', textContent: 'No 1-shot' }) : null,
                        !row.isNegative && row.canOneShot ? el('span', { className: 'advisor-subbox-note', textContent: row.orePair || `W${row.world}` }) : null,
                      ]),
                    ])
                  )
                ),
              ]),
            ])
          : el('p', { className: 'empty-inline', textContent: 'No eligible floors found in unlocked worlds.' });

      const bfCard = el('article', { id: 'advisor-card-bestFloor', className: 'advisor-card' }, [
        el('div', { className: 'advisor-card-header' }, [
          el('h3', { className: 'advisor-card-title', textContent: '🗺️ Best Floor to Farm' }),
          el('span', { className: 'badge badge-world', textContent: `V${bf.sourceVersion} • W${bf.world}` }),
        ]),
        modePills,
        controlsRow,
        renderExplicitNextBox(
          bf.bestFloorLabel,
          bf.bestScoreLabel,
          isVein
            ? `Farming ${bf.targetVein}${bf.has2xSpawn ? ' (2x spawn owned)' : ''}.`
            : `Farming ${bf.targetOre} (World ${bf.targetWorld}).`
        ),
        badgeRow,
        ...warnings,
        droneBox,
        tableEl,
        el('div', { className: 'advisor-card-footer' }, [
          el('span', { className: 'badge badge-ob', textContent: `Up to Floor ${[42, 72, 102, 132][bf.world - 1]}` }),
          el('div', { className: 'advisor-footer-links' }, [
            el('a', {
              href: bf.sourceUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'item-source-link',
              textContent: 'Wiki Floors ↗',
            }),
          ]),
        ]),
      ]);
      cardMap.bestFloor = { el: bfCard, isWide: false };
    }

    // Card: Contract Loadout Optimizer
    if (recs.contracts) {
      const ct = recs.contracts;
      const buildPills = el(
        'div',
        { className: 'mode-pills' },
        (ct.builds || []).map((b) =>
          el('button', {
            type: 'button',
            className: `mode-pill ${ct.build === b.id ? 'is-active' : ''}`,
            textContent: b.label,
            onClick: () => updateContractOptField('build', b.id),
          })
        )
      );

      const ptsInput = el('input', {
        type: 'number',
        className: 'contract-pts-input',
        min: '0',
        step: '500',
        value: String(state.contractOpt.points !== null && state.contractOpt.points !== undefined ? state.contractOpt.points : ct.budgetCP),
        'aria-label': 'Contract Points budget',
        onChange: (e) => {
          const v = e.target.value.trim();
          updateContractOptField('points', v === '' ? null : Math.max(0, Math.floor(Number(v) || 0)));
        },
      });

      const presetRow = el('div', { className: 'contract-preset-row' }, [
        el('label', { className: 'advisor-subbox-note', textContent: 'CP:' }),
        ptsInput,
        ...[5000, 15000, 30000, 75000].map((val) =>
          el('button', {
            type: 'button',
            className: `mode-pill ${ct.budgetCP === val ? 'is-active' : ''}`,
            textContent: `${val / 1000}k`,
            onClick: () => updateContractOptField('points', val),
          })
        ),
        ct.currentSpentCP > 0
          ? el('button', {
              type: 'button',
              className: 'mode-pill',
              textContent: `↺ Save (${ct.currentSpentCP.toLocaleString('en-US')})`,
              onClick: () => updateContractOptField('points', null),
            })
          : null,
      ]);

      const metaStrip = el('div', { className: 'contract-meta-strip' }, [
        el('span', { className: 'badge badge-ob', textContent: `Spent ${ct.spentCP.toLocaleString('en-US')} / ${ct.budgetCP.toLocaleString('en-US')} CP` }),
        el('span', { className: 'badge', textContent: `Left: ${ct.remainingCP.toLocaleString('en-US')} CP` }),
        ct.capIncrease > 0 ? el('span', { className: 'badge badge-world', textContent: `Cap +${ct.capIncrease}` }) : null,
        ct.costMult < 1 ? el('span', { className: 'badge badge-world', textContent: `Cost ×${ct.costMult.toFixed(2)}` }) : null,
        ct.hasSaveContracts && ct.upgradeGainVsCurrentPct !== null
          ? el('span', {
              className: `badge ${ct.upgradeGainVsCurrentPct >= 0 ? 'badge-priority-low' : 'badge-priority-high'}`,
              textContent: `vs Save: ${ct.upgradeGainVsCurrentPct >= 0 ? '+' : ''}${ct.upgradeGainVsCurrentPct.toFixed(1)}%`,
            })
          : null,
      ]);

      const showAll = Boolean(state.contractOpt.showAll);
      const tableBodyRows = [];
      for (const wNum of [1, 2, 3, 4]) {
        const wRows = (ct.byWorld && ct.byWorld[wNum]) || [];
        const visible = showAll ? wRows : wRows.filter((r) => r.targetLv > 0 || (ct.hasSaveContracts && r.currentLv > 0));
        if (visible.length === 0) continue;
        tableBodyRows.push(
          el('tr', { className: 'contract-world-row' }, [
            el('td', { colSpan: ct.hasSaveContracts ? 5 : 4, textContent: `World ${wNum}` }),
          ])
        );
        for (const r of visible) {
          const deltaStr = r.delta === 0 ? '—' : `${r.delta > 0 ? '+' : ''}${r.delta}`;
          const deltaCls = r.delta > 0 ? 'contract-delta-pos' : (r.delta < 0 ? 'contract-delta-neg' : '');
          tableBodyRows.push(
            el('tr', {}, [
              el('td', {}, [
                el('span', { textContent: r.shortName }),
                r.isTaxOnly ? el('span', { className: 'contract-tax-tag', textContent: 'Tax' }) : null,
                !r.eligible ? el('span', { className: 'advisor-subbox-note', textContent: ` (OB ${r.obMin})` }) : null,
              ]),
              el('td', {}, el('strong', { textContent: `${r.targetLv}/${r.maxLv}` })),
              ct.hasSaveContracts ? el('td', { className: deltaCls, textContent: deltaStr }) : null,
              el('td', { textContent: r.totalCost > 0 ? r.totalCost.toLocaleString('en-US') : '—' }),
              el('td', { textContent: r.nextLvCost !== null ? r.nextLvCost.toLocaleString('en-US') : (r.eligible ? 'MAX' : '—') }),
            ])
          );
        }
      }

      const tableWrap =
        tableBodyRows.length > 0
          ? el('div', { className: 'ranked-stars-table-wrap' }, [
              el('table', { className: 'ranked-stars-table' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', { textContent: 'Upgrade' }),
                    el('th', { textContent: 'Lv' }),
                    ct.hasSaveContracts ? el('th', { textContent: 'Δ Save' }) : null,
                    el('th', { textContent: 'Spent' }),
                    el('th', { textContent: 'Next' }),
                  ]),
                ]),
                el('tbody', {}, tableBodyRows),
              ]),
            ])
          : el('p', { className: 'empty-inline', textContent: 'Increase CP budget to allocate upgrades.' });

      const toggleShowAll = el('label', { className: 'advisor-subbox-note', style: 'display:inline-flex;align-items:center;gap:0.35rem;margin-top:0.4rem;cursor:pointer;' }, [
        el('input', {
          type: 'checkbox',
          checked: showAll,
          onChange: (e) => updateContractOptField('showAll', e.target.checked),
        }),
        el('span', { textContent: 'Show 0-lv / locked upgrades' }),
      ]);

      const cCard = el('article', { id: 'advisor-card-contracts', className: `advisor-card ${ct.unlocked ? '' : 'is-locked'}` }, [
        el('div', { className: 'advisor-card-header' }, [
          el('h3', { className: 'advisor-card-title', textContent: '📜 Contract Loadout' }),
          el('span', { className: 'badge badge-world', textContent: `${ct.buildLabel} • W${ct.world}` }),
        ]),
        buildPills,
        presetRow,
        metaStrip,
        tableWrap,
        toggleShowAll,
        el('div', { className: 'advisor-card-footer' }, [
          el('span', { className: 'badge badge-ob', textContent: ct.unlocked ? `OB ${ct.obeliskLevel} • W1–W${ct.world}` : 'Unlocks OB 12' }),
          el('div', { className: 'advisor-footer-links' }, [
            el('a', {
              href: ct.sourceUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'item-source-link',
              textContent: 'Wiki Contracts ↗',
            }),
          ]),
        ]),
      ]);
      cardMap.contracts = { el: cCard, isWide: false };
    }

    // 4b. Next Obelisk Pickaxe Calculator Card
    if (recs.obelisk) {
      const r = recs.obelisk;
      const modeButtons = [
        { id: 'none', label: 'No Items (1x)' },
        { id: 'basic', label: 'Rock + Primal (2.6x)' },
        { id: 'all', label: `All Items (${Number(r.allItemsMult || 2.6 * (r.burgerMult || 3)).toFixed(1)}x)` },
      ];
      const modePills = el(
        'div',
        { className: 'mode-pills' },
        [
          ...modeButtons.map((m) =>
            el('button', {
              type: 'button',
              className: `mode-pill ${state.obeliskItemMode === m.id ? 'is-active' : ''}`,
              textContent: m.label,
              onClick: () => {
                state.obeliskItemMode = m.id;
                saveState();
                renderAll();
              },
            })
          ),
          el('button', {
            type: 'button',
            className: `mode-pill ${state.obeliskTargetFights === 1 ? 'is-active' : ''}`,
            textContent: '1-Fight',
            onClick: () => {
              state.obeliskTargetFights = 1;
              saveState();
              renderAll();
            },
          }),
          el('button', {
            type: 'button',
            className: `mode-pill ${state.obeliskTargetFights === 3 ? 'is-active' : ''}`,
            textContent: '≤3-Fight',
            onClick: () => {
              state.obeliskTargetFights = 3;
              saveState();
              renderAll();
            },
          }),
        ]
      );

      const fmtSci = (num) => {
        if (!Number.isFinite(num)) return '—';
        if (Math.abs(num) < 1e15) return formatCompactNumber(num);
        const exp = Math.floor(Math.log10(Math.abs(num)));
        return `${(num / Math.pow(10, exp)).toFixed(2)}e${exp}`;
      };

      const metricsGrid = r.hasExportStats
        ? el('div', { className: 'obelisk-metrics-grid' }, [
            el('div', { className: 'plat-metric-pill' }, [
              el('span', { className: 'plat-metric-label', textContent: `OB ${r.targetObelisk} Armor` }),
              el('strong', { textContent: fmtSci(r.effArmor) }),
            ]),
            el('div', { className: 'plat-metric-pill' }, [
              el('span', { className: 'plat-metric-label', textContent: `OB ${r.targetObelisk} HP` }),
              el('strong', { textContent: fmtSci(r.baseHp) }),
            ]),
            el('div', { className: 'plat-metric-pill' }, [
              el('span', { className: 'plat-metric-label', textContent: 'Pickaxe Dmg' }),
              el('strong', { textContent: fmtSci(r.effectiveDmg) }),
            ]),
            el('div', { className: `plat-metric-pill ${r.fightsNow <= 3 ? 'is-highlight' : ''}` }, [
              el('span', { className: 'plat-metric-label', textContent: 'Fights Now' }),
              el('strong', { textContent: Number.isFinite(r.fightsNow) ? String(r.fightsNow) : '0 dmg' }),
            ]),
          ])
        : null;

      const reqList = Array.isArray(r.requiredUpgrades) ? r.requiredUpgrades : [];
      const reqBody =
        r.hasExportStats && reqList.length > 0
          ? el(
              'ul',
              { className: 'pickaxe-plan-list' },
              reqList.map((u) =>
                el('li', { className: 'pickaxe-plan-item' }, [
                  el('div', { className: 'pickaxe-plan-meta' }, [
                    u.category ? el('span', { className: 'plat-tag', textContent: u.category }) : null,
                    el('strong', {
                      textContent: u.maxLevel === 1 ? u.name : `${u.name} (${u.levelLabel || `Lv ${u.currentLevel} → ${u.targetLevel}`})`,
                    }),
                  ]),
                  el('div', { className: 'pickaxe-plan-meta' }, [
                    u.estTimeLabel ? el('span', { className: 'badge badge-current', textContent: `~${u.estTimeLabel}` }) : null,
                    el('span', { className: 'badge badge-repeatable', textContent: u.note }),
                    el('span', { className: 'badge badge-muted', textContent: u.costBar }),
                    u.checkAction
                      ? el('button', {
                          type: 'button',
                          className: 'upgrade-check-btn',
                          textContent: '✓ Done',
                          onClick: () => applyObeliskCheckAction(u.checkAction),
                        })
                      : null,
                  ]),
                ])
              )
            )
          : r.hasExportStats && r.fightsNow <= 3
            ? el('p', { className: 'plat-hold-note', textContent: `No extra Pickaxe upgrades needed — defeat OB ${r.targetObelisk} now!` })
            : null;

      const appliedBoosts = Array.isArray(r.appliedManualBoosts) ? r.appliedManualBoosts : [];
      const appliedBoostsEl =
        appliedBoosts.length > 0 || r.hasLevelOverrides
          ? el('div', { className: 'vein-stats-row' }, [
              appliedBoosts.length > 0
                ? el('span', { className: 'badge badge-repeatable', textContent: `Manual boosts applied: ${appliedBoosts.join(', ')}` })
                : null,
              r.duckSkinManualBoost
                ? el('button', {
                    type: 'button',
                    className: 'upgrade-reset-btn',
                    title: 'If Duck Skin was already in your ExportStats, stop subtracting an extra -10% armor',
                    textContent: 'Already had Duck Skin',
                    onClick: () => applyObeliskCheckAction({ kind: 'owned_gem', id: 'buy-duck-skin', markAlreadyOwned: true, label: 'Duck Pet Skin (Not A Duck)' }),
                  })
                : null,
              r.dwarfSkinManualBoost
                ? el('button', {
                    type: 'button',
                    className: 'upgrade-reset-btn',
                    title: 'If Dwarf Skin was already in your ExportStats, stop applying an extra 1.50x damage',
                    textContent: 'Already had Dwarf Skin',
                    onClick: () => applyObeliskCheckAction({ kind: 'owned_gem', id: 'buy-dwarf-skin', markAlreadyOwned: true, label: 'Dwarf Pet Skin (Torvald the Tiny)' }),
                  })
                : null,
              r.hasLevelOverrides
                ? el('button', {
                    type: 'button',
                    className: 'upgrade-reset-btn',
                    textContent: '↺ Reset',
                    onClick: () => clearLevelOverrides(['regularUpgrades', 'gemUpgrades', 'challenges'], 'Pickaxe Plan'),
                  })
                : null,
            ])
          : null;

      const controlsRow = el('div', { className: 'plat-budget-controls', style: 'grid-template-columns: minmax(0, 1fr) 92px; align-items: center;' }, [
        el('label', { className: 'arch-check-row', style: 'margin: 0;' }, [
          el('input', {
            type: 'checkbox',
            id: 'obelisk-include-gems',
            checked: state.obeliskIncludeGems !== false,
            onChange: (e) => {
              state.obeliskIncludeGems = e.target.checked;
              saveState();
              renderAll();
            },
          }),
          el('span', { textContent: 'Include Gem purchases (Duck/Dwarf Skin, Store)' }),
        ]),
        el('label', { className: 'plat-ctrl-field' }, [
          el('span', { textContent: 'Poly Cards' }),
          el('input', {
            type: 'number',
            id: 'obelisk-poly-cards',
            min: '0',
            max: '500',
            step: '1',
            value: String(r.polyCards ?? 0),
            onInput: (e) => {
              const raw = e.target.value;
              if (raw === '') return;
              const cards = Math.max(0, Math.floor(Number(raw) || 0));
              const manualCardsEl = $('manual-poly-cards');
              if (manualCardsEl) manualCardsEl.value = String(cards);
              const multEl = $('manual-poly-power-mult');
              if (multEl) multEl.value = (1 + 0.03 * cards).toFixed(2);
            },
            onChange: (e) => {
              const raw = e.target.value;
              state.obeliskPolyCards = raw === '' ? null : Math.max(0, Math.floor(Number(raw) || 0));
              saveState();
              renderAll();
            },
          }),
        ]),
      ]);

      const rankedFeasible = Array.isArray(r.allFeasibleRanked) ? r.allFeasibleRanked : [];
      const feasibleDrawer =
        r.hasExportStats && rankedFeasible.length > 0
          ? el('details', { className: 'arch-checklist-details', id: 'obelisk-feasible-ranked' }, [
              el('summary', { textContent: `All Feasible Upgrades — Sorted by Est. Time (${rankedFeasible.length})` }),
              el(
                'div',
                { className: 'arch-checklist-list' },
                rankedFeasible.map((u) =>
                  el('div', { className: 'arch-check-row', style: 'justify-content: space-between; gap: 0.4rem;' }, [
                    el('span', {
                      textContent: `[${u.category}] ${u.name} (${u.levelLabel}) — ${u.note} • ~${u.estTimeLabel} • ${u.costBar}`,
                    }),
                    u.checkAction
                      ? el('button', {
                          type: 'button',
                          className: 'upgrade-check-btn',
                          textContent: u.maxLevel === 1 ? '✓ Done' : '✓ Max',
                          onClick: () => applyObeliskCheckAction(u.checkAction),
                        })
                      : null,
                  ])
                )
              ),
            ])
          : null;

      const lockedBarsNote =
        r.hasExportStats && Array.isArray(r.lockedBarUpgrades) && r.lockedBarUpgrades.length > 0
          ? el('p', {
              className: 'plat-budget-footnote',
              textContent: `Excluded (deeper floor not reached yet): ${r.lockedBarUpgrades.map((u) => `${u.name} (F${u.minFloor})`).join(', ')}.`,
            })
          : null;

      const capNote =
        r.hasExportStats && r.pickaxeWorldCap
          ? el('p', {
              className: 'plat-budget-footnote',
              textContent: `Upgrade Pickaxe capped at Lv ${r.pickaxeWorldCap} in current world. Gem/SP ETAs use ~${(r.gemsPerHr || 0).toLocaleString('en-US')} 💎/hr net.`,
            })
          : null;

      const shortfallNote =
        r.hasExportStats && !r.canDefeatWithUpgrades
          ? el('p', {
              className: 'obelisk-shortfall-note',
              textContent: `Shortfall after maxing feasible upgrades: ${r.remainingShortfallMult.toFixed(2)}x. Focus permanent damage (Statues, Relics, Dwarf pet, Hamburger Bonus).`,
            })
          : null;

      const itemCheckBanner =
        r.hasExportStats && r.itemReadinessStatus
          ? el(
              'div',
              { className: `obelisk-item-check ${r.canBeatWithItems ? 'is-ready' : 'is-not-ready'}` },
              [
                el('span', {
                  textContent: `${r.canBeatWithItems ? '✓' : '✗'} Items Check: ${r.itemReadinessStatus}`,
                }),
                r.canBeatWithItems && r.fightsNow > 3 && r.minItemsMode
                  ? el('button', {
                      type: 'button',
                      className: 'obelisk-item-check-btn',
                      textContent: `Use ${r.minItemsMode === 'basic' ? 'Rock + Primal' : 'All Items'}`,
                      onClick: () => {
                        state.obeliskItemMode = r.minItemsMode;
                        saveState();
                        renderAll();
                      },
                    })
                  : null,
              ]
            )
          : null;

      const card = el('article', { id: 'advisor-card-obelisk', className: 'advisor-card' }, [
        el('div', { className: 'advisor-card-header' }, [
          el('h3', { className: 'advisor-card-title', textContent: `⛏️ Next Obelisk (OB ${r.targetObelisk}) Pickaxe Plan` }),
          el('span', {
            className: `badge ${r.canBeatWithItems ? 'badge-repeatable' : 'badge-current'}`,
            textContent: r.hasExportStats
              ? r.fightsNow <= 3
                ? 'Ready Now'
                : r.canBeatWithItems
                  ? 'Ready w/ Items'
                  : r.canDefeatWithUpgrades && r.totalPlanTimeLabel
                    ? `Est. ${r.totalPlanTimeLabel}`
                    : `${r.multNeeded1Fight.toFixed(1)}x needed`
              : 'Import Save',
          }),
        ]),
        modePills,
        itemCheckBanner,
        controlsRow,
        appliedBoostsEl,
        renderExplicitNextBox(r.nextAction, r.cost, r.reason),
        metricsGrid,
        reqBody,
        feasibleDrawer,
        shortfallNote,
        lockedBarsNote,
        capNote,
        el('div', { className: 'advisor-card-footer' }, [
          el('span', { className: 'badge badge-ob', textContent: `Crit avg ${Number(r.avgCritMult || 1).toFixed(1)}x • ${r.hitsPerFight || 0} hits` }),
          el('div', { className: 'advisor-footer-links' }, [
            ...(Array.isArray(r.externalTools)
              ? r.externalTools.map((t) =>
                  el('a', {
                    href: t.url,
                    target: '_blank',
                    rel: 'noopener noreferrer',
                    className: 'item-source-link',
                    textContent: t.label,
                  })
                )
              : []),
            el('a', {
              href: r.sourceUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'item-source-link',
              textContent: 'Wiki Guide ↗',
            }),
          ]),
        ]),
      ]);
      cardMap.obelisk = { el: card, isWide: false };
    }

    // Built-in offline Rust/WASM Archaeology Simulator renderer
    const fmtSimNum = (val, decimals = 2) => {
      const n = Number(val);
      if (!Number.isFinite(n)) return '—';
      const abs = Math.abs(n);
      if (abs >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
      if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
      if (abs >= 1e4) return `${(n / 1e3).toFixed(1)}k`;
      if (decimals === 0) return Math.round(n).toLocaleString('en-US');
      return n.toFixed(decimals);
    };

    const fmtSimPct = (val, decimals = 1) => {
      const n = Number(val);
      if (!Number.isFinite(n)) return '—';
      return `${(n * 100).toFixed(decimals)}%`;
    };

    const getArchSimCtx = (r) => ({
      archRec: r,
      manualState: state.manualState,
      exportStats: state.exportStats,
      obeliskLevel: state.obeliskLevel,
      catalog: state.catalog,
    });

    const ensureArchSimCfg = (r) => {
      const bridge = window.IOM_ARCH_SIM;
      if (!bridge) return null;
      if (!state.archSimCfg) {
        state.archSimCfg = bridge.loadArchSimConfig(getArchSimCtx(r));
      }
      return state.archSimCfg;
    };

    const triggerArchSimWasmLoad = () => {
      const bridge = window.IOM_ARCH_SIM;
      if (!bridge) {
        state.archSimStatus = 'error';
        state.archSimError = 'arch_sim_bridge.js failed to load.';
        return;
      }
      if (bridge.isArchSimLoaded()) {
        state.archSimStatus = 'ready';
        state.archSimError = null;
        return;
      }
      if (state.archSimStatus === 'loading') return;
      state.archSimStatus = 'loading';
      state.archSimError = null;
      bridge.loadArchSimWasm().then((res) => {
        if (res && res.ok) {
          state.archSimStatus = 'ready';
          state.archSimError = null;
        } else {
          state.archSimStatus = 'error';
          state.archSimError = (res && res.error) || 'Failed to instantiate WASM engine.';
        }
        renderAll();
      });
    };

    const renderArchSimDrawer = (r) => {
      const bridge = window.IOM_ARCH_SIM;
      if (!bridge) {
        return el('details', { className: 'advisor-queue-details', id: 'arch-simulator-drawer' }, [
          el('summary', { textContent: '⚡ Archaeology Simulator (Rust/WASM)' }),
          el('div', {
            className: 'arch-sim-error-box',
            textContent: 'arch_sim_bridge.js not loaded. Ensure arch_sim_wasm.js and arch_sim_bridge.js are present.',
          }),
        ]);
      }

      if (bridge.isArchSimLoaded() && state.archSimStatus !== 'ready') {
        state.archSimStatus = 'ready';
        state.archSimError = null;
      }

      const cfg = ensureArchSimCfg(r);
      const persistCfg = () => bridge.saveArchSimConfig(cfg);
      const statTotal = cfg.baseStats.reduce((a, b) => a + (Number(b) || 0), 0);

      const badgeText =
        state.archSimStatus === 'ready'
          ? `Rust/WASM ready (v${bridge.getArchSimVersion() ?? 1})`
          : state.archSimStatus === 'loading'
          ? 'Loading WASM…'
          : state.archSimStatus === 'error'
          ? 'WASM load error'
          : 'Open to boot WASM';
      const badgeClass =
        state.archSimStatus === 'ready'
          ? 'arch-sim-badge'
          : state.archSimStatus === 'error'
          ? 'arch-sim-badge is-error'
          : 'arch-sim-badge is-loading';

      const lastElapsed =
        (state.archSimOptResult && state.archSimOptResult.elapsedMs) ||
        (state.archSimResult && state.archSimResult.elapsedMs) ||
        null;

      const handleRunSim = async () => {
        if (!bridge.isArchSimLoaded()) {
          state.archSimStatus = 'loading';
          renderAll();
          const loaded = await bridge.loadArchSimWasm();
          if (!loaded.ok) {
            state.archSimStatus = 'error';
            state.archSimError = loaded.error;
            renderAll();
            return;
          }
          state.archSimStatus = 'ready';
          state.archSimError = null;
        }
        try {
          persistCfg();
          state.archSimResult = bridge.runArchSim(cfg);
          try {
            if (typeof bridge.traceArchRun === 'function') {
              state.archSimTrace = bridge.traceArchRun(cfg);
            }
          } catch {
            state.archSimTrace = null;
          }
          state.archSimError = null;
          renderAll();
        } catch (err) {
          state.archSimError = err instanceof Error ? err.message : String(err);
          renderAll();
        }
      };

      const computeArchStatBudget = (c) => {
        const ascTier = Math.max(0, Math.min(2, Number(c.ascension) || 0));
        const archLv = Math.max(0, Math.floor(Number(c.archLevel) || 0));
        const a1StatPtBonus = ascTier >= 1 ? Math.max(0, Math.floor(Number(c.upgradeLevels && c.upgradeLevels[12]) || 0)) : 0;
        const baseCaps = Array.isArray(bridge.BASE_STAT_CAPS) ? bridge.BASE_STAT_CAPS : [50, 50, 25, 25, 25, 10, 10];
        const capBonus = (Number(c.upgradeLevels && c.upgradeLevels[45]) || 0) >= 1 ? 5 : 0;
        let maxPossiblePts = 0;
        for (let ci = 0; ci < 7; ci += 1) {
          if (ci === 5 && ascTier < 1) continue;
          if (ci === 6 && ascTier < 2) continue;
          maxPossiblePts += (Number(baseCaps[ci]) || 0) + capBonus;
        }
        const levelPts = archLv + a1StatPtBonus;
        const currentSum = (Array.isArray(c.baseStats) ? c.baseStats : []).slice(0, 7).reduce((acc, v) => acc + (Number(v) || 0), 0);
        return Math.min(
          maxPossiblePts,
          Math.max(Number(c.optTotalPoints) || 0, levelPts, currentSum)
        );
      };

      const sumStats7 = (arr) => (Array.isArray(arr) ? arr : []).slice(0, 7).reduce((acc, v) => acc + (Number(v) || 0), 0);

      const renderArchProgressBar = (label, pctRaw, isActive) => {
        if (!label && !isActive) return null;
        const pct = Math.max(0, Math.min(100, Math.round(Number(pctRaw) || 0)));
        const isDone = !isActive && pct >= 100;
        return el('div', { className: 'arch-sim-progress-wrap', role: 'progressbar', 'aria-valuenow': String(pct), 'aria-valuemin': '0', 'aria-valuemax': '100' }, [
          el('div', { className: 'arch-sim-progress-meta' }, [
            el('span', { textContent: label || (isActive ? 'Working…' : '') }),
            pct > 0 || isActive
              ? el('span', { className: 'arch-sim-progress-pct', textContent: `${pct}%` })
              : null,
          ]),
          el('div', { className: 'arch-sim-progress-track' }, [
            el('div', {
              className: `arch-sim-progress-fill${isActive ? ' is-active' : isDone ? ' is-done' : ''}`,
              style: `width:${isActive ? Math.max(4, pct) : pct}%`,
            }),
          ]),
        ]);
      };

      const calcWeightedFragPerMin = (simOut, fragWeights) => {
        const ws = Array.isArray(fragWeights) ? fragWeights : [];
        let sum = 0;
        for (let i = 0; i < 7; i += 1) {
          const w = Number(ws[i]);
          if (Number.isFinite(w) && w > 0) {
            sum += (Number(simOut && simOut.fragPerMinMean && simOut.fragPerMinMean[i]) || 0) * w;
          }
        }
        return Number.isFinite(sum) ? sum : 0;
      };

      const scoreSimForTarget = (simOut, target, fragWeights, requirePosSpeed, allRoundRef) => {
        if (!simOut) return 0;
        if (requirePosSpeed) {
          const spd = Number(simOut.speedPoolDeltaPerMin && simOut.speedPoolDeltaPerMin.mean) || 0;
          if (spd < 0) return -1e9 + spd * 1e3;
        }
        switch (target) {
          case 0: return Number(simOut.highestFloor && simOut.highestFloor.mean) || 0;
          case 1: return Number(simOut.xpPerMin && simOut.xpPerMin.mean) || 0;
          case 2: return Number(simOut.blocksPerMin && simOut.blocksPerMin.mean) || 0;
          case 3: return Number(simOut.speedPoolDeltaPerMin && simOut.speedPoolDeltaPerMin.mean) || 0;
          case 4: case 5: case 6: case 7: case 8: case 9: case 10:
            return Number(simOut.fragPerMinMean && simOut.fragPerMinMean[target - 4]) || 0;
          case 11: return Number(simOut.cardEv && simOut.cardEv.basePerMin) || 0;
          case 12: return Number(simOut.cardEv && simOut.cardEv.polyPerMin) || 0;
          case 13: return Number(simOut.cardEv && simOut.cardEv.infPerMin) || 0;
          case 14: return Number(simOut.cardEv && simOut.cardEv.totalPerMin) || 0;
          case 15: return calcWeightedFragPerMin(simOut, fragWeights);
          case 16: {
            // Scale-invariant geometric mean of weighted fragments and XP/min
            // (matches optimizer.rs; strictly transitive, no moving baseline oscillation)
            const frag = calcWeightedFragPerMin(simOut, fragWeights);
            const xp = Number(simOut.xpPerMin && simOut.xpPerMin.mean) || 0;
            const raw = frag > 0 && xp > 0 ? Math.sqrt(frag * xp) : 0;
            if (allRoundRef && allRoundRef.geom > 1e-12) {
              return raw / allRoundRef.geom;
            }
            return raw;
          }
          default: return 0;
        }
      };

      const handleStopOptimize = () => {
        state.archSimOptStopRequested = true;
      };

      const handleOptimize = async () => {
        if (state.archSimOptRunning) {
          state.archSimOptStopRequested = true;
          return;
        }
        if (!bridge.isArchSimLoaded()) {
          state.archSimStatus = 'loading';
          renderAll();
          const loaded = await bridge.loadArchSimWasm();
          if (!loaded.ok) {
            state.archSimStatus = 'error';
            state.archSimError = loaded.error;
            renderAll();
            return;
          }
          state.archSimStatus = 'ready';
          state.archSimError = null;
        }

        const target = Number(cfg.optTarget) || 0;
        const useRandomSeeds = Boolean(cfg.optRandomSeedPerEval);
        const requirePosSpeed = Boolean(cfg.optRequirePosSpeedDelta);
        const confirmRuns = useRandomSeeds ? Math.max(Number(cfg.runs) || 200, 200) : Math.max(Number(cfg.runs) || 200, 100);
        const MAX_ROUNDS = 25;
        const REQUIRED_STABLE = useRandomSeeds ? 3 : 1;

        state.archSimOptRunning = true;
        state.archSimOptStopRequested = false;
        state.archSimOptStatus = 'Starting convergence search…';
        state.archSimOptProgress = 4;
        state.archSimError = null;
        persistCfg();
        renderAll();

        const yieldUi = () => new Promise((resolve) => setTimeout(resolve, 0));

        try {
          const tStart = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
          let totalEvals = 0;
          let maxPhase = 0;

          // Baseline confirmation sim
          const baseCfg = {
            ...cfg,
            baseStats: cfg.baseStats.slice(0, 7),
            runs: confirmRuns,
          };
          const baseConfirm = bridge.runArchSim(baseCfg);
          const allRoundRef = target === 16
            ? (() => {
                const f = calcWeightedFragPerMin(baseConfirm, cfg.fragWeights);
                const x = Number(baseConfirm.xpPerMin && baseConfirm.xpPerMin.mean) || 0;
                return { frag: f, xp: x, geom: f > 0 && x > 0 ? Math.sqrt(f * x) : 0 };
              })()
            : null;
          const baselineScore = scoreSimForTarget(baseConfirm, target, cfg.fragWeights, requirePosSpeed, allRoundRef);

          const statBudget = computeArchStatBudget(cfg);
          let globalBestStats = cfg.baseStats.slice(0, 7);
          let globalBestScore = baselineScore;
          let globalBestSim = baseConfirm;
          let stableRounds = 0;
          let round = 0;
          let stopReason = 'converged';

          while (round < MAX_ROUNDS) {
            if (state.archSimOptStopRequested || state.activeTab !== 'archsim') {
              stopReason = 'stopped';
              break;
            }
            round += 1;
            const roundCfg = {
              ...cfg,
              baseStats: globalBestStats.slice(0, 7),
              optTotalPoints: statBudget,
            };
            const res = bridge.optimizeArchStats(roundCfg, target, statBudget);
            totalEvals += Number(res.opt.evaluations) || 0;
            maxPhase = Math.max(maxPhase, Number(res.opt.phaseReached) || 0);

            const candStats = res.opt.bestStats.slice(0, 7);
            const sameStats = candStats.every((v, idx) => v === globalBestStats[idx]);

            // Fresh confirmation sim so noisy rounds can never regress global best
            const confCfg = {
              ...cfg,
              baseStats: candStats,
              runs: confirmRuns,
              seed: useRandomSeeds
                ? Math.floor(Math.random() * 0xffffffff)
                : Number(cfg.seed) || 0,
            };
            const candSim = bridge.runArchSim(confCfg);
            const candScore = scoreSimForTarget(candSim, target, cfg.fragWeights, requirePosSpeed, allRoundRef);

            const fillsUnspent = sumStats7(globalBestStats) < statBudget && sumStats7(candStats) > sumStats7(globalBestStats);
            const improved = !sameStats && (fillsUnspent || candScore > globalBestScore * 1.0001);
            if (improved) {
              globalBestStats = candStats;
              globalBestScore = candScore;
              globalBestSim = candSim;
              stableRounds = 0;
            } else {
              stableRounds += 1;
            }

            const totalMs = (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()) - tStart;
            const impPct = baselineScore > 0 && globalBestScore >= 0
              ? ((globalBestScore - baselineScore) / Math.abs(baselineScore)) * 100
              : (baselineScore < 0 && globalBestScore >= 0 ? 100 : 0);

            state.archSimOptResult = {
              opt: {
                target,
                phaseReached: maxPhase,
                evaluations: totalEvals,
                bestStats: globalBestStats.slice(0, 7),
                baselineScore,
                bestScore: globalBestScore,
                improvementPct: impPct,
              },
              baselineSim: baseConfirm,
              sim: globalBestSim,
              elapsedMs: totalMs,
              optRunsPerEval: cfg.optRunsPerEval,
              randomSeed: useRandomSeeds,
              rounds: round,
              stableRounds,
              requiredStable: REQUIRED_STABLE,
            };
            state.archSimResult = { ...globalBestSim, elapsedMs: totalMs };
            state.archSimOptStatus =
              `Iterating round ${round}… · stable ${stableRounds}/${REQUIRED_STABLE} · ${totalEvals} evals · best ${fmtSimNum(globalBestScore, 2)} (${impPct >= 0 ? '+' : ''}${fmtSimNum(impPct, 2)}%)`;
            const stabilityFrac = REQUIRED_STABLE > 0 ? Math.min(1, stableRounds / REQUIRED_STABLE) : 0;
            const roundFrac = Math.min(1, round / MAX_ROUNDS);
            state.archSimOptProgress = Math.min(98, Math.round(Math.max(roundFrac * 85, stabilityFrac * 95, 8)));

            if (stableRounds >= REQUIRED_STABLE) {
              stopReason = 'converged';
              break;
            }
            renderAll();
            await yieldUi();
          }

          if (round >= MAX_ROUNDS && stopReason === 'converged' && stableRounds < REQUIRED_STABLE) {
            stopReason = 'max_rounds';
          }

          // Update trace once at the end with the converged best stats
          try {
            if (typeof bridge.traceArchRun === 'function') {
              state.archSimTrace = bridge.traceArchRun({ ...cfg, baseStats: globalBestStats.slice(0, 7) });
            }
          } catch {
            state.archSimTrace = null;
          }

          const finalImpPct = baselineScore > 0 && globalBestScore >= 0
            ? ((globalBestScore - baselineScore) / Math.abs(baselineScore)) * 100
            : (baselineScore < 0 && globalBestScore >= 0 ? 100 : 0);
          state.archSimOptStatus =
            stopReason === 'converged'
              ? `✓ Converged after ${round} round${round === 1 ? '' : 's'} · ${totalEvals} evals · ${finalImpPct >= 0 ? '+' : ''}${fmtSimNum(finalImpPct, 2)}%`
              : stopReason === 'stopped'
              ? `⏹ Stopped after ${round} round${round === 1 ? '' : 's'} (kept best found)`
              : `Reached ${MAX_ROUNDS} rounds · ${totalEvals} evals (kept best found)`;
          state.archSimOptProgress = stopReason === 'stopped' ? state.archSimOptProgress : 100;
        } catch (err) {
          state.archSimError = err instanceof Error ? err.message : String(err);
          state.archSimOptStatus = '';
          state.archSimOptProgress = 0;
        } finally {
          state.archSimOptRunning = false;
          state.archSimOptStopRequested = false;
          renderAll();
        }
      };

      const handleResetDefaults = () => {
        bridge.clearArchSimConfig();
        state.archSimCfg = bridge.buildDefaultArchStateFromApp(getArchSimCtx(r));
        bridge.saveArchSimConfig(state.archSimCfg);
        state.archSimResult = null;
        state.archSimOptResult = null;
        showToast('Reset simulator config to save defaults.');
        renderAll();
      };

      const handleSyncChecklistUpgrades = () => {
        const defaults = bridge.buildDefaultArchStateFromApp(getArchSimCtx(r));
        for (const def of bridge.INTERNAL_UPGRADE_DEFS) {
          if (def.catalogId) {
            cfg.upgradeLevels[def.row] = defaults.upgradeLevels[def.row];
          }
        }
        cfg.hadesIdolLevel = defaults.hadesIdolLevel;
        persistCfg();
        showToast('Synced Archaeology upgrades & Hades idol from checklist.');
        renderAll();
      };

      const handleExportCfg = () => {
        const txt = JSON.stringify(bridge.normalizeConfig(cfg), null, 2);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(
            () => showToast('Copied simulator config JSON to clipboard.'),
            () => showToast('Clipboard copy blocked by browser.')
          );
        } else {
          showToast('Clipboard API unavailable.');
        }
      };

      const handleImportCfg = () => {
        const raw = typeof window !== 'undefined' ? window.prompt('Paste simulator config JSON:') : null;
        if (!raw) return;
        try {
          const parsed = JSON.parse(raw);
          state.archSimCfg = bridge.normalizeConfig(parsed);
          bridge.saveArchSimConfig(state.archSimCfg);
          state.archSimResult = null;
          state.archSimOptResult = null;
          showToast('Imported simulator config JSON.');
          renderAll();
        } catch {
          showToast('Invalid JSON — config unchanged.');
        }
      };

      const simRes = state.archSimResult;
      const optRes = state.archSimOptResult;
      const viz = typeof window !== 'undefined' ? window.IOM_ARCH_VIZ : null;
      const vizPanelEl =
        viz && (simRes || state.archSimTrace)
          ? viz.createPlaybackPanel({
              trace: state.archSimTrace,
              simRes,
              isOpenCheck: () => state.activeTab === 'archsim',
              onRequestTrace: () => {
                try {
                  if (bridge.isArchSimLoaded() && typeof bridge.traceArchRun === 'function') {
                    const tr = bridge.traceArchRun(cfg);
                    state.archSimTrace = tr;
                    return tr;
                  }
                } catch (err) {
                  state.archSimError = err instanceof Error ? err.message : String(err);
                  renderAll();
                }
                return null;
              },
            })
          : null;

      const makeKpi = (label, value, sub, toneClass = '') =>
        el('div', { className: 'arch-sim-kpi' }, [
          el('div', { className: 'arch-sim-kpi-label', textContent: label }),
          el('div', { className: `arch-sim-kpi-val ${toneClass}`.trim(), textContent: value }),
          sub ? el('div', { className: 'arch-sim-kpi-sub', textContent: sub }) : null,
        ]);

      const simResultsEl = simRes
        ? el('div', { style: 'display:flex;flex-direction:column;gap:0.5rem;' }, [
            el('div', { className: 'arch-sim-kpi-grid' }, [
              makeKpi(
                'Highest Floor',
                `${fmtSimNum(simRes.highestFloor.mean, 1)} ± ${fmtSimNum(simRes.highestFloor.ci95Half, 1)}`,
                `p10 ${fmtSimNum(simRes.highestFloor.p10, 0)} · p50 ${fmtSimNum(simRes.highestFloor.p50, 0)} · p90 ${fmtSimNum(simRes.highestFloor.p90, 0)}`
              ),
              makeKpi(
                'XP / min',
                fmtSimNum(simRes.xpPerMin.mean, 1),
                `±${fmtSimNum(simRes.xpPerMin.ci95Half, 1)} · p50 ${fmtSimNum(simRes.xpPerMin.p50, 1)}`
              ),
              makeKpi(
                'Blocks / min',
                fmtSimNum(simRes.blocksPerMin.mean, 1),
                `±${fmtSimNum(simRes.blocksPerMin.ci95Half, 1)} · p50 ${fmtSimNum(simRes.blocksPerMin.p50, 1)}`
              ),
              makeKpi(
                'Avg Run Time',
                `${fmtSimNum(simRes.runTimeSec.mean, 1)}s`,
                `p10 ${fmtSimNum(simRes.runTimeSec.p10, 0)}s · p50 ${fmtSimNum(simRes.runTimeSec.p50, 0)}s · p90 ${fmtSimNum(simRes.runTimeSec.p90, 0)}s`
              ),
              makeKpi(
                'Speed Pool Δ/min',
                `${simRes.speedPoolDeltaPerMin.mean >= 0 ? '+' : ''}${fmtSimNum(simRes.speedPoolDeltaPerMin.mean, 2)}`,
                `p50 ${fmtSimNum(simRes.speedPoolDeltaPerMin.p50, 2)} · ±${fmtSimNum(simRes.speedPoolDeltaPerMin.ci95Half, 2)}`,
                simRes.speedPoolDeltaPerMin.mean > 0 ? 'is-pos' : simRes.speedPoolDeltaPerMin.mean < 0 ? 'is-neg' : ''
              ),
              makeKpi(
                'Stamina Waste',
                `${fmtSimNum(simRes.staminaWastePct.mean, 1)}%`,
                `p50 ${fmtSimNum(simRes.staminaWastePct.p50, 1)}% · ${simRes.runsCompleted} runs`
              ),
            ]),
            (simRes.hitFloorCap || simRes.hitIterCap)
              ? el('div', {
                  className: 'arch-sim-error-box',
                  textContent: `Safety guard triggered: ${simRes.hitFloorCap ? 'max_floor_cap hit' : ''}${simRes.hitFloorCap && simRes.hitIterCap ? ' & ' : ''}${simRes.hitIterCap ? 'max_iterations hit' : ''}.`,
                })
              : null,
            el('div', { className: 'arch-sim-derived-bar' }, [
              el('span', { className: 'arch-sim-derived-pill' }, ['Max Sta ', el('strong', { textContent: fmtSimNum(simRes.derived.maxSta, 0) })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['Dmg ', el('strong', { textContent: fmtSimNum(simRes.derived.damage, 1) })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['Enr Dmg ', el('strong', { textContent: fmtSimNum(simRes.derived.enragedDamage, 1) })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['Armor Pen ', el('strong', { textContent: fmtSimNum(simRes.derived.armorPen, 1) })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['Crit ', el('strong', { textContent: fmtSimPct(simRes.derived.critCh) })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['Super ', el('strong', { textContent: fmtSimPct(simRes.derived.superCh) })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['Ultra ', el('strong', { textContent: fmtSimPct(simRes.derived.ultraCh) })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['Inf Mult ', el('strong', { textContent: `${fmtSimNum(simRes.derived.infMult, 2)}×` })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['XP Mult ', el('strong', { textContent: `${fmtSimNum(simRes.derived.expMult, 2)}×` })]),
              el('span', { className: 'arch-sim-derived-pill' }, ['Frag Mult ', el('strong', { textContent: `${fmtSimNum(simRes.derived.fragMult, 2)}×` })]),
            ]),
            el('div', { className: 'arch-sim-table-wrap' }, [
              el('table', { className: 'arch-sim-table' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', {
                      textContent: cfg.cardEvUnownedOnly
                        ? 'Fragment / Card EV (unowned only)'
                        : 'Fragment / Card EV',
                    }),
                    el('th', { textContent: 'Mean / 1k s' }),
                    el('th', { textContent: 'p50 / 1k s' }),
                  ]),
                ]),
                el('tbody', {}, [
                  ...bridge.FRAG_NAMES.map((fname, idx) =>
                    el('tr', {}, [
                      el('td', { textContent: `${fname} Frags` }),
                      el('td', { textContent: fmtSimNum(simRes.fragPerMinMean[idx] * (1000 / 60), 2) }),
                      el('td', { textContent: fmtSimNum(simRes.fragPerMinP50[idx] * (1000 / 60), 2) }),
                    ])
                  ),
                  el('tr', {}, [
                    el('td', { textContent: 'Card EV — Base (/min)' }),
                    el('td', { textContent: fmtSimNum(simRes.cardEv.basePerMin, 4) }),
                    el('td', { textContent: '—' }),
                  ]),
                  el('tr', {}, [
                    el('td', { textContent: 'Card EV — Poly' }),
                    el('td', { textContent: fmtSimNum(simRes.cardEv.polyPerMin, 4) }),
                    el('td', { textContent: '—' }),
                  ]),
                  el('tr', {}, [
                    el('td', { textContent: 'Card EV — Infernal' }),
                    el('td', { textContent: fmtSimNum(simRes.cardEv.infPerMin, 4) }),
                    el('td', { textContent: '—' }),
                  ]),
                ]),
              ]),
            ]),
          ])
        : null;

      const optResultsEl = optRes
        ? (() => {
            const targetId = Number(optRes.opt.target);
            const targetLabel = (bridge.OPT_TARGETS.find((t) => t.id === targetId) || {}).label || 'Objective';
            const isFragTarget = (targetId >= 4 && targetId <= 10) || targetId === 15;
            const scale = isFragTarget ? (1000 / 60) : 1;
            const baseFlr = optRes.baselineSim && optRes.baselineSim.highestFloor ? Number(optRes.baselineSim.highestFloor.mean) || 0 : 0;
            const bestFlr = optRes.sim && optRes.sim.highestFloor ? Number(optRes.sim.highestFloor.mean) || 0 : 0;
            const flrDelta = bestFlr - baseFlr;
            const baseObj = (Number(optRes.opt.baselineScore) || 0) * scale;
            const bestObj = (Number(optRes.opt.bestScore) || 0) * scale;
            const objDelta = bestObj - baseObj;
            const objPct = Math.abs(baseObj) > 1e-9 ? (objDelta / Math.abs(baseObj)) * 100 : (bestObj > 0 ? 100 : 0);
            const objDecimals = isFragTarget ? 2 : (targetId === 0 ? 2 : 3);
            return el('div', { className: 'arch-sim-opt-box' }, [
            el('div', { className: 'arch-sim-opt-head' }, [
              el('span', {
                textContent: `⚡ Optimized (${targetLabel})`,
              }),
              el('span', {
                className: optRes.opt.improvementPct > 0 ? 'arch-sim-delta-pos' : 'arch-sim-delta-zero',
                textContent: `${optRes.opt.improvementPct >= 0 ? '+' : ''}${fmtSimNum(optRes.opt.improvementPct, 2)}%`,
              }),
            ]),
            optRes.baselineSim && optRes.sim
              ? el('div', { className: 'advisor-subbox-note', style: 'display:flex;flex-wrap:wrap;gap:0.75rem;margin-top:0.2rem;' }, [
                  targetId !== 0
                    ? el('span', {}, [
                        'Highest Floor: ',
                        el('strong', { textContent: `${fmtSimNum(baseFlr, 1)} → ${fmtSimNum(bestFlr, 1)}` }),
                        ' ',
                        el('span', {
                          className: flrDelta > 0.01 ? 'arch-sim-delta-pos' : flrDelta < -0.01 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                          textContent: `(${flrDelta >= 0 ? '+' : ''}${fmtSimNum(flrDelta, 2)})`,
                        }),
                      ])
                    : null,
                  el('span', {}, [
                    `${targetLabel}: `,
                    el('strong', { textContent: `${fmtSimNum(baseObj, objDecimals)} → ${fmtSimNum(bestObj, objDecimals)}` }),
                    ' ',
                    el('span', {
                      className: objDelta > 0.001 ? 'arch-sim-delta-pos' : objDelta < -0.001 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                      textContent: `(${objDelta >= 0 ? '+' : ''}${fmtSimNum(objDelta, objDecimals)}, ${objPct >= 0 ? '+' : ''}${fmtSimNum(objPct, 1)}%)`,
                    }),
                  ]),
                ])
              : null,
            el('div', {
              className: 'advisor-subbox-note',
              textContent: `${optRes.opt.evaluations} evals · ${optRes.optRunsPerEval || cfg.optRunsPerEval || 100} runs/eval · ${optRes.rounds || 1} round${(optRes.rounds || 1) === 1 ? '' : 's'} · ${optRes.opt.phaseReached || 0} phases · ${Number(optRes.elapsedMs || 0).toFixed(1)} ms${optRes.randomSeed ? ' · fresh random seeds' : ''}`,
            }),
            renderArchProgressBar(state.archSimOptStatus, state.archSimOptProgress, state.archSimOptRunning),
            cfg.optRequirePosSpeedDelta && optRes.sim && optRes.sim.speedPoolDeltaPerMin
              ? el('div', {
                  className: `advisor-subbox-note ${optRes.sim.speedPoolDeltaPerMin.mean >= 0 ? 'arch-sim-delta-pos' : 'arch-sim-delta-neg'}`,
                  textContent:
                    optRes.sim.speedPoolDeltaPerMin.mean >= 0
                      ? `✓ Speed Δ ≥ 0 (+${fmtSimNum(optRes.sim.speedPoolDeltaPerMin.mean, 2)}/min)`
                      : `⚠ Best found is negative Speed Δ (${fmtSimNum(optRes.sim.speedPoolDeltaPerMin.mean, 2)}/min)`,
                })
              : null,
            optRes.opt.target === 15
              ? el('div', {
                  className: 'advisor-subbox-note',
                  textContent: `Weighted Frags/1k s: ${fmtSimNum(optRes.opt.baselineScore * (1000 / 60), 2)} → ${fmtSimNum(optRes.opt.bestScore * (1000 / 60), 2)}`,
                })
              : optRes.opt.target === 16 && optRes.baselineSim && optRes.sim
              ? (() => {
                  const bf = calcWeightedFragPerMin(optRes.baselineSim, cfg.fragWeights) * (1000 / 60);
                  const af = calcWeightedFragPerMin(optRes.sim, cfg.fragWeights) * (1000 / 60);
                  const bx = Number(optRes.baselineSim.xpPerMin && optRes.baselineSim.xpPerMin.mean) || 0;
                  const ax = Number(optRes.sim.xpPerMin && optRes.sim.xpPerMin.mean) || 0;
                  return el('div', {
                    className: 'advisor-subbox-note',
                    textContent: `Weighted Frags/1k s: ${fmtSimNum(bf, 2)} → ${fmtSimNum(af, 2)} · XP/min: ${fmtSimNum(bx, 1)} → ${fmtSimNum(ax, 1)} (geometric mean)`,
                  });
                })()
              : null,
            el('div', { className: 'arch-sim-table-wrap' }, [
              el('table', { className: 'arch-sim-table' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', { textContent: 'Stat' }),
                    el('th', { textContent: 'Current' }),
                    el('th', { textContent: 'Optimized' }),
                    el('th', { textContent: 'Δ' }),
                  ]),
                ]),
                el(
                  'tbody',
                  {},
                  bridge.STAT_NAMES.map((sname, idx) => {
                    const cur = Number(cfg.baseStats[idx]) || 0;
                    const best = Number(optRes.opt.bestStats[idx]) || 0;
                    const delta = best - cur;
                    const dClass = delta > 0 ? 'arch-sim-delta-pos' : delta < 0 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero';
                    return el('tr', {}, [
                      el('td', { textContent: bridge.STAT_FULL_NAMES[idx] || sname }),
                      el('td', { textContent: String(cur) }),
                      el('td', { textContent: String(best) }),
                      el('td', { className: dClass, textContent: delta > 0 ? `+${delta}` : String(delta) }),
                    ]);
                  })
                ),
              ]),
            ]),
            el('div', { className: 'arch-sim-action-bar' }, [
              el('button', {
                type: 'button',
                className: 'btn btn-primary btn-sm',
                textContent: '✓ Apply Optimized Stats',
                onClick: () => {
                  for (let i = 0; i < 7; i += 1) {
                    cfg.baseStats[i] = optRes.opt.bestStats[i];
                  }
                  persistCfg();
                  showToast('Applied optimized base stats.');
                  if (state.archSimNextUpgrades) {
                    handleModelNextUpgrades();
                  } else {
                    handleRunSim();
                  }
                },
              }),
              el('button', {
                type: 'button',
                className: 'btn btn-secondary btn-sm',
                textContent: state.archSimOptRunning ? '⏹ Stop Optimizing' : '▶ Re-simulate',
                onClick: state.archSimOptRunning ? handleStopOptimize : handleOptimize,
              }),
            ]),
          ]);
          })()
        : null;

      const handleModelNextUpgrades = async () => {
        if (!bridge.isArchSimLoaded()) {
          state.archSimStatus = 'loading';
          renderAll();
          const loaded = await bridge.loadArchSimWasm();
          if (!loaded.ok) {
            state.archSimStatus = 'error';
            state.archSimError = loaded.error;
            renderAll();
            return;
          }
          state.archSimStatus = 'ready';
          state.archSimError = null;
        }
        if (state.archSimNextRunning) return;
        state.archSimNextRunning = true;
        state.archSimNextStatus = 'Evaluating baseline & +1 stat candidates…';
        state.archSimNextProgress = 5;
        renderAll();
        await new Promise((res) => setTimeout(res, 0));

        const tStart = (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
        const runs = Math.max(Number(cfg.runs) || 0, 800);
        const seed = Number(cfg.seed) || 12345;
        const BAL_W = [0, 0, 0, 0.5, 0.75, 1.0, 0];
        const balScore = (s) => {
          const arr = (s && Array.isArray(s.fragPerMinMean)) ? s.fragPerMinMean : [];
          let sum = 0;
          for (let i = 0; i < BAL_W.length; i += 1) sum += (Number(arr[i]) || 0) * BAL_W[i];
          return sum * (1000 / 60);
        };

        const optTarget = Number(cfg.optTarget) || 15;
        const optTargetLabel = (bridge.OPT_TARGETS.find((t) => t.id === optTarget) || {}).label || 'Objective';
        const nuRequirePosSpeed = Boolean(cfg.optRequirePosSpeedDelta);
        const optRuns = Math.max(Number(cfg.optRunsPerEval) || 0, 120);
        const statBudget = computeArchStatBudget(cfg);
        const optBaseCfg = { ...cfg, runs, seed, optRunsPerEval: optRuns, optRandomSeedPerEval: false };
        // Always baseline against the user's ACTUAL current build so rows match the displayed stats & +1 buttons
        const baseBestStats = cfg.baseStats.slice(0, 7);
        const baseCfg = { ...optBaseCfg, baseStats: baseBestStats };
        const baseSim = bridge.runArchSim(baseCfg);
        const baseFloor = baseSim.highestFloor ? Number(baseSim.highestFloor.mean) || 0 : 0;
        const baseBal = balScore(baseSim);
        const baseXp = baseSim.xpPerMin ? Number(baseSim.xpPerMin.mean) || 0 : 0;
        const nuAllRoundRef = optTarget === 16
          ? (() => {
              const f = calcWeightedFragPerMin(baseSim, cfg.fragWeights);
              const x = Number(baseSim.xpPerMin && baseSim.xpPerMin.mean) || 0;
              return { frag: f, xp: x, geom: f > 0 && x > 0 ? Math.sqrt(f * x) : 0 };
            })()
          : null;
        const nuObjScore = (s) => scoreSimForTarget(s, optTarget, cfg.fragWeights, nuRequirePosSpeed, nuAllRoundRef);
        const baseObj = nuObjScore(baseSim);
        const toObjPct = (val) => (Math.abs(baseObj) > 1e-9 ? ((val - baseObj) / Math.abs(baseObj)) * 100 : (val > 0 ? 100 : 0));
        const asc = Math.max(0, Math.min(2, Number(cfg.ascension) || 0));

        // 1) Next Skill Point (+1 to each unlocked base stat below its effective cap)
        const baseCaps = Array.isArray(bridge.BASE_STAT_CAPS) ? bridge.BASE_STAT_CAPS : [50, 50, 25, 25, 25, 10, 10];
        const capBonus = (Number(cfg.upgradeLevels && cfg.upgradeLevels[45]) || 0) >= 1 ? 5 : 0;
        const statRows = [];
        for (let i = 0; i < 7; i += 1) {
          if (i === 5 && asc < 1) continue;
          if (i === 6 && asc < 2) continue;
          const cap = (Number(baseCaps[i]) || 0) + capBonus;
          const cur = Number(baseBestStats[i]) || 0;
          if (cur >= cap) continue;
          const candStats = baseBestStats.slice(0, 7);
          candStats[i] = cur + 1;
          const sim = bridge.runArchSim({ ...baseCfg, baseStats: candStats });
          const flr = sim.highestFloor ? Number(sim.highestFloor.mean) || 0 : 0;
          const bal = balScore(sim);
          const xp = sim.xpPerMin ? Number(sim.xpPerMin.mean) || 0 : 0;
          const obj = nuObjScore(sim);
          statRows.push({
            index: i,
            name: bridge.STAT_FULL_NAMES[i] || bridge.STAT_NAMES[i],
            current: cur,
            floorDelta: flr - baseFloor,
            balDelta: bal - baseBal,
            xpDelta: xp - baseXp,
            objDelta: obj - baseObj,
            objPct: toObjPct(obj),
          });
        }
        statRows.sort((a, b) => (b.objPct - a.objPct) || (b.balDelta - a.balDelta) || (b.floorDelta - a.floorDelta));

        // 2) Next Fragment Upgrade (ranked by increase per fragment)
        const catUpgs = (window.IOM_ADVISOR_CATALOG && window.IOM_ADVISOR_CATALOG.archaeology && Array.isArray(window.IOM_ADVISOR_CATALOG.archaeology.upgrades))
          ? window.IOM_ADVISOR_CATALOG.archaeology.upgrades
          : [];
        const catById = {};
        for (const u of catUpgs) catById[u.id] = u;
        const calcNextFragCost = (u, nextLv, ascTier) => {
          if (!u) return 0;
          if (Array.isArray(u.customLevels)) {
            const match = u.customLevels.find((c) => Number(c.level) === nextLv);
            return match ? Number(match.cost) || 0 : 0;
          }
          if (Array.isArray(u.baseCosts)) {
            const base = Number(u.baseCosts[ascTier] ?? u.baseCosts[0]) || 0;
            if (base <= 0) return 0;
            const mult = Number(u.costMult) || 1;
            const raw = base * Math.pow(mult, Math.max(0, nextLv - 1));
            const cap = Array.isArray(u.costCap) ? u.costCap[ascTier] : null;
            return Math.round(cap !== null && cap !== undefined && Number(cap) > 0 ? Math.min(raw, Number(cap)) : raw);
          }
          return 0;
        };

        const fragDefs = (bridge.INTERNAL_UPGRADE_DEFS || []).filter((def) => {
          if (def.group === 'gem') return false;
          if (Number(def.minAsc || 0) > asc) return false;
          if (Number(def.minFloor || 0) > Math.ceil(baseFloor) + 2) return false;
          const curLv = Number(cfg.upgradeLevels && cfg.upgradeLevels[def.row]) || 0;
          if (curLv >= def.max) return false;
          const uMeta = catById[def.catalogId];
          if (!uMeta || uMeta.currency !== 'fragments') return false;
          return calcNextFragCost(uMeta, curLv + 1, asc) > 0;
        });

        const fragRows = [];
        const totalFragDefs = fragDefs.length;
        for (let fdi = 0; fdi < totalFragDefs; fdi += 1) {
          const def = fragDefs[fdi];
          const curLv = Number(cfg.upgradeLevels && cfg.upgradeLevels[def.row]) || 0;
          const uMeta = catById[def.catalogId];
          const nextCost = calcNextFragCost(uMeta, curLv + 1, asc);

          state.archSimNextStatus = `Modeling fragment upgrade ${fdi + 1}/${totalFragDefs}: ${def.name}…`;
          state.archSimNextProgress = Math.round(15 + (fdi / Math.max(1, totalFragDefs)) * 83);
          renderAll();
          await new Promise((res) => setTimeout(res, 0));

          const candUpgrades = Array.isArray(cfg.upgradeLevels) ? cfg.upgradeLevels.slice() : [];
          candUpgrades[def.row] = curLv + 1;
          // Re-optimize stats AFTER applying the upgrade (including any new stat point/cap)
          const candOptCfg = { ...baseCfg, upgradeLevels: candUpgrades };
          const candStatBudget = computeArchStatBudget(candOptCfg);
          const candOpt = bridge.optimizeArchStats(candOptCfg, optTarget, candStatBudget);
          const hasCandOptStats = Boolean(candOpt && candOpt.opt && Array.isArray(candOpt.opt.bestStats));
          const candBestStats = hasCandOptStats
            ? candOpt.opt.bestStats.slice(0, 7)
            : baseBestStats;
          const sim = bridge.runArchSim({ ...candOptCfg, baseStats: candBestStats });
          const flr = sim.highestFloor ? Number(sim.highestFloor.mean) || 0 : 0;
          const bal = balScore(sim);
          const balDelta = bal - baseBal;
          const obj = nuObjScore(sim);
          const objPct = toObjPct(obj);
          fragRows.push({
            row: def.row,
            name: def.name,
            currentLevel: curLv,
            maxLevel: def.max,
            fragType: uMeta.fragmentType || 'Frags',
            cost: nextCost,
            floorDelta: flr - baseFloor,
            balDelta,
            objDelta: obj - baseObj,
            objPct,
            objPctPer1k: (objPct / nextCost) * 1000,
            gainPerFrag: balDelta / nextCost,
            bestStats: candBestStats,
            statBudget: candStatBudget,
          });
        }
        fragRows.sort((a, b) => (b.objPctPer1k - a.objPctPer1k) || (b.gainPerFrag - a.gainPerFrag));

        const cfgSig = JSON.stringify({
          s: cfg.baseStats.slice(0, 7),
          lv: Number(cfg.archLevel) || 0,
          flr: Number(cfg.currentMaxFloor) || 0,
          asc: Number(cfg.ascension) || 0,
          u: Array.isArray(cfg.upgradeLevels) ? cfg.upgradeLevels : [],
        });
        const elapsedMs = (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()) - tStart;
        state.archSimNextUpgrades = {
          cfgSignature: cfgSig,
          optTarget,
          optTargetLabel,
          runs,
          elapsedMs,
          baseFloor,
          baseBal,
          statRows,
          fragRows: fragRows.slice(0, 12),
        };
        state.archSimNextRunning = false;
        state.archSimNextProgress = 100;
        state.archSimNextStatus = `✓ Modeled ${fragRows.length} upgrade${fragRows.length === 1 ? '' : 's'} in ${(elapsedMs / 1000).toFixed(1)}s`;
        renderAll();
      };

      const nuRes = state.archSimNextUpgrades;
      const curCfgSig = JSON.stringify({
        s: cfg.baseStats.slice(0, 7),
        lv: Number(cfg.archLevel) || 0,
        flr: Number(cfg.currentMaxFloor) || 0,
        asc: Number(cfg.ascension) || 0,
        u: Array.isArray(cfg.upgradeLevels) ? cfg.upgradeLevels : [],
      });
      const nuStale = Boolean(nuRes && nuRes.cfgSignature && nuRes.cfgSignature !== curCfgSig);
      const nextUpgradesEl = nuRes
        ? el('div', { className: 'arch-sim-opt-box' }, [
            el('div', { className: 'arch-sim-opt-head' }, [
              el('span', { textContent: `📊 Next Upgrade Strength (${nuRes.optTargetLabel || 'Stat-Normalized'})` }),
              el('span', {
                className: 'advisor-subbox-note',
                textContent: `${nuRes.runs} runs/cand · ${Number(nuRes.elapsedMs || 0).toFixed(0)} ms`,
              }),
            ]),
            state.archSimNextRunning || state.archSimNextStatus
              ? renderArchProgressBar(state.archSimNextStatus, state.archSimNextProgress, state.archSimNextRunning)
              : null,
            nuStale
              ? el('div', { className: 'hold-warning-badge', style: 'display:flex;align-items:center;justify-content:space-between;gap:0.5rem;' }, [
                  el('span', { textContent: '⚠ Stats changed — baseline outdated' }),
                  el('button', {
                    type: 'button',
                    className: 'upgrade-check-btn',
                    textContent: '↻ Recalc',
                    onClick: handleModelNextUpgrades,
                  }),
                ])
              : null,
            el('div', { className: 'advisor-subbox-label', style: 'margin:0.35rem 0 0.25rem;', textContent: 'Next Skill Point (+1 Stat)' }),
            el('div', { className: 'arch-sim-table-wrap' }, [
              el('table', { className: 'arch-sim-table arch-nu-stat-table' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', { scope: 'col', textContent: 'Stat' }),
                    el('th', { scope: 'col', textContent: 'Δ Obj' }),
                    el('th', { scope: 'col', textContent: 'Δ Floor' }),
                    el('th', { scope: 'col', textContent: 'Δ Frags/1k (Bal)' }),
                    el('th', { scope: 'col', textContent: 'Δ XP/m' }),
                    el('th', { scope: 'col', textContent: '' }),
                  ]),
                ]),
                el(
                  'tbody',
                  {},
                  nuRes.statRows.map((sr) =>
                    el('tr', {}, [
                      el('td', {}, [
                        `${sr.name} `,
                        el('span', { className: 'arch-nu-lv-tag', textContent: `(${sr.current} → ${sr.current + 1})` }),
                      ]),
                      el('td', {
                        className: (Number(sr.objPct) || 0) > 0.01 ? 'arch-sim-delta-pos' : (Number(sr.objPct) || 0) < -0.01 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                        textContent: `${(Number(sr.objPct) || 0) >= 0 ? '+' : ''}${fmtSimNum(Number(sr.objPct) || 0, 2)}%`,
                      }),
                      el('td', {
                        className: sr.floorDelta > 0.01 ? 'arch-sim-delta-pos' : sr.floorDelta < -0.01 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                        textContent: `${sr.floorDelta >= 0 ? '+' : ''}${fmtSimNum(sr.floorDelta, 2)}`,
                      }),
                      el('td', {
                        className: sr.balDelta > 0.001 ? 'arch-sim-delta-pos' : sr.balDelta < -0.001 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                        textContent: `${sr.balDelta >= 0 ? '+' : ''}${fmtSimNum(sr.balDelta, 3)}`,
                      }),
                      el('td', {
                        textContent: `${sr.xpDelta >= 0 ? '+' : ''}${fmtSimNum(sr.xpDelta, 1)}`,
                      }),
                      el('td', {}, [
                        el('button', {
                          type: 'button',
                          className: 'upgrade-check-btn',
                          textContent: '+1',
                          title: `Add +1 ${sr.name}`,
                          onClick: () => {
                            cfg.baseStats[sr.index] = (Number(cfg.baseStats[sr.index]) || 0) + 1;
                            persistCfg();
                            showToast(`Added +1 ${sr.name}`);
                            handleModelNextUpgrades();
                          },
                        }),
                      ]),
                    ])
                  )
                ),
              ]),
            ]),
            nuRes.fragRows.length > 0
              ? el('div', { style: 'margin-top:0.55rem;' }, [
                  el('div', { className: 'advisor-subbox-label', style: 'margin-bottom:0.25rem;', textContent: 'Next Fragment Upgrade (Ranked by Δ Obj% / 1k Frags)' }),
                  el('div', { className: 'arch-sim-table-wrap' }, [
                    el('table', { className: 'arch-sim-table arch-nu-frag-table' }, [
                      el('thead', {}, [
                        el('tr', {}, [
                          el('th', { scope: 'col', textContent: 'Upgrade' }),
                          el('th', { scope: 'col', textContent: 'Cost' }),
                          el('th', { scope: 'col', textContent: 'Δ Obj' }),
                          el('th', { scope: 'col', textContent: 'Δ Flr' }),
                          el('th', { scope: 'col', textContent: 'Δ Frags/1k' }),
                          el('th', { scope: 'col', textContent: 'Obj%/1k' }),
                        ]),
                      ]),
                      el(
                        'tbody',
                        {},
                        nuRes.fragRows.map((fr) => {
                          const rarClass = `is-${String(fr.fragType || '').toLowerCase()}`;
                          return el('tr', {}, [
                            el('td', {
                              title: Array.isArray(fr.bestStats)
                                ? `After upgrade + optimized stats (${fr.statBudget || sumStats7(fr.bestStats)} pts): ${fr.bestStats.map((v, idx) => `${bridge.STAT_NAMES[idx]} ${v}`).join(' · ')}`
                                : undefined,
                            }, [
                              `${fr.name} `,
                              el('span', { className: 'arch-nu-lv-tag', textContent: `(${fr.currentLevel}/${fr.maxLevel})` }),
                            ]),
                            el('td', {}, [
                              el('span', {
                                className: `arch-rarity-badge ${rarClass}`,
                                textContent: formatCompactNumber(fr.cost),
                                title: `${fr.cost} ${fr.fragType}`,
                              }),
                            ]),
                            el('td', {
                              className: (Number(fr.objPct) || 0) > 0.01 ? 'arch-sim-delta-pos' : (Number(fr.objPct) || 0) < -0.01 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                              textContent: `${(Number(fr.objPct) || 0) >= 0 ? '+' : ''}${fmtSimNum(Number(fr.objPct) || 0, 2)}%`,
                            }),
                            el('td', {
                              className: fr.floorDelta > 0.01 ? 'arch-sim-delta-pos' : fr.floorDelta < -0.01 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                              textContent: `${fr.floorDelta >= 0 ? '+' : ''}${fmtSimNum(fr.floorDelta, 2)}`,
                            }),
                            el('td', {
                              className: fr.balDelta > 0.001 ? 'arch-sim-delta-pos' : fr.balDelta < -0.001 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                              textContent: `${fr.balDelta >= 0 ? '+' : ''}${fmtSimNum(fr.balDelta, 3)}`,
                            }),
                            el('td', {
                              className: (Number(fr.objPctPer1k) || 0) > 0.001 ? 'arch-sim-delta-pos' : (Number(fr.objPctPer1k) || 0) < -0.001 ? 'arch-sim-delta-neg' : 'arch-sim-delta-zero',
                              title: `Bal Frags/1k per 1k cost: ${fr.gainPerFrag >= 0 ? '+' : ''}${fmtSimNum(fr.gainPerFrag * 1000, 4)}`,
                              textContent: `${(Number(fr.objPctPer1k) || 0) >= 0 ? '+' : ''}${fmtSimNum(Number(fr.objPctPer1k) || 0, 3)}%`,
                            }),
                          ]);
                        })
                      ),
                    ]),
                  ]),
                ])
              : el('div', { className: 'advisor-subbox-note', style: 'margin-top:0.4rem;', textContent: 'No unlocked, non-maxed fragment upgrades found for current floor/ascension.' }),
          ])
        : null;

      const handleRunSimpleSim = async () => {
        if (state.archSimSimpleRunning) {
          state.archSimSimpleStop = true;
          return;
        }
        if (!bridge.isArchSimLoaded()) {
          state.archSimStatus = 'loading';
          renderAll();
          const loaded = await bridge.loadArchSimWasm();
          if (!loaded.ok) {
            state.archSimStatus = 'error';
            state.archSimError = loaded.error;
            renderAll();
            return;
          }
          state.archSimStatus = 'ready';
          state.archSimError = null;
        }

        if (state.archSimNextRunning) return;
        state.archSimNextRunning = true;
        state.archSimNextStatus = 'Evaluating baseline & +1 stat candidates…';
        state.archSimNextProgress = 5;
        renderAll();
        await new Promise((res) => setTimeout(res, 0));

        const tStart = (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
        state.archSimSimpleRunning = true;
        state.archSimSimpleStop = false;
        state.archSimSimpleStatus = 'Measuring baseline & unlocked fragment types…';
        state.archSimSimpleProgress = 5;
        renderAll();
        await new Promise((r) => setTimeout(r, 0));

        try {
          const archLv = Math.max(0, Math.floor(Number(cfg.archLevel) || 0));
          const maxFlrInput = Math.max(1, Math.floor(Number(cfg.currentMaxFloor || cfg.maxFloor) || 100));
          const statBudget = computeArchStatBudget(cfg);
          const SEARCH_OPT_RUNS = 100;
          const CONFIRM_RUNS = 800;
          const MAX_ROUNDS = 8;
          const REQUIRED_STABLE = 2;
          const CONFIRM_SEED = Number(cfg.seed) || 12345;
          const RARITY_NAMES = ['Dirt', 'Com', 'Rare', 'Epic', 'Leg', 'Myth', 'Div'];

          // Step 0: Detect unlocked fragment types via baseline AFK sim
          const baseProbe = bridge.runArchSim({
            ...cfg,
            archLevel: archLv,
            currentMaxFloor: maxFlrInput,
            optTotalPoints: statBudget,
            afkAutoTap: true,
            holdQuakeFullFloor: false,
            runs: 400,
            seed: CONFIRM_SEED,
          });
          const fpmProbe = Array.isArray(baseProbe.fragPerMinMean) ? baseProbe.fragPerMinMean : [];
          // Balanced weighting over actually reachable rarities (indices 1..6: Com..Div, skipping Dirt=0)
          const rawWeights = [0, 0, 0, 0, 0, 0, 0];
          const baseTierScale = [0, 0.2, 0.35, 0.55, 0.78, 1.0, 1.25];
          const unlockedLabels = [];
          for (let ri = 1; ri < 7; ri += 1) {
            if ((Number(fpmProbe[ri]) || 0) > 0) {
              rawWeights[ri] = baseTierScale[ri];
              unlockedLabels.push(RARITY_NAMES[ri]);
            }
          }
          // Fallback if nothing above Dirt dropped
          if (unlockedLabels.length === 0) {
            rawWeights[1] = 1;
            unlockedLabels.push('Com');
          }
          const maxW = Math.max(...rawWeights, 1);
          const balancedWeights = rawWeights.map((w) => Number((w / maxW).toFixed(2)));
          const calcBalPer1k = (simObj) => {
            const arr = (simObj && Array.isArray(simObj.fragPerMinMean)) ? simObj.fragPerMinMean : [];
            let perMin = 0;
            for (let i = 0; i < 7; i += 1) perMin += (Number(arr[i]) || 0) * balancedWeights[i];
            return perMin * (1000 / 60);
          };

          const runIterativeOpt = async (label, buildIdx, modeOpts) => {
            let bestStats = cfg.baseStats.slice(0, 7);
            const runCfgBase = {
              ...cfg,
              archLevel: archLv,
              currentMaxFloor: maxFlrInput,
              optTotalPoints: statBudget,
              afkAutoTap: modeOpts.afkAutoTap,
              holdQuakeFullFloor: modeOpts.holdQuakeFullFloor,
              fragWeights: balancedWeights,
              optRequirePosSpeedDelta: modeOpts.requirePosSpeed,
              optRunsPerEval: SEARCH_OPT_RUNS,
              optRandomSeedPerEval: true,
            };
            let bestSim = bridge.runArchSim({
              ...runCfgBase,
              baseStats: bestStats,
              runs: CONFIRM_RUNS,
              seed: CONFIRM_SEED,
            });
            let bestScore = scoreSimForTarget(bestSim, modeOpts.target, balancedWeights, modeOpts.requirePosSpeed);
            let stable = 0;
            let rounds = 0;
            let evals = 0;

            while (rounds < MAX_ROUNDS && stable < REQUIRED_STABLE) {
              if (state.archSimSimpleStop) break;
              rounds += 1;
              state.archSimSimpleStatus = `${label} — round ${rounds}/${MAX_ROUNDS} (stable ${stable}/${REQUIRED_STABLE})`;
              const bStart = 10 + buildIdx * 30;
              const innerFrac = Math.min(0.95, Math.max(rounds / MAX_ROUNDS, stable / REQUIRED_STABLE));
              state.archSimSimpleProgress = Math.round(bStart + innerFrac * 28);
              renderAll();
              await new Promise((r) => setTimeout(r, 0));

              const optRes = bridge.optimizeArchStats(
                { ...runCfgBase, baseStats: bestStats },
                modeOpts.target,
                statBudget
              );
              evals += Number(optRes.opt && optRes.opt.evaluations) || 0;
              const candStats = (optRes.opt && optRes.opt.bestStats) ? optRes.opt.bestStats.slice(0, 7) : bestStats;
              const same = candStats.every((v, idx) => v === bestStats[idx]);
              const candSim = bridge.runArchSim({
                ...runCfgBase,
                baseStats: candStats,
                runs: CONFIRM_RUNS,
                seed: CONFIRM_SEED,
              });
              const candScore = scoreSimForTarget(candSim, modeOpts.target, balancedWeights, modeOpts.requirePosSpeed);
              const fillsUnspent = sumStats7(bestStats) < statBudget && sumStats7(candStats) > sumStats7(bestStats);
              if (!same && (fillsUnspent || candScore > bestScore * 1.0001)) {
                bestStats = candStats;
                bestScore = candScore;
                bestSim = candSim;
                stable = 0;
              } else {
                stable += 1;
              }
            }

            return {
              key: modeOpts.key,
              title: modeOpts.title,
              modeBadge: modeOpts.modeBadge,
              bestStats,
              floor: bestSim.highestFloor ? Number(bestSim.highestFloor.mean) || 0 : 0,
              fragsPer1k: calcBalPer1k(bestSim),
              speedDelta: bestSim.speedPoolDeltaPerMin ? Number(bestSim.speedPoolDeltaPerMin.mean) || 0 : 0,
              rounds,
              evals,
            };
          };

          const builds = [];
          builds.push(await runIterativeOpt('1/3 Highest Floor', 0, {
            key: 'highest_floor',
            title: 'Highest Floor',
            modeBadge: 'Active Tap · Manual Quake',
            target: 0,
            afkAutoTap: false,
            holdQuakeFullFloor: true,
            requirePosSpeed: false,
          }));
          if (!state.archSimSimpleStop) {
            builds.push(await runIterativeOpt('2/3 Balanced Frags/1k s', 1, {
              key: 'balanced_frags',
              title: 'Frags / 1k s (Balanced)',
              modeBadge: 'AFK Auto',
              target: 15,
              afkAutoTap: true,
              holdQuakeFullFloor: false,
              requirePosSpeed: false,
            }));
          }
          if (!state.archSimSimpleStop) {
            builds.push(await runIterativeOpt('3/3 Speed Sustain (Δ ≥ 0)', 2, {
              key: 'speed_sustain',
              title: 'Frags / 1k s (Speed Δ ≥ 0)',
              modeBadge: 'AFK Auto · Sustain',
              target: 15,
              afkAutoTap: true,
              holdQuakeFullFloor: false,
              requirePosSpeed: true,
            }));
          }

          const elapsedMs = (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()) - tStart;
          state.archSimSimpleResults = {
            elapsedMs,
            archLv,
            maxFlrInput,
            statBudget,
            unlockedLabels,
            balancedWeights,
            confirmRuns: CONFIRM_RUNS,
            builds,
          };
          state.archSimSimpleStatus = state.archSimSimpleStop ? 'Stopped early' : `✓ Done in ${(elapsedMs / 1000).toFixed(1)}s`;
          if (!state.archSimSimpleStop) state.archSimSimpleProgress = 100;
        } finally {
          state.archSimSimpleRunning = false;
          state.archSimSimpleStop = false;
          renderAll();
        }
      };

      const simpleRes = state.archSimSimpleResults;
      const simpleSimCardEl = el('div', { className: 'arch-sim-simple-card' }, [
        el('div', { className: 'arch-sim-simple-head' }, [
          el('div', {}, [
            el('div', { className: 'arch-sim-simple-title', textContent: 'Simple Run Simulation' }),
            el('div', {
              className: 'advisor-subbox-note',
              textContent: 'Produces 3 converged builds: Highest Floor (active tap + manual quake), Balanced Frags/1k s (AFK auto), and Speed Δ ≥ 0 (AFK auto).',
            }),
          ]),
          el('button', {
            type: 'button',
            className: 'btn btn-sm arch-sim-btn-run',
            textContent: state.archSimSimpleRunning ? '⏹ Stop' : '▶ Run Simulation',
            onClick: handleRunSimpleSim,
          }),
        ]),
        renderArchProgressBar(state.archSimSimpleStatus, state.archSimSimpleProgress, state.archSimSimpleRunning),
        simpleRes
          ? el('div', { className: 'advisor-subbox-note', textContent: `Arch Lv ${simpleRes.archLv} · Max Floor ${simpleRes.maxFlrInput} · ${simpleRes.statBudget} pts assigned · Rarities: ${simpleRes.unlockedLabels.join(' · ')} · ${simpleRes.confirmRuns} confirm runs/round` })
          : null,
        simpleRes && Array.isArray(simpleRes.builds)
          ? el(
              'div',
              { className: 'arch-sim-simple-grid' },
              simpleRes.builds.map((b) =>
                el('div', { className: 'arch-sim-simple-build' }, [
                  el('div', { className: 'arch-sim-simple-build-head' }, [
                    el('strong', { textContent: b.title }),
                    el('span', { className: 'badge badge-muted', textContent: b.modeBadge }),
                  ]),
                  el('div', { className: 'arch-sim-simple-metrics' }, [
                    el('span', {}, ['Floor: ', el('strong', { textContent: fmtSimNum(b.floor, 2) })]),
                    el('span', {}, ['Frags/1k s: ', el('strong', { textContent: fmtSimNum(b.fragsPer1k, 2) })]),
                    el('span', {
                      className: b.speedDelta >= 0 ? 'arch-sim-delta-pos' : 'arch-sim-delta-neg',
                      textContent: `Speed Δ: ${b.speedDelta >= 0 ? '+' : ''}${fmtSimNum(b.speedDelta, 2)}/m`,
                    }),
                  ]),
                  el(
                    'div',
                    { className: 'arch-stat-pills' },
                    bridge.STAT_NAMES.map((sn, idx) => {
                      const val = Number(b.bestStats[idx]) || 0;
                      if (idx >= 5 && val === 0) return null;
                      return el('span', { className: 'arch-stat-pill', textContent: `${sn} ${val}` });
                    })
                  ),
                  el('div', { className: 'arch-sim-simple-build-foot' }, [
                    el('span', { className: 'advisor-subbox-note', textContent: `${b.rounds} rounds · ${b.evals} evals` }),
                    el('button', {
                      type: 'button',
                      className: 'upgrade-check-btn',
                      textContent: 'Apply Build',
                      onClick: () => {
                        for (let i = 0; i < 7; i += 1) cfg.baseStats[i] = b.bestStats[i];
                        persistCfg();
                        showToast(`Applied ${b.title} build.`);
                        if (state.archSimNextUpgrades) {
                          handleModelNextUpgrades();
                        } else {
                          handleRunSim();
                        }
                      },
                    }),
                  ]),
                ])
              )
            )
          : null,
      ]);

      const isDrawerOpen = (key) =>
        Boolean(state.archSimOpenDrawers && state.archSimOpenDrawers[key]);
      const setDrawerOpen = (key, open) => {
        if (!state.archSimOpenDrawers || typeof state.archSimOpenDrawers !== 'object') {
          state.archSimOpenDrawers = {};
        }
        state.archSimOpenDrawers[key] = Boolean(open);
        try {
          localStorage.setItem('iom_arch_sim_drawers_v1', JSON.stringify(state.archSimOpenDrawers));
        } catch {
          // Ignore storage errors (private mode / quota)
        }
      };

      if (state.activeTab === 'archsim' && state.archSimStatus === 'idle') {
        triggerArchSimWasmLoad();
      }

      return el(
        'section',
        {
          className: 'arch-sim-page-card',
          id: 'arch-simulator-page-card',
        },
        [
          el('div', { className: 'arch-sim-page-head' }, [
            el('div', {}, [
              el('h2', { className: 'arch-sim-page-title', textContent: '⚡ Archaeology Simulator & Optimizer' }),
              el('p', {
                className: 'arch-sim-page-sub',
                textContent: 'Offline Rust/WASM Monte Carlo engine · 28 external rows · live 24-slot snake playback · 4-phase stat optimizer',
              }),
            ]),
            el('div', { className: 'arch-sim-status-row' }, [
              el('span', { className: badgeClass, textContent: badgeText }),
              lastElapsed !== null
                ? el('span', { className: 'arch-sim-elapsed', textContent: `Last run: ${lastElapsed.toFixed(1)} ms` })
                : null,
            ]),
          ]),
          el('div', { className: 'arch-sim-panel' }, [
            state.archSimError
              ? el('div', { className: 'arch-sim-error-box', textContent: state.archSimError })
              : null,

            simpleSimCardEl,

            // Quick Controls
            el('div', { className: 'arch-sim-controls-grid' }, [
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Ascension' }),
                el(
                  'select',
                  {
                    className: 'arch-sim-select',
                    value: String(cfg.ascension),
                    onChange: (ev) => {
                      cfg.ascension = Number(ev.target.value) || 0;
                      persistCfg();
                    },
                  },
                  [
                    el('option', { value: '0', textContent: 'A0' }),
                    el('option', { value: '1', textContent: 'A1' }),
                    el('option', { value: '2', textContent: 'A2' }),
                  ]
                ),
              ]),
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Arch Level' }),
                el('input', {
                  type: 'number',
                  min: '0',
                  max: '500',
                  className: 'arch-sim-input',
                  value: String(cfg.archLevel),
                  onInput: (ev) => {
                    cfg.archLevel = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                    persistCfg();
                  },
                  onChange: (ev) => {
                    cfg.archLevel = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                    persistCfg();
                  },
                }),
              ]),
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Max Floor' }),
                el('input', {
                  type: 'number',
                  min: '1',
                  max: '1000',
                  className: 'arch-sim-input',
                  value: String(cfg.currentMaxFloor),
                  onChange: (ev) => {
                    cfg.currentMaxFloor = Math.max(1, Math.floor(Number(ev.target.value) || 1));
                    persistCfg();
                    renderAll();
                  },
                }),
              ]),
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Speed Pool' }),
                el('input', {
                  type: 'number',
                  min: '0',
                  className: 'arch-sim-input',
                  value: String(cfg.startingSpeedPool),
                  onChange: (ev) => {
                    cfg.startingSpeedPool = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                    persistCfg();
                  },
                }),
              ]),
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Objective' }),
                el(
                  'select',
                  {
                    className: 'arch-sim-select',
                    value: String(cfg.optTarget),
                    onChange: (ev) => {
                      cfg.optTarget = Number(ev.target.value) || 0;
                      persistCfg();
                      renderAll();
                    },
                  },
                  bridge.OPT_TARGETS.map((t) =>
                    el('option', { value: String(t.id), textContent: t.label })
                  )
                ),
              ]),
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Runs' }),
                el(
                  'select',
                  {
                    className: 'arch-sim-select',
                    value: String(cfg.runs),
                    onChange: (ev) => {
                      cfg.runs = Number(ev.target.value) || 1000;
                      persistCfg();
                    },
                  },
                  [200, 1000, 3000, 5000].map((n) =>
                    el('option', { value: String(n), textContent: n.toLocaleString('en-US') })
                  )
                ),
              ]),
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Opt. Depth' }),
                el(
                  'select',
                  {
                    className: 'arch-sim-select',
                    value: String(cfg.optRunsPerEval || 100),
                    ariaLabel: 'Optimizer runs per evaluation',
                    onChange: (ev) => {
                      cfg.optRunsPerEval = Math.max(1, Math.min(255, Math.floor(Number(ev.target.value) || 100)));
                      persistCfg();
                    },
                  },
                  [
                    { val: 40, label: 'Fast (40)' },
                    { val: 100, label: 'Accurate (100)' },
                    { val: 180, label: 'Thorough (180)' },
                    { val: 250, label: 'Max (250)' },
                  ].map((o) =>
                    el('option', { value: String(o.val), textContent: o.label })
                  )
                ),
              ]),
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Seed' }),
                el('input', {
                  type: 'number',
                  min: '0',
                  className: 'arch-sim-input',
                  value: String(cfg.seed),
                  onChange: (ev) => {
                    cfg.seed = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                    persistCfg();
                  },
                }),
              ]),
              el('div', { className: 'arch-sim-field' }, [
                el('label', { textContent: 'Crosshair' }),
                el(
                  'select',
                  {
                    className: 'arch-sim-select',
                    value: cfg.afkAutoTap ? 'afk' : 'active',
                    onChange: (ev) => {
                      cfg.afkAutoTap = ev.target.value === 'afk';
                      persistCfg();
                    },
                  },
                  [
                    el('option', { value: 'afk', textContent: 'AFK Auto-tap' }),
                    el('option', { value: 'active', textContent: 'Active Tap' }),
                  ]
                ),
              ]),
            ]),

            // Weighted Fragments inline panel (when Objective == 15 or 16)
            (Number(cfg.optTarget) === 15 || Number(cfg.optTarget) === 16)
              ? (() => {
                  if (!Array.isArray(cfg.fragWeights)) {
                    cfg.fragWeights = [0, 0, 0, 0.15, 0.35, 1.0, 0];
                  }
                  const presets = Array.isArray(bridge.FRAG_WEIGHT_PRESETS)
                    ? bridge.FRAG_WEIGHT_PRESETS
                    : [];
                  const rarityIndices = [1, 2, 3, 4, 5, 6]; // Common..Divine (Dirt=0 always drops 0 frags)
                  return el('div', { className: 'arch-sim-stats-box arch-sim-weights-box' }, [
                    el('div', { className: 'arch-sim-stats-head' }, [
                      el('span', { textContent: 'Fragment Weights (Score = Σ weight × Frags/1k s)' }),
                    ]),
                    el(
                      'div',
                      { className: 'arch-card-bulk-btns' },
                      presets.map((p) =>
                        el('button', {
                          type: 'button',
                          className: 'btn btn-secondary btn-sm',
                          textContent: p.label,
                          onClick: () => {
                            cfg.fragWeights = p.weights.slice(0, 7);
                            persistCfg();
                            renderAll();
                          },
                        })
                      )
                    ),
                    el(
                      'div',
                      { className: 'arch-sim-weights-grid' },
                      rarityIndices.map((ri) => {
                        const rName = bridge.FRAG_NAMES[ri] || `R${ri}`;
                        const val = Number(cfg.fragWeights[ri]) || 0;
                        return el('div', { className: 'arch-sim-stat-cell' }, [
                          el('label', { textContent: rName }),
                          el('input', {
                            type: 'number',
                            min: '0',
                            step: '0.05',
                            className: 'arch-sim-input',
                            value: String(val),
                            ariaLabel: `${rName} fragment weight`,
                            onChange: (ev) => {
                              const n = Number(ev.target.value);
                              cfg.fragWeights[ri] = Number.isFinite(n) && n > 0 ? n : 0;
                              persistCfg();
                            },
                          }),
                        ]);
                      })
                    ),
                  ]);
                })()
              : null,

            // 7 Base Stats
            el('div', { className: 'arch-sim-stats-box' }, [
              el('div', { className: 'arch-sim-stats-head' }, [
                el('span', { textContent: 'Base Stats (Str / Agi / Per / Int / Luck / Div / Corr)' }),
                el('span', { className: 'badge badge-muted', textContent: `Total: ${statTotal} pts` }),
              ]),
              el(
                'div',
                { className: 'arch-sim-stats-grid' },
                bridge.STAT_NAMES.map((sname, idx) =>
                  el('div', { className: 'arch-sim-stat-cell' }, [
                    el('label', { textContent: sname }),
                    el('input', {
                      type: 'number',
                      min: '0',
                      max: '100',
                      className: 'arch-sim-input',
                      value: String(cfg.baseStats[idx]),
                      ariaLabel: bridge.STAT_FULL_NAMES[idx],
                      onChange: (ev) => {
                        cfg.baseStats[idx] = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                        persistCfg();
                        renderAll();
                      },
                    }),
                  ])
                )
              ),
            ]),

            // Actions
            el('div', { className: 'arch-sim-action-bar' }, [
              el('button', {
                type: 'button',
                className: 'btn btn-sm arch-sim-btn-run',
                textContent: '▶ Simulate Build',
                onClick: handleRunSim,
              }),
              el('button', {
                type: 'button',
                className: 'btn btn-sm arch-sim-btn-opt',
                textContent: state.archSimOptRunning ? '⏹ Stop Optimizing' : '⚡ Optimize Stats',
                onClick: state.archSimOptRunning ? handleStopOptimize : handleOptimize,
              }),
              el('button', {
                type: 'button',
                className: 'btn btn-secondary btn-sm',
                textContent: state.archSimNextRunning ? '⏳ Modeling…' : '📊 Model Next Upgrades',
                disabled: state.archSimNextRunning ? true : undefined,
                onClick: handleModelNextUpgrades,
              }),
              el('button', {
                type: 'button',
                className: 'btn btn-secondary btn-sm',
                textContent: '↺ Save Defaults',
                onClick: handleResetDefaults,
              }),
              el('button', {
                type: 'button',
                className: 'btn btn-ghost btn-sm',
                textContent: 'Export JSON',
                onClick: handleExportCfg,
              }),
              el('button', {
                type: 'button',
                className: 'btn btn-ghost btn-sm',
                textContent: 'Import JSON',
                onClick: handleImportCfg,
              }),
            ]),
            state.archSimOptRunning && !optRes
              ? renderArchProgressBar(state.archSimOptStatus, state.archSimOptProgress, true)
              : null,
            state.archSimNextRunning || (state.archSimNextStatus && !nuRes)
              ? renderArchProgressBar(state.archSimNextStatus, state.archSimNextProgress, state.archSimNextRunning)
              : null,

            // Results
            optResultsEl,
            nextUpgradesEl,
            simResultsEl,
            vizPanelEl,

            // Drawer 1: Assumptions & Accuracy Parity
            el(
              'details',
              {
                className: 'arch-sim-drawer',
                id: 'arch-sim-drawer-assumptions',
                open: isDrawerOpen('assumptions'),
                onToggle: (ev) => {
                  if (ev.target && ev.target.id === 'arch-sim-drawer-assumptions') {
                    setDrawerOpen('assumptions', ev.target.open);
                  }
                },
              },
              [
              el('summary', {
                textContent: (() => {
                  const tags = [];
                  if (cfg.holdQuakeFullFloor) tags.push('Hold Quake 24');
                  if (cfg.optRandomSeedPerEval) tags.push('Random Opt Seed');
                  if (cfg.cardEvUnownedOnly) tags.push('Unowned Card EV');
                  if (cfg.optRequirePosSpeedDelta) tags.push('Speed Δ ≥ 0');
                  return tags.length > 0
                    ? `⚙️ Assumptions & Accuracy Parity (${tags.join(' · ')})`
                    : '⚙️ Assumptions & Accuracy Parity (All 28 external rows active)';
                })(),
              }),
              el('div', { className: 'arch-sim-drawer-body' }, [
                el('div', { className: 'arch-sim-toggle-row' }, [
                  el('label', {}, [
                    el('input', {
                      type: 'checkbox',
                      checked: Boolean(cfg.gmQuirksEnabled),
                      onChange: (ev) => {
                        cfg.gmQuirksEnabled = Boolean(ev.target.checked);
                        persistCfg();
                      },
                    }),
                    el('span', { textContent: 'GM F150 armor skip & F300 double-trigger' }),
                  ]),
                  el('label', {}, [
                    el('input', {
                      type: 'checkbox',
                      checked: Boolean(cfg.fixedSkillTickOrder),
                      onChange: (ev) => {
                        cfg.fixedSkillTickOrder = Boolean(ev.target.checked);
                        persistCfg();
                      },
                    }),
                    el('span', { textContent: 'Fixed auto-cast skill tick (off = 1-hit lag)' }),
                  ]),
                  el('label', {}, [
                    el('input', {
                      type: 'checkbox',
                      checked: Boolean(cfg.holdQuakeFullFloor),
                      onChange: (ev) => {
                        cfg.holdQuakeFullFloor = Boolean(ev.target.checked);
                        persistCfg();
                        renderAll();
                      },
                    }),
                    el('span', { textContent: 'Hold Quake for 24-block floors' }),
                  ]),
                  el('label', {}, [
                    el('input', {
                      type: 'checkbox',
                      checked: Boolean(cfg.optRandomSeedPerEval),
                      onChange: (ev) => {
                        cfg.optRandomSeedPerEval = Boolean(ev.target.checked);
                        persistCfg();
                        renderAll();
                      },
                    }),
                    el('span', { textContent: 'Random seed per optimizer iteration' }),
                  ]),
                  el('label', {}, [
                    el('input', {
                      type: 'checkbox',
                      checked: Boolean(cfg.cardEvUnownedOnly),
                      onChange: (ev) => {
                        cfg.cardEvUnownedOnly = Boolean(ev.target.checked);
                        persistCfg();
                        renderAll();
                      },
                    }),
                    el('span', { textContent: 'Unowned cards only (Card EV)' }),
                  ]),
                  el('label', {}, [
                    el('input', {
                      type: 'checkbox',
                      checked: Boolean(cfg.optRequirePosSpeedDelta),
                      onChange: (ev) => {
                        cfg.optRequirePosSpeedDelta = Boolean(ev.target.checked);
                        persistCfg();
                        renderAll();
                      },
                    }),
                    el('span', { textContent: 'Require Speed Pool Δ ≥ 0' }),
                  ]),
                ]),
                cfg.optRequirePosSpeedDelta
                  ? el('div', {
                      className: 'advisor-subbox-note',
                      textContent: 'Active: when optimizing, penalizes builds that drain banked Arch Seconds so the recommended build stays speed-sustainable.',
                    })
                  : null,
                cfg.cardEvUnownedOnly
                  ? el('div', {
                      className: 'advisor-subbox-note',
                      textContent: "Active: Card EV only counts Base (<1), Poly (<3), and Infernal (<4) drops you don't own yet — also steers Card EV optimizer targets.",
                    })
                  : null,
                cfg.optRandomSeedPerEval
                  ? el('div', {
                      className: 'advisor-subbox-note',
                      textContent: 'Active: fresh seed on every candidate eval + final confirmation run to prevent seed overfitting.',
                    })
                  : null,
                cfg.holdQuakeFullFloor
                  ? el('div', {
                      className: 'advisor-subbox-note',
                      textContent: 'Active: only auto-cast Quake on full 24-block floors to maximize AoE hits per charge.',
                    })
                  : null,
                el('div', { className: 'arch-sim-controls-grid' }, [
                  el('div', { className: 'arch-sim-field' }, [
                    el('label', { textContent: 'atk_spd' }),
                    el('input', {
                      type: 'number',
                      step: '0.05',
                      min: '0.1',
                      className: 'arch-sim-input',
                      value: String(cfg.atkSpd),
                      onChange: (ev) => {
                        cfg.atkSpd = Math.max(0.1, Number(ev.target.value) || 1.0);
                        persistCfg();
                      },
                    }),
                  ]),
                  el('div', { className: 'arch-sim-field' }, [
                    el('label', { textContent: 'crosshair_interval (s)' }),
                    el('input', {
                      type: 'number',
                      step: '0.1',
                      min: '0.1',
                      className: 'arch-sim-input',
                      value: String(cfg.crosshairInterval),
                      onChange: (ev) => {
                        cfg.crosshairInterval = Math.max(0.1, Number(ev.target.value) || 3.5);
                        persistCfg();
                      },
                    }),
                  ]),
                  el('div', { className: 'arch-sim-field' }, [
                    el('label', { textContent: 'max_floor_cap' }),
                    el('input', {
                      type: 'number',
                      min: '50',
                      max: '5000',
                      className: 'arch-sim-input',
                      value: String(cfg.maxFloorCap),
                      onChange: (ev) => {
                        cfg.maxFloorCap = Math.max(50, Math.floor(Number(ev.target.value) || 1000));
                        persistCfg();
                      },
                    }),
                  ]),
                  el('div', { className: 'arch-sim-field' }, [
                    el('label', { textContent: 'Pre-A1 Geoduck cap (bps)' }),
                    el('input', {
                      type: 'number',
                      min: '0',
                      max: '10000',
                      className: 'arch-sim-input',
                      value: String(cfg.preAsc1GeoduckCapBps),
                      onChange: (ev) => {
                        cfg.preAsc1GeoduckCapBps = Math.max(0, Math.min(10000, Math.floor(Number(ev.target.value) || 5000)));
                        persistCfg();
                      },
                    }),
                  ]),
                ]),
                el('div', {
                  className: 'advisor-subbox-note',
                  textContent: 'Parity fix: passes all 28 external bonus rows (0–27) including Lynx (22), Kromak (23), W4 Gilded (24), WQ22 (25), DC14 (26), DC17 (27). Pre-Asc1 Geoduck cap defaults to 5000 bps (50%).',
                }),
              ]),
            ]),

            // Drawer 2: External Bonuses (28 WASM rows merged into 1 control per in-game unlock)
            (() => {
              const extGroups = Array.isArray(bridge.EXTERNAL_GROUPS) ? bridge.EXTERNAL_GROUPS : [];
              const extItems = Array.isArray(bridge.EXTERNAL_UI_ITEMS)
                ? bridge.EXTERNAL_UI_ITEMS
                : bridge.EXTERNAL_DEFS.map((d) => ({ ...d, rows: [d.row], rowLabel: `R${d.row}` }));
              const saveSources = bridge.detectExternalSaveSources
                ? bridge.detectExternalSaveSources(getArchSimCtx(r))
                : {};
              const isItemActive = (ext) =>
                (ext.rows || [ext.row]).some((ri) => (Number(cfg.externalLevels[ri]) || 0) > 0);
              const isItemMixed = (ext) => {
                const rows = ext.rows || [ext.row];
                if (rows.length <= 1) return false;
                const vals = rows.map((ri) => ((Number(cfg.externalLevels[ri]) || 0) > 0 ? 1 : 0));
                return vals.some((v) => v !== vals[0]);
              };
              const nonUnusedItems = extItems.filter((d) => d.category !== 'unused');
              const activeTotal = nonUnusedItems.filter(isItemActive).length;

              const handleSyncExternals = () => {
                const src = bridge.detectExternalSaveSources
                  ? bridge.detectExternalSaveSources(getArchSimCtx(r))
                  : {};
                let synced = 0;
                if (src[4] !== undefined) {
                  cfg.externalLevels[4] = src[4];
                  synced += 1;
                }
                if (src[21] !== undefined) {
                  cfg.hadesIdolLevel = src[21];
                  cfg.externalLevels[21] = src[21];
                  synced += 1;
                }
                if (src[22] !== undefined) {
                  cfg.externalLevels[22] = src[22];
                  synced += 1;
                }
                persistCfg();
                showToast(
                  synced > 0
                    ? `Synced ${synced} external bonus(es) from save (Hestia / Hades / Lynx).`
                    : 'No save values found for Hestia Idol, Hades Idol, or Lynx Star.'
                );
                renderAll();
              };

              const groupNodes = extGroups
                .filter((grp) => grp.id !== 'unused' || state.archSimExtShowUnused)
                .map((grp) => {
                  const allInGroup = extItems.filter((d) => d.category === grp.id);
                  const activeInGroup = allInGroup.filter(isItemActive).length;
                  const visibleDefs = state.archSimExtActiveOnly
                    ? allInGroup.filter(isItemActive)
                    : allInGroup;
                  if (visibleDefs.length === 0 && state.archSimExtActiveOnly) return null;

                  return el('div', { className: 'arch-ext-group' }, [
                    el('div', { className: 'arch-ext-group-head' }, [
                      el('span', { textContent: grp.title }),
                      el('span', {
                        className: 'badge badge-muted',
                        textContent: `${activeInGroup}/${allInGroup.length} active`,
                      }),
                    ]),
                    el(
                      'div',
                      { className: 'arch-ext-list' },
                      visibleDefs.map((ext) => {
                        const rows = ext.rows || [ext.row];
                        const curVal = Number(cfg.externalLevels[ext.row]) || 0;
                        const isMixed = isItemMixed(ext);
                        const isActive = isItemActive(ext);
                        const isFromSave = rows.some((ri) => saveSources[ri] !== undefined);
                        const effText = ext.computeEffect
                          ? ext.computeEffect(isActive ? Math.max(1, curVal) : 0, cfg)
                          : '';
                        const isToggle = ext.inputType === 'toggle';
                        const rowCls = [
                          'arch-ext-row',
                          ext.highlight ? 'is-highlight' : '',
                          isActive ? 'is-active' : '',
                          ext.category === 'unused' ? 'is-unused' : '',
                        ]
                          .filter(Boolean)
                          .join(' ');

                        const controlEl = isToggle
                          ? el('label', { className: 'arch-ext-toggle' }, [
                              el('input', {
                                type: 'checkbox',
                                checked: isActive,
                                ariaLabel: ext.name,
                                onChange: (ev) => {
                                  const nextVal = ev.target.checked ? 1 : 0;
                                  for (const ri of rows) {
                                    cfg.externalLevels[ri] = nextVal;
                                  }
                                  persistCfg();
                                  renderAll();
                                },
                              }),
                              el('span', { textContent: isMixed ? 'MIXED' : isActive ? 'ON' : 'OFF' }),
                            ])
                          : ext.inputType === 'select' && Array.isArray(ext.options)
                          ? el(
                              'select',
                              {
                                className: 'arch-sim-select arch-card-select',
                                value: String(curVal),
                                ariaLabel: ext.name,
                                onChange: (ev) => {
                                  cfg.externalLevels[ext.row] = Math.max(
                                    0,
                                    Math.min(ext.max || 4, Math.floor(Number(ev.target.value) || 0))
                                  );
                                  persistCfg();
                                  renderAll();
                                },
                              },
                              ext.options.map((opt) =>
                                el('option', {
                                  value: String(opt.value),
                                  textContent: opt.label,
                                  selected: opt.value === curVal,
                                })
                              )
                            )
                          : el('div', { className: 'arch-ext-num-wrap' }, [
                              el('input', {
                                type: 'number',
                                min: '0',
                                max: ext.max !== undefined ? String(ext.max) : undefined,
                                className: 'arch-sim-input arch-ext-num-input',
                                value: String(curVal),
                                ariaLabel: ext.name,
                                onChange: (ev) => {
                                  let v = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                                  if (ext.max !== undefined) v = Math.min(ext.max, v);
                                  cfg.externalLevels[ext.row] = v;
                                  if (ext.row === 21) cfg.hadesIdolLevel = v;
                                  persistCfg();
                                  renderAll();
                                },
                              }),
                              ext.max !== undefined
                                ? el('span', { className: 'arch-ext-max-hint', textContent: `/${ext.max}` })
                                : null,
                            ]);

                        return el('div', { className: rowCls }, [
                          el('div', { className: 'arch-ext-info' }, [
                            el('div', { className: 'arch-ext-title-row' }, [
                              el('span', { className: 'arch-ext-name', textContent: ext.name }),
                              el('span', { className: 'arch-ext-row-tag', textContent: ext.rowLabel || `R${ext.row}` }),
                              isMixed
                                ? el('span', { className: 'arch-ext-src-badge is-locked', textContent: 'Mixed' })
                                : null,
                              isFromSave
                                ? el('span', { className: 'arch-ext-src-badge is-save', textContent: 'From save' })
                                : ext.category !== 'unused'
                                ? el('span', { className: 'arch-ext-src-badge', textContent: ext.source || 'Manual' })
                                : null,
                            ]),
                            el('div', { className: 'arch-ext-formula', textContent: ext.formulaHint || '' }),
                            ext.where
                              ? el('div', { className: 'arch-ext-formula', textContent: ext.where })
                              : null,
                          ]),
                          el('div', { className: 'arch-ext-right' }, [
                            el('span', {
                              className: `arch-ext-effect ${isActive || ext.row === 5 ? 'is-live' : ''}`.trim(),
                              textContent: effText,
                            }),
                            controlEl,
                          ]),
                        ]);
                      })
                    ),
                  ]);
                })
                .filter(Boolean);

              return el(
                'details',
                {
                  className: 'arch-sim-drawer',
                  id: 'arch-sim-drawer-externals',
                  open: isDrawerOpen('externals'),
                  onToggle: (ev) => {
                    if (ev.target && ev.target.id === 'arch-sim-drawer-externals') {
                      setDrawerOpen('externals', ev.target.open);
                    }
                  },
                },
                [
                  el('summary', {
                    textContent: `🌐 External Bonuses (${activeTotal}/${nonUnusedItems.length} active · 28 WASM rows)`,
                  }),
                el('div', { className: 'arch-sim-drawer-body' }, [
                  el('div', { className: 'arch-ext-toolbar' }, [
                    el('div', { className: 'arch-sim-toggle-row' }, [
                      el('label', {}, [
                        el('input', {
                          type: 'checkbox',
                          checked: Boolean(state.archSimExtActiveOnly),
                          onChange: (ev) => {
                            state.archSimExtActiveOnly = Boolean(ev.target.checked);
                            saveArchSimFilters();
                            renderAll();
                          },
                        }),
                        el('span', { textContent: 'Hide 0 / active only' }),
                      ]),
                      el('label', {}, [
                        el('input', {
                          type: 'checkbox',
                          checked: Boolean(state.archSimExtShowUnused),
                          onChange: (ev) => {
                            state.archSimExtShowUnused = Boolean(ev.target.checked);
                            saveArchSimFilters();
                            renderAll();
                          },
                        }),
                        el('span', { textContent: 'Show unused slots (6)' }),
                      ]),
                    ]),
                    el('button', {
                      type: 'button',
                      className: 'btn btn-secondary btn-sm',
                      textContent: '↻ Sync from Save',
                      onClick: handleSyncExternals,
                    }),
                  ]),
                  groupNodes.length > 0
                    ? el('div', { className: 'arch-ext-groups' }, groupNodes)
                    : el('div', {
                        className: 'advisor-subbox-note',
                        textContent: 'No active external bonuses match the filter. Uncheck "Hide 0 / active only" to edit.',
                      }),
                ]),
              ]);
            })(),

            // Drawer 3: Internal Upgrades (51/51 auto-synced from Checklist, grouped Gem/A0/A1/A2)
            (() => {
              const intGroups = Array.isArray(bridge.INTERNAL_UPGRADE_GROUPS)
                ? bridge.INTERNAL_UPGRADE_GROUPS
                : [];
              const catUpgradeById = new Map();
              const catArchUpgrades =
                (state.catalog && state.catalog.archaeology && Array.isArray(state.catalog.archaeology.upgrades))
                  ? state.catalog.archaeology.upgrades
                  : (typeof window !== 'undefined' &&
                      window.IOM_ADVISOR_CATALOG &&
                      window.IOM_ADVISOR_CATALOG.archaeology &&
                      Array.isArray(window.IOM_ADVISOR_CATALOG.archaeology.upgrades))
                  ? window.IOM_ADVISOR_CATALOG.archaeology.upgrades
                  : [];
              for (const cu of catArchUpgrades) {
                if (cu && cu.id) catUpgradeById.set(cu.id, cu);
              }
              const maxFloor = Math.max(1, Number(cfg.currentMaxFloor) || 1);
              const isUpgradeLocked = (up) => {
                const ascLocked = Boolean(up.minAsc && cfg.ascension < up.minAsc);
                const floorLocked = Boolean(up.minFloor && maxFloor < up.minFloor);
                return { ascLocked, floorLocked, locked: ascLocked || floorLocked };
              };
              const isFragUpgrade = (u) => u.group === 'a0' || u.group === 'a1' || u.group === 'a2';
              const maxedFragTotal = bridge.INTERNAL_UPGRADE_DEFS.filter(
                (u) => isFragUpgrade(u) && (Number(cfg.upgradeLevels[u.row]) || 0) >= u.max
              ).length;
              const hiddenLockedTotal = bridge.INTERNAL_UPGRADE_DEFS.filter((u) => {
                const cur = Number(cfg.upgradeLevels[u.row]) || 0;
                return isUpgradeLocked(u).locked && cur === 0;
              }).length;
              const activeTotal = bridge.INTERNAL_UPGRADE_DEFS.filter(
                (u) => (Number(cfg.upgradeLevels[u.row]) || 0) > 0
              ).length;

              const groupNodes = intGroups
                .map((grp) => {
                  const allInGroup = bridge.INTERNAL_UPGRADE_DEFS.filter((u) => u.group === grp.id);
                  const activeInGroup = allInGroup.filter(
                    (u) => (Number(cfg.upgradeLevels[u.row]) || 0) > 0
                  ).length;
                  const lockedHiddenInGroup = allInGroup.filter((u) => {
                    const cur = Number(cfg.upgradeLevels[u.row]) || 0;
                    return isUpgradeLocked(u).locked && cur === 0;
                  }).length;
                  const visibleDefs = allInGroup.filter((u) => {
                    const cur = Number(cfg.upgradeLevels[u.row]) || 0;
                    if (state.archSimIntActiveOnly && cur === 0) return false;
                    if (state.archSimIntHideMaxed && isFragUpgrade(u) && cur >= u.max) return false;
                    if (!state.archSimIntShowLocked && isUpgradeLocked(u).locked && cur === 0) return false;
                    return true;
                  });
                  if (visibleDefs.length === 0 && !state.archSimIntShowLocked) return null;

                  const groupLocked = grp.minAsc && cfg.ascension < grp.minAsc;
                  const isFragGroup = grp.id === 'a0' || grp.id === 'a1' || grp.id === 'a2';
                  const groupAllMaxed =
                    isFragGroup &&
                    visibleDefs.length > 0 &&
                    visibleDefs.every((u) => (Number(cfg.upgradeLevels[u.row]) || 0) >= u.max);
                  return el('div', { className: 'arch-ext-group' }, [
                    el('div', { className: 'arch-ext-group-head' }, [
                      el('span', { textContent: grp.title }),
                      el('span', { className: 'arch-ext-title-row' }, [
                        groupLocked
                          ? el('span', {
                              className: 'arch-ext-src-badge is-locked',
                              textContent: `Locked (A${grp.minAsc}+)`,
                            })
                          : isFragGroup && visibleDefs.length > 0
                          ? el('button', {
                              type: 'button',
                              className: 'arch-stepper-btn is-max',
                              textContent: 'Max All',
                              disabled: groupAllMaxed,
                              title: `Set all visible ${grp.id.toUpperCase()} fragment upgrades to max`,
                              onClick: () => {
                                for (const u of visibleDefs) {
                                  cfg.upgradeLevels[u.row] = u.max;
                                }
                                persistCfg();
                                renderAll();
                              },
                            })
                          : null,
                        el('span', {
                          className: 'badge badge-muted',
                          textContent:
                            !state.archSimIntShowLocked && lockedHiddenInGroup > 0
                              ? `${activeInGroup}/${allInGroup.length} · ${lockedHiddenInGroup} locked`
                              : `${activeInGroup}/${allInGroup.length} active`,
                        }),
                      ]),
                    ]),
                    el(
                      'div',
                      { className: 'arch-ext-list' },
                      visibleDefs.map((up) => {
                        const curVal = Number(cfg.upgradeLevels[up.row]) || 0;
                        const lockInfo = isUpgradeLocked(up);
                        const isLocked = lockInfo.locked;
                        const effCap = up.dynamicCap
                          ? Math.min(up.max, (Number(cfg.archLevel) || 0) + 4)
                          : up.max;
                        const isToggle = up.inputType === 'toggle' || up.max === 1;
                        const isActive = curVal > 0;
                        const rowCls = [
                          'arch-ext-row',
                          isActive ? 'is-active' : '',
                          isLocked ? 'is-unused' : '',
                        ]
                          .filter(Boolean)
                          .join(' ');

                        const controlEl = isToggle
                          ? el('label', { className: 'arch-ext-toggle' }, [
                              el('input', {
                                type: 'checkbox',
                                checked: curVal > 0,
                                ariaLabel: up.name,
                                onChange: (ev) => {
                                  const v = ev.target.checked ? 1 : 0;
                                  cfg.upgradeLevels[up.row] = v;
                                  if (up.catalogId) {
                                    if (!state.manualState.levelOverrides || typeof state.manualState.levelOverrides !== 'object') state.manualState.levelOverrides = {};
                                    if (!state.manualState.levelOverrides.archUpgrades || typeof state.manualState.levelOverrides.archUpgrades !== 'object') state.manualState.levelOverrides.archUpgrades = {};
                                    if (!state.manualState.ownedArchUpgrades || typeof state.manualState.ownedArchUpgrades !== 'object') state.manualState.ownedArchUpgrades = {};
                                    state.manualState.levelOverrides.archUpgrades[up.catalogId] = v;
                                    if (v >= up.max) state.manualState.ownedArchUpgrades[up.catalogId] = true;
                                    else delete state.manualState.ownedArchUpgrades[up.catalogId];
                                    saveState();
                                  }
                                  persistCfg();
                                  renderAll();
                                },
                              }),
                              el('span', { textContent: curVal > 0 ? 'ON' : 'OFF' }),
                            ])
                          : el('div', { className: 'arch-ext-num-wrap' }, [
                              el('input', {
                                type: 'number',
                                min: '0',
                                max: String(up.max),
                                className: 'arch-sim-input arch-ext-num-input',
                                value: String(curVal),
                                ariaLabel: up.name,
                                onChange: (ev) => {
                                  const v = Math.max(
                                    0,
                                    Math.min(up.max, Math.floor(Number(ev.target.value) || 0))
                                  );
                                  cfg.upgradeLevels[up.row] = v;
                                  if (up.catalogId) {
                                    if (!state.manualState.levelOverrides || typeof state.manualState.levelOverrides !== 'object') state.manualState.levelOverrides = {};
                                    if (!state.manualState.levelOverrides.archUpgrades || typeof state.manualState.levelOverrides.archUpgrades !== 'object') state.manualState.levelOverrides.archUpgrades = {};
                                    if (!state.manualState.ownedArchUpgrades || typeof state.manualState.ownedArchUpgrades !== 'object') state.manualState.ownedArchUpgrades = {};
                                    state.manualState.levelOverrides.archUpgrades[up.catalogId] = v;
                                    if (v >= up.max) state.manualState.ownedArchUpgrades[up.catalogId] = true;
                                    else delete state.manualState.ownedArchUpgrades[up.catalogId];
                                    saveState();
                                  }
                                  persistCfg();
                                  renderAll();
                                },
                              }),
                              el('span', {
                                className: 'arch-ext-max-hint',
                                textContent: `/${effCap}`,
                              }),
                              isFragGroup
                                ? el('button', {
                                    type: 'button',
                                    className: 'arch-stepper-btn is-max',
                                    textContent: 'Max',
                                    disabled: curVal >= up.max,
                                    title: `Set ${up.name} to Lv ${up.max}`,
                                    onClick: () => {
                                      cfg.upgradeLevels[up.row] = up.max;
                                      if (up.catalogId) {
                                        if (!state.manualState.levelOverrides || typeof state.manualState.levelOverrides !== 'object') state.manualState.levelOverrides = {};
                                        if (!state.manualState.levelOverrides.archUpgrades || typeof state.manualState.levelOverrides.archUpgrades !== 'object') state.manualState.levelOverrides.archUpgrades = {};
                                        if (!state.manualState.ownedArchUpgrades || typeof state.manualState.ownedArchUpgrades !== 'object') state.manualState.ownedArchUpgrades = {};
                                        state.manualState.levelOverrides.archUpgrades[up.catalogId] = up.max;
                                        state.manualState.ownedArchUpgrades[up.catalogId] = true;
                                        saveState();
                                      }
                                      persistCfg();
                                      renderAll();
                                    },
                                  })
                                : null,
                            ]);

                        const catEntry = up.catalogId ? catUpgradeById.get(up.catalogId) : null;
                        const fragQuality = catEntry && catEntry.fragmentType ? String(catEntry.fragmentType) : '';
                        const showQualityBadge = Boolean(fragQuality) && (isFragGroup || fragQuality !== 'Gems');
                        return el('div', { className: rowCls }, [
                          el('div', { className: 'arch-ext-info' }, [
                            el('div', { className: 'arch-ext-title-row' }, [
                              el('span', { className: 'arch-ext-name', textContent: up.name }),
                              showQualityBadge
                                ? el('span', {
                                    className: `arch-rarity-badge is-${fragQuality.toLowerCase()}`,
                                    textContent: fragQuality,
                                  })
                                : null,
                              el('span', { className: 'arch-ext-row-tag', textContent: `R${up.row}` }),
                              lockInfo.ascLocked
                                ? el('span', {
                                    className: 'arch-ext-src-badge is-locked',
                                    textContent: `Locked (A${up.minAsc}+)`,
                                  })
                                : null,
                              lockInfo.floorLocked
                                ? el('span', {
                                    className: 'arch-ext-src-badge is-locked',
                                    textContent: `Floor ${up.minFloor}+`,
                                  })
                                : null,
                            ]),
                            up.dynamicCap
                              ? el('div', {
                                  className: 'arch-ext-formula',
                                  textContent: `Effective cap: ${effCap} (min(${up.max}, Arch Lv ${cfg.archLevel} + 4))`,
                                })
                              : null,
                          ]),
                          el('div', { className: 'arch-ext-right' }, [controlEl]),
                        ]);
                      })
                    ),
                  ]);
                })
                .filter(Boolean);

              return el(
                'details',
                {
                  className: 'arch-sim-drawer',
                  id: 'arch-sim-drawer-internals',
                  open: isDrawerOpen('internals'),
                  onToggle: (ev) => {
                    if (ev.target && ev.target.id === 'arch-sim-drawer-internals') {
                      setDrawerOpen('internals', ev.target.open);
                    }
                  },
                },
                [
                  el('summary', {
                    textContent:
                      !state.archSimIntShowLocked && hiddenLockedTotal > 0
                        ? `🔧 Internal Upgrades (${activeTotal}/${bridge.INTERNAL_UPGRADE_DEFS.length - hiddenLockedTotal} unlocked · ${hiddenLockedTotal} hidden)`
                        : `🔧 Internal Upgrades (${activeTotal}/${bridge.INTERNAL_UPGRADE_DEFS.length} active · 51/51 synced)`,
                  }),
                el('div', { className: 'arch-sim-drawer-body' }, [
                  el('div', { className: 'arch-ext-toolbar' }, [
                    el('div', { className: 'arch-sim-toggle-row' }, [
                      el('label', {}, [
                        el('input', {
                          type: 'checkbox',
                          checked: Boolean(state.archSimIntActiveOnly),
                          onChange: (ev) => {
                            state.archSimIntActiveOnly = Boolean(ev.target.checked);
                            saveArchSimFilters();
                            renderAll();
                          },
                        }),
                        el('span', { textContent: 'Hide 0 / active only' }),
                      ]),
                      maxedFragTotal > 0 || state.archSimIntHideMaxed
                        ? el('label', {}, [
                            el('input', {
                              type: 'checkbox',
                              checked: Boolean(state.archSimIntHideMaxed),
                              onChange: (ev) => {
                                state.archSimIntHideMaxed = Boolean(ev.target.checked);
                                saveArchSimFilters();
                                renderAll();
                              },
                            }),
                            el('span', {
                              textContent: `Hide maxed (${maxedFragTotal})`,
                            }),
                          ])
                        : null,
                      hiddenLockedTotal > 0 || state.archSimIntShowLocked
                        ? el('label', {}, [
                            el('input', {
                              type: 'checkbox',
                              checked: Boolean(state.archSimIntShowLocked),
                              onChange: (ev) => {
                                state.archSimIntShowLocked = Boolean(ev.target.checked);
                                saveArchSimFilters();
                                renderAll();
                              },
                            }),
                            el('span', {
                              textContent: `Show locked (${hiddenLockedTotal})`,
                            }),
                          ])
                        : null,
                    ]),
                    el('button', {
                      type: 'button',
                      className: 'btn btn-secondary btn-sm',
                      textContent: '↻ Sync all 51 from Checklist',
                      onClick: handleSyncChecklistUpgrades,
                    }),
                  ]),
                  groupNodes.length > 0
                    ? el('div', { className: 'arch-ext-groups' }, groupNodes)
                    : el('div', {
                        className: 'advisor-subbox-note',
                        textContent: 'No upgrades match the current filters. Uncheck "Hide 0" or "Hide maxed" to view.',
                      }),
                ]),
              ]);
            })(),

            // Drawer 4: Block Cards (28 grouped by Tier 1–4) & Infernal / Hades
            (() => {
              const cardLabels = bridge.CARD_LEVEL_LABELS || ['None', 'Base', 'Gilded', 'Poly', 'Infernal'];
              const blockLabels = bridge.BLOCK_LABELS || bridge.BLOCK_NAMES;
              const infBases = bridge.INFERNAL_BASES || [];
              const liveInfMult =
                simRes && simRes.derived && Number.isFinite(simRes.derived.infMult)
                  ? simRes.derived.infMult
                  : 1.0;

              let t13Inf = 0;
              let t4Inf = 0;
              let totalActiveCards = 0;
              for (let i = 0; i < 28; i += 1) {
                const lv = Math.max(0, Math.min(4, Number(cfg.cards[i]) || 0));
                if (lv > 0) totalActiveCards += 1;
                if (lv === 4) {
                  if (i < 21) t13Inf += 1;
                  else t4Inf += 1;
                }
              }

              const setAllCards = (level) => {
                for (let i = 0; i < 28; i += 1) {
                  cfg.cards[i] = level;
                }
                persistCfg();
                renderAll();
              };

              const hadesEff = Math.max(
                Number(cfg.hadesIdolLevel) || 0,
                Number(cfg.externalLevels[21]) || 0
              );
              const r20IsCustom = Number(cfg.externalLevels[20]) >= 4;

              const tierGroups = [0, 1, 2, 3].map((tierIdx) => {
                const start = tierIdx * 7;
                const tierLocked = tierIdx === 3 && cfg.ascension < 2;
                return el('div', { className: 'arch-ext-group' }, [
                  el('div', { className: 'arch-ext-group-head' }, [
                    el('span', { textContent: `Tier ${tierIdx + 1} Blocks (Dirt → Divine)` }),
                    tierLocked
                      ? el('span', {
                          className: 'arch-ext-src-badge is-locked',
                          textContent: 'Locked (A2+)',
                        })
                      : null,
                  ]),
                  el(
                    'div',
                    { className: 'arch-card-tier-grid' },
                    [0, 1, 2, 3, 4, 5, 6].map((rarIdx) => {
                      const idx = start + rarIdx;
                      const lv = Math.max(0, Math.min(4, Number(cfg.cards[idx]) || 0));
                      const baseInf = infBases[idx] || 0;
                      const effInf = baseInf * liveInfMult;
                      return el(
                        'div',
                        {
                          className: `arch-card-cell ${lv === 4 ? 'is-infernal' : lv > 0 ? 'is-active' : ''} ${tierLocked ? 'is-unused' : ''}`.trim(),
                        },
                        [
                          el('div', { className: 'arch-card-cell-head' }, [
                            el('span', {
                              className: 'arch-card-name',
                              textContent: blockLabels[idx] || bridge.BLOCK_NAMES[idx],
                            }),
                            lv === 4
                              ? el('span', {
                                  className: 'arch-ext-effect is-live',
                                  title: `Infernal base ${baseInf} × ${liveInfMult.toFixed(2)}`,
                                  textContent: `+${effInf >= 1 ? effInf.toFixed(2) : effInf.toFixed(4)}`,
                                })
                              : null,
                          ]),
                          el(
                            'select',
                            {
                              className: 'arch-sim-select arch-card-select',
                              value: String(lv),
                              ariaLabel: `Card ${blockLabels[idx]}`,
                              onChange: (ev) => {
                                cfg.cards[idx] = Math.max(
                                  0,
                                  Math.min(4, Math.floor(Number(ev.target.value) || 0))
                                );
                                persistCfg();
                                renderAll();
                              },
                            },
                            cardLabels.map((lbl, cVal) =>
                              el('option', {
                                value: String(cVal),
                                textContent: `${cVal} · ${lbl}`,
                                selected: cVal === lv,
                              })
                            )
                          ),
                        ]
                      );
                    })
                  ),
                ]);
              });

              return el(
                'details',
                {
                  className: 'arch-sim-drawer',
                  id: 'arch-sim-drawer-cards',
                  open: isDrawerOpen('cards'),
                  onToggle: (ev) => {
                    if (ev.target && ev.target.id === 'arch-sim-drawer-cards') {
                      setDrawerOpen('cards', ev.target.open);
                    }
                  },
                },
                [
                  el('summary', {
                    textContent: `🃏 Block Cards (${totalActiveCards}/28 owned · ${t13Inf + t4Inf} Inf) & Hades`,
                  }),
                el('div', { className: 'arch-sim-drawer-body' }, [
                  el('div', { className: 'arch-sim-controls-grid' }, [
                    el('div', { className: 'arch-sim-field' }, [
                      el('label', { textContent: `Hades Idol (synced w/ R21: ${hadesEff})` }),
                      el('input', {
                        type: 'number',
                        min: '0',
                        max: '6666',
                        className: 'arch-sim-input',
                        value: String(hadesEff),
                        onChange: (ev) => {
                          const v = Math.max(0, Math.min(6666, Math.floor(Number(ev.target.value) || 0)));
                          cfg.hadesIdolLevel = v;
                          cfg.externalLevels[21] = v;
                          persistCfg();
                          renderAll();
                        },
                      }),
                    ]),
                    el('div', { className: 'arch-sim-field' }, [
                      el('label', { textContent: 'Total Infernal Cards (global)' }),
                      el('input', {
                        type: 'number',
                        min: '0',
                        className: 'arch-sim-input',
                        value: String(cfg.totalInfernalCards),
                        onChange: (ev) => {
                          cfg.totalInfernalCards = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                          persistCfg();
                          renderAll();
                        },
                      }),
                    ]),
                    el('div', { className: 'arch-sim-field' }, [
                      el('label', {
                        textContent: `Arch Ability Inf CD (R20==4${r20IsCustom ? ' · ACTIVE' : ' · off'})`,
                      }),
                      el('input', {
                        type: 'number',
                        step: '0.01',
                        min: '-0.95',
                        max: '0',
                        className: 'arch-sim-input',
                        placeholder: '-0.12 = -12% CD',
                        value: String(cfg.archAbilityInfernalBonus),
                        onChange: (ev) => {
                          cfg.archAbilityInfernalBonus = Number(ev.target.value) || 0;
                          persistCfg();
                        },
                      }),
                    ]),
                  ]),
                  el('div', { className: 'arch-card-bulk-bar' }, [
                    el('span', {
                      className: 'advisor-subbox-note',
                      textContent: `T1–3: ${t13Inf}/21 Inf · T4: ${t4Inf}/7 Inf · Inf Mult: ${liveInfMult.toFixed(2)}×`,
                    }),
                    el(
                      'div',
                      { className: 'arch-card-bulk-btns' },
                      [0, 1, 2, 3, 4].map((lv) =>
                        el('button', {
                          type: 'button',
                          className: 'btn btn-secondary btn-sm',
                          textContent: `All ${lv} (${cardLabels[lv]})`,
                          onClick: () => setAllCards(lv),
                        })
                      )
                    ),
                  ]),
                  el('div', { className: 'arch-ext-groups' }, tierGroups),
                ]),
              ]);
            })(),

            // Secondary reference links
            el('div', { className: 'arch-sim-ref-links' }, [
              el('span', { textContent: 'Reference:' }),
              el('a', {
                href: 'https://iom-arch-optimizer-web.pages.dev/#/welcome',
                target: '_blank',
                rel: 'noopener noreferrer',
                textContent: 'iom-arch-optimizer-web ↗',
              }),
              el('a', {
                href: 'https://aizome.itch.io/iom-archaeology-calculator',
                target: '_blank',
                rel: 'noopener noreferrer',
                textContent: 'aizome calculator ↗',
              }),
              el('span', { textContent: '(Built-in WASM covers all 28 external rows offline)' }),
            ]),
          ]),
        ]
      );
    };

    // 5. Archaeology Card
    {
      const r = recs.archaeology;
      const hasArchOverrides =
        hasAnyLevelOverride(['archUpgrades']) ||
        Object.keys((state.manualState && state.manualState.ownedArchUpgrades) || {}).length > 0;

      const subGrid = r.unlocked
        ? el('div', { className: 'advisor-subgrid' }, [
            el('div', { className: 'advisor-subbox' }, [
              el('div', { className: 'subbox-header-row' }, [
                el('div', { className: 'advisor-subbox-label', textContent: 'Next Upgrade' }),
                r.nextUpgrade
                  ? el('button', {
                      type: 'button',
                      className: 'upgrade-check-btn',
                      textContent: '✓ +1 Lv',
                      onClick: () =>
                        setArchUpgradeLevel(
                          r.nextUpgrade.id,
                          r.nextUpgrade.level,
                          r.nextUpgrade.maxLevel,
                          r.nextUpgrade.name
                        ),
                    })
                  : null,
              ]),
              el('div', {
                className: 'advisor-subbox-title',
                textContent: r.nextUpgrade
                  ? `${r.nextUpgrade.name} — Lv ${r.nextUpgrade.level}/${r.nextUpgrade.maxLevel}`
                  : 'All tracked upgrades owned',
              }),
              r.nextUpgrade
                ? el('div', {
                    className: 'advisor-subbox-note',
                    textContent: r.nextUpgrade.costNote || r.nextUpgrade.costLabel || r.nextUpgrade.currency,
                  })
                : null,
            ]),
            el('div', { className: 'advisor-subbox' }, [
              el('div', { className: 'advisor-subbox-label', textContent: 'Next Idol Target' }),
              el('div', {
                className: 'advisor-subbox-title',
                textContent: r.nextIdol
                  ? `${r.nextIdol.name} (${r.nextIdol.currentLevel}/${r.nextIdol.targetLevel})`
                  : 'All Idol targets met',
              }),
              r.nextIdol
                ? el('div', { className: 'advisor-subbox-note', textContent: `${r.nextIdol.rarity || 'Idol'} • ${r.nextIdol.reason}` })
                : null,
              r.nextIdol
                ? el('div', { className: 'advisor-card-actions', style: 'margin-top:0.35rem;' }, [
                    el('button', {
                      type: 'button',
                      className: 'arch-rarity-check-btn',
                      textContent: `✓ +1 ${r.nextIdol.name}`,
                      onClick: () =>
                        setLevelOverride(
                          'archIdols',
                          r.nextIdol.index,
                          Math.min(r.nextIdol.maxLevel || r.nextIdol.targetLevel, r.nextIdol.currentLevel + 1),
                          `${r.nextIdol.name} Idol`
                        ),
                    }),
                  ])
                : null,
            ]),
          ])
        : null;

      // Individual Upgrade Order (Each Level)
      const levelOrder = r.levelOrder || {};
      const visibleRarities = Array.isArray(r.visibleRarities) ? r.visibleRarities : ['Common', 'Rare', 'Epic', 'Legendary', 'Mythic'];
      const filterOptions = ['All Frags', ...visibleRarities, 'Gems'];
      const activeFilter = filterOptions.includes(state.archUpgradeFilter) ? state.archUpgradeFilter : 'All Frags';

      let rawRows = [];
      if (activeFilter === 'All Frags') {
        rawRows = Array.isArray(levelOrder.allFrags) ? levelOrder.allFrags : [];
      } else if (activeFilter === 'Gems') {
        rawRows = Array.isArray(levelOrder.gems) ? levelOrder.gems : [];
      } else {
        rawRows = (levelOrder.byCurrency && Array.isArray(levelOrder.byCurrency[activeFilter]))
          ? levelOrder.byCurrency[activeFilter]
          : [];
      }

      const doneInFilter = rawRows.filter((row) => row.done).length;
      const filteredRows = state.archShowDoneLevels ? rawRows : rawRows.filter((row) => !row.done);
      const visibleRowLimit = 30;
      const shownRows = state.archShowAllLevels ? filteredRows : filteredRows.slice(0, visibleRowLimit);

      const isGemFilter = activeFilter === 'Gems';
      const totalLvsLabel = isGemFilter
        ? `${levelOrder.doneGemLevels || 0}/${levelOrder.totalGemLevels || 0} Gem lvs done • A${r.activeAscension}`
        : `${levelOrder.doneFragLevels || 0}/${levelOrder.totalFragLevels || 0} Frag lvs done • A${r.activeAscension}`;

      const gemSummaryBar =
        isGemFilter && r.unlocked
          ? el('div', { className: 'arch-gem-summary-bar' }, [
              el('span', {
                textContent:
                  r.activeAscension === 1
                    ? `0/10/10 Target: ${Math.round(levelOrder.a1TargetGemRemaining || 0).toLocaleString('en-US')} Gems • All 100 lvs: ${Math.round(levelOrder.totalGemCost || 0).toLocaleString('en-US')}`
                    : r.activeAscension === 2
                    ? `Recommended (Stam @ 15): ${Math.round(levelOrder.a2TargetGemRemaining || 0).toLocaleString('en-US')} Gems • All 100 lvs: ${Math.round(levelOrder.totalGemCost || 0).toLocaleString('en-US')}`
                    : `Remaining: ${Math.round(levelOrder.remainingGemTotal || 0).toLocaleString('en-US')} Gems (total ${Math.round(levelOrder.totalGemCost || 0).toLocaleString('en-US')})`,
              }),
              el('span', {
                className: 'arch-gem-cap-note',
                textContent:
                  r.activeAscension === 0
                    ? 'Cap: Arch Lv + 4'
                    : r.activeAscension === 1
                    ? 'Optional in A1 (skip or 0/10/10)'
                    : '50× base cost in A2',
              }),
            ])
          : null;

      const levelOrderSection =
        r.unlocked && filterOptions.length > 0
          ? el('div', { className: 'arch-level-order-section' }, [
              el('div', { className: 'arch-builds-header' }, [
                el('span', { textContent: 'Upgrade Order (Each Level)' }),
                el('span', { className: 'badge badge-muted', textContent: totalLvsLabel }),
              ]),
              el(
                'div',
                { className: 'mode-pills arch-goal-pills' },
                filterOptions.map((opt) =>
                  el('button', {
                    type: 'button',
                    className: `mode-pill ${activeFilter === opt ? 'is-active' : ''}`,
                    textContent: opt,
                    onClick: () => {
                      state.archUpgradeFilter = opt;
                      state.archShowAllLevels = false;
                      renderAll();
                    },
                  })
                )
              ),
              gemSummaryBar,
              shownRows.length > 0
                ? el('div', { className: 'ranked-stars-table-wrap arch-level-order-wrap' }, [
                    el('table', { className: 'ranked-stars-table arch-level-order-table' }, [
                      el('thead', {}, [
                        el('tr', {}, [
                          el('th', { className: 'arch-col-rank', textContent: '#' }),
                          el('th', { className: 'arch-col-upgrade', textContent: 'Upgrade' }),
                          el('th', { className: 'arch-col-lv', textContent: 'Lv' }),
                          el('th', { className: 'arch-col-cost', textContent: 'Cost' }),
                          el('th', { className: 'arch-col-action', textContent: '' }),
                        ]),
                      ]),
                      el(
                        'tbody',
                        {},
                        shownRows.map((row) => {
                          const rankNum = isGemFilter
                            ? row.rank
                            : activeFilter === 'All Frags'
                            ? row.globalRank
                            : row.currencyRank;
                          const rarClass = `is-${String(row.fragmentType || '').toLowerCase()}`;
                          const displayName = isGemFilter
                            ? String(row.name || '').replace(/^Gem Upgrade:\s*/i, '')
                            : row.name;
                          const rowClasses = [];
                          if (row.done) rowClasses.push('arch-row-done');
                          else if (row.softCapped) rowClasses.push('arch-row-softcap');
                          const tagBadgeClass =
                            row.consensusTag === 'Lv 1 Unlock' || row.consensusTag === '0/10/10'
                              ? 'badge badge-repeatable'
                              : 'badge badge-muted';
                          return el('tr', { className: rowClasses.join(' ') }, [
                            el('td', { className: 'arch-col-rank', textContent: String(rankNum || '') }),
                            el('td', { className: 'arch-col-upgrade' }, [
                              el('div', { className: 'arch-level-meta-row' }, [
                                el('strong', { textContent: displayName }),
                                activeFilter === 'All Frags'
                                  ? el('span', { className: `arch-rarity-badge ${rarClass}`, textContent: row.fragmentType })
                                  : null,
                                row.stageUnlock > 0
                                  ? el('span', { className: 'badge badge-muted', textContent: `Stg ${row.stageUnlock}` })
                                  : null,
                                row.consensusTag
                                  ? el('span', { className: tagBadgeClass, textContent: row.consensusTag })
                                  : null,
                              ]),
                              row.bonus
                                ? el('div', { className: 'arch-level-bonus', textContent: row.bonus })
                                : null,
                            ]),
                            el('td', { className: 'arch-col-lv', textContent: `${row.level}/${row.maxLevel}` }),
                            el('td', { className: 'arch-col-cost' }, [
                              el('div', { textContent: row.costLabel }),
                              isGemFilter && !row.done
                                ? el('div', {
                                    className: 'arch-cost-cum',
                                    textContent: `Σ ${Math.round(row.cumRemainingCost || 0).toLocaleString('en-US')}`,
                                  })
                                : null,
                            ]),
                            el('td', { className: 'arch-col-action' }, [
                              row.done
                                ? el('span', { className: 'badge badge-muted', textContent: '✓' })
                                : el('button', {
                                    type: 'button',
                                    className: 'arch-rarity-check-btn',
                                    title: `Set ${row.name} to Lv ${row.level}`,
                                    textContent: `✓ Lv ${row.level}`,
                                    onClick: () =>
                                      setArchUpgradeLevel(row.id, row.level, row.maxLevel, row.name),
                                  }),
                            ]),
                          ]);
                        })
                      ),
                    ]),
                  ])
                : el('p', {
                    className: 'arch-respec-note',
                    textContent: `All ${activeFilter} levels completed for A${r.activeAscension}.`,
                  }),
              el('div', { className: 'arch-order-footer-controls' }, [
                filteredRows.length > visibleRowLimit
                  ? el('button', {
                      type: 'button',
                      className: 'btn btn-secondary btn-sm',
                      textContent: state.archShowAllLevels
                        ? 'Show top 30'
                        : `Show all ${filteredRows.length} levels`,
                      onClick: () => {
                        state.archShowAllLevels = !state.archShowAllLevels;
                        renderAll();
                      },
                    })
                  : null,
                doneInFilter > 0
                  ? el('button', {
                      type: 'button',
                      className: 'btn btn-secondary btn-sm',
                      textContent: state.archShowDoneLevels
                        ? `Hide done (${doneInFilter})`
                        : `Show done (${doneInFilter})`,
                      onClick: () => {
                        state.archShowDoneLevels = !state.archShowDoneLevels;
                        renderAll();
                      },
                    })
                  : null,
              ]),
            ])
          : null;

      const goalLabels = {
        all: 'All',
        farm: 'Frag Farm',
        push: 'Stage Push',
        xp: 'XP Farm',
        start: 'Early',
      };

      const renderArchBuildCard = (b) =>
        el('div', { className: `arch-build-card ${b.isRecommended ? 'is-recommended' : ''}` }, [
          el('div', { className: 'arch-build-head' }, [
            el('span', { className: 'arch-build-title', textContent: b.name }),
            el('div', { className: 'arch-build-meta' }, [
              b.isRecommended ? el('span', { className: 'badge badge-repeatable', textContent: 'Recommended' }) : null,
              b.stageRange ? el('span', { className: 'badge badge-ob', textContent: b.stageRange }) : null,
              b.goalLabel ? el('span', { className: 'badge badge-muted', textContent: b.goalLabel }) : null,
            ]),
          ]),
          el(
            'div',
            { className: 'arch-stat-pills' },
            (Array.isArray(b.stats) ? b.stats : []).map((st) =>
              el('span', { className: 'arch-stat-pill', textContent: st })
            )
          ),
          b.tip ? el('p', { className: 'arch-build-tip', textContent: b.tip }) : null,
        ]);

      const archBuilds = Array.isArray(r.builds) ? r.builds : [];
      const availableGoals = Array.isArray(r.availableGoals) ? r.availableGoals : ['all'];
      const featuredBuilds =
        r.activeGoal === 'all' ? archBuilds.filter((b) => b.featured || b.isRecommended) : archBuilds;
      const extraBuilds =
        r.activeGoal === 'all' ? archBuilds.filter((b) => !b.featured && !b.isRecommended) : [];

      const archLevelOverride =
        (state.manualState &&
          state.manualState.levelOverrides &&
          Number(state.manualState.levelOverrides.archLevel)) ||
        0;
      const simArchLevel =
        (state.archSimConfig && Number(state.archSimConfig.archLevel)) || 0;
      const effectiveArchLevelInput =
        archLevelOverride > 0 ? archLevelOverride : simArchLevel > 0 ? simArchLevel : '';

      const buildsSection = r.unlocked
        ? el('div', { className: 'arch-builds-section' }, [
            el('div', { className: 'arch-builds-header' }, [
              el('span', { textContent: 'Suggested Stat Builds' }),
              el('label', { className: 'arch-lv-inline-label' }, [
                el('span', { textContent: 'Arch Lv:' }),
                el('input', {
                  type: 'number',
                  min: '0',
                  max: '999',
                  step: '1',
                  placeholder: 'e.g. 50',
                  className: 'arch-lv-inline-input',
                  value: effectiveArchLevelInput === '' ? '' : String(effectiveArchLevelInput),
                  title: 'Not in ExportStats JSON — enter your Archaeology level to highlight the matching stat build',
                  onChange: (ev) => {
                    const val = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                    if (!state.manualState.levelOverrides || typeof state.manualState.levelOverrides !== 'object') {
                      state.manualState.levelOverrides = {};
                    }
                    state.manualState.levelOverrides.archLevel = val;
                    if (state.archSimConfig && typeof state.archSimConfig === 'object' && val > 0) {
                      state.archSimConfig.archLevel = val;
                    }
                    saveState();
                    renderAll();
                  },
                }),
              ]),
              el(
                'div',
                { className: 'mode-pills' },
                [0, 1, 2].map((asc) =>
                  el('button', {
                    type: 'button',
                    className: `mode-pill ${r.activeAscension === asc ? 'is-active' : ''}`,
                    textContent: r.detectedAscension === asc ? `A${asc} (You)` : `A${asc}`,
                    onClick: () => {
                      state.archBuildAscension = asc;
                      state.archBuildGoal = 'all';
                      state.archShowAllLevels = false;
                      renderAll();
                    },
                  })
                )
              ),
            ]),
            availableGoals.length > 2
              ? el(
                  'div',
                  { className: 'mode-pills arch-goal-pills' },
                  availableGoals.map((g) =>
                    el('button', {
                      type: 'button',
                      className: `mode-pill ${r.activeGoal === g ? 'is-active' : ''}`,
                      textContent: goalLabels[g] || g,
                      onClick: () => {
                        state.archBuildGoal = g;
                        renderAll();
                      },
                    })
                  )
                )
              : null,
            el('div', { className: 'arch-build-list' }, featuredBuilds.map(renderArchBuildCard)),
            extraBuilds.length > 0
              ? el('details', { className: 'arch-checklist-details arch-more-builds-details' }, [
                  el('summary', { textContent: `More A${r.activeAscension} Stage Builds (${extraBuilds.length})` }),
                  el('div', { className: 'arch-build-list arch-more-builds-list' }, extraBuilds.map(renderArchBuildCard)),
                ])
              : null,
            r.respecNote ? el('p', { className: 'arch-respec-note', textContent: r.respecNote }) : null,
          ])
        : null;

      const checklistItems = Array.isArray(r.upgradeChecklist) ? r.upgradeChecklist : [];
      const ownedCount = checklistItems.filter((u) => u.owned).length;
      const checklistEl =
        r.unlocked && checklistItems.length > 0
          ? el('details', { className: 'arch-checklist-details', id: 'arch-upgrade-levels-drawer' }, [
              el('summary', { textContent: `Set Current Upgrade Levels (${ownedCount}/${checklistItems.length} maxed)` }),
              el(
                'div',
                { className: 'arch-checklist-list' },
                checklistItems.map((up) => {
                  const rarClass = `is-${String(up.fragmentType || '').toLowerCase()}`;
                  const curLv = Number(up.currentLevel || 0);
                  const maxLv = Number(up.maxLevel || 1);
                  return el('div', { className: `arch-stepper-row ${up.owned ? 'is-owned' : ''}` }, [
                    el('div', { className: 'arch-stepper-info' }, [
                      el('span', { className: `arch-rarity-badge ${rarClass}`, textContent: up.fragmentType || up.currency }),
                      el('span', { className: 'arch-stepper-name', textContent: up.name }),
                    ]),
                    el('div', { className: 'arch-stepper-controls' }, [
                      el('button', {
                        type: 'button',
                        className: 'arch-stepper-btn',
                        disabled: curLv <= 0,
                        textContent: '−',
                        onClick: () => setArchUpgradeLevel(up.id, curLv - 1, maxLv, up.name),
                      }),
                      el('span', { className: 'arch-stepper-val', textContent: `${curLv}/${maxLv}` }),
                      el('button', {
                        type: 'button',
                        className: 'arch-stepper-btn',
                        disabled: curLv >= maxLv,
                        textContent: '+',
                        onClick: () => setArchUpgradeLevel(up.id, curLv + 1, maxLv, up.name),
                      }),
                      el('button', {
                        type: 'button',
                        className: 'arch-stepper-btn is-max',
                        disabled: curLv >= maxLv,
                        textContent: 'Max',
                        onClick: () => setArchUpgradeLevel(up.id, maxLv, maxLv, up.name),
                      }),
                    ]),
                  ]);
                })
              ),
            ])
          : null;

      const nextByRarity = Array.isArray(r.nextByRarity) ? r.nextByRarity : [];
      const raritySection =
        r.unlocked && nextByRarity.length > 0
          ? el('div', { className: 'arch-rarity-section' }, [
              el('div', { className: 'arch-builds-header' }, [
                el('span', { textContent: 'Next Upgrade & Idol by Fragment Type' }),
              ]),
              el(
                'div',
                { className: 'arch-rarity-list' },
                nextByRarity.map((row) => {
                  const rarClass = `is-${String(row.rarity || '').toLowerCase()}`;
                  return el('div', { className: 'arch-rarity-row' }, [
                    el('div', { className: 'arch-rarity-head' }, [
                      el('span', { className: `arch-rarity-badge ${rarClass}`, textContent: row.rarity }),
                      row.nextUpgrade
                        ? el('button', {
                            type: 'button',
                            className: 'arch-rarity-check-btn',
                            title: `Mark Lv ${row.nextUpgrade.level} owned: ${row.nextUpgrade.name}`,
                            textContent: '✓ +1 Lv',
                            onClick: () =>
                              setArchUpgradeLevel(
                                row.nextUpgrade.id,
                                row.nextUpgrade.level,
                                row.nextUpgrade.maxLevel,
                                row.nextUpgrade.name
                              ),
                          })
                        : null,
                    ]),
                    el('div', { className: 'arch-rarity-line' }, [
                      el('strong', { textContent: 'Upgrade: ' }),
                      row.nextUpgrade
                        ? el('span', {
                            textContent: `${row.nextUpgrade.name} — Lv ${row.nextUpgrade.level}/${row.nextUpgrade.maxLevel}${row.nextUpgrade.costLabel ? ` (${row.nextUpgrade.costLabel})` : ''}`,
                          })
                        : el('span', { className: 'muted-inline', textContent: 'All tier upgrades owned' }),
                    ]),
                    el('div', { className: 'arch-rarity-line' }, [
                      el('strong', { textContent: 'Idol: ' }),
                      row.nextIdol
                        ? el('span', {
                            textContent: `${row.nextIdol.name} (${row.nextIdol.currentLevel}/${row.nextIdol.targetLevel}) `,
                          })
                        : el('span', { className: 'muted-inline', textContent: 'Tier idols maxed' }),
                      row.nextIdol
                        ? el('button', {
                            type: 'button',
                            className: 'arch-rarity-check-btn',
                            textContent: '+1',
                            title: `Increment ${row.nextIdol.name} count`,
                            onClick: () =>
                              setLevelOverride(
                                'archIdols',
                                row.nextIdol.index,
                                Math.min(row.nextIdol.maxLevel || row.nextIdol.targetLevel, row.nextIdol.currentLevel + 1),
                                `${row.nextIdol.name} Idol`
                              ),
                          })
                        : null,
                    ]),
                  ]);
                })
              ),
            ])
          : null;

      const idolChecklist = Array.isArray(r.idolChecklist) ? r.idolChecklist : [];
      const idolsDoneCount = idolChecklist.filter((x) => x.done).length;
      const idolsDrawerEl =
        r.unlocked && idolChecklist.length > 0
          ? el('details', { className: 'advisor-queue-details', id: 'arch-idols-drawer' }, [
              el('summary', {
                textContent: `🗿 Idol Counts (${idolsDoneCount}/${idolChecklist.length} at target)`,
              }),
              el(
                'div',
                { className: 'codes-drawer-list' },
                idolChecklist.map((idl) =>
                  el('div', { className: `code-row ${idl.done ? 'is-redeemed' : ''}` }, [
                    el('div', { className: 'code-row-body' }, [
                      el('div', { className: 'code-row-head' }, [
                        el('span', { className: 'code-pill', textContent: idl.name }),
                        el('span', { className: `arch-rarity-badge is-${String(idl.rarity || '').toLowerCase()}`, textContent: idl.rarity }),
                        el('input', {
                          type: 'number',
                          min: '0',
                          max: String(idl.maxLevel || 9999),
                          value: String(idl.currentLevel),
                          ariaLabel: `${idl.name} count`,
                          style: 'width:4.2rem;padding:0.12rem 0.3rem;border-radius:4px;border:1px solid var(--border-subtle);background:var(--bg-elevated);color:var(--text-primary);font-family:var(--font-mono);font-size:0.75rem;',
                          onChange: (ev) => {
                            const raw = Math.max(0, Math.min(idl.maxLevel || 9999, Math.floor(Number(ev.target.value) || 0)));
                            setLevelOverride('archIdols', idl.index, raw, `${idl.name} Idol`);
                          },
                        }),
                        el('span', { className: 'badge badge-muted', textContent: `/ ${idl.targetLevel}` }),
                        !idl.done
                          ? el('button', {
                              type: 'button',
                              className: 'arch-rarity-check-btn',
                              textContent: '✓ Target',
                              onClick: () => setLevelOverride('archIdols', idl.index, idl.targetLevel, `${idl.name} Idol`),
                            })
                          : null,
                      ]),
                      el('div', { className: 'advisor-subbox-note', textContent: idl.reason }),
                    ]),
                  ])
                )
              ),
            ])
          : null;

      const idolCheckpoints = Array.isArray(r.idolCheckpoints) ? r.idolCheckpoints : [];
      const readyCpCount = idolCheckpoints.filter((cp) => cp.status === 'ready').length;
      const idolCheckpointsEl =
        r.unlocked && idolCheckpoints.length > 0
          ? el('details', { className: 'advisor-queue-details', id: 'arch-idol-checkpoints-drawer', open: readyCpCount > 0 ? true : undefined }, [
              el('summary', {
                textContent: `🚦 When to Start Spending on Idols (${readyCpCount} ready)`,
              }),
              el(
                'div',
                { className: 'codes-drawer-list' },
                idolCheckpoints.map((cp) =>
                  el('div', { className: `code-row ${cp.status === 'done' ? 'is-redeemed' : ''}` }, [
                    el('div', { className: 'code-row-body' }, [
                      el('div', { className: 'code-row-head' }, [
                        el('span', { className: 'code-pill', textContent: cp.title }),
                        el('span', {
                          className: `badge ${cp.status === 'ready' ? 'badge-world' : cp.status === 'done' ? 'badge-ob' : 'badge-muted'}`,
                          textContent: cp.statusLabel,
                        }),
                      ]),
                      el('div', { className: 'advisor-subbox-note', textContent: cp.detail }),
                    ]),
                  ])
                )
              ),
            ])
          : null;

      const card = el(
        'article',
        { id: 'advisor-card-archaeology', className: `advisor-card ${r.unlocked ? '' : 'is-locked'}` },
        [
          el('div', { className: 'advisor-card-header' }, [
            el('h3', { className: 'advisor-card-title', textContent: '🏺 Next Archaeology Upgrade' }),
            el('span', {
              className: `badge ${r.unlocked ? 'badge-world' : 'badge-muted'}`,
              textContent: r.unlocked ? (r.phase || 'Unlocked').replace(/_/g, ' ') : `Locked (OB ${r.unlockObelisk})`,
            }),
          ]),
          renderExplicitNextBox(r.nextAction, r.cost, r.reason),
          idolCheckpointsEl,
          idolsDrawerEl,
          hasArchOverrides
            ? el('div', { className: 'advisor-card-actions' }, [
                el('button', {
                  type: 'button',
                  className: 'upgrade-reset-btn',
                  textContent: '↺ Reset manual checks',
                  onClick: clearArchManualChecks,
                }),
              ])
            : null,
          subGrid,
          raritySection,
          levelOrderSection,
          buildsSection,
          checklistEl,
          el('div', { className: 'arch-sim-cta-box' }, [
            el('div', { className: 'arch-sim-cta-row' }, [
              el('div', {}, [
                el('div', { className: 'arch-sim-cta-title', textContent: '⚡ Offline Rust/WASM Archaeology Simulator' }),
                el('div', {
                  className: 'arch-sim-cta-sub',
                  textContent: 'Full-page view with live 24-slot snake playback, 4-phase optimizer, Weighted Fragments & all 28 external rows.',
                }),
              ]),
              el('button', {
                type: 'button',
                className: 'btn btn-sm arch-sim-btn-run',
                textContent: 'Open Arch Simulator →',
                onClick: () => {
                  state.activeTab = 'archsim';
                  saveState();
                  renderTabs();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                },
              }),
            ]),
            el('div', { className: 'arch-sim-ref-links' }, [
              el('span', { textContent: 'Reference:' }),
              el('a', {
                href: 'https://iom-arch-optimizer-web.pages.dev/#/welcome',
                target: '_blank',
                rel: 'noopener noreferrer',
                textContent: 'iom-arch-optimizer-web ↗',
              }),
              el('a', {
                href: 'https://aizome.itch.io/iom-archaeology-calculator',
                target: '_blank',
                rel: 'noopener noreferrer',
                textContent: 'aizome calculator ↗',
              }),
            ]),
          ]),
          ...renderAdvisorQueueAndFooter(r),
        ]
      );
      cardMap.archaeology = { el: card, isWide: false };

      // Mount full-page Arch Simulator into dedicated tab container
      const archSimPageEl = $('arch-sim-page-container');
      if (archSimPageEl) {
        archSimPageEl.replaceChildren(renderArchSimDrawer(r));
      }
    }

    // 6. Fishing Card
    {
      const r = recs.fishing;
      const rankedUpgrades = Array.isArray(r.obefishRankedUpgrades) ? r.obefishRankedUpgrades : [];
      const topObefishUpg = rankedUpgrades.length > 0 ? rankedUpgrades[0] : null;
      const rankedEnhances = Array.isArray(r.obefishRankedEnhances) ? r.obefishRankedEnhances : [];

      const checkOffFishingUpgrade = (row) => {
        captureUndoSnapshot();
        if (!state.manualState.levelOverrides || typeof state.manualState.levelOverrides !== 'object') {
          state.manualState.levelOverrides = {};
        }
        const lo = state.manualState.levelOverrides;
        if (!lo.fishingUpgrades || typeof lo.fishingUpgrades !== 'object') lo.fishingUpgrades = {};
        lo.fishingUpgrades[String(row.index)] = row.currentLevel + 1;
        let deductNote = '';
        if (row.fishIndex !== undefined && row.fishCost > 0 && lo.fishOwned && typeof lo.fishOwned === 'object') {
          const prevOwned = Math.max(0, Math.floor(Number(lo.fishOwned[String(row.fishIndex)]) || 0));
          if (prevOwned > 0) {
            const nextOwned = Math.max(0, prevOwned - Math.floor(Number(row.fishCost) || 0));
            if (nextOwned > 0) {
              lo.fishOwned[String(row.fishIndex)] = nextOwned;
            } else {
              delete lo.fishOwned[String(row.fishIndex)];
            }
            deductNote = ` (−${formatCompactNumber(Math.min(prevOwned, row.fishCost))} ${row.fishName})`;
          }
        }
        saveState();
        renderAll();
        showToast(`Checked off: ${row.name} Lv ${row.currentLevel + 1}${deductNote}`, true);
      };

      const topObefishBox =
        r.unlocked && topObefishUpg
          ? el('div', { className: 'obefish-top-callout' }, [
              el('div', { className: 'subbox-header-row' }, [
                el('div', { className: 'advisor-subbox-label', textContent: '#1 Obefish Upgrade' }),
                el('button', {
                  type: 'button',
                  className: 'upgrade-check-btn',
                  textContent: '✓ +1 Lv',
                  onClick: () => checkOffFishingUpgrade(topObefishUpg),
                }),
              ]),
              el('div', {
                className: 'advisor-subbox-title',
                textContent: `${topObefishUpg.name} (${topObefishUpg.currentLevel}/${topObefishUpg.maxLevel})`,
              }),
              el('div', { className: 'obefish-meta-badges' }, [
                el('span', {
                  className: 'badge badge-ob',
                  textContent: `${formatCompactNumber(topObefishUpg.fishCost)} ${topObefishUpg.fishName}`,
                }),
                el('span', {
                  className: 'badge badge-world',
                  textContent: `Dock ${topObefishUpg.dock}`,
                }),
                el('span', {
                  className: 'badge badge-repeatable',
                  textContent: `+${Number(topObefishUpg.growthPct || 0).toFixed(1)}% Fish/hr`,
                }),
                el('span', {
                  className: 'badge badge-current',
                  textContent: `Est. ${topObefishUpg.estTimeLabel || '—'}`,
                }),
              ]),
            ])
          : null;

      const noticeTipBox =
        r.unlocked && r.noticeTip
          ? el('div', { className: 'notice-tip-callout' }, [
              el('div', { className: 'notice-tip-title', textContent: '💡 Notice Token Stimulus Tip' }),
              el('p', { className: 'notice-tip-body', textContent: r.noticeTip }),
            ])
          : null;

      const branchBox =
        r.unlocked && r.dock4Branch
          ? el('div', { className: 'advisor-subbox' }, [
              el('div', { className: 'advisor-subbox-label', textContent: 'Poseidon Dock-4 Branch' }),
              el('div', { className: 'advisor-subbox-title', textContent: r.dock4Branch.label }),
              el('div', { className: 'advisor-subbox-note', textContent: r.dock4Branch.detail }),
            ])
          : null;

      const subGrid = r.unlocked
        ? el('div', { className: 'advisor-subgrid' }, [
            el('div', { className: 'advisor-subbox' }, [
              el('div', { className: 'advisor-subbox-label', textContent: 'Next Upgrade / Enhance' }),
              el('div', {
                className: 'advisor-subbox-title',
                textContent: r.nextUpgrade
                  ? `${r.nextUpgrade.name} (${r.nextUpgrade.currentLevel}/${r.nextUpgrade.maxLevel})`
                  : 'Upgrades done',
              }),
              r.nextEnhance
                ? el('div', {
                    className: 'advisor-subbox-note',
                    textContent: `Enhance: ${r.nextEnhance.name} (${r.nextEnhance.currentLevel}/${r.nextEnhance.maxLevel})`,
                  })
                : null,
            ]),
            el('div', { className: 'advisor-subbox' }, [
              el('div', { className: 'advisor-subbox-label', textContent: 'Next Legendary Tribute' }),
              el('div', {
                className: 'advisor-subbox-title',
                textContent: r.nextTribute
                  ? `${r.nextTribute.name} (Rank ${r.nextTribute.currentRank}/${r.nextTribute.maxRank})`
                  : 'Tributes maxed',
              }),
              r.nextTribute
                ? el('div', {
                    className: 'advisor-subbox-note',
                    textContent: `Dock ${r.nextTribute.dock} • ${r.nextTribute.effect}`,
                  })
                : null,
            ]),
          ])
        : null;

      const rankedUpgradesTable =
        r.unlocked && rankedUpgrades.length > 0
          ? el('div', { className: 'ranked-stars-table-wrap ranked-fishing-table-wrap' }, [
              el('table', { className: 'ranked-stars-table ranked-fishing-table is-wrapping' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', { scope: 'col', textContent: 'Upgrade' }),
                    el('th', { scope: 'col', textContent: 'Cost / Dock' }),
                    el('th', { scope: 'col', textContent: 'Owned' }),
                    el('th', { scope: 'col', textContent: 'Gain / ETA' }),
                    el('th', { scope: 'col', textContent: '' }),
                  ]),
                ]),
                el(
                  'tbody',
                  {},
                  rankedUpgrades.map((row) =>
                    el('tr', { className: row.isInefficient ? 'is-dimmed-row' : '' }, [
                      el('td', { className: 'fish-upg-cell' }, [
                        el('strong', { textContent: row.name }),
                        row.skipReason
                          ? el('span', {
                              className: 'badge badge-current',
                              style: 'margin-left:0.35rem;',
                              textContent: row.skipReason,
                              title: row.skipReason === 'Save for Boat' || row.skipReason === 'Save for T1 Dock'
                                ? 'Shares fish with the next Boat upgrade and slows it down'
                                : row.skipReason && row.skipReason.indexOf('Save for ') === 0
                                  ? 'Shares fish with a much larger gain upgrade and slows reaching it'
                                  : 'Slow payback on its own',
                            })
                          : null,
                        el('div', { className: 'advisor-subbox-note', textContent: `Lv ${row.currentLevel}/${row.maxLevel}` }),
                      ]),
                      el('td', { className: 'fish-upg-cell' }, [
                        el('span', { textContent: `${formatCompactNumber(row.fishCost)} ${row.fishName}` }),
                        el('div', { className: 'advisor-subbox-note', textContent: `Dock ${row.dock}` }),
                      ]),
                      el('td', {}, [
                        el('input', {
                          type: 'number',
                          min: '0',
                          value: row.fishOwned > 0 ? String(row.fishOwned) : '',
                          placeholder: '0',
                          ariaLabel: `Owned ${row.fishName}`,
                          style: 'width:3.6rem;padding:0.12rem 0.25rem;border-radius:4px;border:1px solid var(--border-subtle);background:var(--bg-elevated);color:var(--text-primary);font-family:var(--font-mono);font-size:0.72rem;',
                          onChange: (ev) => {
                            const raw = Math.max(0, Math.floor(Number(ev.target.value) || 0));
                            setLevelOverride('fishOwned', row.fishIndex, raw, `${row.fishName} owned`);
                          },
                        }),
                      ]),
                      el('td', {
                        title: Number.isFinite(row.paybackHours)
                          ? `Payback: ~${row.paybackHours.toFixed(1)}h of fishing`
                          : '',
                      }, [
                        el('div', { textContent: `+${Number(row.growthPct || 0).toFixed(1)}%` }),
                        el('div', { className: 'advisor-subbox-note', textContent: row.estTimeLabel || '—' }),
                      ]),
                      el('td', {}, [
                        el('button', {
                          type: 'button',
                          className: 'upgrade-check-btn',
                          textContent: '+1',
                          title: `Mark ${row.name} Lv ${row.currentLevel + 1}`,
                          onClick: () => checkOffFishingUpgrade(row),
                        }),
                      ]),
                    ])
                  )
                ),
              ]),
            ])
          : null;

      const topGemEnh = r.unlocked && rankedEnhances.length > 0 ? rankedEnhances[0] : null;
      const topGemCost = topGemEnh ? Number(topGemEnh.gemCost || 0) : 0;
      const topGemPer1k = (topGemEnh && topGemCost > 0)
        ? ` • +${((Number(topGemEnh.growthPct || 0) / topGemCost) * 1000).toFixed(2)}%/1k gems`
        : '';
      const topGemPriorityBox = topGemEnh
        ? el('div', {
            className: 'advisor-subbox',
            style: 'margin:0.35rem 0;',
          }, [
            el('div', { className: 'subbox-header-row' }, [
              el('div', { className: 'advisor-subbox-label', textContent: '💎 #1 Fishing Gem Priority (Obefish ROI)' }),
              el('button', {
                type: 'button',
                className: 'upgrade-check-btn',
                textContent: '✓ +1 Lv',
                onClick: () =>
                  topGemEnh.kind === 'skill'
                    ? markSkillOwned(topGemEnh.id, topGemEnh.currentLevel + 1, topGemEnh.name, topGemEnh.spCost || 0)
                    : setLevelOverride(
                        'fishingEnhances',
                        typeof topGemEnh.index === 'number' ? topGemEnh.index : topGemEnh.id,
                        topGemEnh.currentLevel + 1,
                        `${topGemEnh.name} Lv ${topGemEnh.currentLevel + 1}`
                      ),
              }),
            ]),
            el('div', {
              className: 'advisor-subbox-title',
              textContent: `[${topGemEnh.kind === 'skill' ? 'Skill' : 'Enhance'}] ${topGemEnh.name} (${topGemEnh.currentLevel}/${topGemEnh.maxLevel})`,
            }),
            el('div', {
              className: 'advisor-subbox-note',
              textContent: `${Math.round(topGemCost).toLocaleString('en-US')} Gems • +${Number(topGemEnh.growthPct || 0).toFixed(1)}% Fish/hr${topGemPer1k}`,
            }),
          ])
        : null;

      const rankedEnhancesDetails =
        r.unlocked && rankedEnhances.length > 0
          ? el('details', { className: 'advisor-queue-details obefish-enhances-details', open: true }, [
              el('summary', {
                textContent: `💎 Top ${rankedEnhances.length} Fishing Gem Enhancements / Skills (Obefish Gem ROI)`,
              }),
              el(
                'ul',
                { className: 'advisor-queue-list' },
                rankedEnhances.map((item) => {
                  const kindLabel = item.kind === 'skill' ? 'Skill' : 'Enhance';
                  const gemStr =
                    item.kind === 'skill' && Number(item.gemCost || 0) === 0 && item.spCost
                      ? `0 Gems (${item.spCost} SP owned!)`
                      : item.kind === 'skill' && item.spNeeded < item.spCost
                        ? `${Math.round(Number(item.gemCost || 0)).toLocaleString('en-US')} Gems (${item.spNeeded}/${item.spCost} SP left)`
                        : `${Math.round(Number(item.gemCost || 0)).toLocaleString('en-US')} Gems`;
                  const rawGemCost = Number(item.gemCost || 0);
                  const per1kStr = rawGemCost > 0
                    ? ` (+${((Number(item.growthPct || 0) / rawGemCost) * 1000).toFixed(2)}%/1k)`
                    : '';
                  const growthStr = `+${Number(item.growthPct || 0).toFixed(1)}% Fish/hr${per1kStr}`;
                  return el('li', { style: 'display:flex;align-items:center;justify-content:space-between;gap:0.4rem;flex-wrap:wrap;' }, [
                    el('span', {}, [
                      el('strong', { textContent: `[${kindLabel}] ${item.name} (${item.currentLevel}/${item.maxLevel})` }),
                      ` — ${gemStr} • ${growthStr}`,
                    ]),
                    el('button', {
                      type: 'button',
                      className: 'upgrade-check-btn',
                      textContent: '✓ +1 Lv',
                      onClick: () =>
                        item.kind === 'skill'
                          ? markSkillOwned(item.id, item.currentLevel + 1, item.name, item.spCost || 0)
                          : setLevelOverride(
                              'fishingEnhances',
                              typeof item.index === 'number' ? item.index : item.id,
                              item.currentLevel + 1,
                              `${item.name} Lv ${item.currentLevel + 1}`
                            ),
                    }),
                  ]);
                })
              ),
            ])
          : null;

      const noticeAndDockGrid =
        r.unlocked && (r.bestDock || r.nextNotice)
          ? el('div', { className: 'advisor-subgrid' }, [
              r.bestDock
                ? el('div', { className: 'advisor-subbox' }, [
                    el('div', { className: 'advisor-subbox-label', textContent: 'Best Dock to Farm' }),
                    el('div', {
                      className: 'advisor-subbox-title',
                      textContent: `Dock ${r.bestDock.dock} — ${r.bestDock.name}`,
                    }),
                    el('div', { className: 'obefish-meta-badges', style: 'margin-top:0.25rem;' }, [
                      r.bestDock.targetFish
                        ? el('span', { className: 'badge badge-ob', textContent: r.bestDock.targetFish })
                        : null,
                      r.bestDock.estTimeLabel
                        ? el('span', { className: 'badge badge-current', textContent: `Est. ${r.bestDock.estTimeLabel}` })
                        : null,
                    ]),
                    r.bestDock.reason
                      ? el('div', { className: 'advisor-subbox-note', textContent: r.bestDock.reason })
                      : null,
                    r.bestDock.nextBoatNote
                      ? el('div', { className: 'advisor-subbox-note', textContent: r.bestDock.nextBoatNote })
                      : null,
                  ])
                : null,
              r.nextNotice
                ? el('div', { className: 'advisor-subbox' }, [
                    el('div', { className: 'subbox-header-row' }, [
                      el('div', { className: 'advisor-subbox-label', textContent: 'Next Best Notice Upgrade' }),
                      el('button', {
                        type: 'button',
                        className: 'upgrade-check-btn',
                        textContent: '✓ +1 Lv',
                        onClick: () =>
                          setLevelOverride(
                            'fishingNotices',
                            r.nextNotice.index,
                            r.nextNotice.currentLevel + 1,
                            `${r.nextNotice.name} Lv ${r.nextNotice.currentLevel + 1}`
                          ),
                      }),
                    ]),
                    el('div', {
                      className: 'advisor-subbox-title',
                      textContent: `${r.nextNotice.name} (${r.nextNotice.currentLevel}/${r.nextNotice.targetLevel})`,
                    }),
                    el('div', { className: 'obefish-meta-badges', style: 'margin-top:0.25rem;' }, [
                      el('span', {
                        className: 'badge badge-ob',
                        textContent: `${Number(r.nextNotice.nextCost || 0).toLocaleString('en-US')} T${r.nextNotice.tier} Tokens${r.nextNotice.tokensToTarget > r.nextNotice.nextCost ? ` (${Number(r.nextNotice.tokensToTarget).toLocaleString('en-US')} to Lv ${r.nextNotice.targetLevel})` : ''}`,
                      }),
                      el('span', { className: 'badge badge-repeatable', textContent: r.nextNotice.effect }),
                    ]),
                    r.nextNotice.unlocksName
                      ? el('div', {
                          className: 'advisor-subbox-note',
                          textContent: `Unlocks: ${r.nextNotice.unlocksName}`,
                        })
                      : null,
                    r.nextNotice.reason
                      ? el('div', { className: 'advisor-subbox-note', textContent: r.nextNotice.reason })
                      : null,
                    r.nextNoticeT2
                      ? el('div', {
                          className: 'advisor-subbox-note',
                          style: 'margin-top:0.35rem;border-top:1px solid var(--border-subtle);padding-top:0.28rem;',
                          textContent: `T2 Notice: ${r.nextNoticeT2.name} (${r.nextNoticeT2.currentLevel}/${r.nextNoticeT2.targetLevel}) — ${Number(r.nextNoticeT2.nextCost || 0).toLocaleString('en-US')} T2 Tokens`,
                        })
                      : null,
                  ])
                : null,
            ])
          : null;

      const dockComparison = Array.isArray(r.dockComparison) ? r.dockComparison : [];
      const dockComparisonDetails =
        r.unlocked && dockComparison.length > 0
          ? el('details', { className: 'advisor-queue-details' }, [
              el('summary', { textContent: `Unlocked Docks Comparison (${dockComparison.length} docks)` }),
              el('div', { className: 'ranked-stars-table-wrap', style: 'margin-top:0.45rem;' }, [
                el('table', { className: 'ranked-stars-table' }, [
                  el('thead', {}, [
                    el('tr', {}, [
                      el('th', { textContent: 'Dock' }),
                      el('th', { textContent: 'Fish/hr' }),
                      el('th', { textContent: 'Cards' }),
                      el('th', { textContent: 'Best For' }),
                    ]),
                  ]),
                  el(
                    'tbody',
                    {},
                    dockComparison.map((dc) =>
                      el('tr', { className: dc.isRecommended ? 'dock-row-recommended' : '' }, [
                        el('td', {}, el('strong', { textContent: `${dc.isRecommended ? '★ ' : ''}D${dc.dock} ${dc.name}` })),
                        el('td', { textContent: dc.fishPerHrLabel }),
                        el('td', { textContent: `${dc.cardsGilded}/${dc.fishCount}G` }),
                        el('td', { textContent: dc.bestFor }),
                      ])
                    )
                  ),
                ]),
              ]),
            ])
          : null;

      const card = el(
        'article',
        { id: 'advisor-card-fishing', className: `advisor-card ${r.unlocked ? '' : 'is-locked'}` },
        [
          el('div', { className: 'advisor-card-header' }, [
            el('h3', { className: 'advisor-card-title', textContent: '🎣 Next Fishing Upgrade' }),
            el('span', {
              className: `badge ${r.unlocked ? 'badge-world' : 'badge-muted'}`,
              textContent: r.dockStage || (r.unlocked ? 'Unlocked' : `Locked (OB ${r.unlockObelisk})`),
            }),
          ]),
          renderExplicitNextBox(r.nextAction, r.cost, r.reason),
          topGemPriorityBox,
          rankedEnhancesDetails,
          hasAnyLevelOverride(['fishingUpgrades', 'fishingEnhances', 'fishingNotices'])
            ? el('div', { className: 'advisor-card-actions' }, [
                el('button', {
                  type: 'button',
                  className: 'upgrade-reset-btn',
                  textContent: '↺ Reset manual checks',
                  onClick: () => clearLevelOverrides(['fishingUpgrades', 'fishingEnhances', 'fishingNotices'], 'Fishing'),
                }),
              ])
            : null,
          r.normalizedBuffNote ? el('p', { className: 'arch-respec-note', textContent: r.normalizedBuffNote }) : null,
          topObefishBox,
          noticeAndDockGrid,
          noticeTipBox,
          branchBox,
          subGrid,
          rankedUpgradesTable,
          dockComparisonDetails,
          ...renderAdvisorQueueAndFooter(r),
        ]
      );
      cardMap.fishing = { el: card, isWide: false };
    }

    // 10. Challenges
    if (recs.challenges) {
      const ch = recs.challenges;
      const tiers = Array.isArray(ch.tiers) ? ch.tiers : [];
      const milestones = Array.isArray(ch.milestones) ? ch.milestones : [];

      const ruleBox = el('div', { className: 'challenge-rule-box' }, [
        el('strong', { textContent: 'Priority Rule: ' }),
        el('span', { textContent: ch.ruleOfThumb }),
      ]);

      const tierDrawers = tiers.map((t) => {
        const isActiveTier = t.id === ch.activeTierId;
        const pct = t.totalCoins > 0 ? Math.min(100, Math.round((t.coinsSpent / t.totalCoins) * 100)) : 0;
        const isOpen = isActiveTier && ch.unlocked;
        const tableWrap = el('div', { className: 'ranked-stars-table-wrap', style: 'margin-top:0.45rem;' }, [
          el('table', { className: 'ranked-stars-table challenge-priority-table' }, [
            el('thead', {}, [
              el('tr', {}, [
                el('th', { textContent: '#' }),
                el('th', { textContent: 'Upgrade' }),
                el('th', { textContent: 'Bonus' }),
                el('th', { textContent: 'Cost' }),
                el('th', { textContent: 'Lv' }),
              ]),
            ]),
            el(
              'tbody',
              {},
              t.upgrades.map((u) => {
                const isNext = ch.nextUpgrade && ch.nextUpgrade.index === u.index;
                const rowCls = [
                  u.isMaxed ? 'is-challenge-maxed' : '',
                  isNext ? 'dock-row-recommended' : '',
                ]
                  .filter(Boolean)
                  .join(' ');
                const nextLv = u.currentLevel >= u.maxLevel ? 0 : u.currentLevel + 1;
                return el('tr', { className: rowCls, title: u.note }, [
                  el('td', { className: 'challenge-rank-cell' }, [
                    el('span', { textContent: String(u.priorityRank) }),
                    el('span', {
                      className: `challenge-tier-badge is-${u.priorityTier.toLowerCase()}`,
                      textContent: u.priorityTier,
                    }),
                  ]),
                  el('td', { className: 'challenge-name-cell' }, [
                    el('div', { textContent: u.name }),
                    el('div', { className: 'challenge-subnote', textContent: `Min ${u.minChallenges} ${t.label} • ${u.note}` }),
                  ]),
                  el('td', { textContent: u.bonus }),
                  el('td', { textContent: `${u.coinCost}c` }),
                  el('td', {}, [
                    el('button', {
                      type: 'button',
                      className: `upgrade-check-btn ${u.isMaxed ? 'is-checked' : ''}`,
                      textContent: `${u.currentLevel}/${u.maxLevel}`,
                      title: u.isMaxed ? `Reset ${u.name} to 0` : `Set ${u.name} to Lv ${nextLv}`,
                      onClick: () =>
                        setLevelOverride('challenges', u.index, nextLv, `${u.name} Lv ${nextLv}`),
                    }),
                  ]),
                ]);
              })
            ),
          ]),
        ]);

        return el('details', { id: `challenges-tier-${t.id}`, className: 'advisor-queue-details', open: isOpen ? true : undefined }, [
          el('summary', {
            textContent: `${t.label} Priority Order (${t.maxedCount}/${t.totalUpgrades} maxed • ${t.coinsSpent}/${t.totalCoins} coins • ${pct}%)`,
          }),
          tableWrap,
        ]);
      });

      const milestonesDetails = milestones.length
        ? el('details', { id: 'challenges-milestones-drawer', className: 'advisor-queue-details' }, [
            el('summary', { textContent: `Key Challenge Milestones (${milestones.length})` }),
            el(
              'ul',
              { className: 'challenge-milestones-list' },
              milestones.map((m) =>
                el('li', {}, [
                  el('span', { className: 'badge badge-ob', textContent: m.label }),
                  el('span', { textContent: ` ${m.text}` }),
                ])
              )
            ),
          ])
        : null;

      const card = el(
        'article',
        { id: 'advisor-card-challenges', className: `advisor-card ${ch.unlocked ? '' : 'is-locked'}` },
        [
          el('div', { className: 'advisor-card-header' }, [
            el('h3', { className: 'advisor-card-title', textContent: '🏆 Challenges' }),
            el('span', {
              className: `badge ${ch.unlocked ? 'badge-world' : 'badge-muted'}`,
              textContent: ch.unlocked
                ? `${ch.activeTierLabel} ${ch.activeTierMaxed}/${ch.activeTierTotal}`
                : `Locked (OB ${ch.unlockObelisk})`,
            }),
          ]),
          renderExplicitNextBox(ch.nextAction, ch.cost, ch.reason),
          hasAnyLevelOverride(['challenges'])
            ? el('div', { className: 'advisor-card-actions' }, [
                el('button', {
                  type: 'button',
                  className: 'upgrade-reset-btn',
                  textContent: '↺ Reset manual checks',
                  onClick: () => clearLevelOverrides(['challenges'], 'Challenges'),
                }),
              ])
            : null,
          ruleBox,
          ...tierDrawers,
          milestonesDetails,
        ]
      );
      cardMap.challenges = { el: card, isWide: false };
    }

    // Defensive context & evaluator caller for the 5 new guide/progression domains
    const domainEvalCtx = {
      obeliskLevel: Number(state.obeliskLevel) || 0,
      world:
        (recs && recs.saveMeta && recs.saveMeta.world) ||
        (state.obeliskLevel >= 64 ? 4 : state.obeliskLevel >= 42 ? 3 : state.obeliskLevel >= 19 ? 2 : 1),
      checkedSet: state.checkedSet,
      exportStats: state.exportStats,
      statsLower:
        (state.exportStats && state.exportStats.snapshot && state.exportStats.snapshot.statsLower) ||
        (state.exportStats && state.exportStats.statsLower) ||
        (state.exportStats && state.exportStats.stats) ||
        null,
      manualState: state.manualState,
      catalog: state.catalog,
      data: state.data,
    };
    const safeEvalDomain = (recValue, fnName) => {
      if (recValue && typeof recValue === 'object') return recValue;
      const adv = typeof window !== 'undefined' ? window.IOMAdvisor : null;
      if (adv && typeof adv[fnName] === 'function') {
        try {
          const out = adv[fnName](domainEvalCtx, state.catalog);
          if (out && typeof out === 'object') return out;
        } catch (_err) {
          return null;
        }
      }
      return null;
    };
    const renderKvGrid = (pairs) =>
      el(
        'div',
        { className: 'domain-kv-grid' },
        pairs.map((p) =>
          el('div', { className: 'domain-kv-item' }, [
            el('div', { className: 'domain-kv-label', textContent: p.label }),
            el('div', { className: 'domain-kv-val', textContent: p.value }),
          ])
        )
      );
    const asText = (item) => {
      if (typeof item === 'string') return item;
      if (!item || typeof item !== 'object') return '';
      return item.label || item.name || item.title || item.text || '';
    };
    const asSub = (item) => {
      if (!item || typeof item !== 'object') return '';
      return item.note || item.detail || item.description || item.effect || item.bonus || item.reason || '';
    };

    // 11. Arcanist
    {
      const arc = safeEvalDomain(recs.arcanist, 'evaluateArcanist') || {};
      const arcOb = domainEvalCtx.obeliskLevel;
      const arcUnlocked = typeof arc.unlocked === 'boolean' ? arc.unlocked : arcOb >= 70;
      const unlockOb = arc.unlockObelisk || 70;
      const rawReqs = Array.isArray(arc.readiness)
        ? arc.readiness
        : Array.isArray(arc.unlockChecklist)
        ? arc.unlockChecklist
        : Array.isArray(arc.requirements)
        ? arc.requirements
        : [
            { label: 'Obelisk 70+', done: arcOb >= 70, detail: `Current: OB ${arcOb}` },
            { label: 'Floors 121–132', done: false, detail: 'Bear Infernal + DC13 & DC16' },
            { label: 'Black Hole 18 / 19', done: Number((domainEvalCtx.statsLower && domainEvalCtx.statsLower.black_hole_level) || 0) >= 18, detail: 'BH18 Hyperion Idol, BH19 first Arcanist BH upgrade' },
            { label: 'Rhino Pet', done: false, detail: 'Required for push comfort' },
          ];
      const rawSpells = Array.isArray(arc.spells)
        ? arc.spells
        : Array.isArray(arc.spellPriorities)
        ? arc.spellPriorities
        : [
            { name: 'Blue Giant', source: 'SS [21]', note: 'Top-priority Arcanist spell unlock' },
            { name: 'Arcanist Mana Regen', source: 'SS [20]', note: 'Core sustain upgrade for spell uptime' },
          ];
      const rawMana = Array.isArray(arc.manaPriorities)
        ? arc.manaPriorities
        : Array.isArray(arc.manaUpgrades)
        ? arc.manaUpgrades
        : ['Arcanist Mana Regen (SS [20])', 'Mana Capacity & Regen scaling before maxing expensive spells'];
      const rawRotation = Array.isArray(arc.castRotation)
        ? arc.castRotation
        : Array.isArray(arc.rotation)
        ? arc.rotation
        : typeof arc.rotationTip === 'string'
        ? [arc.rotationTip]
        : ['Keep Blue Giant on rotation during active pushes; align casts with Star / Bomb burst windows.'];

      const nextAction = arc.nextAction || (arcUnlocked ? 'Prioritize Arcanist Mana Regen (SS [20]) and Blue Giant (SS [21]).' : `Push toward OB ${unlockOb} & Floors 121–132.`);
      const card = el(
        'article',
        { id: 'advisor-card-arcanist', className: `advisor-card ${arcUnlocked ? '' : 'is-locked'}` },
        [
          el('div', { className: 'advisor-card-header' }, [
            el('h3', { className: 'advisor-card-title', textContent: '🔮 Arcanist' }),
            el('span', {
              className: `badge ${arcUnlocked ? 'badge-world' : 'badge-muted'}`,
              textContent: arcUnlocked ? 'Unlocked' : `Locked (OB ${unlockOb})`,
            }),
          ]),
          renderExplicitNextBox(
            nextAction,
            arc.cost || (arcUnlocked ? 'Super Stars / Mana' : `OB ${unlockOb}`),
            arc.reason || 'OB70+ spellcasting system unlocked via Floors 121–132.'
          ),
          el('div', { className: 'advisor-subsection' }, [
            el('div', { className: 'advisor-subsection-header' }, [
              el('span', { textContent: 'Unlock Readiness Checklist' }),
            ]),
            el(
              'ul',
              { className: 'domain-checklist' },
              rawReqs.map((r) => {
                const isDone = Boolean(r && (r.done || r.met || r.complete || r.completed));
                const sub = asSub(r);
                return el('li', { className: `domain-check-item ${isDone ? 'is-done' : ''}` }, [
                  el('span', { className: `badge ${isDone ? 'badge-world' : 'badge-muted'}`, 'aria-hidden': 'true', textContent: isDone ? '✓' : '•' }),
                  el('span', { textContent: sub ? `${asText(r)} — ${sub}` : asText(r) }),
                ]);
              })
            ),
          ]),
          el('details', { id: 'arcanist-spells-drawer', className: 'advisor-queue-details', open: arcUnlocked ? true : undefined }, [
            el('summary', { textContent: `Spells & Mana Priorities (${rawSpells.length})` }),
            el('div', { className: 'ranked-stars-table-wrap', style: 'margin-top:0.45rem;' }, [
              el('table', { className: 'ranked-stars-table is-wrapping' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', { scope: 'col', textContent: 'Spell / Upgrade' }),
                    el('th', { scope: 'col', textContent: 'Priority / Note' }),
                  ]),
                ]),
                el(
                  'tbody',
                  {},
                  rawSpells.map((s) =>
                    el('tr', {}, [
                      el('td', {}, [
                        el('strong', { textContent: asText(s) }),
                        s && s.source ? el('span', { className: 'domain-note', textContent: ` (${s.source})` }) : null,
                      ]),
                      el('td', { textContent: asSub(s) || (s && s.priority ? String(s.priority) : 'High priority') }),
                    ])
                  )
                ),
              ]),
            ]),
            rawMana.length
              ? el('div', { className: 'advisor-subsection', style: 'margin-top:0.5rem;' }, [
                  el('div', { className: 'advisor-subsection-header' }, [el('span', { textContent: 'Mana Regen & Capacity' })]),
                  el('ul', { className: 'domain-priority-list' }, rawMana.map((m) => el('li', { textContent: asText(m) + (asSub(m) ? ` — ${asSub(m)}` : '') }))),
                ])
              : null,
          ]),
          el('details', { id: 'arcanist-rotation-drawer', className: 'advisor-queue-details' }, [
            el('summary', { textContent: 'Cast Rotation Tips' }),
            el('ul', { className: 'domain-priority-list', style: 'margin-top:0.4rem;' }, rawRotation.map((tip) => el('li', { textContent: asText(tip) }))),
          ]),
        ]
      );
      cardMap.arcanist = { el: card, isWide: false };
    }

    // 12. Drones & Coal
    {
      const dc = safeEvalDomain(recs.dronesCoal, 'evaluateDronesAndCoal') || {};
      const sLower = domainEvalCtx.statsLower || {};
      const droneCount = dc.droneCount != null ? dc.droneCount : sLower.drone_count != null ? sLower.drone_count : null;
      const genLevel = dc.generatorLevel != null ? dc.generatorLevel : sLower.coal_generator_level != null ? sLower.coal_generator_level : null;
      const fueledList = Array.isArray(dc.fueledDrones)
        ? dc.fueledDrones
        : Object.keys(sLower)
            .filter((k) => k.startsWith('is_drone_') && k.endsWith('_equipped_and_fueled') && sLower[k])
            .map((k) => {
              const key = k.replace('is_drone_', '').replace('_equipped_and_fueled', '');
              const grade = sLower[`${key}_fuel_grade`];
              return { name: key.charAt(0).toUpperCase() + key.slice(1), grade: grade != null ? grade : '?' };
            });
      const priorities = Array.isArray(dc.priorityOrder)
        ? dc.priorityOrder
        : Array.isArray(dc.priorities)
        ? dc.priorities
        : [
            { name: 'Coal Production', note: 'Primary post-Dio-5 Drone tab bottleneck' },
            { name: 'Drone Suit Upgrade Cap', note: 'Unlocks higher fuel grades & bonuses' },
            { name: 'Fuel Duration', note: 'Extends fueled uptime per coal' },
            { name: 'Fuel Save Chance', note: 'Reduces effective coal/gem burn' },
            { name: 'Coal Capacity', note: 'Raise only as needed to hold upgrade costs' },
          ];
      const genMilestones = Array.isArray(dc.generatorMilestones)
        ? dc.generatorMilestones
        : Array.isArray(dc.milestones)
        ? dc.milestones
        : [
            { level: 16, label: 'Lv 16', note: 'Key mid-game generator spike' },
            { level: 20, label: 'Lv 20', note: 'Major coal scaling milestone' },
            { level: 22, label: 'Lv 22 → 30', note: 'Long-term push toward late-game fuel sustain' },
          ];

      const card = el('article', { id: 'advisor-card-drones-coal', className: 'advisor-card' }, [
        el('div', { className: 'advisor-card-header' }, [
          el('h3', { className: 'advisor-card-title', textContent: '🤖 Drones & Coal' }),
          el('span', {
            className: 'badge badge-ob',
            textContent: fueledList.length ? `${fueledList.length} fueled` : droneCount != null ? `${droneCount} slots` : 'Post-Dio-5',
          }),
        ]),
        renderExplicitNextBox(
          dc.nextAction || 'Coal Production > Suit Upgrade Cap > Fuel Duration > Fuel Save Chance',
          dc.cost || 'Coal',
          dc.reason || 'Add Coal Capacity only when capped below your next upgrade.'
        ),
        renderKvGrid([
          { label: 'Drone Slots', value: droneCount != null ? String(droneCount) : '—' },
          { label: 'Fueled Now', value: fueledList.length ? fueledList.map((d) => (d && typeof d === 'object' ? `${asText(d)} G${d.grade ?? '?'}` : asText(d))).join(', ') : 'None / No save' },
          ...(genLevel != null ? [{ label: 'Generator Lv', value: String(genLevel) }] : []),
        ]),
        el('div', { className: 'advisor-subsection' }, [
          el('div', { className: 'advisor-subsection-header' }, [el('span', { textContent: 'Drone Tab Priority Order' })]),
          el(
            'ol',
            { className: 'domain-priority-list is-ordered' },
            priorities.map((p) => {
              const sub = asSub(p);
              return el('li', {}, [
                el('strong', { textContent: asText(p) }),
                sub ? el('span', { className: 'domain-note', textContent: ` — ${sub}` }) : null,
              ]);
            })
          ),
        ]),
        el('details', { id: 'drones-coal-milestones-drawer', className: 'advisor-queue-details' }, [
          el('summary', { textContent: `Generator Milestones (${genMilestones.length})` }),
          el(
            'div',
            { className: 'ranked-stars-table-wrap', style: 'margin-top:0.45rem;' },
            [
              el('table', { className: 'ranked-stars-table' }, [
                el('thead', {}, [
                  el('tr', {}, [
                    el('th', { textContent: 'Level' }),
                    el('th', { textContent: 'Milestone' }),
                    el('th', { textContent: 'Status' }),
                  ]),
                ]),
                el(
                  'tbody',
                  {},
                  genMilestones.map((m) => {
                    const mLv = Number(m && m.level);
                    const reached = typeof (m && m.reached) === 'boolean' ? m.reached : genLevel != null && Number.isFinite(mLv) && genLevel >= mLv;
                    return el('tr', { className: reached ? 'domain-milestone-done' : '' }, [
                      el('td', {}, [el('span', { className: `badge ${reached ? 'badge-world' : 'badge-ob'}`, textContent: m.label || (Number.isFinite(mLv) ? `Lv ${mLv}` : '—') })]),
                      el('td', { textContent: asSub(m) || asText(m) }),
                      el('td', { textContent: reached ? 'Done' : 'Upcoming' }),
                    ]);
                  })
                ),
              ]),
            ]
          ),
        ]),
      ]);
      cardMap['drones-coal'] = { el: card, isWide: false };
    }

    // 13. Black Hole
    {
      const bh = safeEvalDomain(recs.blackHole, 'evaluateBlackHole') || {};
      const bhOb = domainEvalCtx.obeliskLevel;
      const bhLevel = Number(bh.level != null ? bh.level : (domainEvalCtx.statsLower && domainEvalCtx.statsLower.black_hole_level) || 0);
      const bhUnlocked = typeof bh.unlocked === 'boolean' ? bh.unlocked : bhOb >= 60 || bhLevel > 0;
      const milestones = Array.isArray(bh.milestones)
        ? bh.milestones
        : [
            { level: 7, label: 'BH7', note: '+5 Orion / Draco' },
            { level: 12, label: 'BH12', note: 'Mr. Nibbles Cap +2 / Butterfly wall' },
            { level: 14, label: 'BH14', note: 'W4 Monument recommendation' },
            { level: 15, label: 'BH15', note: '+40 Scorpio' },
            { level: 18, label: 'BH18', note: 'Hyperion Idol' },
            { level: 19, label: 'BH19', note: 'First Arcanist BH upgrade' },
          ];
      const nextMs = bh.nextMilestone || milestones.find((m) => Number(m.level) > bhLevel) || null;
      const nextMsLabel = nextMs ? `${nextMs.label || `BH${nextMs.level}`}: ${asSub(nextMs) || asText(nextMs)}` : 'All tracked BH milestones reached';

      const card = el(
        'article',
        { id: 'advisor-card-black-hole', className: `advisor-card ${bhUnlocked ? '' : 'is-locked'}` },
        [
          el('div', { className: 'advisor-card-header' }, [
            el('h3', { className: 'advisor-card-title', textContent: '🕳️ Black Hole' }),
            el('span', {
              className: `badge ${bhUnlocked ? 'badge-world' : 'badge-muted'}`,
              textContent: bhUnlocked ? `BH ${bhLevel}` : 'Locked (OB 60 / SS [12])',
            }),
          ]),
          renderExplicitNextBox(
            bh.nextAction || nextMsLabel,
            bh.cost || (nextMs ? `Target BH ${nextMs.level}` : 'Maxed'),
            bh.reason || (bhUnlocked ? `Currently at BH ${bhLevel}.` : 'Unlocks at OB 60+ or Super Star upgrade [12].')
          ),
          el('div', { className: 'ranked-stars-table-wrap' }, [
            el('table', { className: 'ranked-stars-table is-wrapping' }, [
              el('thead', {}, [
                el('tr', {}, [
                  el('th', { scope: 'col', textContent: 'Level' }),
                  el('th', { scope: 'col', textContent: 'Reward / Unlock' }),
                  el('th', { scope: 'col', textContent: 'Status' }),
                ]),
              ]),
              el(
                'tbody',
                {},
                milestones.map((m) => {
                  const mLv = Number(m && m.level);
                  const done = typeof (m && m.reached) === 'boolean' ? m.reached : bhLevel >= mLv;
                  const isNext = nextMs && Number(nextMs.level) === mLv;
                  return el('tr', { className: done ? 'domain-milestone-done' : isNext ? 'dock-row-recommended' : '' }, [
                    el('td', {}, [el('span', { className: `badge ${done ? 'badge-world' : isNext ? 'badge-ob' : 'badge-muted'}`, textContent: m.label || `BH${mLv}` })]),
                    el('td', { textContent: asSub(m) || asText(m) }),
                    el('td', { textContent: done ? '✓ Done' : isNext ? 'Next' : `${Math.max(0, mLv - bhLevel)} lv` }),
                  ]);
                })
              ),
            ]),
          ]),
        ]
      );
      cardMap['black-hole'] = { el: card, isWide: false };
    }

    // 14. Divine Relics
    {
      const dr = safeEvalDomain(recs.divineRelics, 'evaluateDivineRelics') || {};
      const baseRate = dr.baseRate || '1 / 25,000';
      const targetRate = dr.targetRerollRate || dr.targetRate || '1 / 12k–15k';
      const chestThreshold = dr.chestThreshold || '100k–200k+ chests';
      const chestsOwned = dr.chestsOwned != null ? Number(dr.chestsOwned) : null;
      const priorities = Array.isArray(dr.priorities)
        ? dr.priorities
        : [
            { name: 'Supernova Multi', tier: 'High', note: 'Top post-10 Divine relic target' },
            { name: 'Rainbow Floor Multi +20%', tier: 'High', note: 'Strong late-game floor value' },
            { name: 'Fishing Ticks', tier: 'High', note: 'Scales fishing income & progress' },
            { name: 'Rainbow Floor Chance +1%', tier: 'Low', note: 'Keep low priority vs multis' },
          ];
      const warningText = dr.warning || 'Keep Rainbow Floor Chance +1% low priority — reroll for multipliers & Fishing Ticks first.';

      const card = el('article', { id: 'advisor-card-divine-relics', className: 'advisor-card' }, [
        el('div', { className: 'advisor-card-header' }, [
          el('h3', { className: 'advisor-card-title', textContent: '✨ Divine Relics' }),
          el('span', {
            className: 'badge badge-ob',
            textContent: chestsOwned != null ? `${chestsOwned.toLocaleString('en-US')} chests` : targetRate,
          }),
        ]),
        renderExplicitNextBox(
          dr.nextAction || `Save ${chestThreshold}, then reroll toward ${targetRate}`,
          dr.cost || chestThreshold,
          dr.reason || `Base rate is ${baseRate}; bulk rerolls stabilize Divine relic odds.`
        ),
        renderKvGrid([
          { label: 'Base Rate', value: baseRate },
          { label: 'Target Reroll', value: targetRate },
          { label: 'Chest Readiness', value: chestsOwned != null ? `${chestsOwned.toLocaleString('en-US')} / ${chestThreshold}` : chestThreshold },
        ]),
        el('div', { className: 'challenge-rule-box' }, [
          el('strong', { textContent: 'Watchout: ' }),
          el('span', { textContent: warningText }),
        ]),
        el('div', { className: 'advisor-subsection' }, [
          el('div', { className: 'advisor-subsection-header' }, [el('span', { textContent: 'Post-10 Divine Priorities' })]),
          el('div', { className: 'ranked-stars-table-wrap' }, [
            el('table', { className: 'ranked-stars-table' }, [
              el('thead', {}, [
                el('tr', {}, [
                  el('th', { textContent: 'Stat' }),
                  el('th', { textContent: 'Priority' }),
                  el('th', { textContent: 'Note' }),
                ]),
              ]),
              el(
                'tbody',
                {},
                priorities.map((p) => {
                  const tier = (p && p.tier) || (/low/i.test(asText(p) + asSub(p)) ? 'Low' : 'High');
                  const isLow = /low/i.test(tier);
                  return el('tr', {}, [
                    el('td', { textContent: asText(p) }),
                    el('td', {}, [el('span', { className: `badge ${isLow ? 'badge-muted' : 'badge-world'}`, textContent: tier })]),
                    el('td', { textContent: asSub(p) }),
                  ]);
                })
              ),
            ]),
          ]),
        ]),
      ]);
      cardMap['divine-relics'] = { el: card, isWide: false };
    }

    // 15. Events & Gifts
    {
      const eg = safeEvalDomain(recs.eventsGifts, 'evaluateEventsAndGifts') || {};
      const egOb = domainEvalCtx.obeliskLevel;
      const holdForOb60 = typeof eg.holdForOb60 === 'boolean' ? eg.holdForOb60 : egOb < 60;
      const giftCount = eg.giftCount != null ? Number(eg.giftCount) : null;
      const eventTargets = Array.isArray(eg.eventTargets)
        ? eg.eventTargets
        : Array.isArray(eg.targets)
        ? eg.targets
        : [
            { name: 'Wave 50', note: 'Miner + Lootbug skins' },
            { name: 'Wave 100', note: 'Bag skin + Corruption' },
            { name: 'Low-Budget Gems', note: 'Coin Income (495) + 5 Boons (1,500)' },
          ];

      const holdBanner = holdForOb60
        ? el('div', { className: 'gift-hold-banner', role: 'status' }, [
            el('span', { className: 'badge domain-warn-pill', textContent: 'OB60 Gift Hold' }),
            el('span', {
              textContent: eg.giftHoldMessage || `Hold your Gifts until OB 60 (currently OB ${egOb}) — gifts become 20x better at OB60!`,
            }),
          ])
        : el('div', { className: 'challenge-rule-box' }, [
            el('strong', { textContent: 'Gift Status: ' }),
            el('span', { textContent: 'OB 60+ reached — safe to open Gifts at full 20x value.' }),
          ]);

      const card = el('article', { id: 'advisor-card-events-gifts', className: 'advisor-card' }, [
        el('div', { className: 'advisor-card-header' }, [
          el('h3', { className: 'advisor-card-title', textContent: '🎁 Events & Gifts' }),
          el('span', {
            className: `badge ${holdForOb60 ? 'domain-warn-pill' : 'badge-world'}`,
            textContent: holdForOb60 ? 'Hold until OB60' : 'Safe to Open',
          }),
        ]),
        holdBanner,
        renderKvGrid([
          { label: 'Gifts Tracked', value: giftCount != null ? giftCount.toLocaleString('en-US') : 'No save key' },
          { label: 'Current OB', value: `OB ${egOb}` },
          { label: 'Post-V2.2.61 Gem Floor', value: '1,995 gems (495 + 1,500)' },
        ]),
        el('div', { className: 'advisor-subsection' }, [
          el('div', { className: 'advisor-subsection-header' }, [el('span', { textContent: 'Post-V2.2.61 Event Targets' })]),
          el('div', { className: 'ranked-stars-table-wrap' }, [
            el('table', { className: 'ranked-stars-table is-wrapping' }, [
              el('thead', {}, [
                el('tr', {}, [
                  el('th', { scope: 'col', textContent: 'Target' }),
                  el('th', { scope: 'col', textContent: 'Reward / Spend' }),
                ]),
              ]),
              el(
                'tbody',
                {},
                eventTargets.map((t) =>
                  el('tr', {}, [
                    el('td', {}, [el('strong', { textContent: asText(t) })]),
                    el('td', { textContent: asSub(t) }),
                  ])
                )
              ),
            ]),
          ]),
        ]),
      ]);
      cardMap['events-gifts'] = { el: card, isWide: false };
    }

    const order = normalizeAdvisorCardOrder(state.advisorCardOrder);
    const colCount = getAdvisorColumnCount();
    lastAdvisorColCount = colCount;
    let segCols = null;
    let segCount = 0;
    const flushMasonry = () => {
      if (segCols) {
        const segEl = el('div', { className: 'advisor-masonry' }, segCols);
        segEl.style.setProperty('--advisor-cols', String(colCount));
        grid.appendChild(segEl);
        segCols = null;
        segCount = 0;
      }
    };
    order.forEach((cardId, idx) => {
      const entry = cardMap[cardId];
      if (!entry) return;
      decorateReorderableCard(entry.el, cardId, idx, order.length);
      if (entry.isWide) {
        flushMasonry();
        grid.appendChild(entry.el);
      } else {
        if (!segCols) {
          segCols = Array.from({ length: colCount }, (_, i) => el('div', { className: `advisor-col advisor-col-${i}` }));
        }
        segCols[segCount % colCount].appendChild(entry.el);
        segCount += 1;
      }
    });
    flushMasonry();
    grid.querySelectorAll('details[id]').forEach((d) => {
      if (Object.prototype.hasOwnProperty.call(state.advisorDetailsOpen, d.id)) {
        d.open = Boolean(state.advisorDetailsOpen[d.id]);
      }
      const savedScroll = state.advisorDetailsScroll[d.id];
      if (typeof savedScroll === 'number' && savedScroll > 0) {
        const scroller = d.querySelector('.codes-drawer-list, .gem-queue-list, .arch-checklist-list');
        if (scroller) scroller.scrollTop = savedScroll;
      }
    });
  }

  function renderTabs() {
    const isAdvisor = state.activeTab === 'advisor';
    const isChecklist = state.activeTab === 'checklist';
    const isGuides = state.activeTab === 'guides';
    const isArchSim = state.activeTab === 'archsim';

    $('tab-btn-advisor').classList.toggle('is-active', isAdvisor);
    $('tab-btn-advisor').setAttribute('aria-selected', String(isAdvisor));
    $('tab-panel-advisor').hidden = !isAdvisor;

    $('tab-btn-checklist').classList.toggle('is-active', isChecklist);
    $('tab-btn-checklist').setAttribute('aria-selected', String(isChecklist));
    $('tab-panel-checklist').hidden = !isChecklist;

    $('tab-btn-guides').classList.toggle('is-active', isGuides);
    $('tab-btn-guides').setAttribute('aria-selected', String(isGuides));
    $('tab-panel-guides').hidden = !isGuides;

    if ($('tab-btn-archsim') && $('tab-panel-archsim')) {
      $('tab-btn-archsim').classList.toggle('is-active', isArchSim);
      $('tab-btn-archsim').setAttribute('aria-selected', String(isArchSim));
      $('tab-panel-archsim').hidden = !isArchSim;
    }

    if (!isArchSim && state.archSimOptRunning) {
      state.archSimOptStopRequested = true;
    }
    if (!isArchSim && typeof window !== 'undefined' && window.IOM_ARCH_VIZ) {
      window.IOM_ARCH_VIZ.stopActivePlayback();
    }
    if (isArchSim && typeof window !== 'undefined' && window.IOM_ARCH_SIM && !window.IOM_ARCH_SIM.isArchSimLoaded()) {
      window.IOM_ARCH_SIM.loadArchSimWasm().then((res) => {
        if (res && res.ok) {
          state.archSimStatus = 'ready';
          state.archSimError = null;
        } else {
          state.archSimStatus = 'error';
          state.archSimError = (res && res.error) || 'Failed to instantiate WASM engine.';
        }
        renderAll();
      });
    }

    const drawer = $('phase-overview-drawer');
    if (drawer && !state.phaseDrawerUserToggled) {
      drawer.open = isChecklist && !state.exportStats;
    }

    document.querySelectorAll('[data-mobile-tab]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.mobileTab === state.activeTab);
    });
  }

  function setMobileSidebarOpen(open) {
    const sidebar = $('mobile-sidebar');
    const backdrop = $('mobile-sidebar-backdrop');
    const menuBtn = $('btn-mobile-menu');
    const fabBtn = $('btn-mobile-fab');
    if (!sidebar || !backdrop) return;
    const isOpen = Boolean(open);
    sidebar.classList.toggle('is-open', isOpen);
    sidebar.setAttribute('aria-hidden', String(!isOpen));
    backdrop.hidden = !isOpen;
    document.body.classList.toggle('mobile-menu-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
    if (menuBtn) menuBtn.setAttribute('aria-expanded', String(isOpen));
    if (fabBtn) fabBtn.setAttribute('aria-expanded', String(isOpen));
  }

  function renderMobileSidebarCards() {
    const wrap = $('mobile-sidebar-cards');
    if (!wrap) return;
    wrap.textContent = '';
    const order = normalizeAdvisorCardOrder(state.advisorCardOrder);
    order.forEach((id) => {
      const meta = ADVISOR_CARD_META[id];
      if (!meta) return;
      wrap.appendChild(
        el('button', {
          type: 'button',
          className: 'mobile-sidebar-item',
          textContent: `${meta.icon} ${meta.label}`,
          onClick: () => {
            setMobileSidebarOpen(false);
            if (state.activeTab !== 'advisor') {
              state.activeTab = 'advisor';
              saveState();
              renderTabs();
            }
            const cardEl = $(`advisor-card-${id}`);
            if (cardEl) {
              cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
              cardEl.classList.remove('is-nav-highlight');
              void cardEl.offsetWidth;
              cardEl.classList.add('is-nav-highlight');
              setTimeout(() => cardEl.classList.remove('is-nav-highlight'), 1200);
            }
          },
        })
      );
    });
  }

  function getDetailsDrawerKey(detailsEl) {
    if (detailsEl.id) return `id:${detailsEl.id}`;
    const card = detailsEl.closest('[id]');
    const summary = detailsEl.querySelector(':scope > summary');
    const summaryText = summary ? summary.textContent.replace(/\(\s*\d+[^)]*\)/g, '').trim() : '';
    return `sum:${card ? card.id : 'root'}::${summaryText}`;
  }

  function renderAll() {
    const prevScrollX = window.scrollX;
    const prevScrollY = window.scrollY;
    const openDrawerKeys = new Set();
    document.querySelectorAll('details[open]').forEach((d) => {
      openDrawerKeys.add(getDetailsDrawerKey(d));
    });
    const recs = computeAdvisorRecs();
    renderSaveStatusBar(recs);
    renderDoThisNext(recs);
    renderHero();
    renderTabs();
    renderAdvisorTab(recs);
    renderMobileSidebarCards();
    renderChecklistTab();
    renderGuidesTab();
    if (openDrawerKeys.size > 0) {
      document.querySelectorAll('details').forEach((d) => {
        if (openDrawerKeys.has(getDetailsDrawerKey(d))) {
          d.open = true;
        }
      });
    }
    if (prevScrollY > 0 || prevScrollX > 0) {
      window.scrollTo({ left: prevScrollX, top: prevScrollY, behavior: 'instant' });
      requestAnimationFrame(() => {
        window.scrollTo({ left: prevScrollX, top: prevScrollY, behavior: 'instant' });
      });
    }
  }

  // ---------- Actions ----------
  function setObeliskLevel(newVal) {
    const maxOb = getMaxObelisk();
    const clamped = Math.max(0, Math.min(maxOb, Math.floor(Number(newVal) || 0)));
    state.obeliskLevel = clamped;
    const active = getActivePhase();
    if (active) {
      state.expandedPhases.add(active.id);
    }
    saveState();
    renderAll();
  }

  function jumpToPhase(phaseId) {
    state.activeTab = 'checklist';
    if (state.filters.currentPhaseOnly) {
      state.filters.currentPhaseOnly = false;
      $('toggle-current-phase').checked = false;
    }
    state.expandedPhases.add(phaseId);
    saveState();
    renderAll();

    const target = $(`phase-card-${phaseId}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function clearChecklistFilters() {
    state.filters = {
      search: '',
      category: 'all',
      priority: 'all',
      hideCompleted: false,
      currentPhaseOnly: false,
    };
    $('checklist-search').value = '';
    $('priority-filter').value = 'all';
    $('toggle-hide-completed').checked = false;
    $('toggle-current-phase').checked = false;
    renderChecklistTab();
  }

  function exportProgressJson() {
    const payload = {
      version: 2,
      exportedAt: new Date().toISOString(),
      obeliskLevel: state.obeliskLevel,
      theme: state.theme,
      checkedIds: Array.from(state.checkedSet),
      manualState: state.manualState,
      starOptMode: state.starOptMode,
      obeliskItemMode: state.obeliskItemMode,
      obeliskTargetFights: state.obeliskTargetFights,
      skillPointsOwned: state.skillPointsOwned,
      advisorCardOrder: state.advisorCardOrder,
      floorFarm: state.floorFarm,
      contractOpt: state.contractOpt,
      platStrat: state.platStrat,
      ...(state.exportStats ? { exportStats: state.exportStats } : {}),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iom-checklist-progress-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Progress exported as JSON.');
  }

  function showImportModalError(message) {
    const errEl = $('import-modal-error');
    if (!errEl) return;
    if (!message) {
      errEl.textContent = '';
      errEl.hidden = true;
    } else {
      errEl.textContent = message;
      errEl.hidden = false;
    }
  }

  function openImportModal() {
    showImportModalError('');
    const modal = $('import-modal');
    if (!modal) return;
    modal.hidden = false;
    const ta = $('import-json-textarea');
    if (ta) ta.focus();
  }

  function closeImportModal() {
    const modal = $('import-modal');
    if (!modal) return;
    modal.hidden = true;
    showImportModalError('');
  }

  function processImportInput(rawTextOrObject) {
    if (!window.IOMAdvisor) {
      showImportModalError('Advisor engine not loaded.');
      return false;
    }
    const parsed = window.IOMAdvisor.parseImportJson(rawTextOrObject, state.data, state.catalog);
    if (!parsed || parsed.kind === 'invalid') {
      showImportModalError((parsed && parsed.error) || 'Invalid JSON.');
      return false;
    }

    if (parsed.kind === 'export_stats') {
      state.exportStats = {
        snapshot: parsed.snapshot,
        summary: parsed.summary,
      };
      if (!state.manualState) {
        state.manualState = { ownedGems: {}, ownedGemsAtImport: {}, ownedSkills: {}, ownedArchUpgrades: {}, levelOverrides: {} };
      }
      state.manualState.ownedGemsAtImport = { ...(state.manualState.ownedGems || {}) };
      const prevArchUpgrades =
        state.manualState.levelOverrides &&
        typeof state.manualState.levelOverrides.archUpgrades === 'object' &&
        state.manualState.levelOverrides.archUpgrades !== null
          ? { ...state.manualState.levelOverrides.archUpgrades }
          : null;
      state.manualState.levelOverrides = prevArchUpgrades ? { archUpgrades: prevArchUpgrades } : {};
      if (state.platStrat) {
        state.platStrat = { ...state.platStrat, droneConfig: null };
      }
      if (Array.isArray(parsed.autoCheckIds)) {
        for (const id of parsed.autoCheckIds) {
          state.checkedSet.add(id);
        }
      }
      if (typeof parsed.summary?.obeliskLevel === 'number') {
        state.obeliskLevel = Math.max(0, Math.floor(parsed.summary.obeliskLevel));
      }
      const active = getActivePhase();
      if (active) state.expandedPhases.add(active.id);
      saveState();
      closeImportModal();
      renderAll();
      showToast(
        `Imported OB ${parsed.summary.obeliskLevel} (World ${parsed.summary.world}, ${parsed.summary.version}) — auto-checked ${parsed.autoCheckIds.length} milestones.`
      );
      return true;
    }

    if (parsed.kind === 'checklist_backup') {
      const p = parsed.payload || {};
      const ids = Array.isArray(p.checkedIds) ? p.checkedIds : Array.isArray(p.checked) ? p.checked : [];
      state.checkedSet = new Set(ids.filter((x) => typeof x === 'string'));
      if (typeof p.obeliskLevel === 'number' && Number.isFinite(p.obeliskLevel)) {
        state.obeliskLevel = Math.max(0, Math.floor(p.obeliskLevel));
      }
      if (p.theme === 'light' || p.theme === 'dark') {
        state.theme = p.theme;
        applyTheme();
      }
      if (p.manualState && typeof p.manualState === 'object') {
        state.manualState = {
          ownedGems: { ...(p.manualState.ownedGems || {}) },
          ownedGemsAtImport: { ...(p.manualState.ownedGemsAtImport || {}) },
          ownedSkills: { ...(p.manualState.ownedSkills || {}) },
          ownedArchUpgrades: { ...(p.manualState.ownedArchUpgrades || {}) },
          levelOverrides: p.manualState.levelOverrides && typeof p.manualState.levelOverrides === 'object'
            ? JSON.parse(JSON.stringify(p.manualState.levelOverrides))
            : {},
        };
      }
      if (
        p.starOptMode === 'balanced' ||
        p.starOptMode === 'gem_income' ||
        p.starOptMode === 'star_economy' ||
        p.starOptMode === 'fastest_level'
      ) {
        state.starOptMode = p.starOptMode;
      }
      if (
        p.obeliskItemMode === 'none' ||
        p.obeliskItemMode === 'basic' ||
        p.obeliskItemMode === 'all'
      ) {
        state.obeliskItemMode = p.obeliskItemMode;
      }
      if (p.obeliskTargetFights === 1 || p.obeliskTargetFights === 3) {
        state.obeliskTargetFights = p.obeliskTargetFights;
      }
      if (typeof p.obeliskIncludeGems === 'boolean') {
        state.obeliskIncludeGems = p.obeliskIncludeGems;
      }
      if (p.obeliskPolyCards !== null && p.obeliskPolyCards !== undefined && Number.isFinite(Number(p.obeliskPolyCards))) {
        state.obeliskPolyCards = Math.max(0, Math.floor(Number(p.obeliskPolyCards)));
      }
      if (Number.isFinite(Number(p.skillPointsOwned))) {
        state.skillPointsOwned = Math.max(0, Math.floor(Number(p.skillPointsOwned)));
      }
      if (Array.isArray(p.advisorCardOrder)) {
        state.advisorCardOrder = normalizeAdvisorCardOrder(p.advisorCardOrder);
      }
      if (p.floorFarm && typeof p.floorFarm === 'object') {
        state.floorFarm = {
          mode: p.floorFarm.mode === 'vein' ? 'vein' : 'ore',
          targetOre: typeof p.floorFarm.targetOre === 'string' ? p.floorFarm.targetOre : 'Tin',
          targetVein: typeof p.floorFarm.targetVein === 'string' ? p.floorFarm.targetVein : 'Volcano Vein',
          showW4Floors: Boolean(p.floorFarm.showW4Floors),
          vmMorphAll: Number.isFinite(Number(p.floorFarm.vmMorphAll)) ? Math.max(0, Math.min(100, Number(p.floorFarm.vmMorphAll))) : 10,
          vmMakeGold: Number.isFinite(Number(p.floorFarm.vmMakeGold)) ? Math.max(0, Math.min(100, Number(p.floorFarm.vmMakeGold))) : 10,
        };
      }
      if (p.contractOpt && typeof p.contractOpt === 'object') {
        const validBuilds = ['vein_star', 'ore_bar', 'obelisk', 'gem_bomb', 'balanced'];
        const rawPts = p.contractOpt.points;
        state.contractOpt = {
          points: (rawPts !== null && rawPts !== undefined && rawPts !== '' && Number.isFinite(Number(rawPts)) && Number(rawPts) >= 0) ? Math.floor(Number(rawPts)) : null,
          build: validBuilds.includes(p.contractOpt.build) ? p.contractOpt.build : 'vein_star',
          showAll: Boolean(p.contractOpt.showAll),
        };
      }
      if (p.platStrat && typeof p.platStrat === 'object') {
        state.platStrat = {
          tinOwnedQ:
            p.platStrat.tinOwnedQ !== undefined
              ? Math.max(0, Number(p.platStrat.tinOwnedQ) || 0)
              : Math.max(0, Math.round((10 - (Number(p.platStrat.tinRemainingQ ?? 10) || 0)) * 1000) / 1000),
          currentGems: Math.max(0, Number(p.platStrat.currentGems ?? 0) || 0),
          claimingMode:
            p.platStrat.claimingMode === 'casual' || p.platStrat.claimingMode === 'active247'
              ? p.platStrat.claimingMode
              : 'typical',
          tinCardTier:
            p.platStrat.tinCardTier === 'gilded' || p.platStrat.tinCardTier === 'base'
              ? p.platStrat.tinCardTier
              : 'poly',
          bopCardTier:
            p.platStrat.bopCardTier === 'poly' || p.platStrat.bopCardTier === 'standard'
              ? p.platStrat.bopCardTier
              : 'gilded',
          spendLootbugs: p.platStrat.spendLootbugs !== false,
          lootbugBuys: normalizeLootbugBuys(p.platStrat.lootbugBuys, p.platStrat.spendLootbugs),
          droneConfig: normalizeDroneConfig(p.platStrat.droneConfig),
          cherryTarget:
            p.platStrat.cherryTarget === 'gem' || p.platStrat.cherryTarget === 'battery'
              ? p.platStrat.cherryTarget
              : 'auto',
          polyBombCards: {
            gem: Boolean(p.platStrat.polyBombCards && p.platStrat.polyBombCards.gem),
            cherry: Boolean(p.platStrat.polyBombCards && p.platStrat.polyBombCards.cherry),
            battery: Boolean(p.platStrat.polyBombCards && p.platStrat.polyBombCards.battery),
            d20: Boolean(p.platStrat.polyBombCards && p.platStrat.polyBombCards.d20),
          },
        };
      }
      if (p.exportStats && typeof p.exportStats === 'object') {
        state.exportStats = p.exportStats;
      }
      const active = getActivePhase();
      if (active) state.expandedPhases.add(active.id);
      saveState();
      closeImportModal();
      renderAll();
      showToast(`Imported ${state.checkedSet.size} checked items (OB ${state.obeliskLevel}).`);
      return true;
    }

    showImportModalError('Unrecognized JSON format.');
    return false;
  }

  function importProgressJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || '');
      const ta = $('import-json-textarea');
      if (ta) ta.value = raw;
      const ok = processImportInput(raw);
      if (!ok && $('import-modal').hidden) {
        openImportModal();
        processImportInput(raw);
      }
    };
    reader.readAsText(file);
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    $('obelisk-number').addEventListener('input', (e) => setObeliskLevel(e.target.value));
    $('obelisk-slider').addEventListener('input', (e) => setObeliskLevel(e.target.value));

    const obInline = document.querySelector('.obelisk-inline-control');
    if (obInline) {
      obInline.addEventListener('click', (e) => e.stopPropagation());
      obInline.addEventListener('keydown', (e) => e.stopPropagation());
    }
    const phaseSummary = document.querySelector('.phase-drawer-summary');
    if (phaseSummary) {
      phaseSummary.addEventListener('click', () => {
        state.phaseDrawerUserToggled = true;
      });
    }

    $('tab-btn-advisor').addEventListener('click', () => {
      state.activeTab = 'advisor';
      saveState();
      renderTabs();
    });
    $('tab-btn-checklist').addEventListener('click', () => {
      state.activeTab = 'checklist';
      saveState();
      renderTabs();
    });
    $('tab-btn-guides').addEventListener('click', () => {
      state.activeTab = 'guides';
      saveState();
      renderTabs();
    });
    $('tab-btn-archsim')?.addEventListener('click', () => {
      state.activeTab = 'archsim';
      saveState();
      renderTabs();
    });

    // Mobile slide-out sidebar & floating jump button
    const openMenu = () => setMobileSidebarOpen(true);
    const closeMenu = () => setMobileSidebarOpen(false);
    $('btn-mobile-menu')?.addEventListener('click', openMenu);
    $('btn-mobile-fab')?.addEventListener('click', openMenu);
    $('btn-mobile-menu-close')?.addEventListener('click', closeMenu);
    $('mobile-sidebar-backdrop')?.addEventListener('click', closeMenu);
    document.querySelectorAll('[data-mobile-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.mobileTab;
        if (next === 'advisor' || next === 'checklist' || next === 'guides' || next === 'archsim') {
          state.activeTab = next;
          saveState();
          renderTabs();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        closeMenu();
      });
    });
    $('btn-mobile-import')?.addEventListener('click', () => { closeMenu(); $('btn-import')?.click(); });
    $('btn-mobile-export')?.addEventListener('click', () => { closeMenu(); $('btn-export')?.click(); });
    $('btn-mobile-theme')?.addEventListener('click', () => { $('btn-theme')?.click(); });
    $('btn-mobile-reset')?.addEventListener('click', () => { closeMenu(); $('btn-reset')?.click(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && document.body.classList.contains('mobile-menu-open')) {
        closeMenu();
      }
    });

    $('btn-do-next-jump').addEventListener('click', (e) => {
      jumpToAdvisorDomain(e.currentTarget.dataset.domain || 'gem');
    });

    $('checklist-search').addEventListener('input', (e) => {
      state.filters.search = e.target.value;
      renderChecklistTab();
    });
    $('priority-filter').addEventListener('change', (e) => {
      state.filters.priority = e.target.value;
      renderChecklistTab();
    });
    $('toggle-hide-completed').addEventListener('change', (e) => {
      state.filters.hideCompleted = e.target.checked;
      renderChecklistTab();
    });
    $('toggle-current-phase').addEventListener('change', (e) => {
      state.filters.currentPhaseOnly = e.target.checked;
      renderChecklistTab();
    });

    $('btn-expand-all').addEventListener('click', () => {
      for (const p of state.data?.phases || []) state.expandedPhases.add(p.id);
      renderChecklistTab();
    });
    $('btn-collapse-all').addEventListener('click', () => {
      state.expandedPhases.clear();
      renderChecklistTab();
    });
    $('btn-clear-filters').addEventListener('click', clearChecklistFilters);
    $('btn-reset-filters-empty').addEventListener('click', clearChecklistFilters);

    $('guides-search').addEventListener('input', (e) => {
      state.guideFilters.search = e.target.value;
      renderGuidesTab();
    });
    $('btn-guides-expand-all').addEventListener('click', () => {
      for (const g of state.data?.guides || []) state.expandedGuides.add(g.id);
      renderGuidesTab();
    });
    $('btn-guides-collapse-all').addEventListener('click', () => {
      state.expandedGuides.clear();
      renderGuidesTab();
    });

    $('btn-theme').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      saveState();
    });

    $('btn-export').addEventListener('click', exportProgressJson);
    $('btn-import').addEventListener('click', openImportModal);
    $('btn-advisor-import').addEventListener('click', openImportModal);
    $('btn-save-reimport').addEventListener('click', openImportModal);
    $('btn-save-clear').addEventListener('click', () => {
      state.exportStats = null;
      saveState();
      renderAll();
      showToast('Imported save cleared.');
    });

    $('btn-close-import-modal').addEventListener('click', closeImportModal);
    $('import-modal').addEventListener('click', (e) => {
      if (e.target === $('import-modal')) closeImportModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('import-modal').hidden) {
        closeImportModal();
      }
    });

    $('btn-import-paste-submit').addEventListener('click', () => {
      processImportInput($('import-json-textarea').value);
    });

    $('btn-import-clipboard').addEventListener('click', async () => {
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.readText !== 'function') {
          throw new Error('Clipboard API unavailable');
        }
        const text = await navigator.clipboard.readText();
        if (!text || !text.trim()) {
          showImportModalError('Clipboard is empty. Copy your ExportStats JSON first.');
          return;
        }
        $('import-json-textarea').value = text;
        processImportInput(text);
      } catch {
        showImportModalError('Clipboard access denied. Paste manually with Ctrl+V / Cmd+V into the box above.');
      }
    });

    $('btn-import-upload').addEventListener('click', () => $('import-file-input').click());
    $('import-file-input').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      importProgressJson(file);
      e.target.value = '';
    });

    $('btn-sample-ob28').addEventListener('click', () => {
      if (!window.IOMAdvisor) return;
      processImportInput(window.IOMAdvisor.getSampleExportStats('mid_ob28'));
    });
    $('btn-sample-ob45').addEventListener('click', () => {
      if (!window.IOMAdvisor) return;
      processImportInput(window.IOMAdvisor.getSampleExportStats('late_ob45'));
    });

    $('btn-reset').addEventListener('click', () => {
      if (
        window.confirm(
          'This permanently deletes ALL checked items, manual advisor progress, and your imported save (cannot be undone). Tip: click Export first to keep a backup. Your theme will be kept. Continue?'
        )
      ) {
        state.checkedSet.clear();
        state.advisorCardOrder = DEFAULT_ADVISOR_CARD_ORDER.slice();
        state.floorFarm = { mode: 'ore', targetOre: 'Tin', targetVein: 'Volcano Vein', showW4Floors: false, vmMorphAll: 10, vmMakeGold: 10 };
        state.contractOpt = { points: null, build: 'vein_star', showAll: false };
        state.manualState = { ownedGems: {}, ownedGemsAtImport: {}, ownedSkills: {}, ownedArchUpgrades: {}, levelOverrides: {} };
        state.platStrat = { tinOwnedQ: 0, currentGems: 0, claimingMode: 'typical', tinCardTier: 'poly', bopCardTier: 'gilded', spendLootbugs: true, lootbugBuys: { ...DEFAULT_LOOTBUG_BUYS }, droneConfig: null, cherryTarget: 'auto', polyBombCards: { gem: false, cherry: false, battery: false, d20: false } };
        state.exportStats = null;
        saveState();
        renderAll();
        showToast('Progress and imported save reset.');
      }
    });

    $('btn-retry-load').addEventListener('click', init);

    window.addEventListener('resize', () => {
      if (advisorResizeTimer) clearTimeout(advisorResizeTimer);
      advisorResizeTimer = setTimeout(() => {
        const nextCols = getAdvisorColumnCount();
        if (nextCols !== lastAdvisorColCount && state.activeTab === 'advisor') {
          renderAdvisorTab(computeAdvisorRecs());
        }
      }, 120);
    });
  }

  // ---------- Init ----------
  async function init() {
    showStatusState('Loading progression data…', 'Checking for data/progression.js or data/progression.json.', false);
    try {
      const [data, catalog] = await Promise.all([loadProgressionData(), loadAdvisorCatalog()]);
      state.data = data;
      state.catalog = catalog;

      const maxOb = getMaxObelisk();
      state.obeliskLevel = Math.max(0, Math.min(maxOb, state.obeliskLevel));

      if (data.meta?.title) {
        document.title = data.meta.title;
        $('app-title').textContent = data.meta.title;
      }
      if (data.meta?.wikiIndexUrl) {
        $('wiki-index-link').href = data.meta.wikiIndexUrl;
      }

      const active = getActivePhase();
      if (active) {
        state.expandedPhases.add(active.id);
      }
      if ((data.guides || []).length > 0) {
        state.expandedGuides.add(data.guides[0].id);
      }

      $('status-state').hidden = true;
      $('workspace').hidden = false;
      renderAll();
    } catch (err) {
      showStatusState(
        'Progression data not ready yet',
        `Could not load data/progression.js or data/progression.json (${err.message}). Once the data files are generated, click Retry.`,
        true
      );
    }
  }

  loadState();
  loadArchSimFilters();
  applyTheme();
  bindEvents();
  const backToTopBtn = $('btn-back-to-top');
  if (backToTopBtn) {
    const syncBackToTop = () => {
      backToTopBtn.hidden = window.scrollY < 300;
    };
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    window.addEventListener('scroll', syncBackToTop, { passive: true });
    syncBackToTop();
  }
  init();
})();
