'use strict';

// Denmark Skat commuter deduction (Kørselsfradrag / Befordringsfradrag, Rubrik 51).
// All monetary amounts computed in integer øre (1 DKK = 100 øre) to avoid floating-point drift.
// Distance represented in integer tenths of a km (1 km = 10 tenths).

const LAW_META = Object.freeze({
  region: 'DK',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2026-12-31',
  authority: 'Skattestyrelsen (SKAT)',
  officialUrl: 'https://skat.dk/borger/fradrag/koerselsfradrag/koerselsfradrag-befordringsfradrag'
});

const TAX_YEARS = Object.freeze({
  '2025': Object.freeze({
    year: '2025',
    thresholdKm: 24,
    band1CapKm: 120,
    band1Ore: 223,       // 2.23 kr./km (25–120 km)
    band2Ore: 112,       // 1.12 kr./km (>120 km)
    yderBand1Ore: 223,   // 2.23 kr./km (full rate)
    yderBand2Ore: 223    // 2.23 kr./km (full rate in yderkommuner / småøer)
  }),
  '2026': Object.freeze({
    year: '2026',
    thresholdKm: 24,
    band1CapKm: 120,
    band1Ore: 317,       // 3.17 kr./km (2026 enacted rate; original Skatterådet base was 2.28 kr./km)
    band2Ore: 159,       // 1.59 kr./km (original base 1.14 kr./km)
    yderBand1Ore: 351,   // 3.51 kr./km in qualifying yderkommuner / småøer
    yderBand2Ore: 351    // 3.51 kr./km in qualifying yderkommuner / småøer
  })
});

const BRIDGES = Object.freeze({
  none: Object.freeze({ id: 'none', crossingOre: 0 }),
  storebaelt: Object.freeze({ id: 'storebaelt', crossingOre: 11000 }), // 110 kr. per crossing (220 kr. round-trip)
  oresund: Object.freeze({ id: 'oresund', crossingOre: 5000 })        // 50 kr. per crossing (100 kr. round-trip)
});

const DEFAULT_CONFIG = Object.freeze({
  taxYear: '2025',
  distanceMode: 'roundtrip',
  distanceKm: 76,
  workdays: 216,
  yderkommune: false,
  bridge: 'none'
});

const EST_TAX_VALUE_BPS = 2600; // ~26% typical ligningsmæssig skatteværdi

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeConfig(input = {}) {
  const taxYear = Object.hasOwn(TAX_YEARS, String(input.taxYear)) ? String(input.taxYear) : DEFAULT_CONFIG.taxYear;
  const distanceMode = input.distanceMode === 'oneway' ? 'oneway' : 'roundtrip';
  const distanceKm = Math.round(clampNumber(input.distanceKm, 0, 1000, DEFAULT_CONFIG.distanceKm) * 10) / 10;
  const workdays = Math.round(clampNumber(input.workdays, 0, 366, DEFAULT_CONFIG.workdays));
  const yderkommune = Boolean(input.yderkommune);
  const bridge = Object.hasOwn(BRIDGES, input.bridge) ? input.bridge : 'none';
  return { taxYear, distanceMode, distanceKm, workdays, yderkommune, bridge };
}

function calculateDeduction(rawInput = {}) {
  const config = normalizeConfig(rawInput);
  const rates = TAX_YEARS[config.taxYear];
  const bridgeRule = BRIDGES[config.bridge];

  const inputTenths = Math.round(config.distanceKm * 10);
  const roundTripTenths = config.distanceMode === 'oneway' ? inputTenths * 2 : inputTenths;
  const roundTripKm = roundTripTenths / 10;
  const oneWayKm = roundTripTenths / 20;

  const thresholdTenths = rates.thresholdKm * 10; // 240 (24.0 km)
  const band1CapTenths = rates.band1CapKm * 10;   // 1200 (120.0 km)

  const band0Tenths = Math.min(roundTripTenths, thresholdTenths);
  const band1Tenths = roundTripTenths > thresholdTenths
    ? Math.min(roundTripTenths, band1CapTenths) - thresholdTenths
    : 0;
  const band2Tenths = roundTripTenths > band1CapTenths
    ? roundTripTenths - band1CapTenths
    : 0;

  const band1RateOre = config.yderkommune ? rates.yderBand1Ore : rates.band1Ore;
  const band2RateOre = config.yderkommune ? rates.yderBand2Ore : rates.band2Ore;

  const dailyBand1Ore = Math.round((band1Tenths * band1RateOre) / 10);
  const dailyBand2Ore = Math.round((band2Tenths * band2RateOre) / 10);
  const dailyKmOre = dailyBand1Ore + dailyBand2Ore;
  const dailyBridgeOre = roundTripTenths > 0 ? bridgeRule.crossingOre * 2 : 0;
  const dailyTotalOre = dailyKmOre + dailyBridgeOre;

  const annualBand1Ore = dailyBand1Ore * config.workdays;
  const annualBand2Ore = dailyBand2Ore * config.workdays;
  const annualKmOre = annualBand1Ore + annualBand2Ore;
  const annualBridgeOre = dailyBridgeOre * config.workdays;
  const annualTotalOre = annualBand1Ore + annualBand2Ore + annualBridgeOre;

  const estTaxValueOre = Math.round((annualTotalOre * EST_TAX_VALUE_BPS) / 10000);
  const qualifiesDistance = roundTripTenths > thresholdTenths;

  return {
    config,
    rates,
    roundTripKm,
    oneWayKm,
    qualifiesDistance,
    deductibleKmPerDay: (band1Tenths + band2Tenths) / 10,
    band0Km: band0Tenths / 10,
    band1Km: band1Tenths / 10,
    band2Km: band2Tenths / 10,
    band1RateOre,
    band2RateOre,
    dailyBand1Ore,
    dailyBand2Ore,
    dailyKmOre,
    dailyBridgeOre,
    dailyTotalOre,
    annualBand1Ore,
    annualBand2Ore,
    annualKmOre,
    annualBridgeOre,
    annualTotalOre,
    estTaxValueOre
  };
}

