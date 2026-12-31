# LAW-SPEC: Denmark 2026 Commuter Deduction (Kørselsfradrag / Befordringsfradrag) (`dk-korselsfradrag`)

## 1. Metadata & Effective Window
- **App Slug**: `dk-korselsfradrag`
- **Jurisdiction**: Denmark (DK — Skattestyrelsen)
- **Statute / Scheme**: Ligningsloven § 9 C — 2026 Befordringsfradrag (0–24 km DKK 0; 25–120 km DKK 2.28/km; >120 km DKK 1.14/km Standard or DKK 2.28/km Outer Municipality)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: DKK (kr); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Skattestyrelsen (Skat.dk) | Kørselsfradrag / Befordringsfradrag (2026 Satser: 2,28 kr/km & 1,14 kr/km) | https://skat.dk/borger/fradrag/koerselsfradrag/koerselsfradrag-befordringsfradrag |
| S2 | Retsinformation (Skatteministeriet) | Ligningsloven § 9 C (Befordringsfradrag, Yderkommuner & Brofradrag) | https://www.retsinformation.dk/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `dailyRoundTripKm` | number | `>= 0` | `60` | Total daily home-to-work-to-home distance in km (`<= 24` -> `DKK 0`). |
| `commuteDays` | integer | `0..365` | `216` | Actual days commuted (excludes WFH, sick, and vacation days). |
| `outerMunicipality` | boolean | `true` \| `false` | `false` | Residents of designated *yderkommuner* keep `DKK 2.28/km` above `120 km`. |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Band 1 (`0–24 km/day`)**: **`DKK 0.00 / km`**.
2. **Band 2 (`25–120 km/day`)**: **`DKK 2.28 / km`** (max `96 km/day`).
3. **Band 3 (`> 120 km/day`)**: **`DKK 1.14 / km`** standard; **`DKK 2.28 / km`** in outer municipalities (*yderkommuner*).
4. **Approximate Tax Value**: ~`26%` of deduction amount.

### 3.3 Exact Calculation Algorithm
```text
if dailyRoundTripKm <= 24:
  dailyDedDkk = 0
elif dailyRoundTripKm <= 120 or outerMunicipality:
  dailyDedDkk = round2((dailyRoundTripKm - 24) * 2.28)
else:
  dailyDedDkk = round2(96 * 2.28 + (dailyRoundTripKm - 120) * 1.14)
annualDedDkk = round2(dailyDedDkk * commuteDays)
estTaxSavingDkk = round2(annualDedDkk * 0.26)
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (24 km round-trip at threshold -> DKK 0)**: `dailyRoundTripKm=24, commuteDays=216, dailyDedDkk=0, annualDedDkk=0` (S1).
2. **Case 2 (60 km round-trip, 216 days -> DKK 82.08/day, DKK 17,729.28/yr, ~DKK 4,609.61 tax saving)**: `dailyRoundTripKm=60, commuteDays=216, outerMunicipality=false, dailyDedDkk=82.08, annualDedDkk=17729.28, estTaxSavingDkk=4609.61` (S1).
3. **Case 3 (120 km exact, 200 days -> DKK 218.88/day, DKK 43,776.00/yr)**: `dailyRoundTripKm=120, commuteDays=200, dailyDedDkk=218.88, annualDedDkk=43776` (S1).
4. **Case 4 (160 km standard municipality, 200 days -> DKK 264.48/day, DKK 52,896.00/yr)**: `dailyRoundTripKm=160, commuteDays=200, outerMunicipality=false, dailyDedDkk=264.48, annualDedDkk=52896` (S1, S2).
5. **Case 5 (160 km outer municipality, 200 days -> DKK 310.08/day, DKK 62,016.00/yr)**: `dailyRoundTripKm=160, commuteDays=200, outerMunicipality=true, dailyDedDkk=310.08, annualDedDkk=62016` (S1, S2).

## 5. Uncertainties & Open Questions
- Runtime discrepancy (`MISMATCH`, `HIGH`): `calc.js` defaults `taxYear` to `2025` (`2.23 / 1.12 kr/km`) and sets `TAX_YEARS['2026']` to erroneous inflated rates (`3.17 / 1.59 / 3.51 kr/km`) instead of official 2026 Skat.dk rates (`2.28 / 1.14 kr/km`), diverging on Cases 2–5.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Denmark 2026 Befordringsfradrag (2.28 kr/km 25-120 km, 1.14 kr/km >120 km standard, 2.28 kr/km outer municipalities) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T3-B8 DK | `implementation-bug` | MISMATCH (HIGH): calc.js defaults to 2025 and sets TAX_YEARS[2026] to erroneous 3.17/1.59/3.51 kr/km instead of official 2.28/1.14 kr/km (Cases 2-5 fail). | S1, S2 |
