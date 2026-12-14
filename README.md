# au-supply-chain-ai-validator

Zero-dependency MIT CLI and Node.js ES module for deterministic **Australian Supply Chain, Freight, 3PL & Mining/METS AI ERP** validation: **HVNL Chain of Responsibility (CoR)** mass, dimension, ADG Dangerous Goods, VOC expiry, ATO Modulus-89 carrier ABN, and manifest completeness checks; **SHA-256 docket idempotency hashing** for intermittent regional and Pilbara FIFO links; **FIFO / remote offline dispatch safety-gate** and 46-week ops-hours modelling (with an honest `<200 dockets/month` native TMS/WMS check); deterministic freight rate-card, fuel surcharge, and weighbridge variance trapping; 7-control CSV registers (SC-01 to SC-07); and the **14 December 2026 54-organisation Australian Supply Chain & Mining AI benchmark**.

Built to accompany the interactive browser benchmark and full 54-org Australian study at [theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/](https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/).

## Why this exists

Transport controllers across Melbourne, Sydney, Brisbane, and Adelaide, alongside WA and QLD mining services and METS contractors supporting Pilbara, Goldfields, and Bowen Basin sites, face high operational and statutory exposure when unstructured consignment notes, weighbridge dockets, or principal maintenance work orders hit ERP software unvalidated. One misread cubic weight, an unverified Dangerous Goods UN number, or a duplicated ticket after a regional mobile link dropout creates immediate commercial and Chain of Responsibility risk.

In our **14 December 2026 body-only static-HTML scan of 73 Australian freight, 3PL, and transport operators, mining and METS contractors, and ERP, WMS, and mine-tech software vendors** (54 readable public homepages, 19 excluded for WAF blocks or thin JS shells under 150 body words):

- **26% (14 / 54)** overall pitch AI or workflow automation: **72% (13 / 18)** of ERP, WMS, and mine-tech software vendors versus only **3% (1 / 36)** of readable operators (**6%** of freight/3PL operators, **0%** of readable mining & METS contractors).
- **15% (8 / 54)** overall (**44% of software**, **0% of operators**) cite EDI, API, or accounting/ERP integration publicly.
- **15% (8 / 54)** overall (**28% of software**, **8% of operators**) surface Chain of Responsibility (CoR), safety governance, reconciliation, or audit traceability.
- **31% (17 / 54)** highlight remote regional/Pilbara operations, freight tracking, or proof-of-delivery (POD) visibility.
- Only **6% (3 / 54)** overall (**17% of software**: CartonCloud, WiseTech Global, CargoWise; **0% of operators**) publish cybersecurity, Australian data residency, or ISO 27001 / SOC 2 posture on their landing page.

## Quick start (npx / CLI)

```bash
# 1. Benchmark a WA Mining & METS contractor running Pronto Xi / MEX on Pilbara FIFO links
npx au-supply-chain-ai-validator --preset wa_mining_mets_pronto

# 2. Export the full Supply Chain & METS AI Guardrail Specification (.txt)
npx au-supply-chain-ai-validator --preset east_coast_freight_3pl --spec > cor-guardrails.txt

# 3. Export the 7-control CoR, ERP & Docket Exception Checklist CSV (SC-01 to SC-07)
npx au-supply-chain-ai-validator --preset wa_mining_mets_pronto --csv > cor-checklist.csv

# 4. Run a deterministic HVNL CoR mass, dimension, VOC, ABN & manifest gate (exit 2 on block)
npx au-supply-chain-ai-validator --check-cor \
  --consignment-id CON-2026-041 \
  --origin "Welshpool WA" \
  --destination "Karratha WA" \
  --consignor "Pilbara Industrial Supplies" \
  --abn "51 824 753 556" \
  --gross-kg 41200 --width-m 2.45 --height-m 4.2 --length-m 18.8 \
  --voc-expiry 2027-06-30 --fatigue-confirmed

# 5. Trap freight rate-card, fuel surcharge & weighbridge variance deterministically (exit 2 on quarantine)
npx au-supply-chain-ai-validator --check-variance \
  --rate-kg 0.42 --fuel-pct 14.5 --declared-kg 1200 --weighbridge-kg 1310 --invoiced 680

# 6. Print the embedded 14 December 2026 54-org Australian Supply Chain & Mining study
npx au-supply-chain-ai-validator --study --json
```

## ES Module API