function parseUtcDate(str) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || '').trim());
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const ms = Date.UTC(y, mo, d);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== mo || check.getUTCDate() !== d) return null;
  return ms;
}

// DST-safe weekday count using Date.UTC(). Returns { valid, weekdays, netWorkdays }.
function countWorkdaysUtc(startStr, endStr, offDaysInput = 0) {
  const startMs = parseUtcDate(startStr);
  const endMs = parseUtcDate(endStr);
  if (startMs === null || endMs === null || endMs < startMs) {
    return { valid: false, weekdays: 0, netWorkdays: 0 };
  }
  const dayMs = 86_400_000;
  let weekdays = 0;
  for (let ms = startMs; ms <= endMs; ms += dayMs) {
    const dow = new Date(ms).getUTCDay();
    if (dow >= 1 && dow <= 5) weekdays++;
  }
  const offDays = Math.round(clampNumber(offDaysInput, 0, 366, 0));
  return {
    valid: true,
    weekdays,
    netWorkdays: Math.max(0, weekdays - offDays)
  };
}

function isReviewOverdue(nowInput = new Date()) {
  const dueMs = parseUtcDate(LAW_META.reviewDue);
  if (dueMs === null) return false;
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput);
  if (Number.isNaN(now.getTime())) return false;
  const todayUtcMs = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return todayUtcMs > dueMs;
}

function escapeCsvCell(value) {
  const raw = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(raw) ? "'" + raw : raw;
  return '"' + safe.replaceAll('"', '""') + '"';
}

function buildCsvReport(res, labels) {
  const fmtKr = ore => (ore / 100).toFixed(2);
  const rows = [
    [labels.colField, labels.colValue],
    [labels.taxYear, res.config.taxYear],
    [labels.roundTripKm, res.roundTripKm.toFixed(1)],
    [labels.workdays, String(res.config.workdays)],
    [labels.yderkommune, res.config.yderkommune ? labels.yes : labels.no],
    [labels.bridge, res.config.bridge],
    [labels.band0, `${res.band0Km.toFixed(1)} km`],
    [labels.band1, `${res.band1Km.toFixed(1)} km × ${fmtKr(res.band1RateOre)} DKK = ${fmtKr(res.annualBand1Ore)} DKK`],
    [labels.band2, `${res.band2Km.toFixed(1)} km × ${fmtKr(res.band2RateOre)} DKK = ${fmtKr(res.annualBand2Ore)} DKK`],
    [labels.bridgeTotal, `${fmtKr(res.annualBridgeOre)} DKK`],
    [labels.dailyTotal, `${fmtKr(res.dailyTotalOre)} DKK`],
    [labels.annualTotal, `${fmtKr(res.annualTotalOre)} DKK`],
    [labels.estTaxValue, `${fmtKr(res.estTaxValueOre)} DKK`],
    [labels.source, `${LAW_META.authority} (${LAW_META.officialUrl})`]
  ];
  return '\uFEFF' + rows.map(r => r.map(escapeCsvCell).join(',')).join('\r\n') + '\r\n';
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    TAX_YEARS,
    BRIDGES,
    DEFAULT_CONFIG,
    EST_TAX_VALUE_BPS,
    clampNumber,
    normalizeConfig,
    calculateDeduction,
    parseUtcDate,
    countWorkdaysUtc,
    isReviewOverdue,
    escapeCsvCell,
    buildCsvReport
  };
}
