'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "dk-korselsfradrag",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "B",
    "D"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "DK",
    "jurisdiction": "Denmark (Skattestyrelsen / Skat.dk)",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-15",
    "authority": "Skattestyrelsen (Skat.dk) — Ligningsloven § 9 C",
    "officialUrl": "https://skat.dk/borger/fradrag/koerselsfradrag/koerselsfradrag-befordringsfradrag",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/Copenhagen",
    "sources": [
      "Skattestyrelsen (Skat.dk) — Kørselsfradrag / Befordringsfradrag 2026: 0–24 km = 0 kr./km; 25–120 km = 2,28 kr./km; >120 km = 1,14 kr./km (standard) or 2,28 kr./km (yderkommuner / småøer).",
      "Retsinformation (Skatteministeriet) — Ligningsloven § 9 C: Brofradrag (Storebælt 110 kr./tur = 220 kr./dag; Øresund 50 kr./tur = 100 kr./dag, bil/MC) & ~26% ligningsmæssig skatteværdi."
    ],
    "exclusions": [
      "Does not include public-transport bridge rates (Storebælt 15 kr./crossing, Øresund 8 kr./crossing) or low-income extra commuter deduction (ekstra kørselsfradrag).",
      "Only days physically commuted qualify; remote work (WFH), sick days, and holidays must be excluded from commuteDays."
    ],
    "assumptions": [
      "All DKK amounts are computed in exact integer øre (1 DKK = 100 øre) and rounded half-up to 2 decimal places.",
      "Approximate tax saving uses the standard ~26% ligningsmæssig skatteværdi; actual tax value varies slightly by municipality."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "dk-korselsfradrag-2026",
      "from": "2026-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "dk2026"
    }
  ],
  "format": {
    "currency": "DKK",
    "moneyDigits": 2,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "dailyRoundTripKm",
      "type": "decimal",
      "scale": 2,
      "min": "0",
      "max": "100000",
      "default": "60.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "commuteDays",
      "type": "integer",
      "min": "0",
      "max": "365",
      "default": "216",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "municipalityType",
      "type": "enum",
      "options": [
        "standard",
        "outer"
      ],
      "default": "standard",
      "privacy": "private",
      "required": true
    },
    {
      "id": "bridgeCrossing",
      "type": "enum",
      "options": [
        "none",
        "storebaelt",
        "oresund"
      ],
      "default": "none",
      "privacy": "private",
      "required": true
    }
  ],
  "params": {
    "dk2026": {
      "zero": "0",
      "hundred": "100",
      "thresholdKm100": "2400",
      "band1CapKm100": "12000",
      "band1RateOre": "228",
      "band2RateStandardOre": "114",
      "band2RateOuterOre": "228",
      "taxValuePct": "26",
      "validMunicipalityTable": {
        "standard": "1",
        "outer": "1"
      },
      "isOuterTable": {
        "standard": "0",
        "outer": "1"
      },
      "validBridgeTable": {
        "none": "1",
        "storebaelt": "1",
        "oresund": "1"
      },
      "bridgeDailyOreTable": {
        "none": "0",
        "storebaelt": "22000",
        "oresund": "10000"
      }
    }
  },
  "nodes": [
    {
      "id": "guardKm",
      "op": "round.clamp",
      "args": [
        "$in.dailyRoundTripKm"
      ],
      "hardMin": "0",
      "hardMax": "100000",
      "errorField": "dailyRoundTripKm"
    },
    {
      "id": "guardDays",
      "op": "round.clamp",
      "args": [
        "$in.commuteDays"
      ],
      "hardMin": "0",
      "hardMax": "365",
      "errorField": "commuteDays"
    },
    {
      "id": "muniValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validMunicipalityTable",
        "$in.municipalityType"
      ]
    },
    {
      "id": "guardMuni",
      "op": "round.clamp",
      "args": [
        "$n.muniValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "municipalityType"
    },
    {
      "id": "bridgeValidRaw",
      "op": "lookup.exact",
      "args": [
        "$p.validBridgeTable",
        "$in.bridgeCrossing"
      ]
    },
    {
      "id": "guardBridge",
      "op": "round.clamp",
      "args": [
        "$n.bridgeValidRaw"
      ],
      "hardMin": "1",
      "hardMax": "1",
      "errorField": "bridgeCrossing"
    },
    {
      "id": "isOuterNum",
      "op": "lookup.exact",
      "args": [
        "$p.isOuterTable",
        "$in.municipalityType"
      ],
      "requires": [
        "$n.guardMuni"
      ]
    },
    {
      "id": "isOuter",
      "op": "logic.eq",
      "args": [
        "$n.isOuterNum",
        "1"
      ]
    },
    {
      "id": "hasDistance",
      "op": "logic.gt",
      "args": [
        "$n.guardKm",
        "$p.zero"
      ]
    },
    {
      "id": "qualifiesDistance",
      "op": "logic.gt",
      "args": [
        "$n.guardKm",
        "$p.thresholdKm100"
      ]
    },
    {
      "id": "band1CappedKm100",
      "op": "math.min",
      "args": [
        "$n.guardKm",
        "$p.band1CapKm100"
      ]
    },
    {
      "id": "band1DiffKm100",
      "op": "math.sub",
      "args": [
        "$n.band1CappedKm100",
        "$p.thresholdKm100"
      ]
    },
    {
      "id": "band1Km100",
      "op": "math.max",
      "args": [
        "$n.band1DiffKm100",
        "$p.zero"
      ]
    },
    {
      "id": "band2DiffKm100",
      "op": "math.sub",
      "args": [
        "$n.guardKm",
        "$p.band1CapKm100"
      ]
    },
    {
      "id": "band2Km100",
      "op": "math.max",
      "args": [
        "$n.band2DiffKm100",
        "$p.zero"
      ]
    },
    {
      "id": "deductibleKm100",
      "op": "math.add",
      "args": [
        "$n.band1Km100",
        "$n.band2Km100"
      ]
    },
    {
      "id": "band2RateOre",
      "op": "logic.if",
      "args": [
        "$n.isOuter",
        "$p.band2RateOuterOre",
        "$p.band2RateStandardOre"
      ]
    },
    {
      "id": "dailyBand1Dkk",
      "op": "math.mulDivRound",
      "args": [
        "$n.band1Km100",
        "$p.band1RateOre",
        "$p.hundred",
        "HALF_UP"
      ]
    },
    {
      "id": "dailyBand2Dkk",
      "op": "math.mulDivRound",
      "args": [
        "$n.band2Km100",
        "$n.band2RateOre",
        "$p.hundred",
        "HALF_UP"
      ]
    },
    {
      "id": "dailyKmDedDkk",
      "op": "math.add",
      "args": [
        "$n.dailyBand1Dkk",
        "$n.dailyBand2Dkk"
      ]
    },
    {
      "id": "bridgeRateDailyOre",
      "op": "lookup.exact",
      "args": [
        "$p.bridgeDailyOreTable",
        "$in.bridgeCrossing"
      ],
      "requires": [
        "$n.guardBridge"
      ]
    },
    {
      "id": "dailyBridgeRaw",
      "op": "logic.if",
      "args": [
        "$n.hasDistance",
        "$n.bridgeRateDailyOre",
        "$p.zero"
      ]
    },
    {
      "id": "dailyBridgeDkk",
      "op": "math.add",
      "args": [
        "$n.dailyBridgeRaw",
        "$p.zero"
      ]
    },
    {
      "id": "dailyDedDkk",
      "op": "math.add",
      "args": [
        "$n.dailyKmDedDkk",
        "$n.dailyBridgeDkk"
      ]
    },
    {
      "id": "annualKmDedDkk",
      "op": "math.mul",
      "args": [
        "$n.dailyKmDedDkk",
        "$n.guardDays"
      ]
    },
    {
      "id": "annualBridgeDkk",
      "op": "math.mul",
      "args": [
        "$n.dailyBridgeDkk",
        "$n.guardDays"
      ]
    },
    {
      "id": "annualDedDkk",
      "op": "math.mul",
      "args": [
        "$n.dailyDedDkk",
        "$n.guardDays"
      ]
    },
    {
      "id": "estTaxSavingDkk",
      "op": "math.mulDivRound",
      "args": [
        "$n.annualDedDkk",
        "$p.taxValuePct",
        "$p.hundred",
        "HALF_UP"
      ]
    }
  ],
  "outputs": [
    {
      "id": "annualDedDkk",
      "ref": "$n.annualDedDkk",
      "type": "money",
      "primary": true
    },
    {
      "id": "dailyDedDkk",
      "ref": "$n.dailyDedDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "estTaxSavingDkk",
      "ref": "$n.estTaxSavingDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "dailyKmDedDkk",
      "ref": "$n.dailyKmDedDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "dailyBridgeDkk",
      "ref": "$n.dailyBridgeDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualKmDedDkk",
      "ref": "$n.annualKmDedDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "annualBridgeDkk",
      "ref": "$n.annualBridgeDkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "dailyBand1Dkk",
      "ref": "$n.dailyBand1Dkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "dailyBand2Dkk",
      "ref": "$n.dailyBand2Dkk",
      "type": "money",
      "primary": false
    },
    {
      "id": "band1Km100",
      "ref": "$n.band1Km100",
      "type": "integer",
      "primary": false
    },
    {
      "id": "band2Km100",
      "ref": "$n.band2Km100",
      "type": "integer",
      "primary": false
    },
    {
      "id": "deductibleKm100",
      "ref": "$n.deductibleKm100",
      "type": "integer",
      "primary": false
    },
    {
      "id": "qualifiesDistance",
      "ref": "$n.qualifiesDistance",
      "type": "boolean",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "advanced"
      },
      {
        "type": "kpi"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ]
  },
  "oracles": {
    "file": "tools/oracles/index.json"
  },
  "acceptance": {
    "desktopMaxWidth": 1280,
    "mobileMinWidth": 360,
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ]
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
