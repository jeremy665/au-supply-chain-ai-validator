# au-supply-chain-ai-validator (MIT CLI & ES Module)

Zero-dependency Node.js 18+ CLI and ES module for deterministic **Australian Supply Chain, Freight, 3PL & Mining/METS AI ERP** validation: HVNL Chain of Responsibility (CoR) mass, dimension, ADG Dangerous Goods, VOC expiry, ATO Mod-89 carrier ABN, and manifest completeness checks; FIFO / regional offline dispatch safety-gate evaluation (`<200 dockets/month` honest `USE NATIVE TMS / WMS FIRST` verdict; unguarded offline toggle triggers `HIGH SAFETY / DISPATCH RISK`); deterministic freight rate-card and weighbridge variance checks; and 7-control CSV registers (SC-01 to SC-07).

- Interactive Browser Benchmark & 14 Dec 2026 54-Org AU Study: [theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/](https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/)
- Perth, WA & Pilbara Mining Services AI Consulting: [theaiconsultancy.com.au/ai-consulting-perth/](https://theaiconsultancy.com.au/ai-consulting-perth/)
- Melbourne & VIC 3PL and Manufacturing AI Consulting: [theaiconsultancy.com.au/ai-consulting-melbourne/](https://theaiconsultancy.com.au/ai-consulting-melbourne/)
- Australian Xero & ERP AI Integration Architecture: [theaiconsultancy.com.au/xero-erp-ai-integration-australia/](https://theaiconsultancy.com.au/xero-erp-ai-integration-australia/)
- Published by: [The AI Consultancy Australia](https://theaiconsultancy.com.au/)
- npm Package: [npmjs.com/package/au-supply-chain-ai-validator](https://www.npmjs.com/package/au-supply-chain-ai-validator)
- Live Browser Quick Checker (GitHub Pages): [jeremy665.github.io/au-supply-chain-ai-validator/](https://jeremy665.github.io/au-supply-chain-ai-validator/)

## 14 December 2026 Empirical Benchmark (54 Readable AU Organisations)

Across 54 unique readable Australian freight/3PL operators, mining and METS contractors, and ERP/WMS/mine-tech software vendors (73 URLs checked on 14 December 2026):

- **26% (14 / 54)** overall pitch AI or workflow automation: **72% (13 / 18)** of ERP/WMS/mine-tech software vendors versus **3% (1 / 36)** of readable operators (**0%** across 19 readable mining & METS contractors).
- **15% (8 / 54)** overall (**44%** of software, **0%** of operators) cite EDI, API, or accounting/ERP integration.
- **15% (8 / 54)** overall (**28%** of software, **8%** of operators) surface CoR, safety governance, reconciliation, or audit traceability.
- **31% (17 / 54)** cite remote Pilbara/regional operations, freight tracking, or proof of delivery (POD).
- Only **6% (3 / 54)** overall (CartonCloud, WiseTech Global, CargoWise) publish cybersecurity, Australian data residency, or ISO 27001 / SOC 2 posture publicly.

## CLI Usage

```bash
npx au-supply-chain-ai-validator --preset wa_mining_mets_pronto
npx au-supply-chain-ai-validator --preset east_coast_freight_3pl --spec > cor-guardrails.txt
npx au-supply-chain-ai-validator --preset wa_mining_mets_pronto --csv > cor-checklist.csv
npx au-supply-chain-ai-validator --check-cor --consignment-id CON-2026-041 --origin "Welshpool WA" --destination "Karratha WA" --consignor "Pilbara Industrial" --abn "51 824 753 556" --gross-kg 41200 --width-m 2.45 --height-m 4.2 --length-m 18.8 --voc-expiry 2027-06-30 --fatigue-confirmed
npx au-supply-chain-ai-validator --check-variance --rate-kg 0.42 --fuel-pct 14.5 --declared-kg 1200 --weighbridge-kg 1310 --invoiced 680
npx au-supply-chain-ai-validator --study --json
```
