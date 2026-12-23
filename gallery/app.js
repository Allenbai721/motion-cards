(function () {
  const state = {
    data: null,
    aspect: 'landscape', // 'landscape' | 'portrait'
    category: 'all',
    search: '',
    alphaOnly: false,
    safeZones: false,
    selectedId: null,
    monitorMuted: true,
  };

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const els = {
    topAspectToggle: document.getElementById('topAspectToggle'),
    copyInstallBtn: document.getElementById('copyInstallBtn'),
    installCmd: document.getElementById('installCmd'),
    metricCards: document.getElementById('metricCards'),
    metricCats: document.getElementById('metricCats'),
    metricAlpha: document.getElementById('metricAlpha'),
    monitorLabel: document.getElementById('monitorLabel'),
    monitorMuteBtn: document.getElementById('monitorMuteBtn'),
    monitorFrame: document.getElementById('monitorFrame'),
    monitorVideo: document.getElementById('monitorVideo'),
    monitorMeta: document.getElementById('monitorMeta'),
    monitorInspectBtn: document.getElementById('monitorInspectBtn'),
    categoryTabs: document.getElementById('categoryTabs'),
    searchInput: document.getElementById('searchInput'),
    safeZoneToggle: document.getElementById('safeZoneToggle'),
    alphaFilterToggle: document.getElementById('alphaFilterToggle'),
    cardGrid: document.getElementById('cardGrid'),
    emptyState: document.getElementById('emptyState'),
    resetFilterBtn: document.getElementById('resetFilterBtn'),
    drawerBackdrop: document.getElementById('drawerBackdrop'),
    detailDrawer: document.getElementById('detailDrawer'),
    closeDrawerBtn: document.getElementById('closeDrawerBtn'),
    drawerKicker: document.getElementById('drawerKicker'),
    drawerTitle: document.getElementById('drawerTitle'),
    drawerPreviewFrame: document.getElementById('drawerPreviewFrame'),
    drawerVideo: document.getElementById('drawerVideo'),
    drawerSummary: document.getElementById('drawerSummary'),
    drawerSwatches: document.getElementById('drawerSwatches'),
    drawerSpecs: document.getElementById('drawerSpecs'),
    drawerUseCases: document.getElementById('drawerUseCases'),
    drawerPitfalls: document.getElementById('drawerPitfalls'),
    drawerProps: document.getElementById('drawerProps'),
    drawerPrompt: document.getElementById('drawerPrompt'),
    copyPromptBtn: document.getElementById('copyPromptBtn'),
  };

  function safeZoneMarkup() {
    return (
      '<div class="safe-overlay" aria-hidden="true">' +
      '<div class="safe-zone safe-top"><span>顶栏 180px</span></div>' +
      '<div class="safe-zone safe-right"><span>互动栏</span></div>' +
      '<div class="safe-zone safe-bottom"><span>字幕区 340px</span></div>' +
      '<div class="safe-window"><span>黄金窗</span></div>' +
      '</div>'
    );
  }

  function supportsAspect(card, aspect) {
    const supported = card.aspects || ['9x16', '16x9'];
    const wantKey = aspect === 'portrait' ? '9x16' : '16x9';
    return supported.includes(wantKey);
  }

  function effectiveAspect(card, requested) {
    const supported = card.aspects || ['9x16', '16x9'];
    const wantKey = requested === 'portrait' ? '9x16' : '16x9';
    if (supported.includes(wantKey)) return requested;
    return supported[0] === '9x16' ? 'portrait' : 'landscape';
  }

  function mediaFor(card, aspect) {
    const actual = effectiveAspect(card, aspect);
    return actual === 'portrait'
      ? {
          video: card.media.portraitVideo,
          poster: card.media.portraitPoster,
          actual,
          fallback: actual !== aspect,
        }
      : {
          video: card.media.landscapeVideo,
          poster: card.media.landscapePoster,
          actual,
          fallback: actual !== aspect,
        };
  }

  function buildPrompt(card) {
    const actual = effectiveAspect(card, state.aspect);
    const ratio = actual === 'portrait' ? '9:16 竖屏' : '16:9 横屏';
    const alphaHint = card.supportsTransparent
      ? '如需叠加在口播/录屏上，可传 transparent: true。'
      : '';
    return (
      `请使用 motion-cards 的 ${card.id} 镜头卡（${ratio}），` +
      `完整读取 ${card.sourcePath} 源码并保留其缓动节奏与安全区布局，` +
      `把文案替换为：[在这里填入你的文案]。${alphaHint}`
    );
  }

  function flashCopyButton(btn, labelAfter, defaultLabel) {
    btn.textContent = labelAfter;
    btn.classList.add('is-copied');
    window.setTimeout(() => {
      btn.textContent = defaultLabel;
      btn.classList.remove('is-copied');
    }, 1200);
  }

  async function copyText(text, btn, defaultLabel) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    flashCopyButton(btn, '已复制 ✓', defaultLabel);
  }

  function updateAspectClasses(el, aspect = state.aspect) {
    el.classList.toggle('is-portrait', aspect === 'portrait');
    el.classList.toggle('is-landscape', aspect === 'landscape');
  }

  function updateMonitor(card) {
    if (!card) return;
    state.selectedId = card.id;
    const m = mediaFor(card, state.aspect);
    updateAspectClasses(els.monitorFrame, m.actual);
    els.monitorLabel.textContent = `PREVIEW · ${card.id}`;
    els.monitorMeta.textContent = `${card.categoryLabel} · ${card.moodLabel} · ${card.durationSec}s`;
    els.monitorVideo.poster = m.poster;
    if (els.monitorVideo.getAttribute('src') !== m.video) {
      els.monitorVideo.setAttribute('src', m.video);
      els.monitorVideo.load();
    }
    els.monitorVideo.muted = state.monitorMuted;
    if (!prefersReducedMotion) {
      els.monitorVideo.play().catch(() => {});
    }
    document.querySelectorAll('.shot-card').forEach((el) => {
      el.classList.toggle('is-selected', el.dataset.id === card.id);
    });
  }

  function filteredCards() {
    if (!state.data) return [];
    const q = state.search.trim().toLowerCase();
    return state.data.cards.filter((card) => {
      if (!supportsAspect(card, state.aspect)) return false;
      if (state.category !== 'all' && card.category !== state.category) return false;
      if (state.alphaOnly && !card.supportsTransparent) return false;
      if (!q) return true;
      const hay = [
        card.id,
        card.title,
        card.titleEn,
        card.summary,
        card.categoryLabel,
        card.moodLabel,
        ...card.useCases,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function renderTabs() {
    const aspectCards = state.data.cards.filter((c) => supportsAspect(c, state.aspect));
    const counts = new Map();
    for (const card of aspectCards) {
      counts.set(card.category, (counts.get(card.category) || 0) + 1);
    }
    if (state.category !== 'all' && !counts.get(state.category)) {
      state.category = 'all';
    }
    const cats = [
      {id: 'all', label: '全部', count: aspectCards.length},
      ...state.data.categories
        .map((c) => ({...c, count: counts.get(c.id) || 0}))
        .filter((c) => c.count > 0),
    ];
    els.categoryTabs.innerHTML = '';
    for (const cat of cats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = `cat-tab${state.category === cat.id ? ' is-active' : ''}`;
      btn.setAttribute('aria-selected', String(state.category === cat.id));
      btn.innerHTML = `${cat.label}<span class="tab-count">${cat.count}</span>`;
      btn.addEventListener('click', () => {
        state.category = cat.id;
        renderTabs();
        renderGrid();
      });
      els.categoryTabs.appendChild(btn);
    }
  }

  function attachHoverPreview(cardEl, card) {
    let videoEl = null;
    const frame = cardEl.querySelector('.preview-frame');
    const m = mediaFor(card, state.aspect);

    const startPlay = () => {
      if (prefersReducedMotion) return;
      if (!videoEl) {
        videoEl = document.createElement('video');
        videoEl.src = m.video;
        videoEl.poster = m.poster;
        videoEl.muted = true;
        videoEl.loop = true;
        videoEl.playsInline = true;
        videoEl.style.position = 'absolute';
        videoEl.style.inset = '0';
        frame.appendChild(videoEl);
      }
      videoEl.play().catch(() => {});
      updateMonitor(card);
    };

    const stopPlay = () => {
      if (videoEl) {
        videoEl.pause();
        videoEl.removeAttribute('src');
        videoEl.load();
        videoEl.remove();
        videoEl = null;
      }
    };

    cardEl.addEventListener('mouseenter', startPlay);
    cardEl.addEventListener('mouseleave', stopPlay);
    cardEl.addEventListener('focus', startPlay);
    cardEl.addEventListener('blur', stopPlay);
  }

  function renderGrid() {
    const cards = filteredCards();
    updateAspectClasses(els.cardGrid);
    els.cardGrid.innerHTML = '';
    els.emptyState.hidden = cards.length > 0;

    for (const card of cards) {
      const m = mediaFor(card, state.aspect);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.id = card.id;
      btn.className = `shot-card${state.selectedId === card.id ? ' is-selected' : ''}`;
    const badgeRatio = m.fallback
      ? `<span class="card-badge-alpha" style="left:auto;right:8px">${m.actual === 'portrait' ? '仅 9:16' : '仅 16:9'}</span>`
      : '';
    btn.innerHTML =
        `<div class="preview-frame ${m.actual === 'portrait' ? 'is-portrait' : 'is-landscape'}">` +
        (card.supportsTransparent ? '<span class="card-badge-alpha">ALPHA</span>' : '') +
        badgeRatio +
        `<img src="${m.poster}" alt="${card.title} 预览封面" loading="lazy" />` +
        safeZoneMarkup() +
        '</div>' +
        '<div class="card-info">' +
        `<div class="card-row"><h3 class="card-title">${card.title}</h3><span class="card-dur">${card.durationSec}s</span></div>` +
        '<div class="card-meta-line">' +
        `<span>${card.categoryLabel}</span>` +
        `<span class="mood-chip"><span class="mood-swatch" style="background:${card.surfaces.accent}"></span>${card.moodLabel}</span>` +
        '</div>' +
        '</div>';

      attachHoverPreview(btn, card);
      btn.addEventListener('click', () => {
        updateMonitor(card);
        openDrawer(card);
      });
      els.cardGrid.appendChild(btn);
    }
  }

  function openDrawer(card) {
    const m = mediaFor(card, state.aspect);
    els.drawerKicker.textContent = `${card.categoryLabel} · ${card.id}`;
    els.drawerTitle.textContent = card.title;
    updateAspectClasses(els.drawerPreviewFrame, m.actual);
    els.drawerVideo.poster = m.poster;
    els.drawerVideo.setAttribute('src', m.video);
    els.drawerVideo.load();
    if (!prefersReducedMotion) {
      els.drawerVideo.play().catch(() => {});
    }

    els.drawerSummary.textContent = card.summary;

    els.drawerSwatches.innerHTML = Object.entries(card.surfaces)
      .map(
        ([k, hex]) =>
          `<span class="swatch-pill"><span class="swatch-box" style="background:${hex}"></span>${k}: ${hex}</span>`,
      )
      .join('');

    els.drawerSpecs.innerHTML = [
      ['视觉家族', card.moodLabel],
      ['支持画幅', (card.aspects || ['9x16', '16x9']).map((a) => (a === '9x16' ? '9:16' : '16:9')).join(' / ')],
      ['时长 / 帧数', `${card.durationSec}s (${card.durationFrames30}f@30)`],
      ['透明叠层', card.supportsTransparent ? '支持 (transparent: true)' : '全屏实底'],
      ['内置音效', `${card.sfxCount} 个归一化锚点`],
    ]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('');

    els.drawerUseCases.innerHTML = card.useCases.map((u) => `<li>${u}</li>`).join('');
    els.drawerPitfalls.innerHTML = card.avoidPitfalls.map((p) => `<li>${p}</li>`).join('');
    els.drawerProps.innerHTML = card.propDocs
      .map((p) => `<tr><td class="mono"><strong>${p.name}</strong></td><td>${p.description}</td></tr>`)
      .join('');

    els.drawerPrompt.textContent = buildPrompt(card);
    els.drawerBackdrop.hidden = false;
    els.detailDrawer.hidden = false;
    els.closeDrawerBtn.focus();
  }

  function closeDrawer() {
    els.drawerVideo.pause();
    els.drawerBackdrop.hidden = true;
    els.detailDrawer.hidden = true;
  }

  function setAspect(next) {
    state.aspect = next;
    els.topAspectToggle.querySelectorAll('[data-aspect-opt]').forEach((span) => {
      span.classList.toggle('is-active', span.dataset.aspectOpt === next);
    });
    const aspectCards = state.data.cards.filter((c) => supportsAspect(c, next));
    if (
      state.category !== 'all' &&
      !aspectCards.some((c) => c.category === state.category)
    ) {
      state.category = 'all';
    }
    renderTabs();
    renderGrid();
    const current = aspectCards.find((c) => c.id === state.selectedId) || aspectCards[0];
    if (current) {
      updateMonitor(current);
      if (!els.detailDrawer.hidden) {
        openDrawer(current);
      }
    }
  }

  function bindEvents() {
    els.topAspectToggle.addEventListener('click', () => {
      setAspect(state.aspect === 'portrait' ? 'landscape' : 'portrait');
    });

    els.copyInstallBtn.addEventListener('click', () => {
      copyText(els.installCmd.textContent, els.copyInstallBtn, '复制命令');
    });

    els.monitorMuteBtn.addEventListener('click', () => {
      state.monitorMuted = !state.monitorMuted;
      els.monitorVideo.muted = state.monitorMuted;
      els.monitorMuteBtn.setAttribute('aria-pressed', String(state.monitorMuted));
      els.monitorMuteBtn.textContent = state.monitorMuted ? '静音' : '有声';
    });

    els.monitorInspectBtn.addEventListener('click', () => {
      const card = state.data.cards.find((c) => c.id === state.selectedId);
      if (card) openDrawer(card);
    });

    els.searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderGrid();
    });

    els.safeZoneToggle.addEventListener('click', () => {
      state.safeZones = !state.safeZones;
      document.body.classList.toggle('show-safe-zones', state.safeZones);
      els.safeZoneToggle.setAttribute('aria-pressed', String(state.safeZones));
    });

    els.alphaFilterToggle.addEventListener('click', () => {
      state.alphaOnly = !state.alphaOnly;
      els.alphaFilterToggle.setAttribute('aria-pressed', String(state.alphaOnly));
      renderGrid();
    });

    els.resetFilterBtn.addEventListener('click', () => {
      state.category = 'all';
      state.search = '';
      state.alphaOnly = false;
      els.searchInput.value = '';
      els.alphaFilterToggle.setAttribute('aria-pressed', 'false');
      renderTabs();
      renderGrid();
    });

    els.closeDrawerBtn.addEventListener('click', closeDrawer);
    els.drawerBackdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.detailDrawer.hidden) closeDrawer();
    });

    els.copyPromptBtn.addEventListener('click', () => {
      copyText(els.drawerPrompt.textContent, els.copyPromptBtn, '复制提示词');
    });
  }

  async function init() {
    const res = await fetch('./api/library.json');
    if (!res.ok) {
      els.cardGrid.innerHTML = '<p>无法加载 gallery/api/library.json，请先运行 npm run build:gallery。</p>';
      return;
    }
    state.data = await res.json();
    els.metricCards.textContent = String(state.data.stats.cardCount).padStart(2, '0');
    els.metricCats.textContent = String(state.data.stats.categoryCount).padStart(2, '0');
    els.metricAlpha.textContent = String(state.data.stats.transparentCount).padStart(2, '0');

    renderTabs();
    bindEvents();
    if (state.data.cards.length > 0) {
      state.selectedId = state.data.cards[0].id;
      updateMonitor(state.data.cards[0]);
    }
    renderGrid();
  }

  init();
})();
