'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'dk-korselsfradrag.language';
const stateStorageKey = 'dk-korselsfradrag.state';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let toastTimer = 0;
let undoHandler = null;

function showToast(message, undoFn = null, durationMs = 2600) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoHandler = typeof undoFn === 'function' ? undoFn : null;
  if (undoBtn) undoBtn.hidden = !undoHandler;
  toast.classList.toggle('has-action', Boolean(undoHandler));
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, undoHandler ? 4200 : durationMs);
}

function hideToast() {
  clearTimeout(toastTimer);
  undoHandler = null;
  if (undoBtn) undoBtn.hidden = true;
  if (!toast) return;
  toast.classList.remove('show', 'has-action');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

if (undoBtn) {
  undoBtn.onclick = () => {
    const fn = undoHandler;
    hideToast();
    if (fn) fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

let state = { ...DEFAULT_CONFIG };
try {
  const saved = localStorage.getItem(stateStorageKey);
  if (saved) state = normalizeConfig(JSON.parse(saved));
} catch {}

function persistState() {
  try { localStorage.setItem(stateStorageKey, JSON.stringify(state)); } catch {}
}

function formatKr(ore, lang) {
  const value = ore / 100;
  try {
    return new Intl.NumberFormat(lang === 'da' ? 'da-DK' : 'en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value) + ' kr.';
  } catch {
    return value.toFixed(2) + ' kr.';
  }
}

function formatNum(num, decimals, lang) {
  try {
    return new Intl.NumberFormat(lang === 'da' ? 'da-DK' : 'en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(num);
  } catch {
    return Number(num).toFixed(decimals);
  }
}

function render() {
  const lang = currentLang();
  const t = messages[lang];
  const res = calculateDeduction(state);

  const banner = el('lawReviewBanner');
  if (banner) banner.hidden = !isReviewOverdue(new Date());

  // Sync control states
  el('year2025Btn').setAttribute('aria-pressed', String(res.config.taxYear === '2025'));
  el('year2026Btn').setAttribute('aria-pressed', String(res.config.taxYear === '2026'));
  el('modeRoundtripBtn').setAttribute('aria-pressed', String(res.config.distanceMode === 'roundtrip'));
  el('modeOnewayBtn').setAttribute('aria-pressed', String(res.config.distanceMode === 'oneway'));
  el('yderkommuneBtn').setAttribute('aria-pressed', String(res.config.yderkommune));
  el('bridgeNoneBtn').setAttribute('aria-pressed', String(res.config.bridge === 'none'));
  el('bridgeStorebaeltBtn').setAttribute('aria-pressed', String(res.config.bridge === 'storebaelt'));
  el('bridgeOresundBtn').setAttribute('aria-pressed', String(res.config.bridge === 'oresund'));

  if (document.activeElement !== el('distanceInput')) {
    el('distanceInput').value = String(res.config.distanceKm);
  }
  if (document.activeElement !== el('workdaysInput')) {
    el('workdaysInput').value = String(res.config.workdays);
  }

  // Distance echo
  const oneWayStr = formatNum(res.oneWayKm, 1, lang);
  const roundStr = formatNum(res.roundTripKm, 1, lang);
  const dedStr = formatNum(res.deductibleKmPerDay, 1, lang);
  el('distanceEcho').textContent = lang === 'da'
    ? (res.qualifiesDistance
        ? `${oneWayStr} km hver vej = ${roundStr} km tur/retur · ${dedStr} km fradragsberettiget`
        : `${roundStr} km tur/retur (≤ 24 km bundgrænse: 0 kr. km-fradrag)`)
    : (res.qualifiesDistance
        ? `${oneWayStr} km each way = ${roundStr} km round-trip · ${dedStr} km deductible`
        : `${roundStr} km round-trip (≤ 24 km threshold: 0 kr. km deduction)`);

  // Hero & mobile summary
  const annualStr = formatKr(res.annualTotalOre, lang);
  const dailyStr = formatKr(res.dailyTotalOre, lang);
  const taxSaveStr = formatKr(res.estTaxValueOre, lang);

  el('heroOutput').textContent = annualStr;
  el('mobileHeroOutput').textContent = annualStr;

  const subText = lang === 'da'
    ? `Anslået skatteværdi (~26%): ~${taxSaveStr} · ${dailyStr}/dag × ${res.config.workdays} dage`
    : `Est. net tax saving (~26%): ~${taxSaveStr} · ${dailyStr}/day × ${res.config.workdays} days`;
  el('heroSub').textContent = subText;
  el('mobileHeroSub').textContent = `${dailyStr}/d × ${res.config.workdays}`;

  const pill = el('statusPill');
  if (!res.qualifiesDistance && res.config.bridge === 'none') {
    pill.textContent = lang === 'da' ? `${res.config.taxYear} · ≤ 24 km (0 kr.)` : `${res.config.taxYear} · ≤ 24 km (0 kr.)`;
    pill.classList.add('is-warn');
  } else {
    const areaTag = res.config.yderkommune
      ? (lang === 'da' ? 'Yderkommune' : 'Yderkommune')
      : 'Standard';
    pill.textContent = `${res.config.taxYear} · ${areaTag}`;
    pill.classList.remove('is-warn');
  }

  // Breakdown rows
  el('b0Km').textContent = formatNum(res.band0Km, 1, lang);
  el('b0Rate').textContent = formatNum(0, 2, lang);
  el('b0Daily').textContent = formatNum(0, 2, lang);
  el('b0Annual').textContent = formatNum(0, 2, lang);

  el('b1Km').textContent = formatNum(res.band1Km, 1, lang);
  el('b1Rate').textContent = formatNum(res.band1RateOre / 100, 2, lang);
  el('b1Daily').textContent = formatNum(res.dailyBand1Ore / 100, 2, lang);
  el('b1Annual').textContent = formatNum(res.annualBand1Ore / 100, 2, lang);

  el('b2Km').textContent = formatNum(res.band2Km, 1, lang);
  el('b2Rate').textContent = formatNum(res.band2RateOre / 100, 2, lang);
  el('b2Daily').textContent = formatNum(res.dailyBand2Ore / 100, 2, lang);
  el('b2Annual').textContent = formatNum(res.annualBand2Ore / 100, 2, lang);

  const hasBridge = res.config.bridge !== 'none';
  el('bridgeRow').hidden = !hasBridge;
  if (hasBridge) {
    const bridgeLabel = res.config.bridge === 'storebaelt' ? t.bridgeStorebaelt : t.bridgeOresund;
    el('bridgeRowName').textContent = bridgeLabel;
    el('bridgeRate').textContent = formatNum(BRIDGES[res.config.bridge].crossingOre * 2 / 100, 2, lang);
    el('bridgeDaily').textContent = formatNum(res.dailyBridgeOre / 100, 2, lang);
    el('bridgeAnnual').textContent = formatNum(res.annualBridgeOre / 100, 2, lang);
  }

  el('totalKmDay').textContent = formatNum(res.deductibleKmPerDay, 1, lang);
  el('totalDaily').textContent = formatNum(res.dailyTotalOre / 100, 2, lang);
  el('totalAnnual').textContent = formatNum(res.annualTotalOre / 100, 2, lang);

  const today = new Date().toISOString().slice(0, 10);
  el('printGenerated').textContent = `${t.printDateLabel}: ${today}`;
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  el('language').setAttribute('aria-label', t.language);
  el('help').setAttribute('aria-label', t.help);
  el('close').setAttribute('aria-label', t.close);
  el('distDown').setAttribute('aria-label', t.distDownAria);
  el('distUp').setAttribute('aria-label', t.distUpAria);
  el('distanceInput').setAttribute('aria-label', t.distInputAria);
  el('daysDown').setAttribute('aria-label', t.daysDownAria);
  el('daysUp').setAttribute('aria-label', t.daysUpAria);
  el('workdaysInput').setAttribute('aria-label', t.daysInputAria);

  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'dk-korselsfradrag', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

function updateState(patch) {
  state = normalizeConfig({ ...state, ...patch });
  persistState();
  render();
}

// Tabs for mobile (<960px)
function switchTab(targetId) {
  const isCalc = targetId === 'panelCalc';
  el('tabCalc').setAttribute('aria-selected', String(isCalc));
  el('tabSummary').setAttribute('aria-selected', String(!isCalc));
  el('panelCalc').classList.toggle('is-active', isCalc);
  el('panelSummary').classList.toggle('is-active', !isCalc);
}

el('tabCalc').onclick = () => switchTab('panelCalc');
el('tabSummary').onclick = () => switchTab('panelSummary');
el('viewBreakdownBtn').onclick = () => switchTab('panelSummary');

// Tax year & distance mode
el('year2025Btn').onclick = () => {
  const start = el('dateStart').value;
  const end = el('dateEnd').value;
  if (start === '2026-01-01' && end === '2026-12-31') {
    el('dateStart').value = '2025-01-01';
    el('dateEnd').value = '2025-12-31';
  }
  updateState({ taxYear: '2025' });
};
el('year2026Btn').onclick = () => {
  const start = el('dateStart').value;
  const end = el('dateEnd').value;
  if (start === '2025-01-01' && end === '2025-12-31') {
    el('dateStart').value = '2026-01-01';
    el('dateEnd').value = '2026-12-31';
  }
  updateState({ taxYear: '2026' });
};
el('modeRoundtripBtn').onclick = () => updateState({ distanceMode: 'roundtrip' });
el('modeOnewayBtn').onclick = () => updateState({ distanceMode: 'oneway' });

// Distance & Workdays steppers + inputs
el('distDown').onclick = () => updateState({ distanceKm: Math.max(0, state.distanceKm - 5) });
el('distUp').onclick = () => updateState({ distanceKm: Math.min(1000, state.distanceKm + 5) });
el('distanceInput').oninput = e => {
  const raw = e.target.value.trim();
  if (raw === '') return;
  updateState({ distanceKm: Number(raw) });
};
el('distanceInput').onchange = e => {
  const raw = e.target.value.trim();
  updateState({ distanceKm: raw === '' ? 0 : Number(raw) });
  e.target.value = String(state.distanceKm);
};
el('distanceInput').onblur = e => {
  if (e.target.value.trim() === '') updateState({ distanceKm: 0 });
  e.target.value = String(state.distanceKm);
};

el('daysDown').onclick = () => updateState({ workdays: Math.max(0, state.workdays - 10) });
el('daysUp').onclick = () => updateState({ workdays: Math.min(366, state.workdays + 10) });
el('workdaysInput').oninput = e => {
  const raw = e.target.value.trim();
  if (raw === '') return;
  updateState({ workdays: Number(raw) });
};
el('workdaysInput').onchange = e => {
  const raw = e.target.value.trim();
  updateState({ workdays: raw === '' ? 0 : Number(raw) });
  e.target.value = String(state.workdays);
};
el('workdaysInput').onblur = e => {
  if (e.target.value.trim() === '') updateState({ workdays: 0 });
  e.target.value = String(state.workdays);
};

for (const btn of document.querySelectorAll('[data-dist]')) {
  btn.onclick = () => updateState({ distanceKm: Number(btn.dataset.dist) });
}
for (const btn of document.querySelectorAll('[data-days]')) {
  btn.onclick = () => updateState({ workdays: Number(btn.dataset.days) });
}

// Exceptions & Bridges
el('yderkommuneBtn').onclick = () => updateState({ yderkommune: !state.yderkommune });
el('bridgeNoneBtn').onclick = () => updateState({ bridge: 'none' });
el('bridgeStorebaeltBtn').onclick = () => updateState({ bridge: 'storebaelt' });
el('bridgeOresundBtn').onclick = () => updateState({ bridge: 'oresund' });

el('applyDatesBtn').onclick = () => {
  const t = messages[currentLang()];
  const result = countWorkdaysUtc(el('dateStart').value, el('dateEnd').value, el('offDaysInput').value);
  if (!result.valid) {
    showToast(t.datesInvalid);
    return;
  }
  updateState({ workdays: result.netWorkdays });
  showToast(t.datesApplied);
};

// Load sample & Reset with Undo
el('loadSampleBtn').onclick = () => {
  const prev = { ...state };
  const t = messages[currentLang()];
  updateState({ ...DEFAULT_CONFIG });
  showToast(t.sampleLoaded, () => updateState(prev));
};

el('resetBtn').onclick = () => {
  const prev = { ...state };
  const t = messages[currentLang()];
  updateState({ distanceKm: 0, workdays: 0, yderkommune: false, bridge: 'none' });
  showToast(t.resetDone, () => {
    updateState(prev);
    showToast(t.restored);
  });
};

// Copy, CSV Export, Print
async function copyText(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

el('copySummaryBtn').onclick = async () => {
  const lang = currentLang();
  const t = messages[lang];
  const res = calculateDeduction(state);
  const bridgeName = res.config.bridge === 'storebaelt' ? t.bridgeStorebaelt
    : res.config.bridge === 'oresund' ? t.bridgeOresund : null;
  const unitLine = lang === 'da'
    ? `${formatNum(res.roundTripKm, 1, lang)} km/dag × ${res.config.workdays} dage (${formatKr(res.dailyTotalOre, lang)}/dag)`
    : `${formatNum(res.roundTripKm, 1, lang)} km/day × ${res.config.workdays} days (${formatKr(res.dailyTotalOre, lang)}/day)`;
  const summary = [
    `${t.appTitle} (${res.config.taxYear})`,
    `${t.colAnnual}: ${formatKr(res.annualTotalOre, lang)} (Rubrik 51)`,
    unitLine,
    res.config.yderkommune ? `Yderkommune: ${lang === 'da' ? 'Ja' : 'Yes'}` : null,
    bridgeName ? `${t.bridgeLabel}: ${bridgeName}` : null,
    t.disclaimerShort
  ].filter(Boolean).join('\n');
  const ok = await copyText(summary);
  showToast(ok ? t.summaryCopied : t.copyFailed);
};

el('exportCsvBtn').onclick = () => {
  const lang = currentLang();
  const t = messages[lang];
  const res = calculateDeduction(state);
  const csv = buildCsvReport(res, {
    colField: lang === 'da' ? 'Felt' : 'Field',
    colValue: lang === 'da' ? 'Værdi' : 'Value',
    taxYear: t.taxYearLabel,
    roundTripKm: t.modeRoundtrip,
    workdays: t.workdaysLabel,
    yderkommune: t.yderkommuneLabel,
    bridge: t.bridgeLabel,
    band0: t.band0Name,
    band1: t.band1Name,
    band2: t.band2Name,
    bridgeTotal: t.bandBridgeName,
    dailyTotal: t.colDaily,
    annualTotal: t.totalRowName,
    estTaxValue: lang === 'da' ? 'Anslået skatteværdi (~26%)' : 'Est. net tax saving (~26%)',
    source: t.regionHeading,
    yes: lang === 'da' ? 'Ja' : 'Yes',
    no: lang === 'da' ? 'Nej' : 'No'
  });
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `dk-korselsfradrag-${res.config.taxYear}.csv`);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t.csvExported);
};

el('printBtn').onclick = () => {
  if (typeof window.print === 'function') window.print();
};

// Language & Help dialog
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(summary);
    showToast(ok ? t.shareCopied : t.shareFailed);
  };
}

translate();
