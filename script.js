(function () {
  "use strict";

  const DATA_URL = "data/medicines.json";
  const REPORT_EMAIL = "prices-feedback@example.com";
  const DEBOUNCE_MS = 150;
  const RESULTS_PAGE_SIZE = 15;
  const MAX_RECENT = 5;
  const STORAGE_KEYS = {
    theme: "maf_theme",
    lang: "maf_lang",
    recent: "maf_recent",
    favorites: "maf_favorites",
    basket: "maf_basket"
  };

  const UNIT_LABELS = {
    en: {
      Tablet: ["tablet", "tablets"],
      Capsule: ["capsule", "capsules"],
      Syrup: ["bottle", "bottles"],
      Injection: ["injection", "injections"],
      Drops: ["bottle", "bottles"],
      Sachet: ["sachet", "sachets"]
    },
    ur: {
      Tablet: ["goli", "goliyan"],
      Capsule: ["capsule", "capsules"],
      Syrup: ["bottle", "bottles"],
      Injection: ["teeka", "teekay"],
      Drops: ["bottle", "bottles"],
      Sachet: ["sachet", "sachets"]
    }
  };

  const ROMAN_URDU_ALIASES = {
    "Paracetamol": "bukhar sar dard goli dawai pain fever",
    "Ibuprofen": "dard soojan kamar jism fever",
    "Diclofenac": "jodon dard pathon soojan teeka",
    "Amoxicillin": "gala infection khansi antibiotic",
    "Azithromycin": "gala seena chest infection khansi",
    "Ciprofloxacin": "peshab infection pait dast",
    "Omeprazole": "maida tezaabiyat jalan gas acidity",
    "Esomeprazole": "maida tezaabiyat jalan gas acidity",
    "Cetirizine": "allergy khujli cheenk zukam",
    "Loratadine": "allergy khujli cheenk zukam",
    "Metformin": "sugar ziabetus diabetes",
    "Amlodipine": "blood pressure bp dil",
    "Losartan": "blood pressure bp dil",
    "Atorvastatin": "cholesterol charbi dil",
    "Montelukast": "dama saans allergy",
    "ORS": "dast ulti namak pani kamzori dehydration",
    "Vitamin D3": "haddi taqat dhoop qatre kamzori",
    "Amoxicillin + Clavulanic Acid": "gala daant infection antibiotic",
    "Paracetamol + Orphenadrine": "pathon dard kamar muscle pain"
  };

  const FORM_ALIASES = {
    Tablet: "goli goliyan",
    Capsule: "capsule",
    Syrup: "sharbat peene ki dawai",
    Injection: "teeka sui",
    Drops: "qatre qatray",
    Sachet: "pudiya namak"
  };

  const I18N = {
    en: {
      appName: "Medicine Alternative Finder",
      countryTag: "Pakistan",
      safetyBanner:
        "For information only. Prices are indicative and not official. Consult your doctor or pharmacist before changing any medicine.",
      heroTitle: "Same medicine. Lower price.",
      heroSubtext:
        "Search any medicine in Pakistan to find cheaper brands with the exact same active salt, strength, and form.",
      searchLabel: "Search medicine brand or active salt",
      searchPlaceholder: "Search brand, salt, or symptom (e.g. Panadol, Augmentin, bukhar)",
      recentLabel: "Recent:",
      popularLabel: "Popular:",
      clearBtn: "Clear",
      statMedicines: "Medicines indexed",
      statSalts: "Active salts",
      statAvgSaving: "Avg. max saving",
      howTitle: "How it works",
      step1Title: "Search medicine or symptom",
      step1Desc: "Type a brand (Panadol), active salt (Paracetamol), or Roman Urdu term (bukhar, maida).",
      step2Title: "Verify exact formula",
      step2Desc: "We only match brands with the exact same active salt, strength, and dosage form.",
      step3Title: "Calculate real savings",
      step3Desc: "Compare unit prices, build a monthly prescription basket, or share with family on WhatsApp.",
      resultsHeading: "Matching medicines",
      showMore: "Show more results",
      backBtn: "Back to search",
      shareBtn: "Share",
      copyBtn: "Copy comparison",
      reportBtn: "Report wrong price",
      sortLabel: "Sort by",
      sortLowHigh: "Price: Low to High",
      sortHighLow: "Price: High to Low",
      sortBiggestSaving: "Biggest saving",
      companyLabel: "Company",
      allCompanies: "All companies",
      cheaperHeading: "Cheaper options",
      otherHeading: "Other options",
      savedTitle: "Saved medicines",
      basketTitle: "Monthly prescription basket",
      footerNote:
        "Dataset notice: Prices and entries are sample/unofficial estimates until replaced with official DRAP price-list data.",
      footerLink: "How to update with DRAP data",
      yourMedicine: "Your medicine",
      bestValue: "Best value",
      saveLabel: "Save",
      samePrice: "Same price per unit",
      moreExpensive: "more",
      ofSelected: "of selected price",
      addToBasket: "Add to basket",
      inBasket: "Added to basket",
      saveHeart: "Save",
      savedHeart: "Saved",
      viewAlternatives: "Compare",
      noResultsTitle: "No matching medicines found",
      noResultsDesc: "Try checking the spelling, searching the active salt (like Paracetamol), or picking a popular medicine above.",
      noAltTitle: "No same-salt alternatives found",
      noAltDesc: "No other brands with the exact same salt, strength, and form matched your filter. Try selecting 'All companies' or search another medicine.",
      emptyFavorites: "No saved medicines yet. Tap the heart button on any medicine card to save it here.",
      emptyBasket: "Your monthly basket is empty. Add medicines from search or comparison cards to calculate monthly savings.",
      remove: "Remove",
      packsPerMonth: "packs/mo",
      currentMonthly: "Current monthly cost",
      cheapestMonthly: "With cheapest alternatives",
      monthlySaving: "Estimated monthly saving",
      toastCopiedLink: "Share link copied!",
      toastCopiedSummary: "Comparison copied for WhatsApp!",
      toastAddedBasket: "Added to monthly basket",
      toastSavedFav: "Saved to favorites",
      toastRemovedFav: "Removed from favorites",
      voiceUnsupported: "Voice search is not supported on this browser.",
      voiceError: "Could not hear clearly. Please try typing.",
      loadError: "Could not load medicine data.",
      tryAgain: "Try again"
    },
    ur: {
      appName: "Medicine Alternative Finder",
      countryTag: "Pakistan",
      safetyBanner:
        "Sirf maloomat ke liye. Qeematein andazan hain aur sarkari nahi. Dawai tabdeel karne se pehle doctor ya pharmacist se mashwara zaroor karein.",
      heroTitle: "Wahi dawai. Kam qeemat.",
      heroSubtext:
        "Pakistan mein kisi bhi dawai ka wahi salt, taqat aur form rakhne wale saste brands talaash karein.",
      searchLabel: "Dawai ka naam ya salt likhein",
      searchPlaceholder: "Brand, salt ya masla likhein (jaise Panadol, Augmentin, bukhar)",
      recentLabel: "Haaliya:",
      popularLabel: "Mashhoor:",
      clearBtn: "Saaf karein",
      statMedicines: "Kul dawaiyan",
      statSalts: "Active salts",
      statAvgSaving: "Ausatan bachat",
      howTitle: "Ye kaise kaam karta hai",
      step1Title: "Dawai ya masla likhein",
      step1Desc: "Brand (Panadol), salt (Paracetamol) ya Roman Urdu lafz (bukhar, maida) likhein.",
      step2Title: "Bilkul wahi formula dekhein",
      step2Desc: "Hum sirf wohi brands dikhate hain jin ka salt, taqat aur form bilkul ek jaisa ho.",
      step3Title: "Mahana bachat hisaab karein",
      step3Desc: "Fi-unit qeemat dekhein, mahana nuskha basket banayein ya WhatsApp par share karein.",
      resultsHeading: "Milti julti dawaiyan",
      showMore: "Mazeed nataij dekhein",
      backBtn: "Wapas search par",
      shareBtn: "Share karein",
      copyBtn: "WhatsApp copy",
      reportBtn: "Ghalat qeemat batayein",
      sortLabel: "Tarteeb",
      sortLowHigh: "Qeemat: Kam se Zyada",
      sortHighLow: "Qeemat: Zyada se Kam",
      sortBiggestSaving: "Sab se zyada bachat",
      companyLabel: "Company",
      allCompanies: "Tamam companies",
      cheaperHeading: "Saste mutabadil",
      otherHeading: "Deegar mutabadil",
      savedTitle: "Mehfooz dawaiyan",
      basketTitle: "Mahana nuskha basket",
      footerNote:
        "Data note: Yeh qeematein sirf sample hain jab tak sarkari DRAP data se tabdeel na ki jayein.",
      footerLink: "DRAP data update karne ka tareeqa",
      yourMedicine: "Aap ki dawai",
      bestValue: "Sab se sasta",
      saveLabel: "Bachat",
      samePrice: "Barabar fi-unit qeemat",
      moreExpensive: "mehnga",
      ofSelected: "aap ki dawai ke muqable",
      addToBasket: "Basket mein daalein",
      inBasket: "Basket mein shamil",
      saveHeart: "Mehfooz",
      savedHeart: "Mehfooz shuda",
      viewAlternatives: "Compare",
      noResultsTitle: "Koi dawai nahi mili",
      noResultsDesc: "Spelling check karein, salt ka naam likhein (jaise Paracetamol) ya upar mashhoor dawai par tap karein.",
      noAltTitle: "Koi aur ham-salt dawai nahi mili",
      noAltDesc: "Is filter ke sath koi aur brand nahi mila. 'Tamam companies' select karein ya doosri dawai search karein.",
      emptyFavorites: "Abhi koi dawai mehfuz nahi hai. Kisi bhi card par dil ke nishan par tap karein.",
      emptyBasket: "Aap ka mahana basket khali hai. Mahana bachat dekhne ke liye dawaiyan shamil karein.",
      remove: "Hatayein",
      packsPerMonth: "packs/mah",
      currentMonthly: "Maujooda mahana kharch",
      cheapestMonthly: "Saste mutabadil ke sath",
      monthlySaving: "Mumkina mahana bachat",
      toastCopiedLink: "Link copy ho gaya!",
      toastCopiedSummary: "WhatsApp ke liye tafseel copy ho gayi!",
      toastAddedBasket: "Mahana basket mein shamil ho gaya",
      toastRemovedFav: "Favorites se hata diya gaya",
      toastSavedFav: "Favorites mein save ho gaya",
      voiceUnsupported: "Is browser mein voice search mojood nahi hai.",
      voiceError: "Awaz saaf nahi suni gayi. Meharbani se likh kar search karein.",
      loadError: "Dawaiyon ka data load nahi ho saka.",
      tryAgain: "Dobara koshish karein"
    }
  };

  let medicines = [];
  let fuse = null;
  let lang = "en";
  let currentQuery = "";
  let currentMatches = [];
  let visibleResultsCount = RESULTS_PAGE_SIZE;
  let selectedMedicine = null;
  let recentSearches = [];
  let favoriteIds = [];
  let basketItems = [];
  let activeSuggestionIndex = -1;
  let currentSuggestions = [];
  let debounceTimer = null;
  let toastTimer = null;

  const el = {
    homeLogoLink: document.getElementById("home-logo-link"),
    langToggle: document.getElementById("lang-toggle"),
    langLabel: document.getElementById("lang-label"),
    openFavoritesBtn: document.getElementById("open-favorites-btn"),
    favoritesBadge: document.getElementById("favorites-badge"),
    openBasketBtn: document.getElementById("open-basket-btn"),
    basketBadge: document.getElementById("basket-badge"),
    themeToggle: document.getElementById("theme-toggle"),
    iconMoon: document.getElementById("icon-moon"),
    iconSun: document.getElementById("icon-sun"),
    searchInput: document.getElementById("search-input"),
    voiceBtn: document.getElementById("voice-btn"),
    clearBtn: document.getElementById("clear-btn"),
    suggestionsListbox: document.getElementById("suggestions-listbox"),
    recentRow: document.getElementById("recent-row"),
    recentChips: document.getElementById("recent-chips"),
    clearRecentBtn: document.getElementById("clear-recent-btn"),
    statMedicines: document.getElementById("stat-medicines"),
    statSalts: document.getElementById("stat-salts"),
    statAvgSaving: document.getElementById("stat-avg-saving"),
    errorBanner: document.getElementById("error-banner"),
    skeletonSection: document.getElementById("skeleton-section"),
    guideSection: document.getElementById("guide-section"),
    resultsSection: document.getElementById("results-section"),
    resultsCount: document.getElementById("results-count"),
    resultsList: document.getElementById("results-list"),
    resultsMoreWrap: document.getElementById("results-more-wrap"),
    resultsMoreBtn: document.getElementById("results-more-btn"),
    comparisonSection: document.getElementById("comparison-section"),
    backBtn: document.getElementById("back-btn"),
    shareBtn: document.getElementById("share-btn"),
    copySummaryBtn: document.getElementById("copy-summary-btn"),
    reportPriceLink: document.getElementById("report-price-link"),
    selectedCard: document.getElementById("selected-card"),
    savingsBanner: document.getElementById("savings-banner"),
    sortSelect: document.getElementById("sort-select"),
    companySelect: document.getElementById("company-select"),
    cheaperGroup: document.getElementById("cheaper-group"),
    cheaperCount: document.getElementById("cheaper-count"),
    cheaperList: document.getElementById("cheaper-list"),
    otherGroup: document.getElementById("other-group"),
    otherCount: document.getElementById("other-count"),
    otherList: document.getElementById("other-list"),
    noAltState: document.getElementById("no-alt-state"),
    drawerBackdrop: document.getElementById("drawer-backdrop"),
    favoritesDrawer: document.getElementById("favorites-drawer"),
    closeFavoritesBtn: document.getElementById("close-favorites-btn"),
    favoritesBody: document.getElementById("favorites-body"),
    basketDrawer: document.getElementById("basket-drawer"),
    closeBasketBtn: document.getElementById("close-basket-btn"),
    basketSummary: document.getElementById("basket-summary"),
    basketBody: document.getElementById("basket-body"),
    toast: document.getElementById("toast"),
    popularChips: document.querySelectorAll(".chips-group .chip[data-brand]")
  };

  /* ---------------- Safe Storage & Helpers ---------------- */

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_err) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Optional storage only; app functions without it.
    }
  }

  function readStringStorage(key, fallback) {
    try {
      const val = window.localStorage.getItem(key);
      return val || fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function writeStringStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_err) {
      // Ignore storage errors.
    }
  }

  function escapeHTML(value) {
    const div = document.createElement("div");
    div.textContent = String(value);
    return div.innerHTML;
  }

  function roundToTwo(num) {
    return Math.round((num + Number.EPSILON) * 100) / 100;
  }

  function getUnitPrice(medicine) {
    return roundToTwo(medicine.price / medicine.packSize);
  }

  function formatPKR(amount) {
    return "Rs. " + amount.toFixed(2);
  }

  function formatPackPKR(amount) {
    return Number.isInteger(amount) ? "Rs. " + amount : "Rs. " + amount.toFixed(2);
  }

  function getUnitLabel(form, count) {
    const table = UNIT_LABELS[lang] || UNIT_LABELS.en;
    const pair = table[form] || [form.toLowerCase(), form.toLowerCase() + "s"];
    return count === 1 ? pair[0] : pair[1];
  }

  function t(key) {
    const dict = I18N[lang] || I18N.en;
    return dict[key] || I18N.en[key] || key;
  }

  function showToast(message) {
    clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.classList.remove("hidden");
    toastTimer = setTimeout(() => {
      el.toast.classList.add("hidden");
    }, 2600);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function animateValue(element, endValue, formatter) {
    if (prefersReducedMotion()) {
      element.textContent = formatter(endValue);
      return;
    }
    const duration = 450;
    const start = performance.now();
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = formatter(endValue * eased);
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        element.textContent = formatter(endValue);
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- Inline SVG Icons ---------------- */

  function getFormIconSVG(form) {
    const common = 'viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
    switch (form) {
      case "Tablet":
        return `<svg ${common}><circle cx="12" cy="12" r="8"></circle><line x1="8" y1="12" x2="16" y2="12"></line></svg>`;
      case "Capsule":
        return `<svg ${common}><rect x="5" y="9" width="14" height="6" rx="3" transform="rotate(-35 12 12)"></rect><line x1="10" y1="9" x2="14" y2="15"></line></svg>`;
      case "Syrup":
        return `<svg ${common}><path d="M9 3h6v3l2 2v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8l2-2V3z"></path><line x1="9" y1="12" x2="15" y2="12"></line></svg>`;
      case "Injection":
        return `<svg ${common}><path d="M18 2l4 4"></path><path d="M17 7l3-3"></path><path d="M19 9L8.7 19.3a2 2 0 0 1-2.8 0l-1.2-1.2a2 2 0 0 1 0-2.8L15 5z"></path><path d="M5 19l-3 3"></path></svg>`;
      case "Drops":
        return `<svg ${common}><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"></path></svg>`;
      case "Sachet":
        return `<svg ${common}><rect x="5" y="4" width="14" height="16" rx="2"></rect><line x1="5" y1="8" x2="19" y2="8"></line></svg>`;
      default:
        return `<svg ${common}><circle cx="12" cy="12" r="8"></circle></svg>`;
    }
  }

  function getHeartSVG() {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>';
  }

  function getBasketSVG() {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>';
  }

  /* ---------------- Core Matching Logic ---------------- */

  function isExactAlternative(candidate, target) {
    return (
      candidate.salt === target.salt &&
      candidate.strength === target.strength &&
      candidate.form === target.form &&
      candidate.id !== target.id
    );
  }

  function getAlternativesFor(target) {
    return medicines
      .filter((item) => isExactAlternative(item, target))
      .map((item) => ({
        ...item,
        unitPrice: getUnitPrice(item)
      }));
  }

  /* ---------------- Theme & i18n ---------------- */

  function applyTheme(theme) {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    el.iconMoon.classList.toggle("hidden", isDark);
    el.iconSun.classList.toggle("hidden", !isDark);
  }

  function initTheme() {
    const saved = readStringStorage(STORAGE_KEYS.theme, "");
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
      return;
    }
    const systemDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(systemDark ? "dark" : "light");
  }

  function toggleTheme() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    applyTheme(next);
    writeStringStorage(STORAGE_KEYS.theme, next);
  }

  function applyLanguage() {
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (key) {
        node.textContent = t(key);
      }
    });
    el.searchInput.placeholder = t("searchPlaceholder");
    el.langLabel.textContent = lang === "en" ? "اردو" : "EN";
    document.documentElement.lang = lang === "en" ? "en" : "ur-Latn";

    if (selectedMedicine) {
      renderComparison(selectedMedicine, false);
    } else if (currentQuery.trim()) {
      renderSearchResults(currentQuery, false);
    }
    renderFavoritesDrawer();
    renderBasketDrawer();
  }

  function toggleLanguage() {
    lang = lang === "en" ? "ur" : "en";
    writeStringStorage(STORAGE_KEYS.lang, lang);
    applyLanguage();
  }

  /* ---------------- Stats ---------------- */

  function computeAndRenderStats() {
    const totalMedicines = medicines.length;
    const uniqueSalts = new Set(medicines.map((m) => m.salt)).size;

    // Average maximum saving (%) across each unique (salt, strength, form) group
    const groups = new Map();
    medicines.forEach((m) => {
      const key = `${m.salt}|${m.strength}|${m.form}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(getUnitPrice(m));
    });

    let groupCountWithSaving = 0;
    let totalMaxSavingPct = 0;
    groups.forEach((prices) => {
      if (prices.length < 2) return;
      const minP = Math.min(...prices);
      const maxP = Math.max(...prices);
      if (maxP > minP) {
        groupCountWithSaving += 1;
        totalMaxSavingPct += ((maxP - minP) / maxP) * 100;
      }
    });

    const avgSaving = groupCountWithSaving > 0 ? Math.round(totalMaxSavingPct / groupCountWithSaving) : 0;

    animateValue(el.statMedicines, totalMedicines, (v) => String(Math.round(v)));
    animateValue(el.statSalts, uniqueSalts, (v) => String(Math.round(v)));
    animateValue(el.statAvgSaving, avgSaving, (v) => `${Math.round(v)}%`);
  }

  /* ---------------- Recent, Favorites & Basket ---------------- */

  function addRecentSearch(term) {
    const clean = term.trim();
    if (!clean) return;
    recentSearches = [clean, ...recentSearches.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(
      0,
      MAX_RECENT
    );
    writeStorage(STORAGE_KEYS.recent, recentSearches);
    renderRecentChips();
  }

  function renderRecentChips() {
    if (recentSearches.length === 0) {
      el.recentRow.classList.add("hidden");
      el.recentChips.innerHTML = "";
      return;
    }
    el.recentRow.classList.remove("hidden");
    el.recentChips.innerHTML = recentSearches
      .map(
        (term) =>
          `<button class="chip" type="button" data-recent="${escapeHTML(term)}">${escapeHTML(term)}</button>`
      )
      .join("");
  }

  function isFavorite(id) {
    return favoriteIds.includes(id);
  }

  function toggleFavorite(id) {
    if (isFavorite(id)) {
      favoriteIds = favoriteIds.filter((f) => f !== id);
      showToast(t("toastRemovedFav"));
    } else {
      favoriteIds = [id, ...favoriteIds];
      showToast(t("toastSavedFav"));
    }
    writeStorage(STORAGE_KEYS.favorites, favoriteIds);
    updateHeaderBadges();
    renderFavoritesDrawer();
    if (selectedMedicine) {
      renderComparison(selectedMedicine, false);
    } else if (currentQuery.trim()) {
      renderSearchResults(currentQuery, false);
    }
  }

  function isInBasket(id) {
    return basketItems.some((item) => item.id === id);
  }

  function addToBasket(id) {
    const existing = basketItems.find((item) => item.id === id);
    if (existing) {
      existing.packs += 1;
    } else {
      basketItems.push({ id, packs: 1 });
    }
    writeStorage(STORAGE_KEYS.basket, basketItems);
    updateHeaderBadges();
    renderBasketDrawer();
    showToast(t("toastAddedBasket"));
    if (selectedMedicine) {
      renderComparison(selectedMedicine, false);
    } else if (currentQuery.trim()) {
      renderSearchResults(currentQuery, false);
    }
  }

  function updateBasketPacks(id, delta) {
    const item = basketItems.find((b) => b.id === id);
    if (!item) return;
    item.packs += delta;
    if (item.packs <= 0) {
      basketItems = basketItems.filter((b) => b.id !== id);
    }
    writeStorage(STORAGE_KEYS.basket, basketItems);
    updateHeaderBadges();
    renderBasketDrawer();
  }

  function removeFromBasket(id) {
    basketItems = basketItems.filter((b) => b.id !== id);
    writeStorage(STORAGE_KEYS.basket, basketItems);
    updateHeaderBadges();
    renderBasketDrawer();
  }

  function updateHeaderBadges() {
    el.favoritesBadge.textContent = String(favoriteIds.length);
    el.favoritesBadge.classList.toggle("hidden", favoriteIds.length === 0);

    const totalPacks = basketItems.reduce((sum, item) => sum + item.packs, 0);
    el.basketBadge.textContent = String(totalPacks);
    el.basketBadge.classList.toggle("hidden", totalPacks === 0);
  }

  /* ---------------- Drawers ---------------- */

  function openDrawer(drawerEl) {
    el.drawerBackdrop.classList.remove("hidden");
    el.favoritesDrawer.classList.add("hidden");
    el.basketDrawer.classList.add("hidden");
    drawerEl.classList.remove("hidden");
    const closeBtn = drawerEl.querySelector("button");
    if (closeBtn) closeBtn.focus();
  }

  function closeDrawers() {
    el.drawerBackdrop.classList.add("hidden");
    el.favoritesDrawer.classList.add("hidden");
    el.basketDrawer.classList.add("hidden");
  }

  function renderFavoritesDrawer() {
    const valid = favoriteIds
      .map((id) => medicines.find((m) => m.id === id))
      .filter(Boolean);

    if (valid.length === 0) {
      el.favoritesBody.innerHTML = `<div class="empty-state">${escapeHTML(t("emptyFavorites"))}</div>`;
      return;
    }

    el.favoritesBody.innerHTML = valid
      .map((med) => {
        const unitPrice = getUnitPrice(med);
        const unitSingular = getUnitLabel(med.form, 1);
        return `
          <div class="basket-item">
            <div class="med-card-top">
              <div>
                <h3 class="med-brand">${escapeHTML(med.brand)}</h3>
                <p class="med-company">${escapeHTML(med.company)}</p>
                <span class="salt-badge">${getFormIconSVG(med.form)} ${escapeHTML(med.salt)} &bull; ${escapeHTML(med.strength)} &bull; ${escapeHTML(med.form)}</span>
              </div>
              <div class="med-price-col">
                <div class="unit-price">${formatPKR(unitPrice)} / ${escapeHTML(unitSingular)}</div>
                <div class="pack-price">${formatPackPKR(med.price)}</div>
              </div>
            </div>
            <div class="basket-qty-row">
              <button class="primary-btn" type="button" data-open-med="${med.id}">${escapeHTML(t("viewAlternatives"))}</button>
              <button class="mini-btn" type="button" data-toggle-fav="${med.id}">${escapeHTML(t("remove"))}</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  function renderBasketDrawer() {
    const entries = basketItems
      .map((item) => ({
        packs: item.packs,
        med: medicines.find((m) => m.id === item.id)
      }))
      .filter((entry) => Boolean(entry.med));

    if (entries.length === 0) {
      el.basketSummary.classList.add("hidden");
      el.basketBody.innerHTML = `<div class="empty-state">${escapeHTML(t("emptyBasket"))}</div>`;
      return;
    }

    let currentTotal = 0;
    let cheapestTotal = 0;

    const rowsHTML = entries
      .map(({ med, packs }) => {
        const unitSelected = getUnitPrice(med);
        const unitsNeeded = med.packSize * packs;
        const currentCost = roundToTwo(unitSelected * unitsNeeded);

        const alternatives = getAlternativesFor(med).sort((a, b) => a.unitPrice - b.unitPrice);
        const bestAlt = alternatives.length > 0 && alternatives[0].unitPrice < unitSelected ? alternatives[0] : med;
        const bestCost = roundToTwo(getUnitPrice(bestAlt) * unitsNeeded);
        const itemSaving = roundToTwo(currentCost - bestCost);

        currentTotal = roundToTwo(currentTotal + currentCost);
        cheapestTotal = roundToTwo(cheapestTotal + bestCost);

        const unitPlural = getUnitLabel(med.form, unitsNeeded);
        return `
          <div class="basket-item">
            <div class="med-card-top">
              <div>
                <h3 class="med-brand">${escapeHTML(med.brand)}</h3>
                <p class="med-company">${escapeHTML(med.salt)} &bull; ${escapeHTML(med.strength)} (${unitsNeeded} ${escapeHTML(unitPlural)}/mo)</p>
                ${
                  itemSaving > 0
                    ? `<span class="saving-pill">${escapeHTML(t("saveLabel"))} ${formatPKR(itemSaving)}/mo &rarr; ${escapeHTML(bestAlt.brand)}</span>`
                    : `<span class="saving-pill neutral">${escapeHTML(t("bestValue"))}</span>`
                }
              </div>
              <div class="med-price-col">
                <div class="unit-price">${formatPKR(currentCost)}</div>
                <div class="pack-price">&rarr; ${formatPKR(bestCost)}</div>
              </div>
            </div>
            <div class="basket-qty-row">
              <div class="qty-controls">
                <button class="qty-btn" type="button" aria-label="Decrease packs" data-basket-dec="${med.id}">-</button>
                <span>${packs} ${escapeHTML(t("packsPerMonth"))}</span>
                <button class="qty-btn" type="button" aria-label="Increase packs" data-basket-inc="${med.id}">+</button>
              </div>
              <button class="mini-btn" type="button" data-basket-del="${med.id}">${escapeHTML(t("remove"))}</button>
            </div>
          </div>
        `;
      })
      .join("");

    const totalSaving = roundToTwo(currentTotal - cheapestTotal);
    const totalPct = currentTotal > 0 ? Math.round((totalSaving / currentTotal) * 100) : 0;

    el.basketSummary.classList.remove("hidden");
    el.basketSummary.innerHTML = `
      <span class="basket-summary-big">${escapeHTML(t("monthlySaving"))}: ${formatPKR(totalSaving)} (${totalPct}%)</span>
      <span class="basket-summary-sub">${escapeHTML(t("currentMonthly"))}: ${formatPKR(currentTotal)} &bull; ${escapeHTML(t("cheapestMonthly"))}: ${formatPKR(cheapestTotal)}</span>
    `;
    el.basketBody.innerHTML = rowsHTML;
  }

  /* ---------------- Search & Suggestions ---------------- */

  function closeSuggestions() {
    el.suggestionsListbox.classList.add("hidden");
    el.suggestionsListbox.innerHTML = "";
    el.searchInput.setAttribute("aria-expanded", "false");
    el.searchInput.removeAttribute("aria-activedescendant");
    activeSuggestionIndex = -1;
    currentSuggestions = [];
  }

  function renderSuggestions(matches) {
    currentSuggestions = matches.slice(0, 8);
    activeSuggestionIndex = -1;

    if (currentSuggestions.length === 0 || !el.searchInput.value.trim()) {
      closeSuggestions();
      return;
    }

    el.suggestionsListbox.innerHTML = currentSuggestions
      .map((med, idx) => {
        const unitPrice = getUnitPrice(med);
        const unitSingular = getUnitLabel(med.form, 1);
        return `
          <li
            id="suggestion-opt-${idx}"
            class="suggestion-option"
            role="option"
            aria-selected="false"
            data-med-id="${med.id}"
          >
            <div class="suggestion-main">
              <span class="suggestion-brand">${escapeHTML(med.brand)}</span>
              <span class="suggestion-meta">${escapeHTML(med.salt)} &bull; ${escapeHTML(med.strength)} &bull; ${escapeHTML(med.form)}</span>
            </div>
            <span class="suggestion-price">${formatPKR(unitPrice)}/${escapeHTML(unitSingular)}</span>
          </li>
        `;
      })
      .join("");

    el.suggestionsListbox.classList.remove("hidden");
    el.searchInput.setAttribute("aria-expanded", "true");
  }

  function moveSuggestionHighlight(delta) {
    if (currentSuggestions.length === 0) return;
    activeSuggestionIndex =
      (activeSuggestionIndex + delta + currentSuggestions.length) % currentSuggestions.length;

    const options = el.suggestionsListbox.querySelectorAll('[role="option"]');
    options.forEach((opt, idx) => {
      const selected = idx === activeSuggestionIndex;
      opt.setAttribute("aria-selected", selected ? "true" : "false");
      if (selected) {
        el.searchInput.setAttribute("aria-activedescendant", opt.id);
        opt.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function showGuideView(clearHash) {
    selectedMedicine = null;
    if (clearHash && window.location.hash) {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    el.guideSection.classList.remove("hidden");
    el.resultsSection.classList.add("hidden");
    el.comparisonSection.classList.add("hidden");
  }

  function renderSearchResults(query, resetLimit = true) {
    currentQuery = query;
    const trimmed = query.trim();
    el.clearBtn.classList.toggle("hidden", trimmed.length === 0);

    if (!trimmed) {
      closeSuggestions();
      showGuideView(true);
      return;
    }

    if (resetLimit) {
      visibleResultsCount = RESULTS_PAGE_SIZE;
    }

    selectedMedicine = null;
    el.guideSection.classList.add("hidden");
    el.comparisonSection.classList.add("hidden");
    el.resultsSection.classList.remove("hidden");

    currentMatches = fuse.search(trimmed).map((r) => r.item);
    el.resultsCount.textContent = String(currentMatches.length);

    if (document.activeElement === el.searchInput) {
      renderSuggestions(currentMatches);
    }

    if (currentMatches.length === 0) {
      el.resultsList.innerHTML = `
        <div class="empty-state">
          <strong>${escapeHTML(t("noResultsTitle"))}</strong>
          <span>${escapeHTML(t("noResultsDesc"))}</span>
        </div>
      `;
      el.resultsMoreWrap.classList.add("hidden");
      return;
    }

    const slice = currentMatches.slice(0, visibleResultsCount);
    el.resultsList.innerHTML = slice
      .map((med) => {
        const unitPrice = getUnitPrice(med);
        const unitSingular = getUnitLabel(med.form, 1);
        const packCountLabel = `${med.packSize} ${getUnitLabel(med.form, med.packSize)}`;
        const fav = isFavorite(med.id);
        const inBask = isInBasket(med.id);

        return `
          <article class="med-card">
            <div class="med-card-top">
              <div class="med-identity">
                <div class="med-title-row">
                  <h3 class="med-brand">${escapeHTML(med.brand)}</h3>
                </div>
                <p class="med-company">${escapeHTML(med.company)}</p>
                <span class="salt-badge">${getFormIconSVG(med.form)} ${escapeHTML(med.salt)} &bull; ${escapeHTML(med.strength)} &bull; ${escapeHTML(med.form)}</span>
              </div>
              <div class="med-price-col">
                <div class="unit-price">${formatPKR(unitPrice)} / ${escapeHTML(unitSingular)}</div>
                <div class="pack-price">${formatPackPKR(med.price)} (${escapeHTML(packCountLabel)})</div>
              </div>
            </div>
            <div class="card-actions">
              <div class="action-group">
                <button class="heart-btn" type="button" aria-pressed="${fav}" data-toggle-fav="${med.id}">
                  ${getHeartSVG()} <span>${escapeHTML(fav ? t("savedHeart") : t("saveHeart"))}</span>
                </button>
                <button class="mini-btn" type="button" data-add-basket="${med.id}">
                  ${getBasketSVG()} <span>${escapeHTML(inBask ? t("inBasket") : t("addToBasket"))}</span>
                </button>
              </div>
              <button class="primary-btn" type="button" data-open-med="${med.id}">
                ${escapeHTML(t("viewAlternatives"))}
              </button>
            </div>
          </article>
        `;
      })
      .join("");

    el.resultsMoreWrap.classList.toggle("hidden", visibleResultsCount >= currentMatches.length);
  }

  /* ---------------- Comparison View ---------------- */

  function renderSelectedCard(medicine) {
    const unitSelected = getUnitPrice(medicine);
    const unitSingular = getUnitLabel(medicine.form, 1);
    const packLabel = `${medicine.packSize} ${getUnitLabel(medicine.form, medicine.packSize)}`;
    const fav = isFavorite(medicine.id);
    const inBask = isInBasket(medicine.id);

    el.selectedCard.innerHTML = `
      <div class="selected-eyebrow">${escapeHTML(t("yourMedicine"))}</div>
      <div class="med-card-top">
        <div class="med-identity">
          <div class="med-title-row">
            <h2 class="med-brand">${escapeHTML(medicine.brand)}</h2>
          </div>
          <p class="med-company">${escapeHTML(medicine.company)}</p>
          <span class="salt-badge">${getFormIconSVG(medicine.form)} ${escapeHTML(medicine.salt)} &bull; ${escapeHTML(medicine.strength)} &bull; ${escapeHTML(medicine.form)}</span>
        </div>
        <div class="med-price-col">
          <div class="unit-price">${formatPKR(unitSelected)} / ${escapeHTML(unitSingular)}</div>
          <div class="pack-price">${formatPackPKR(medicine.price)} (${escapeHTML(packLabel)})</div>
        </div>
      </div>
      <div class="card-actions">
        <div class="action-group">
          <button class="heart-btn" type="button" aria-pressed="${fav}" data-toggle-fav="${medicine.id}">
            ${getHeartSVG()} <span>${escapeHTML(fav ? t("savedHeart") : t("saveHeart"))}</span>
          </button>
          <button class="mini-btn" type="button" data-add-basket="${medicine.id}">
            ${getBasketSVG()} <span>${escapeHTML(inBask ? t("inBasket") : t("addToBasket"))}</span>
          </button>
        </div>
      </div>
    `;
  }

  function renderAlternativeCard(alt, selectedUnit, unitSingular, isBestOverall) {
    const diffUnit = roundToTwo(selectedUnit - alt.unitPrice);
    const packLabel = `${alt.packSize} ${getUnitLabel(alt.form, alt.packSize)}`;
    const fav = isFavorite(alt.id);
    const inBask = isInBasket(alt.id);

    let savingBadgeHTML = "";
    let barFillClass = "neutral";
    let barWidth = 100;
    let barRatioLabel = `100% ${t("ofSelected")}`;

    if (diffUnit > 0) {
      const pct = selectedUnit > 0 ? Math.round((diffUnit / selectedUnit) * 100) : 0;
      const ratioPct = selectedUnit > 0 ? Math.max(8, Math.round((alt.unitPrice / selectedUnit) * 100)) : 100;
      savingBadgeHTML = `<div class="saving-pill">${escapeHTML(t("saveLabel"))} ${formatPKR(diffUnit)} (${pct}%)</div>`;
      barFillClass = "";
      barWidth = ratioPct;
      barRatioLabel = `${ratioPct}% ${t("ofSelected")}`;
    } else if (diffUnit === 0) {
      savingBadgeHTML = `<div class="saving-pill neutral">${escapeHTML(t("samePrice"))}</div>`;
      barFillClass = "neutral";
      barWidth = 100;
    } else {
      const extra = roundToTwo(Math.abs(diffUnit));
      const pctMore = selectedUnit > 0 ? Math.round((extra / selectedUnit) * 100) : 0;
      savingBadgeHTML = `<div class="saving-pill costlier">+${formatPKR(extra)} (${pctMore}% ${escapeHTML(t("moreExpensive"))})</div>`;
      barFillClass = "costlier";
      barWidth = 100;
      barRatioLabel = `+${pctMore}%`;
    }

    return `
      <article class="med-card ${isBestOverall ? "best-value" : ""}">
        <div class="med-card-top">
          <div class="med-identity">
            <div class="med-title-row">
              <h3 class="med-brand">${escapeHTML(alt.brand)}</h3>
              ${isBestOverall ? `<span class="best-ribbon">${escapeHTML(t("bestValue"))}</span>` : ""}
            </div>
            <p class="med-company">${escapeHTML(alt.company)}</p>
            <span class="salt-badge">${getFormIconSVG(alt.form)} ${escapeHTML(alt.salt)} &bull; ${escapeHTML(alt.strength)} &bull; ${escapeHTML(alt.form)}</span>
          </div>
          <div class="med-price-col">
            <div class="unit-price">${formatPKR(alt.unitPrice)} / ${escapeHTML(unitSingular)}</div>
            <div class="pack-price">${formatPackPKR(alt.price)} (${escapeHTML(packLabel)})</div>
            ${savingBadgeHTML}
          </div>
        </div>
        <div class="price-bar-wrap">
          <div class="price-bar-labels">
            <span>${formatPKR(alt.unitPrice)}/${escapeHTML(unitSingular)}</span>
            <span>${escapeHTML(barRatioLabel)}</span>
          </div>
          <div class="price-bar-track" aria-hidden="true">
            <div class="price-bar-fill ${barFillClass}" style="width: ${barWidth}%"></div>
          </div>
        </div>
        <div class="card-actions">
          <div class="action-group">
            <button class="heart-btn" type="button" aria-pressed="${fav}" data-toggle-fav="${alt.id}">
              ${getHeartSVG()} <span>${escapeHTML(fav ? t("savedHeart") : t("saveHeart"))}</span>
            </button>
            <button class="mini-btn" type="button" data-add-basket="${alt.id}">
              ${getBasketSVG()} <span>${escapeHTML(inBask ? t("inBasket") : t("addToBasket"))}</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function populateCompanyFilter(alternatives) {
    const previous = el.companySelect.value;
    const companies = Array.from(new Set(alternatives.map((a) => a.company))).sort((a, b) =>
      a.localeCompare(b)
    );
    el.companySelect.innerHTML =
      `<option value="all">${escapeHTML(t("allCompanies"))}</option>` +
      companies.map((c) => `<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");

    if (companies.includes(previous)) {
      el.companySelect.value = previous;
    } else {
      el.companySelect.value = "all";
    }
  }

  function sortAlternativesList(list, sortMode, selectedUnit) {
    return [...list].sort((a, b) => {
      if (sortMode === "price-desc") {
        if (b.unitPrice !== a.unitPrice) return b.unitPrice - a.unitPrice;
      } else if (sortMode === "saving-desc") {
        const savA = selectedUnit - a.unitPrice;
        const savB = selectedUnit - b.unitPrice;
        if (savB !== savA) return savB - savA;
      } else {
        if (a.unitPrice !== b.unitPrice) return a.unitPrice - b.unitPrice;
      }
      return a.brand.localeCompare(b.brand);
    });
  }

  function renderComparison(medicine, updateURLAndRecent = true) {
    const isNewSelection = !selectedMedicine || selectedMedicine.id !== medicine.id;
    selectedMedicine = medicine;
    closeSuggestions();

    if (updateURLAndRecent) {
      addRecentSearch(medicine.brand);
      const targetHash = `#medicine=${medicine.id}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, "", targetHash);
      }
    }

    el.guideSection.classList.add("hidden");
    el.resultsSection.classList.add("hidden");
    el.comparisonSection.classList.remove("hidden");

    const selectedUnit = getUnitPrice(medicine);
    const unitSingular = getUnitLabel(medicine.form, 1);

    // Report wrong price mailto link
    const subject = encodeURIComponent(`Wrong price report: ${medicine.brand} (ID #${medicine.id})`);
    const body = encodeURIComponent(
      `Medicine: ${medicine.brand} (${medicine.company})\nFormula: ${medicine.salt} ${medicine.strength} ${medicine.form}\nListed pack: ${medicine.packSize} units @ Rs. ${medicine.price}\n\nActual observed price in PKR: `
    );
    el.reportPriceLink.href = `mailto:${REPORT_EMAIL}?subject=${subject}&body=${body}`;

    renderSelectedCard(medicine);

    const allAlternatives = getAlternativesFor(medicine);
    if (isNewSelection) {
      el.companySelect.value = "all";
    }
    populateCompanyFilter(allAlternatives);

    const overallCheaper = allAlternatives
      .filter((a) => a.unitPrice < selectedUnit)
      .sort((a, b) => a.unitPrice - b.unitPrice);

    const bestOverallId = overallCheaper.length > 0 ? overallCheaper[0].id : null;

    if (overallCheaper.length > 0) {
      const maxSaveUnit = roundToTwo(selectedUnit - overallCheaper[0].unitPrice);
      const maxPct = selectedUnit > 0 ? Math.round((maxSaveUnit / selectedUnit) * 100) : 0;
      el.savingsBanner.classList.remove("hidden");
      el.savingsBanner.innerHTML = `
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline>
          <polyline points="17 6 23 6 23 12"></polyline>
        </svg>
        <span id="savings-headline"></span>
      `;
      const headlineEl = document.getElementById("savings-headline");
      animateValue(headlineEl, maxSaveUnit, (val) => {
        const pctNow = selectedUnit > 0 ? Math.round((val / selectedUnit) * 100) : maxPct;
        return lang === "ur"
          ? `Aap ${formatPKR(val)} (${pctNow}%) tak bachat kar sakte hain`
          : `You can save up to ${formatPKR(val)} (${pctNow}%)`;
      });
    } else {
      el.savingsBanner.classList.add("hidden");
      el.savingsBanner.innerHTML = "";
    }

    const companyFilter = el.companySelect.value;
    const filtered =
      companyFilter === "all"
        ? allAlternatives
        : allAlternatives.filter((a) => a.company === companyFilter);

    const sortMode = el.sortSelect.value;
    const cheaperList = sortAlternativesList(
      filtered.filter((a) => a.unitPrice < selectedUnit),
      sortMode,
      selectedUnit
    );
    const otherList = sortAlternativesList(
      filtered.filter((a) => a.unitPrice >= selectedUnit),
      sortMode,
      selectedUnit
    );

    el.cheaperGroup.classList.toggle("hidden", cheaperList.length === 0);
    el.cheaperCount.textContent = String(cheaperList.length);
    el.cheaperList.innerHTML = cheaperList
      .map((alt) => renderAlternativeCard(alt, selectedUnit, unitSingular, alt.id === bestOverallId))
      .join("");

    el.otherGroup.classList.toggle("hidden", otherList.length === 0);
    el.otherCount.textContent = String(otherList.length);
    el.otherList.innerHTML = otherList
      .map((alt) => renderAlternativeCard(alt, selectedUnit, unitSingular, false))
      .join("");

    if (cheaperList.length === 0 && otherList.length === 0) {
      el.noAltState.classList.remove("hidden");
      el.noAltState.innerHTML = `
        <strong>${escapeHTML(t("noAltTitle"))}</strong>
        <span>${escapeHTML(t("noAltDesc"))}</span>
      `;
    } else {
      el.noAltState.classList.add("hidden");
      el.noAltState.innerHTML = "";
    }
  }

  /* ---------------- Share & Copy Comparison ---------------- */

  async function handleShare() {
    if (!selectedMedicine) return;
    const shareUrl = `${window.location.origin}${window.location.pathname}#medicine=${selectedMedicine.id}`;
    const shareTitle = `${selectedMedicine.brand} (${selectedMedicine.salt}) — Medicine Alternative Finder`;
    const shareText = `Compare cheaper same-salt alternatives for ${selectedMedicine.brand} (${selectedMedicine.salt} ${selectedMedicine.strength} ${selectedMedicine.form}).`;

    if (navigator.share) {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast(t("toastCopiedLink"));
    } catch (_err) {
      showToast(shareUrl);
    }
  }

  async function handleCopyComparison() {
    if (!selectedMedicine) return;
    const unitSelected = getUnitPrice(selectedMedicine);
    const unitSingular = getUnitLabel(selectedMedicine.form, 1);
    const cheaper = getAlternativesFor(selectedMedicine)
      .filter((a) => a.unitPrice < unitSelected)
      .sort((a, b) => a.unitPrice - b.unitPrice)
      .slice(0, 5);

    const lines = [
      `*${selectedMedicine.brand}* (${selectedMedicine.company})`,
      `Salt: ${selectedMedicine.salt} ${selectedMedicine.strength} (${selectedMedicine.form})`,
      `Price: ${formatPackPKR(selectedMedicine.price)} (${formatPKR(unitSelected)}/${unitSingular})`,
      ""
    ];

    if (cheaper.length > 0) {
      lines.push("Cheaper same-salt options:");
      cheaper.forEach((alt, idx) => {
        const save = roundToTwo(unitSelected - alt.unitPrice);
        const pct = selectedUnitPct(unitSelected, save);
        lines.push(
          `${idx + 1}. ${alt.brand} (${alt.company}) — ${formatPKR(alt.unitPrice)}/${unitSingular} (Save ${formatPKR(save)} / ${pct}%)`
        );
      });
    } else {
      lines.push("No cheaper same-salt options found in sample list.");
    }

    lines.push("", "Note: Sample prices only. Confirm with your doctor or pharmacist.");

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      showToast(t("toastCopiedSummary"));
    } catch (_err) {
      showToast(t("toastCopiedSummary"));
    }
  }

  function selectedUnitPct(base, diff) {
    return base > 0 ? Math.round((diff / base) * 100) : 0;
  }

  /* ---------------- Voice Search ---------------- */

  function initVoiceSearch() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      el.voiceBtn.classList.add("hidden");
      return;
    }

    el.voiceBtn.classList.remove("hidden");
    let recognition = null;

    el.voiceBtn.addEventListener("click", () => {
      if (el.searchInput.disabled) return;
      try {
        recognition = new SpeechRecognition();
        recognition.lang = "en-PK";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        el.voiceBtn.classList.add("listening");
        recognition.start();

        recognition.onresult = (event) => {
          const transcript = event.results[0] && event.results[0][0] ? event.results[0][0].transcript : "";
          el.voiceBtn.classList.remove("listening");
          if (transcript) {
            el.searchInput.value = transcript;
            el.searchInput.focus();
            renderSearchResults(transcript, true);
          }
        };

        recognition.onerror = () => {
          el.voiceBtn.classList.remove("listening");
          showToast(t("voiceError"));
        };

        recognition.onend = () => {
          el.voiceBtn.classList.remove("listening");
        };
      } catch (_err) {
        el.voiceBtn.classList.remove("listening");
        showToast(t("voiceUnsupported"));
      }
    });
  }

  /* ---------------- Data Load & Routing ---------------- */

  function openFromHash() {
    const match = window.location.hash.match(/^#medicine=(\d+)$/);
    if (!match) return false;
    const targetId = Number(match[1]);
    const found = medicines.find((m) => m.id === targetId);
    if (found) {
      el.searchInput.value = found.brand;
      el.clearBtn.classList.remove("hidden");
      renderComparison(found, false);
      return true;
    }
    return false;
  }

  async function loadMedicines() {
    el.skeletonSection.classList.remove("hidden");
    el.errorBanner.classList.add("hidden");

    try {
      if (typeof window.Fuse === "undefined") {
        throw new Error("Search engine failed to load.");
      }

      const response = await fetch(DATA_URL);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error("Empty dataset.");
      }

      medicines = data;
      const indexed = medicines.map((m) => ({
        ...m,
        searchAliases: `${ROMAN_URDU_ALIASES[m.salt] || ""} ${FORM_ALIASES[m.form] || ""}`.trim()
      }));

      fuse = new window.Fuse(indexed, {
        keys: [
          { name: "brand", weight: 0.42 },
          { name: "salt", weight: 0.30 },
          { name: "searchAliases", weight: 0.14 },
          { name: "company", weight: 0.08 },
          { name: "strength", weight: 0.03 },
          { name: "form", weight: 0.03 }
        ],
        threshold: 0.36,
        ignoreLocation: true,
        minMatchCharLength: 2
      });

      el.skeletonSection.classList.add("hidden");
      el.searchInput.disabled = false;

      computeAndRenderStats();
      updateHeaderBadges();
      renderRecentChips();
      renderFavoritesDrawer();
      renderBasketDrawer();

      if (!openFromHash()) {
        showGuideView(false);
      }
    } catch (_err) {
      el.skeletonSection.classList.add("hidden");
      el.errorBanner.classList.remove("hidden");
      el.errorBanner.innerHTML = `
        <span>${escapeHTML(t("loadError"))}</span>
        <button id="retry-load-btn" class="secondary-btn" type="button">${escapeHTML(t("tryAgain"))}</button>
      `;
      const retryBtn = document.getElementById("retry-load-btn");
      if (retryBtn) {
        retryBtn.addEventListener("click", loadMedicines);
      }
    }
  }

  /* ---------------- Event Delegation ---------------- */

  function handleCardActionClick(event) {
    const openBtn = event.target.closest("[data-open-med]");
    if (openBtn) {
      const id = Number(openBtn.getAttribute("data-open-med"));
      const found = medicines.find((m) => m.id === id);
      if (found) {
        closeDrawers();
        renderComparison(found, true);
      }
      return;
    }

    const favBtn = event.target.closest("[data-toggle-fav]");
    if (favBtn) {
      toggleFavorite(Number(favBtn.getAttribute("data-toggle-fav")));
      return;
    }

    const addBtn = event.target.closest("[data-add-basket]");
    if (addBtn) {
      addToBasket(Number(addBtn.getAttribute("data-add-basket")));
      return;
    }

    const incBtn = event.target.closest("[data-basket-inc]");
    if (incBtn) {
      updateBasketPacks(Number(incBtn.getAttribute("data-basket-inc")), 1);
      return;
    }

    const decBtn = event.target.closest("[data-basket-dec]");
    if (decBtn) {
      updateBasketPacks(Number(decBtn.getAttribute("data-basket-dec")), -1);
      return;
    }

    const delBtn = event.target.closest("[data-basket-del]");
    if (delBtn) {
      removeFromBasket(Number(delBtn.getAttribute("data-basket-del")));
    }
  }

  function bindEvents() {
    el.themeToggle.addEventListener("click", toggleTheme);
    el.langToggle.addEventListener("click", toggleLanguage);

    el.homeLogoLink.addEventListener("click", (event) => {
      event.preventDefault();
      el.searchInput.value = "";
      el.clearBtn.classList.add("hidden");
      closeSuggestions();
      showGuideView(true);
    });

    el.searchInput.addEventListener("input", (event) => {
      const value = event.target.value;
      el.clearBtn.classList.toggle("hidden", value.trim().length === 0);
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        renderSearchResults(value, true);
      }, DEBOUNCE_MS);
    });

    el.searchInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveSuggestionHighlight(1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        moveSuggestionHighlight(-1);
      } else if (event.key === "Escape") {
        closeSuggestions();
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (activeSuggestionIndex >= 0 && currentSuggestions[activeSuggestionIndex]) {
          renderComparison(currentSuggestions[activeSuggestionIndex], true);
        } else {
          closeSuggestions();
          if (el.searchInput.value.trim()) {
            addRecentSearch(el.searchInput.value);
            renderSearchResults(el.searchInput.value, true);
          }
          el.searchInput.blur();
        }
      }
    });

    el.suggestionsListbox.addEventListener("click", (event) => {
      const opt = event.target.closest("[data-med-id]");
      if (!opt) return;
      const id = Number(opt.getAttribute("data-med-id"));
      const found = medicines.find((m) => m.id === id);
      if (found) {
        renderComparison(found, true);
      }
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".search-shell")) {
        closeSuggestions();
      }
    });

    el.clearBtn.addEventListener("click", () => {
      el.searchInput.value = "";
      el.clearBtn.classList.add("hidden");
      closeSuggestions();
      showGuideView(true);
      el.searchInput.focus();
    });

    el.popularChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        if (el.searchInput.disabled) return;
        const brand = chip.getAttribute("data-brand") || "";
        el.searchInput.value = brand;
        el.clearBtn.classList.remove("hidden");
        const exact = medicines.find((m) => m.brand.toLowerCase() === brand.toLowerCase());
        if (exact) {
          renderComparison(exact, true);
        } else {
          renderSearchResults(brand, true);
        }
      });
    });

    el.recentChips.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-recent]");
      if (!chip || el.searchInput.disabled) return;
      const term = chip.getAttribute("data-recent") || "";
      el.searchInput.value = term;
      el.clearBtn.classList.remove("hidden");
      const exact = medicines.find((m) => m.brand.toLowerCase() === term.toLowerCase());
      if (exact) {
        renderComparison(exact, true);
      } else {
        renderSearchResults(term, true);
      }
    });

    el.clearRecentBtn.addEventListener("click", () => {
      recentSearches = [];
      writeStorage(STORAGE_KEYS.recent, recentSearches);
      renderRecentChips();
    });

    el.resultsMoreBtn.addEventListener("click", () => {
      visibleResultsCount += RESULTS_PAGE_SIZE;
      renderSearchResults(currentQuery, false);
    });

    el.backBtn.addEventListener("click", () => {
      if (el.searchInput.value.trim()) {
        renderSearchResults(el.searchInput.value, false);
        history.replaceState(null, "", window.location.pathname + window.location.search);
      } else {
        showGuideView(true);
      }
    });

    el.sortSelect.addEventListener("change", () => {
      if (selectedMedicine) renderComparison(selectedMedicine, false);
    });

    el.companySelect.addEventListener("change", () => {
      if (selectedMedicine) renderComparison(selectedMedicine, false);
    });

    el.shareBtn.addEventListener("click", handleShare);
    el.copySummaryBtn.addEventListener("click", handleCopyComparison);

    el.openFavoritesBtn.addEventListener("click", () => openDrawer(el.favoritesDrawer));
    el.closeFavoritesBtn.addEventListener("click", closeDrawers);
    el.openBasketBtn.addEventListener("click", () => openDrawer(el.basketDrawer));
    el.closeBasketBtn.addEventListener("click", closeDrawers);
    el.drawerBackdrop.addEventListener("click", closeDrawers);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeDrawers();
      }
    });

    el.resultsList.addEventListener("click", handleCardActionClick);
    el.comparisonSection.addEventListener("click", handleCardActionClick);
    el.favoritesBody.addEventListener("click", handleCardActionClick);
    el.basketBody.addEventListener("click", handleCardActionClick);

    window.addEventListener("hashchange", () => {
      if (!openFromHash() && !el.searchInput.value.trim()) {
        showGuideView(false);
      }
    });
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {
          // Service worker registration failure should never block the app.
        });
      });
    }
  }

  function init() {
    initTheme();
    const savedLang = readStringStorage(STORAGE_KEYS.lang, "en");
    lang = savedLang === "ur" ? "ur" : "en";
    recentSearches = readStorage(STORAGE_KEYS.recent, []);
    favoriteIds = readStorage(STORAGE_KEYS.favorites, []);
    basketItems = readStorage(STORAGE_KEYS.basket, []);

    if (!Array.isArray(recentSearches)) recentSearches = [];
    if (!Array.isArray(favoriteIds)) favoriteIds = [];
    if (!Array.isArray(basketItems)) basketItems = [];

    applyLanguage();
    initVoiceSearch();
    bindEvents();
    registerServiceWorker();
    loadMedicines();
  }

  init();
})();
