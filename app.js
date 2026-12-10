(() => {
  'use strict';

  const STORAGE_KEY_PATROL = 'x_giveaway_finder_patrol_v1';
  const STORAGE_KEY_PATROL_DATE = 'x_giveaway_finder_patrol_date_v1';

  const PRESETS = [
    {
      id: 'instant',
      name: 'その場で当たる（即時抽選）',
      tag: '人気',
      tagClass: 'is-instant',
      desc: '毎日応募できる即時結果系やコンビニ・ギフト券系を素早く抽出',
      config: {
        prizeKeywords: '',
        entryType: 'instant',
        timeRange: '24h',
        sortOrder: 'live',
        minRetweets: '50',
        minFaves: '0',
        excludeReplies: true,
        excludeWinReports: true,
        excludeSpamWords: true,
        onlyJapanese: true,
        onlyVerified: true,
        onlyImages: false,
        customExclude: ''
      }
    },
    {
      id: 'gift_cards',
      name: 'Amazonギフト・えらべるPay',
      tag: 'デジタルギフト',
      tagClass: '',
      desc: 'アマギフ・えらべるPay・PayPay・QUOカードPayなどの電子ギフト特化',
      config: {
        prizeKeywords: '(Amazonギフト OR アマギフ OR えらべるPay OR QUOカードPay OR PayPay)',
        entryType: 'follow_rp',
        timeRange: '24h',
        sortOrder: 'live',
        minRetweets: '10',
        minFaves: '0',
        excludeReplies: true,
        excludeWinReports: true,
        excludeSpamWords: true,
        onlyJapanese: true,
        onlyVerified: false,
        onlyImages: false,
        customExclude: ''
      }
    },
    {
      id: 'verified_official',
      name: '公式・認証アカウント限定',
      tag: '安心・安全',
      tagClass: 'is-verified',
      desc: '認証バッジ付きの企業・公式アカウントが実施するキャンペーンのみ表示',
      config: {
        prizeKeywords: '',
        entryType: 'all',
        timeRange: '3d',
        sortOrder: 'top',
        minRetweets: '50',
        minFaves: '10',
        excludeReplies: true,
        excludeWinReports: true,
        excludeSpamWords: true,
        onlyJapanese: true,
        onlyVerified: true,
        onlyImages: true,
        customExclude: ''
      }
    },
    {
      id: 'hidden_gems',
      name: '新着・穴場キャンペーン',
      tag: '高確率狙い',
      tagClass: '',
      desc: '1時間〜24時間以内の新着で、まだ応募が集中していない企画を探す',
      config: {
        prizeKeywords: '',
        entryType: 'follow_rp',
        timeRange: '24h',
        sortOrder: 'live',
        minRetweets: '10',
        minFaves: '0',
        excludeReplies: true,
        excludeWinReports: true,
        excludeSpamWords: true,
        onlyJapanese: true,
        onlyVerified: false,
        onlyImages: true,
        customExclude: ''
      }
    },
    {
      id: 'food_drink',
      name: '食品・スイーツ・ドリンク',
      tag: 'グルメ',
      tagClass: '',
      desc: 'コンビニ引換券、スタバ、お菓子、お取り寄せグルメ系の懸賞',
      config: {
        prizeKeywords: '(スタバ OR コンビニ OR コーヒー OR スイーツ OR グルメ OR お菓子 OR 引換)',
        entryType: 'all',
        timeRange: '3d',
        sortOrder: 'live',
        minRetweets: '10',
        minFaves: '0',
        excludeReplies: true,
        excludeWinReports: true,
        excludeSpamWords: true,
        onlyJapanese: true,
        onlyVerified: false,
        onlyImages: true,
        customExclude: ''
      }
    },
    {
      id: 'gadget_game',
      name: 'ガジェット・家電・ゲーム',
      tag: '高額賞品',
      tagClass: '',
      desc: 'Switch、iPhone、PC周辺機器、イヤホンなどの人気賞品',
      config: {
        prizeKeywords: '(Switch OR iPhone OR iPad OR PS5 OR 家電 OR イヤホン OR ゲーミング)',
        entryType: 'all',
        timeRange: '7d',
        sortOrder: 'top',
        minRetweets: '50',
        minFaves: '10',
        excludeReplies: true,
        excludeWinReports: true,
        excludeSpamWords: true,
        onlyJapanese: true,
        onlyVerified: false,
        onlyImages: true,
        customExclude: ''
      }
    }
  ];

  const QUICK_KEYWORDS = [
    'Amazonギフト',
    'えらべるPay',
    'QUOカードPay',
    'PayPay',
    'スタバ',
    'コンビニ',
    '現金',
    'Switch',
    'コスメ',
    '大量当選'
  ];

  const DEFAULT_STATE = {
    activePresetId: null,
    prizeKeywords: '',
    entryType: 'all',
    timeRange: '24h',
    sinceDate: '',
    untilDate: '',
    sortOrder: 'live',
    minRetweets: '10',
    minFaves: '0',
    excludeReplies: true,
    excludeWinReports: true,
    excludeSpamWords: true,
    onlyJapanese: true,
    onlyVerified: false,
    onlyImages: false,
    customExclude: ''
  };

  let state = { ...DEFAULT_STATE };
  let patrolItems = [];
  let toastTimer = null;

  // DOM Elements
  const els = {
    presetsGrid: document.getElementById('presetsGrid'),
    prizeKeywords: document.getElementById('prizeKeywords'),
    keywordChips: document.getElementById('keywordChips'),
    entryTypeGroup: document.getElementById('entryTypeGroup'),
    timeRangeSelect: document.getElementById('timeRangeSelect'),
    sortOrderSelect: document.getElementById('sortOrderSelect'),
    customDatesRow: document.getElementById('customDatesRow'),
    sinceDateInput: document.getElementById('sinceDateInput'),
    untilDateInput: document.getElementById('untilDateInput'),
    minRetweetsSelect: document.getElementById('minRetweetsSelect'),
    minFavesSelect: document.getElementById('minFavesSelect'),
    excludeReplies: document.getElementById('excludeReplies'),
    excludeWinReports: document.getElementById('excludeWinReports'),
    excludeSpamWords: document.getElementById('excludeSpamWords'),
    onlyJapanese: document.getElementById('onlyJapanese'),
    onlyVerified: document.getElementById('onlyVerified'),
    onlyImages: document.getElementById('onlyImages'),
    customExcludeInput: document.getElementById('customExcludeInput'),
    queryPreview: document.getElementById('queryPreview'),
    queryCharCount: document.getElementById('queryCharCount'),
    querySortLabel: document.getElementById('querySortLabel'),
    openXSearchBtn: document.getElementById('openXSearchBtn'),
    copyQueryBtn: document.getElementById('copyQueryBtn'),
    savePatrolBtn: document.getElementById('savePatrolBtn'),
    patrolList: document.getElementById('patrolList'),
    resetChecksBtn: document.getElementById('resetChecksBtn'),
    resetFiltersBtn: document.getElementById('resetFiltersBtn'),
    toast: document.getElementById('toast')
  };

  function getTodayString() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('is-visible');
    }, 2400);
  }

  function buildSearchQuery(s) {
    const parts = [];

    // Core giveaway intent keywords
    parts.push('(懸賞 OR プレゼント OR キャンペーン OR 抽選)');

    // Entry type conditions
    if (s.entryType === 'instant') {
      parts.push('(その場で当たる OR 即時抽選 OR 毎日応募 OR その場で結果)');
    } else if (s.entryType === 'follow_rp') {
      parts.push('(フォロー OR フォロー&RP OR フォロー＆RP OR フォロー&リポスト OR フォロー＆リポスト)');
      parts.push('(RP OR リポスト OR RT OR リツイート)');
    } else if (s.entryType === 'quote') {
      parts.push('(引用RP OR 引用リポスト OR 引用RT)');
    }

    // Prize / custom keywords
    const kw = s.prizeKeywords.trim();
    if (kw) {
      parts.push(kw);
    }

    // Engagement thresholds
    const minRt = parseInt(s.minRetweets, 10);
    if (minRt > 0) {
      parts.push(`min_retweets:${minRt}`);
    }

    const minFaves = parseInt(s.minFaves, 10);
    if (minFaves > 0) {
      parts.push(`min_faves:${minFaves}`);
    }

    // Time range
    if (s.timeRange === '1h' || s.timeRange === '24h' || s.timeRange === '3d' || s.timeRange === '7d') {
      parts.push(`within_time:${s.timeRange}`);
    } else if (s.timeRange === 'custom') {
      if (s.sinceDate) parts.push(`since:${s.sinceDate}`);
      if (s.untilDate) parts.push(`until:${s.untilDate}`);
    }

    // Quality & language filters
    if (s.onlyJapanese) parts.push('lang:ja');
    if (s.onlyVerified) parts.push('filter:blue_verified');
    if (s.onlyImages) parts.push('filter:images');
    if (s.excludeReplies) parts.push('-filter:replies');

    // Noise exclusions
    if (s.excludeWinReports) {
      parts.push('-当選報告 -当たりました -届きました -届いた');
    }
    if (s.excludeSpamWords) {
      parts.push('-譲渡 -交換 -買取 -募集 -紹介コード -ポイ活');
    }

    // User custom exclusions
    const customEx = s.customExclude.trim();
    if (customEx) {
      const tokens = customEx.split(/\s+/).filter(Boolean);
      tokens.forEach((token) => {
        parts.push(token.startsWith('-') ? token : `-${token}`);
      });
    }

    return parts.join(' ');
  }

  function buildXSearchUrl(query, sortOrder) {
    const params = new URLSearchParams({
      q: query,
      src: 'typed_query',
      f: sortOrder === 'top' ? 'top' : 'live'
    });
    return `https://x.com/search?${params.toString()}`;
  }

  function updateUI() {
    // Sync form controls with state
    els.prizeKeywords.value = state.prizeKeywords;
    els.timeRangeSelect.value = state.timeRange;
    els.sortOrderSelect.value = state.sortOrder;
    els.sinceDateInput.value = state.sinceDate;
    els.untilDateInput.value = state.untilDate;
    els.customDatesRow.hidden = state.timeRange !== 'custom';
    els.minRetweetsSelect.value = state.minRetweets;
    els.minFavesSelect.value = state.minFaves;
    els.excludeReplies.checked = state.excludeReplies;
    els.excludeWinReports.checked = state.excludeWinReports;
    els.excludeSpamWords.checked = state.excludeSpamWords;
    els.onlyJapanese.checked = state.onlyJapanese;
    els.onlyVerified.checked = state.onlyVerified;
    els.onlyImages.checked = state.onlyImages;
    els.customExcludeInput.value = state.customExclude;

    // Segmented buttons
    els.entryTypeGroup.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.value === state.entryType);
    });

    // Preset cards active state
    els.presetsGrid.querySelectorAll('.preset-card').forEach((card) => {
      card.classList.toggle('is-active', card.dataset.presetId === state.activePresetId);
    });

    // Quick chips highlight
    els.keywordChips.querySelectorAll('.chip-btn').forEach((chip) => {
      const word = chip.dataset.keyword;
      chip.classList.toggle('is-selected', state.prizeKeywords.includes(word));
    });

    // Query output
    const query = buildSearchQuery(state);
    const url = buildXSearchUrl(query, state.sortOrder);

    els.queryPreview.textContent = query;
    els.queryCharCount.textContent = `${query.length} 文字`;
    els.querySortLabel.textContent = state.sortOrder === 'top' ? '並び順: 話題 (Top)' : '並び順: 最新 (Live)';
    els.openXSearchBtn.href = url;
  }

  function renderPresets() {
    els.presetsGrid.innerHTML = '';
    PRESETS.forEach((preset) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-card';
      btn.dataset.presetId = preset.id;

      const top = document.createElement('div');
      top.className = 'preset-card-top';

      const name = document.createElement('span');
      name.className = 'preset-name';
      name.textContent = preset.name;

      const tag = document.createElement('span');
      tag.className = `preset-tag ${preset.tagClass}`.trim();
      tag.textContent = preset.tag;

      top.appendChild(name);
      top.appendChild(tag);

      const desc = document.createElement('div');
      desc.className = 'preset-desc';
      desc.textContent = preset.desc;

      btn.appendChild(top);
      btn.appendChild(desc);

      btn.addEventListener('click', () => {
        state = {
          ...DEFAULT_STATE,
          ...preset.config,
          activePresetId: preset.id
        };
        updateUI();
        showToast(`「${preset.name}」の条件をセットしました`);
      });

      els.presetsGrid.appendChild(btn);
    });
  }

  function renderKeywordChips() {
    els.keywordChips.innerHTML = '';
    QUICK_KEYWORDS.forEach((kw) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'chip-btn';
      btn.dataset.keyword = kw;
      btn.textContent = `+ ${kw}`;

      btn.addEventListener('click', () => {
        const current = state.prizeKeywords.trim();
        if (current.includes(kw)) {
          // Remove keyword cleanly
          state.prizeKeywords = current
            .replace(kw, '')
            .replace(/\s{2,}/g, ' ')
            .trim();
        } else {
          state.prizeKeywords = current ? `${current} ${kw}` : kw;
        }
        state.activePresetId = null;
        updateUI();
      });

      els.keywordChips.appendChild(btn);
    });
  }

  function loadPatrolItems() {
    const today = getTodayString();
    const savedDate = localStorage.getItem(STORAGE_KEY_PATROL_DATE);
    const raw = localStorage.getItem(STORAGE_KEY_PATROL);

    if (raw) {
      try {
        patrolItems = JSON.parse(raw);
      } catch {
        patrolItems = [];
      }
    } else {
      // Seed with 2 helpful default patrol items on first visit
      patrolItems = [
        {
          id: 'default-instant',
          name: 'その場で当たる（公式・認証）',
          query: buildSearchQuery({ ...DEFAULT_STATE, ...PRESETS[0].config }),
          sortOrder: 'live',
          doneToday: false
        },
        {
          id: 'default-gift',
          name: 'Amazonギフト・えらべるPay',
          query: buildSearchQuery({ ...DEFAULT_STATE, ...PRESETS[1].config }),
          sortOrder: 'live',
          doneToday: false
        }
      ];
      savePatrolItems();
    }

    // Reset daily checkmarks if date changed
    if (savedDate !== today) {
      patrolItems = patrolItems.map((item) => ({ ...item, doneToday: false }));
      localStorage.setItem(STORAGE_KEY_PATROL_DATE, today);
      savePatrolItems();
    }
  }

  function savePatrolItems() {
    localStorage.setItem(STORAGE_KEY_PATROL, JSON.stringify(patrolItems));
    localStorage.setItem(STORAGE_KEY_PATROL_DATE, getTodayString());
  }

  function renderPatrolList() {
    els.patrolList.innerHTML = '';

    if (patrolItems.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'patrol-empty';
      empty.textContent = '保存された検索はまだありません。「巡回リストに保存」から追加できます。';
      els.patrolList.appendChild(empty);
      return;
    }

    patrolItems.forEach((item) => {
      const row = document.createElement('div');
      row.className = `patrol-item ${item.doneToday ? 'is-done' : ''}`.trim();

      const left = document.createElement('div');
      left.className = 'patrol-item-left';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'patrol-check';
      checkbox.checked = Boolean(item.doneToday);
      checkbox.setAttribute('aria-label', `${item.name} を巡回済みにする`);
      checkbox.addEventListener('change', () => {
        item.doneToday = checkbox.checked;
        savePatrolItems();
        renderPatrolList();
      });

      const info = document.createElement('div');
      info.className = 'patrol-info';

      const name = document.createElement('div');
      name.className = 'patrol-name';
      name.textContent = item.name;

      const preview = document.createElement('div');
      preview.className = 'patrol-query-preview';
      preview.textContent = item.query;

      info.appendChild(name);
      info.appendChild(preview);

      left.appendChild(checkbox);
      left.appendChild(info);

      const actions = document.createElement('div');
      actions.className = 'patrol-item-actions';

      const openLink = document.createElement('a');
      openLink.className = 'icon-btn';
      openLink.href = buildXSearchUrl(item.query, item.sortOrder);
      openLink.target = '_blank';
      openLink.rel = 'noopener noreferrer';
      openLink.textContent = '開く';
      openLink.addEventListener('click', () => {
        item.doneToday = true;
        savePatrolItems();
        renderPatrolList();
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'icon-btn is-danger';
      delBtn.textContent = '削除';
      delBtn.setAttribute('aria-label', `${item.name} を削除`);
      delBtn.addEventListener('click', () => {
        patrolItems = patrolItems.filter((p) => p.id !== item.id);
        savePatrolItems();
        renderPatrolList();
        showToast('巡回リストから削除しました');
      });

      actions.appendChild(openLink);
      actions.appendChild(delBtn);

      row.appendChild(left);
      row.appendChild(actions);

      els.patrolList.appendChild(row);
    });
  }

  function bindEvents() {
    const clearPreset = () => {
      state.activePresetId = null;
    };

    els.prizeKeywords.addEventListener('input', (e) => {
      clearPreset();
      state.prizeKeywords = e.target.value;
      updateUI();
    });

    els.entryTypeGroup.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      clearPreset();
      state.entryType = btn.dataset.value;
      updateUI();
    });

    els.timeRangeSelect.addEventListener('change', (e) => {
      clearPreset();
      state.timeRange = e.target.value;
      updateUI();
    });

    els.sortOrderSelect.addEventListener('change', (e) => {
      clearPreset();
      state.sortOrder = e.target.value;
      updateUI();
    });

    els.sinceDateInput.addEventListener('change', (e) => {
      clearPreset();
      state.sinceDate = e.target.value;
      updateUI();
    });

    els.untilDateInput.addEventListener('change', (e) => {
      clearPreset();
      state.untilDate = e.target.value;
      updateUI();
    });

    els.minRetweetsSelect.addEventListener('change', (e) => {
      clearPreset();
      state.minRetweets = e.target.value;
      updateUI();
    });

    els.minFavesSelect.addEventListener('change', (e) => {
      clearPreset();
      state.minFaves = e.target.value;
      updateUI();
    });

    const toggleMap = [
      ['excludeReplies', els.excludeReplies],
      ['excludeWinReports', els.excludeWinReports],
      ['excludeSpamWords', els.excludeSpamWords],
      ['onlyJapanese', els.onlyJapanese],
      ['onlyVerified', els.onlyVerified],
      ['onlyImages', els.onlyImages]
    ];

    toggleMap.forEach(([key, el]) => {
      el.addEventListener('change', (e) => {
        clearPreset();
        state[key] = e.target.checked;
        updateUI();
      });
    });

    els.customExcludeInput.addEventListener('input', (e) => {
      clearPreset();
      state.customExclude = e.target.value;
      updateUI();
    });

    els.copyQueryBtn.addEventListener('click', async () => {
      const query = buildSearchQuery(state);
      try {
        await navigator.clipboard.writeText(query);
        showToast('検索コマンドをコピーしました');
      } catch {
        showToast('コピーに失敗しました');
      }
    });

    els.savePatrolBtn.addEventListener('click', () => {
      const query = buildSearchQuery(state);
      const defaultName = state.prizeKeywords.trim()
        ? `懸賞: ${state.prizeKeywords.trim().slice(0, 24)}`
        : state.activePresetId
          ? PRESETS.find((p) => p.id === state.activePresetId)?.name || 'カスタム検索'
          : 'カスタム懸賞検索';

      const name = window.prompt('巡回リストに保存する名前を入力してください', defaultName);
      if (name === null) return;
      const trimmed = name.trim() || defaultName;

      patrolItems.unshift({
        id: `patrol-${Date.now()}`,
        name: trimmed,
        query,
        sortOrder: state.sortOrder,
        doneToday: false
      });
      savePatrolItems();
      renderPatrolList();
      showToast(`「${trimmed}」を巡回リストに保存しました`);
    });

    els.resetChecksBtn.addEventListener('click', () => {
      patrolItems = patrolItems.map((item) => ({ ...item, doneToday: false }));
      savePatrolItems();
      renderPatrolList();
      showToast('今日のチェックをすべて解除しました');
    });

    els.resetFiltersBtn.addEventListener('click', () => {
      state = { ...DEFAULT_STATE };
      updateUI();
      showToast('検索条件を初期状態にリセットしました');
    });
  }

  function init() {
    renderPresets();
    renderKeywordChips();
    loadPatrolItems();
    renderPatrolList();
    bindEvents();
    updateUI();
  }

  init();
})();