```js
import {
  evaluateAuSupplyChainMiningErp,
  validateCorManifest,
  evaluateFreightRateVariance,
  computeDocketIdempotencyHash,
  validateAuAbnMod89,
  AU_SUPPLY_STUDY_DEC_2026,
} from 'au-supply-chain-ai-validator';

// 1. FIFO / offline dispatch safety gate (<200/mo -> USE NATIVE TMS / WMS FIRST)
const readiness = evaluateAuSupplyChainMiningErp({
  sector: 'mining_mets',
  stack: 'pronto_mex',
  connectivity: 'regional_intermittent_fifo',
  monthlyDockets: 680,
  exceptionRatePct: 14,
  hourlyOpsRateAud: 98,
  controls: {
    deterministicRateMath: true,
    offlineIdempotentQueue: false, // triggers HIGH SAFETY / DISPATCH RISK on FIFO links
    sourceClauseSafetyTrace: true,
    corVocDgGate: true,
    humanSupervisorSignoff: true,
  },
});
console.log(readiness.verdict); // 'HIGH SAFETY / DISPATCH RISK'

// 2. HVNL CoR mass, dimension, ADG Dangerous Goods & manifest completeness gate
const cor = validateCorManifest({
  consignmentId: 'CON-2026-041',
  origin: 'Welshpool WA',
  destination: 'Karratha WA',
  consignor: 'Pilbara Industrial Supplies',
  carrierAbn: '51 824 753 556',
  vehicleClass: 'general_access_semi',
  grossMassKg: 41200,
  widthM: 2.45,
  heightM: 4.2,
  lengthM: 18.8,
  driverVocExpiry: '2027-06-30',
  fatigueLogConfirmed: true,
  isDangerousGoods: true,
  dgClass: '3',
  unNumber: 'UN1202',
  sdsAttached: true,
  dgPlacardConfirmed: true,
});
console.log(cor.action, cor.idempotencyHash);

// 3. Deterministic freight rate-card & weighbridge variance trapper
const rateCheck = evaluateFreightRateVariance({
  contractedRatePerKgAud: 0.42,
  fuelLevyPct: 14.5,
  declaredWeightKg: 1200,
  weighbridgeWeightKg: 1200,
  invoicedExGstAud: 650,
  tolerancePct: 2.5,
});
console.log(rateCheck.action); // 'QUARANTINE_RATE_WEIGHT_EXCEPTION'
```

## December 2026 Australian supply chain & mining benchmark (54 readable sites)

| AU Operating Segment | Readable (Checked) | AI / Auto | EDI / API / ERP | CoR / Safety / Trace | Remote / POD | AU Residency / Cyber |
| --- | --- | --- | --- | --- | --- | --- |
| **AU Freight, 3PL & Transport** | 17 (23) | 6% (1) | 0% (0) | 6% (1) | 35% (6) | 0% (0) |
| **AU Mining & METS Contractors** | 19 (28) | 0% (0) | 0% (0) | 11% (2) | 26% (5) | 0% (0) |
| **AU ERP, WMS & Mine-Tech Software** | 18 (22) | 72% (13) | 44% (8) | 28% (5) | 33% (6) | 17% (3) |
| **Combined Sample (14 Dec 2026, 73 checked)** | **54 (73)** | **26% (14)** | **15% (8)** | **15% (8)** | **31% (17)** | **6% (3)** |

*Observational body-only static-HTML homepage snapshot (14 December 2026); absence of wording on a landing page never alleges an operational, safety, or security deficiency. Operational engineering helper only, not formal legal, HVNL Chain of Responsibility, or WHS advice.*

## Engineering guardrails modelled

- **Honest `<200 dockets/month` threshold:** Below 200 monthly dockets/PODs, the engine returns `USE NATIVE TMS / WMS FIRST` rather than over-engineering custom AI middleware.
- **FIFO / regional offline toggle:** Selecting `regional_intermittent_fifo` connectivity without `offlineIdempotentQueue` automatically forces `HIGH SAFETY / DISPATCH RISK` (CLI exit code `2`) to prevent dropped weighbridge tickets or duplicate ERP postings during link outages.
- **Deterministic rate, weight & CoR math:** Language models parse messy PDFs and scans into typed JSON; all HVNL mass/dimension limits, ADG Dangerous Goods fields, freight zone rates, fuel surcharges, 10% AU GST, and SHA-256 docket idempotency hashes run strictly in deterministic code.

## Links and resources

- Interactive Browser Benchmark & 14 Dec 2026 54-Org AU Supply Chain & Mining Study: [theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/](https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/)
- Perth, WA & Pilbara Resources AI Consulting: [theaiconsultancy.com.au/ai-consulting-perth/](https://theaiconsultancy.com.au/ai-consulting-perth/)
- Melbourne & VIC Manufacturing and 3PL AI Consulting: [theaiconsultancy.com.au/ai-consulting-melbourne/](https://theaiconsultancy.com.au/ai-consulting-melbourne/)
- Adelaide & SA Engineering, Defence Supply & Agribusiness AI Consulting: [theaiconsultancy.com.au/ai-consulting-adelaide/](https://theaiconsultancy.com.au/ai-consulting-adelaide/)
- Australian Xero & ERP AI Integration Guide: [theaiconsultancy.com.au/xero-erp-ai-integration-australia/](https://theaiconsultancy.com.au/xero-erp-ai-integration-australia/)
- Documentation & Live Browser Checker (GitHub Pages): [jeremy665.github.io/au-supply-chain-ai-validator/](https://jeremy665.github.io/au-supply-chain-ai-validator/)
- Published by: [The AI Consultancy Australia](https://theaiconsultancy.com.au/)

## License

MIT
