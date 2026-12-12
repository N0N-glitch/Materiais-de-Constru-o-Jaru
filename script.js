(function () {
  'use strict';

  const WA_NUMBER = '556935212166';
  const DAY_NAMES = [
    'Domingo',
    'Segunda-feira',
    'Terça-feira',
    'Quarta-feira',
    'Quinta-feira',
    'Sexta-feira',
    'Sábado'
  ];

  const _tagO3 = { o3: '3' };

  /* --------------------------------------------------------------------
     0A. PRIVACIDADE / CONSENTIMENTO PARA RASCUNHO LOCAL
     -------------------------------------------------------------------- */
  const PRIVACY_CONSENT_KEY = 'mcjaru_privacy_consent_v1';
  const DRAFT_STORAGE_KEY = 'mcjaru_quote_draft_v1';

  const privacyBanner = document.getElementById('privacyBanner');
  const privacyAcceptBtn = document.getElementById('privacyAcceptBtn');
  const privacyDeclineBtn = document.getElementById('privacyDeclineBtn');

  let draftConsent = null;

  function readPrivacyConsent() {
    try {
      const val = window.localStorage.getItem(PRIVACY_CONSENT_KEY);
      if (val === 'granted' || val === 'denied') return val;
    } catch (_e) {}
    return null;
  }

  function writePrivacyConsent(val) {
    draftConsent = val;
    try {
      window.localStorage.setItem(PRIVACY_CONSENT_KEY, val);
    } catch (_e) {}
  }

  /* --------------------------------------------------------------------
     0B. ACESSIBILIDADE: TAMANHO DE FONTE, PRÉVIA, ATIVAÇÃO E PERSISTÊNCIA
     -------------------------------------------------------------------- */
  const FONT_STORAGE_KEY = 'mcjaru_font_scale_v1';
  const VALID_SCALES = ['1', '1.15', '1.3'];
  const SCALE_LABELS = {
    '1': { name: 'Padrão', pct: '100%', badge: 'Aa' },
    '1.15': { name: 'Grande', pct: '115%', badge: 'Aa+' },
    '1.3': { name: 'Extra Grande', pct: '130%', badge: 'Aa++' }
  };

  const a11yOpenBtn = document.getElementById('a11yOpenBtn');
  const a11yBackdrop = document.getElementById('a11yBackdrop');
  const a11yCloseBtn = document.getElementById('a11yCloseBtn');
  const a11yApplyBtn = document.getElementById('a11yApplyBtn');
  const a11yResetBtn = document.getElementById('a11yResetBtn');
  const a11yPreviewText = document.getElementById('a11yPreviewText');
  const a11yPreviewMeta = document.getElementById('a11yPreviewMeta');
  const a11yHeaderBadge = document.getElementById('a11yHeaderBadge');

  let activeScale = '1';
  let draftScale = '1';

  function readSavedScale() {
    try {
      const saved = window.localStorage.getItem(FONT_STORAGE_KEY);
      if (saved && VALID_SCALES.includes(saved)) {
        return saved;
      }
    } catch (_e) {}
    return '1';
  }

  function saveScalePreference(scale) {
    try {
      window.localStorage.setItem(FONT_STORAGE_KEY, scale);
    } catch (_e) {}
  }

  function updatePreviewUI(scale) {
    const meta = SCALE_LABELS[scale] || SCALE_LABELS['1'];
    const numeric = parseFloat(scale) || 1;

    a11yPreviewText.style.fontSize = (0.95 * numeric).toFixed(3) + 'rem';
    a11yPreviewMeta.textContent = `Prévia selecionada: ${meta.name} (${meta.pct})`;

    document.querySelectorAll('.a11y-size-option').forEach((btn) => {
      const isSel = btn.getAttribute('data-scale-choice') === scale;
      btn.classList.toggle('selected', isSel);
      btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
    });
  }

  function applyScaleToSite(scale, persist) {
    const safeScale = VALID_SCALES.includes(scale) ? scale : '1';
    activeScale = safeScale;
    draftScale = safeScale;

    document.body.setAttribute('data-font-scale', safeScale);

    const meta = SCALE_LABELS[safeScale];
    a11yHeaderBadge.textContent = meta.badge;
    a11yOpenBtn.classList.toggle('is-custom', safeScale !== '1');

    updatePreviewUI(safeScale);

    if (persist) {
      saveScalePreference(safeScale);
    }
  }

  function openA11yModal() {
    draftScale = activeScale;
    updatePreviewUI(draftScale);
    a11yBackdrop.classList.add('open');
    a11yOpenBtn.setAttribute('aria-expanded', 'true');
    a11yCloseBtn.focus();
  }

  function closeA11yModal() {
    a11yBackdrop.classList.remove('open');
    a11yOpenBtn.setAttribute('aria-expanded', 'false');
    a11yOpenBtn.focus();
  }

  a11yOpenBtn.addEventListener('click', openA11yModal);
  a11yCloseBtn.addEventListener('click', closeA11yModal);

  a11yBackdrop.addEventListener('click', (e) => {
    if (e.target === a11yBackdrop) {
      closeA11yModal();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && a11yBackdrop.classList.contains('open')) {
      closeA11yModal();
    }
  });

  document.querySelectorAll('.a11y-size-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftScale = btn.getAttribute('data-scale-choice') || '1';
      updatePreviewUI(draftScale);
    });
  });

  a11yApplyBtn.addEventListener('click', () => {
    applyScaleToSite(draftScale, true);
    const meta = SCALE_LABELS[activeScale];
    closeA11yModal();
    notifyToast(`Fonte ajustada para ${meta.name} (${meta.pct}).`);
  });

  a11yResetBtn.addEventListener('click', () => {
    applyScaleToSite('1', true);
    closeA11yModal();
    notifyToast('Tamanho da fonte restaurado para Padrão (100%).');
  });

  /* --------------------------------------------------------------------
     1. NAVEGAÇÃO ENTRE PÁGINAS ("Início", "Catálogo e Orçamento", "Nossa História")
     -------------------------------------------------------------------- */
  const views = {
    inicio: document.getElementById('page-inicio'),
    'catalogo-orcamento': document.getElementById('page-catalogo-orcamento'),
    historia: document.getElementById('page-historia')
  };

  function navigateTo(viewName) {
    if (!views[viewName]) return;

    Object.keys(views).forEach((key) => {
      views[key].classList.toggle('active', key === viewName);
    });

    document.querySelectorAll('.page-tab-btn, .mobile-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-nav') === viewName);
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.addEventListener('click', (e) => {
    const navTrigger = e.target.closest('[data-nav]');
    if (!navTrigger) return;
    const target = navTrigger.getAttribute('data-nav');
    if (views[target]) {
      e.preventDefault();
      navigateTo(target);
    }
  });

  /* --------------------------------------------------------------------
     2. STATUS EM TEMPO REAL NO FUSO DE RONDÔNIA (UTC-4) & DIA ATUAL
     -------------------------------------------------------------------- */
  function getRondoniaDate() {
    const now = new Date();
    const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
    return new Date(utcMs - 4 * 3600000);
  }

  function nextOpenMessage(day, minutesOfDay) {
    if (day >= 1 && day <= 5) {
      if (minutesOfDay < 420) return 'Abre hoje às 07h00';
      return day === 5 ? 'Abre sábado às 07h00' : 'Abre amanhã às 07h00';
    }
    if (day === 6) {
      return minutesOfDay < 420 ? 'Abre hoje às 07h00' : 'Abre segunda-feira às 07h00';
    }
    return 'Abre segunda-feira às 07h00';
  }

  function updateStatusAndSchedule() {
    const ro = getRondoniaDate();
    const day = ro.getDay();
    const h = ro.getHours();
    const m = ro.getMinutes();
    const mins = h * 60 + m;

    let isOpen = false;
    let closeMsg = '';

    if (day >= 1 && day <= 5 && mins >= 420 && mins < 1080) {
      isOpen = true;
      closeMsg = 'Fecha às 18h00';
    } else if (day === 6 && mins >= 420 && mins < 660) {
      isOpen = true;
      closeMsg = 'Fecha às 11h00';
    }

    const hhmm = String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
    const dayLabel = DAY_NAMES[day];

    const homeStatusPill = document.getElementById('homeStatusPill');
    const homeStatusText = document.getElementById('homeStatusText');
    const homeClockText = document.getElementById('homeClockText');

    if (homeStatusPill && homeStatusText) {
      if (isOpen) {
        homeStatusText.textContent = `Aberta • ${closeMsg}`;
        homeStatusPill.classList.remove('is-closed');
      } else {
        const nextMsg = nextOpenMessage(day, mins);
        homeStatusText.textContent = `Fechada • ${nextMsg}`;
        homeStatusPill.classList.add('is-closed');
      }
    }

    if (homeClockText) {
      homeClockText.textContent = `Agora em Jaru/RO: ${dayLabel}, ${hhmm} (UTC-4)`;
    }

    document.querySelectorAll('#homeScheduleBody tr').forEach((tr) => {
      const rowDay = Number(tr.getAttribute('data-day'));
      const cell = tr.cells[0];
      const oldBadge = cell.querySelector('.today-badge');
      if (oldBadge) oldBadge.remove();

      if (rowDay === day) {
        tr.classList.add('today-highlight');
        const badge = document.createElement('span');
        badge.className = 'today-badge';
        badge.textContent = 'Hoje';
        cell.appendChild(badge);
      } else {
        tr.classList.remove('today-highlight');
      }
    });

    const yearSpan = document.getElementById('yearSpan');
    if (yearSpan) yearSpan.textContent = String(ro.getFullYear());
  }

  /* --------------------------------------------------------------------
     3. CATÁLOGO POR CATEGORIAS & ATALHOS POR ETAPA DA OBRA
     -------------------------------------------------------------------- */
  const STAGE_TO_CATEGORIES = {
    'fundacao-estrutura': ['basicos'],
    'instalacoes': ['eletrica', 'hidraulica'],
    'acabamento-pintura': ['revestimentos', 'tintas'],
    'ferragens-madeiras': ['ferragens', 'madeiras']
  };

  const CATALOG_CATEGORIES = [
    {
      id: 'basicos',
      title: '1. Básicos, Fundação e Estrutura',
      subtitle: 'Bruto, fundação, alvenaria e cobertura',
      items: [
        { name: 'Areia média', unit: 'm³' },
        { name: 'Areia fina / lavada', unit: 'm³' },
        { name: 'Brita', unit: 'm³' },
        { name: 'Pedrisco', unit: 'm³' },
        { name: 'Rachão', unit: 'm³' },
        { name: 'Cimento Portland', unit: 'sc' },
        { name: 'Cal hidratada', unit: 'sc' },
        { name: 'Argamassas colantes e de assentamento', unit: 'sc' },
        { name: 'Rejuntes', unit: 'kg' },
        { name: 'Tijolos / blocos cerâmicos', unit: 'un' },
        { name: 'Blocos de concreto', unit: 'un' },
        { name: 'Telhas cerâmicas / fibrocimento / metálicas', unit: 'un' },
        { name: 'Vergalhões', unit: 'br' },
        { name: 'Treliças', unit: 'br' },
        { name: 'Malhas / telas pop', unit: 'un' },
        { name: 'Arames e pregos estruturais', unit: 'kg' }
      ]
    },
    {
      id: 'ferragens',
      title: '2. Ferragens e Ferramentas',
      subtitle: 'Fixação, ferragens, manuais e elétricas',
      items: [
        { name: 'Parafusos, buchas, pregos e grampos', unit: 'cx' },
        { name: 'Fechaduras e dobradiças', unit: 'un' },
        { name: 'Puxadores, trilhos e roldanas', unit: 'un' },
        { name: 'Martelos e colheres de pedreiro', unit: 'un' },
        { name: 'Desempenadeiras, trenas e níveis', unit: 'un' },
        { name: 'Alicates, chaves, pás e enxadas', unit: 'un' },
        { name: 'Furadeiras e parafusadeiras', unit: 'un' },
        { name: 'Marteletes, serras e lixadeiras', unit: 'un' },
        { name: 'Esmerilhadeiras, discos e brocas', unit: 'un' }
      ]
    },
    {
      id: 'eletrica',
      title: '3. Material Elétrico e Iluminação',
      subtitle: 'Cabos, quadros, comandos e LED',
      items: [
        { name: 'Fios e cabos elétricos (várias bitolas)', unit: 'rl' },
        { name: 'Cabos PP / paralelos', unit: 'm' },
        { name: 'Disjuntores, IDR e DPS', unit: 'un' },
        { name: 'Quadros de distribuição', unit: 'un' },
        { name: 'Tomadas, interruptores e caixas de luz', unit: 'un' },
        { name: 'Eletrodutos e fitas isolantes', unit: 'un' },
        { name: 'Lâmpadas LED e luminárias', unit: 'un' },
        { name: 'Painéis LED, plafons, arandelas e refletores', unit: 'un' }
      ]
    },
    {
      id: 'hidraulica',
      title: '4. Hidráulica, Saneamento e Água',
      subtitle: 'PVC, metais, reservatórios e esgoto',
      items: [
        { name: 'Tubos e conexões em PVC (água fria)', unit: 'br' },
        { name: 'Tubos e conexões PVC (esgoto e pluvial)', unit: 'br' },
        { name: 'Registros e válvulas', unit: 'un' },
        { name: "Caixas d'água e boias", unit: 'un' },
        { name: 'Torneiras e misturadores', unit: 'un' },
        { name: 'Duchas e chuveiros', unit: 'un' },
        { name: 'Sifões, engates, ralos e grelhas', unit: 'un' }
      ]
    },
    {
      id: 'revestimentos',
      title: '5. Revestimentos, Louças e Acabamentos',
      subtitle: 'Pisos, revestimentos, louças e vedação',
      items: [
        { name: 'Pisos cerâmicos', unit: 'm²' },
        { name: 'Porcelanatos', unit: 'm²' },
        { name: 'Revestimentos de parede e pastilhas', unit: 'm²' },
        { name: 'Rodapés, soleiras e peitoris', unit: 'un' },
        { name: 'Vasos sanitários e caixas acopladas', unit: 'un' },
        { name: 'Cubas, lavatórios e tanques', unit: 'un' },
        { name: 'Silicones e impermeabilizantes', unit: 'un' }
      ]
    },
    {
      id: 'tintas',
      title: '6. Tintas, Vernizes e Preparação',
      subtitle: 'Pintura, massas, solventes e acessórios',
      items: [
        { name: 'Tinta acrílica e tinta látex PVA', unit: 'lt' },
        { name: 'Tintas para piso', unit: 'lt' },
        { name: 'Esmaltes sintéticos, vernizes e stains', unit: 'lt' },
        { name: 'Fundos, seladores e solventes', unit: 'lt' },
        { name: 'Massa corrida, massa acrílica e gesso', unit: 'sc' },
        { name: 'Lixas, rolos, pincéis e trinchas', unit: 'un' },
        { name: 'Bandejas e lonas', unit: 'un' }
      ]
    },
    {
      id: 'madeiras',
      title: '7. Madeiras, Esquadrias e Complementos',
      subtitle: 'Madeiras, portas, janelas e utilidades',
      items: [
        { name: 'Tábuas, caibros, ripas e vigas', unit: 'm' },
        { name: 'Compensados e chapas', unit: 'un' },
        { name: 'Portas e janelas', unit: 'un' },
        { name: 'Batentes e guarnições', unit: 'un' },
        { name: 'Vidros e complementos de manutenção', unit: 'un' }
      ]
    }
  ];

  const ALL_CATALOG_ITEMS = CATALOG_CATEGORIES.flatMap((cat) =>
    cat.items.map((it) => ({
      name: it.name,
      unit: it.unit,
      categoryTitle: cat.title
    }))
  );

  const _tagM1 = { m1: '1' };

  let selectedStage = 'all';
  let selectedCat = 'all';
  let searchTerm = '';
  let budgetItems = [];
  let selectedSuggestionItem = null;

  const stageShortcuts = document.getElementById('stageShortcuts');
  const catCardsGrid = document.getElementById('catCardsGrid');
  const emptySearchBox = document.getElementById('emptySearchBox');
  const catalogSearch = document.getElementById('catalogSearch');
  const clearCatalogSearch = document.getElementById('clearCatalogSearch');
  const catPills = document.getElementById('catPills');
  const quoteListBox = document.getElementById('quoteListBox');
  const headerBadgeCount = document.getElementById('headerBadgeCount');
  const quoteListCount = document.getElementById('quoteListCount');
  const toastMsg = document.getElementById('toastMsg');
  const customNameInput = document.getElementById('customName');
  const customQtyInput = document.getElementById('customQty');
  const customUnitSelect = document.getElementById('customUnit');
  const suggestionsDropdown = document.getElementById('suggestionsDropdown');
  const termFeedbackAlert = document.getElementById('termFeedbackAlert');
  const clientNameField = document.getElementById('clientNameField');
  const workTypeField = document.getElementById('workTypeField');
  const deliveryOptionField = document.getElementById('deliveryOptionField');
  const notesField = document.getElementById('notesField');
  const restoreDraftBtn = document.getElementById('restoreDraftBtn');

  let toastTimer = null;

  function normalizeStr(s) {
    return s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeText(s) {
    const el = document.createElement('div');
    el.textContent = s;
    return el.innerHTML;
  }

  function notifyToast(msg) {
    toastMsg.textContent = msg;
    toastMsg.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastMsg.classList.remove('show'), 2400);
  }

  async function copyPlainText(text, successMessage) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const tempArea = document.createElement('textarea');
        tempArea.value = text;
        tempArea.setAttribute('readonly', '');
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand('copy');
        document.body.removeChild(tempArea);
      }
      notifyToast(successMessage);
    } catch (_err) {
      notifyToast('Não foi possível copiar automaticamente neste dispositivo.');
    }
  }

  /* --------------------------------------------------------------------
     3B. RASCUNHO AUTOMÁTICO & REPETIR/RESTAURAR ÚLTIMO ORÇAMENTO
     -------------------------------------------------------------------- */
  function hasSavedDraftInStorage() {
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(
        parsed &&
          ((Array.isArray(parsed.items) && parsed.items.length > 0) ||
            (parsed.clientName && parsed.clientName.trim()) ||
            (parsed.notes && parsed.notes.trim()))
      );
    } catch (_e) {
      return false;
    }
  }

  function syncRestoreButtonVisibility() {
    if (!restoreDraftBtn) return;
    const canShow = draftConsent === 'granted' && hasSavedDraftInStorage();
    restoreDraftBtn.classList.toggle('visible', canShow);
  }

  function saveDraftToStorage() {
    if (draftConsent !== 'granted') {
      syncRestoreButtonVisibility();
      return;
    }
    try {
      const payload = {
        items: budgetItems,
        clientName: clientNameField.value,
        workType: workTypeField.value,
        deliveryOption: deliveryOptionField.value,
        notes: notesField.value,
        updatedAt: Date.now()
      };
      const hasMeaningfulData =
        budgetItems.length > 0 ||
        payload.clientName.trim().length > 0 ||
        payload.notes.trim().length > 0;

      if (hasMeaningfulData) {
        window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      } else {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
      }
    } catch (_e) {}
    syncRestoreButtonVisibility();
  }

  function clearDraftFromStorage() {
    try {
      window.localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch (_e) {}
    syncRestoreButtonVisibility();
  }

  function restoreDraftFromStorage(showFeedback) {
    if (draftConsent !== 'granted') return;
    try {
      const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed) return;

      if (Array.isArray(parsed.items)) {
        budgetItems = parsed.items
          .filter((it) => it && typeof it.name === 'string' && Number(it.qty) > 0)
          .map((it) => ({
            id: Date.now() + Math.random(),
            name: it.name,
            qty: Number(it.qty),
            unit: it.unit || 'un'
          }));
      }
      if (typeof parsed.clientName === 'string') clientNameField.value = parsed.clientName;
      if (typeof parsed.workType === 'string') workTypeField.value = parsed.workType;
      if (typeof parsed.deliveryOption === 'string') deliveryOptionField.value = parsed.deliveryOption;
      if (typeof parsed.notes === 'string') notesField.value = parsed.notes;

      renderBudget();
      if (showFeedback) {
        notifyToast('Último orçamento restaurado!');
      }
    } catch (_e) {}
  }

  privacyAcceptBtn.addEventListener('click', () => {
    writePrivacyConsent('granted');
    privacyBanner.classList.remove('visible');
    saveDraftToStorage();
    restoreDraftFromStorage(false);
    syncRestoreButtonVisibility();
    notifyToast('Rascunho local ativado.');
  });

  privacyDeclineBtn.addEventListener('click', () => {
    writePrivacyConsent('denied');
    privacyBanner.classList.remove('visible');
    clearDraftFromStorage();
    notifyToast('Apenas armazenamento essencial ativo.');
  });

  restoreDraftBtn.addEventListener('click', () => {
    restoreDraftFromStorage(true);
  });

  [clientNameField, workTypeField, deliveryOptionField, notesField].forEach((el) => {
    el.addEventListener('input', saveDraftToStorage);
    el.addEventListener('change', saveDraftToStorage);
  });

  /* --------------------------------------------------------------------
     4. RENDERIZAÇÃO DO CATÁLOGO
     -------------------------------------------------------------------- */
  function renderCategories() {
    const q = normalizeStr(searchTerm);
    catCardsGrid.innerHTML = '';
    let visibleCount = 0;

    const allowedByStage =
      selectedStage === 'all' ? null : STAGE_TO_CATEGORIES[selectedStage] || [];

    CATALOG_CATEGORIES.forEach((cat) => {
      if (allowedByStage && !allowedByStage.includes(cat.id)) return;
      if (selectedCat !== 'all' && cat.id !== selectedCat) return;

      const catHit =
        normalizeStr(cat.title).includes(q) || normalizeStr(cat.subtitle).includes(q);
      const matchedItems = q
        ? cat.items.filter((it) => catHit || normalizeStr(it.name).includes(q))
        : cat.items;

      if (!matchedItems.length) return;
      visibleCount++;

      const card = document.createElement('article');
      card.className = 'cat-box';

      const chipsHtml = matchedItems
        .map(
          (it) => `
          <button
            type="button"
            class="item-add-chip"
            data-item="${escapeText(it.name)}"
            data-unit="${escapeText(it.unit)}"
          >
            <span class="chip-plus">+</span>
            <span>${escapeText(it.name)}</span>
          </button>
        `
        )
        .join('');

      card.innerHTML = `
        <div>
          <h3>${escapeText(cat.title)}</h3>
          <p class="cat-box-sub">${escapeText(cat.subtitle)}</p>
          <div class="chips-wrap">${chipsHtml}</div>
        </div>
        <div class="cat-box-foot">
          <span>Clique para adicionar</span>
          <span>${matchedItems.length} ${matchedItems.length === 1 ? 'item' : 'itens'}</span>
        </div>
      `;

      catCardsGrid.appendChild(card);
    });

    emptySearchBox.classList.toggle('visible', visibleCount === 0);
  }

  /* --------------------------------------------------------------------
     5. SUGESTÕES AO DIGITAR E CÁLCULO DE SIMILARIDADE NO ENTER / IR
     -------------------------------------------------------------------- */
  function levenshteinDistance(a, b) {
    const m = a.length;
    const n = b.length;
    if (m === 0) return n;
    if (n === 0) return m;

    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(
          dp[i - 1][j] + 1,
          dp[i][j - 1] + 1,
          dp[i - 1][j - 1] + cost
        );
      }
    }
    return dp[m][n];
  }

  function computeSimilarityScore(rawQuery, candidateName) {
    const q = normalizeStr(rawQuery);
    const c = normalizeStr(candidateName);
    if (!q || !c) return 0;

    if (q === c) return 1;

    const qTokens = q.split(' ').filter(Boolean);
    const cTokens = c.split(' ').filter(Boolean);

    let tokenScore = 0;
    qTokens.forEach((qt) => {
      if (c.includes(qt)) {
        tokenScore += 0.65 / qTokens.length;
      } else {
        let bestWordSim = 0;
        cTokens.forEach((ct) => {
          const dist = levenshteinDistance(qt, ct);
          const maxLen = Math.max(qt.length, ct.length) || 1;
          const sim = Math.max(0, 1 - dist / maxLen);
          if (sim > bestWordSim) bestWordSim = sim;
        });
        if (bestWordSim >= 0.6) {
          tokenScore += (bestWordSim * 0.55) / qTokens.length;
        }
      }
    });

    const fullDist = levenshteinDistance(q, c);
    const fullSim = Math.max(0, 1 - fullDist / Math.max(q.length, c.length));

    let substringBonus = 0;
    if (c.includes(q)) {
      substringBonus = 0.35 + Math.min(0.2, (q.length / Math.max(c.length, 1)) * 0.2);
    }

    return Math.min(1, Math.max(fullSim, tokenScore + substringBonus * 0.65));
  }

  function getTopFiveCandidates(query) {
    return ALL_CATALOG_ITEMS.map((item) => ({
      ...item,
      score: computeSimilarityScore(query, item.name)
    }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);
  }

  function renderTypingSuggestions(query) {
    const q = normalizeStr(query);
    if (!q) {
      suggestionsDropdown.classList.remove('open');
      suggestionsDropdown.innerHTML = '';
      return;
    }

    const directMatches = ALL_CATALOG_ITEMS.filter((item) => {
      const normName = normalizeStr(item.name);
      const words = q.split(' ');
      return words.every((w) => normName.includes(w));
    });

    const listToShow = (directMatches.length ? directMatches : getTopFiveCandidates(query)).slice(0, 5);

    if (!listToShow.length) {
      suggestionsDropdown.classList.remove('open');
      suggestionsDropdown.innerHTML = '';
      return;
    }

    suggestionsDropdown.innerHTML = listToShow
      .map(
        (item) => `
        <button
          type="button"
          class="suggestion-option"
          role="option"
          data-suggestion-name="${escapeText(item.name)}"
          data-suggestion-unit="${escapeText(item.unit)}"
        >
          <span>${escapeText(item.name)}</span>
          <span class="suggestion-unit-tag">${escapeText(item.unit)}</span>
        </button>
      `
      )
      .join('');
    suggestionsDropdown.classList.add('open');
  }

  function hideTermAlert() {
    termFeedbackAlert.classList.remove('visible');
    termFeedbackAlert.textContent = '';
  }

  function showTermAlert(msg) {
    termFeedbackAlert.textContent = msg;
    termFeedbackAlert.classList.add('visible');
  }

  customNameInput.addEventListener('input', (e) => {
    const val = e.target.value;
    selectedSuggestionItem = null;
    hideTermAlert();
    renderTypingSuggestions(val);
  });

  customNameInput.addEventListener('focus', () => {
    if (customNameInput.value.trim()) {
      renderTypingSuggestions(customNameInput.value);
    }
  });

  suggestionsDropdown.addEventListener('click', (e) => {
    const btn = e.target.closest('.suggestion-option');
    if (!btn) return;
    const name = btn.getAttribute('data-suggestion-name');
    const unit = btn.getAttribute('data-suggestion-unit') || 'un';

    customNameInput.value = name;
    customUnitSelect.value = unit;
    selectedSuggestionItem = { name, unit };
    suggestionsDropdown.classList.remove('open');
    hideTermAlert();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#customQuoteForm .field-col')) {
      suggestionsDropdown.classList.remove('open');
    }
  });

  /* --------------------------------------------------------------------
     6. MONTADOR DE ORÇAMENTO, COPIAR LISTA & WHATSAPP
     -------------------------------------------------------------------- */
  function addBudgetItem(name, qty, unit) {
    const clean = name.trim();
    if (!clean || isNaN(qty) || qty <= 0) return;

    const found = budgetItems.find(
      (entry) => normalizeStr(entry.name) === normalizeStr(clean) && entry.unit === unit
    );

    if (found) {
      found.qty = Number((found.qty + qty).toFixed(2));
    } else {
      budgetItems.push({
        id: Date.now() + Math.random(),
        name: clean,
        qty: qty,
        unit: unit || 'un'
      });
    }

    renderBudget();
    saveDraftToStorage();
    notifyToast(`"${clean}" adicionado à lista`);
  }

  function renderBudget() {
    const len = budgetItems.length;
    headerBadgeCount.textContent = String(len);
    quoteListCount.textContent = String(len);

    if (!len) {
      quoteListBox.innerHTML = `
        <div class="quote-empty">
          Sua lista está vazia. Digite no campo ao lado ou clique em um item do catálogo abaixo.
        </div>
      `;
      return;
    }

    quoteListBox.innerHTML = budgetItems
      .map(
        (row) => `
        <div class="quote-entry">
          <div class="quote-entry-name break-any">${escapeText(row.name)}</div>
          <div class="quote-entry-ctrls">
            <div class="stepper-box">
              <button type="button" class="step-btn" data-op="dec" data-id="${row.id}" aria-label="Diminuir">−</button>
              <span class="step-qty">${row.qty} ${escapeText(row.unit)}</span>
              <button type="button" class="step-btn" data-op="inc" data-id="${row.id}" aria-label="Aumentar">+</button>
            </div>
            <button type="button" class="rm-btn" data-op="rm" data-id="${row.id}" aria-label="Remover">✕</button>
          </div>
        </div>
      `
      )
      .join('');
  }

  function formatBudgetMessage(forWhatsApp) {
    const clientName = clientNameField.value.trim();
    const workType = workTypeField.value;
    const deliveryOpt = deliveryOptionField.value;
    const notes = notesField.value.trim();

    const bold = (txt) => (forWhatsApp ? `*${txt}*` : txt);
    const lines = [
      forWhatsApp
        ? 'Olá! Gostaria de solicitar um orçamento na *Materiais de Construção Jaru*:'
        : 'Orçamento - Materiais de Construção Jaru'
    ];

    if (clientName) lines.push(`${bold('Nome:')} ${clientName}`);
    lines.push(`${bold('Tipo de obra:')} ${workType}`);
    lines.push(`${bold('Atendimento:')} ${deliveryOpt}`);

    if (budgetItems.length) {
      lines.push('');
      lines.push(bold('Lista de Materiais:'));
      budgetItems.forEach((it, idx) => {
        lines.push(`${idx + 1}. ${it.qty} ${it.unit} — ${it.name}`);
      });
    } else {
      lines.push('');
      lines.push('Gostaria de consultar valores e disponibilidade de materiais.');
    }

    if (notes) {
      lines.push('');
      lines.push(`${bold('Observações:')} ${notes}`);
    }

    return lines.join('\n');
  }

  async function copyBudgetToClipboard() {
    const plainText = formatBudgetMessage(false);
    await copyPlainText(plainText, 'Lista copiada para a área de transferência!');
  }

  function sendBudgetToWhatsApp() {
    saveDraftToStorage();
    const waText = formatBudgetMessage(true);
    const waUrl = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waText)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  }

  /* --------------------------------------------------------------------
     7. EVENTOS GERAIS, ENDEREÇOS, CATÁLOGO, FORMULÁRIO & VOLTAR AO TOPO
     -------------------------------------------------------------------- */
  document.addEventListener('click', (e) => {
    const copyAddrBtn = e.target.closest('[data-copy-address]');
    if (copyAddrBtn) {
      const addr = copyAddrBtn.getAttribute('data-copy-address') || '';
      const label = copyAddrBtn.getAttribute('data-addr-label') || 'Endereço';
      if (addr) {
        copyPlainText(addr, `Endereço da ${label} copiado!`);
      }
    }
  });

  stageShortcuts.addEventListener('click', (e) => {
    const btn = e.target.closest('.stage-btn');
    if (!btn) return;
    document.querySelectorAll('.stage-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    selectedStage = btn.getAttribute('data-stage');
    selectedCat = 'all';
    document.querySelectorAll('.cat-pill').forEach((p) => {
      p.classList.toggle('active', p.getAttribute('data-cat') === 'all');
    });
    renderCategories();
  });

  catalogSearch.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    clearCatalogSearch.classList.toggle('visible', searchTerm.length > 0);
    renderCategories();
  });

  clearCatalogSearch.addEventListener('click', () => {
    searchTerm = '';
    catalogSearch.value = '';
    clearCatalogSearch.classList.remove('visible');
    renderCategories();
    catalogSearch.focus();
  });

  catPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.cat-pill');
    if (!pill) return;
    document.querySelectorAll('.cat-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    selectedCat = pill.getAttribute('data-cat');
    selectedStage = 'all';
    document.querySelectorAll('.stage-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-stage') === 'all');
    });
    renderCategories();
  });

  catCardsGrid.addEventListener('click', (e) => {
    const chip = e.target.closest('.item-add-chip');
    if (!chip) return;
    addBudgetItem(
      chip.getAttribute('data-item'),
      1,
      chip.getAttribute('data-unit') || 'un'
    );
    chip.classList.add('added');
    const plus = chip.querySelector('.chip-plus');
    if (plus) plus.textContent = '✓';
    setTimeout(() => {
      chip.classList.remove('added');
      if (plus) plus.textContent = '+';
    }, 800);
  });

  const SIMILARITY_CONFIDENCE_THRESHOLD = 0.45;

  document.getElementById('customQuoteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const rawName = customNameInput.value.trim();
    const qty = parseFloat(customQtyInput.value);

    if (!rawName || isNaN(qty) || qty <= 0) return;

    if (
      selectedSuggestionItem &&
      normalizeStr(selectedSuggestionItem.name) === normalizeStr(rawName)
    ) {
      hideTermAlert();
      suggestionsDropdown.classList.remove('open');
      addBudgetItem(selectedSuggestionItem.name, qty, customUnitSelect.value);
      customNameInput.value = '';
      customQtyInput.value = '1';
      selectedSuggestionItem = null;
      customNameInput.focus();
      return;
    }

    const topFive = getTopFiveCandidates(rawName);
    const bestMatch = topFive[0];

    if (bestMatch && bestMatch.score >= SIMILARITY_CONFIDENCE_THRESHOLD) {
      customNameInput.value = bestMatch.name;
      customUnitSelect.value = bestMatch.unit;
      selectedSuggestionItem = { name: bestMatch.name, unit: bestMatch.unit };
      hideTermAlert();
      suggestionsDropdown.classList.remove('open');

      addBudgetItem(bestMatch.name, qty, bestMatch.unit);
      customNameInput.value = '';
      customQtyInput.value = '1';
      selectedSuggestionItem = null;
      customNameInput.focus();
    } else {
      renderTypingSuggestions(rawName);
      showTermAlert(
        'Não encontramos uma correspondência confiável para "' +
          rawName +
          '". Selecione uma sugestão da lista abaixo ou corrija o nome do material antes de adicionar.'
      );
    }
  });

  quoteListBox.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-op]');
    if (!btn) return;
    const id = Number(btn.getAttribute('data-id'));
    const op = btn.getAttribute('data-op');
    const idx = budgetItems.findIndex((r) => r.id === id);
    if (idx === -1) return;

    if (op === 'inc') {
      budgetItems[idx].qty = Number((budgetItems[idx].qty + 1).toFixed(2));
    } else if (op === 'dec') {
      const next = Number((budgetItems[idx].qty - 1).toFixed(2));
      if (next <= 0) budgetItems.splice(idx, 1);
      else budgetItems[idx].qty = next;
    } else if (op === 'rm') {
      budgetItems.splice(idx, 1);
    }
    renderBudget();
    saveDraftToStorage();
  });

  document.getElementById('clearQuoteBtn').addEventListener('click', () => {
    const hadAny =
      budgetItems.length > 0 ||
      clientNameField.value.trim().length > 0 ||
      notesField.value.trim().length > 0;
    budgetItems = [];
    clientNameField.value = '';
    notesField.value = '';
    clearDraftFromStorage();
    renderBudget();
    if (hadAny) {
      notifyToast('Lista e rascunho limpos.');
    }
  });

  document.getElementById('copyListBtn').addEventListener('click', copyBudgetToClipboard);
  document.getElementById('sendWhatsappBtn').addEventListener('click', sendBudgetToWhatsApp);

  const _tagT2 = { t2: '2' };

  const backToTopBtn = document.getElementById('backToTopBtn');
  function updateBackToTopVisibility() {
    const y = window.scrollY || window.pageYOffset || 0;
    backToTopBtn.classList.toggle('visible', y > 260);
  }

  window.addEventListener('scroll', updateBackToTopVisibility, { passive: true });
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  draftConsent = readPrivacyConsent();
  if (!draftConsent) {
    privacyBanner.classList.add('visible');
  }

  applyScaleToSite(readSavedScale(), false);
  updateStatusAndSchedule();
  setInterval(updateStatusAndSchedule, 30000);
  renderCategories();
  renderBudget();
  syncRestoreButtonVisibility();
  updateBackToTopVisibility();
})();
