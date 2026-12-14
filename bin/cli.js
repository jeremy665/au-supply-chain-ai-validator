#!/usr/bin/env node
import {
  AU_SUPPLY_SECTORS,
  AU_SUPPLY_STACKS,
  AU_SUPPLY_CONNECTIVITY,
  AU_SUPPLY_PRESETS,
  AU_SUPPLY_STUDY_DEC_2026,
  HVNL_STANDARD_LIMITS,
  getSupplyPresetById,
  validateAuAbnMod89,
  validateCorManifest,
  evaluateFreightRateVariance,
  evaluateAuSupplyChainMiningErp,
} from '../src/index.js';

const args = process.argv.slice(2);

function getFlag(name, fallback = undefined) {
  const idx = args.indexOf(`--${name}`);
  if (idx === -1) return fallback;
  const next = args[idx + 1];
  if (!next || next.startsWith('--')) return true;
  return next;
}

const hasFlag = (name) => args.includes(`--${name}`);

if (hasFlag('help') || hasFlag('h') || args.length === 0) {
  console.log(`au-supply-chain-ai-validator v1.0.0
Zero-dependency MIT CLI for Australian Freight, 3PL & Mining/METS AI ERP readiness,
HVNL Chain of Responsibility (CoR) mass/dimension/manifest & ADG Dangerous Goods
validation, FIFO offline dispatch safety gates, deterministic rate/weight variance
trapping, and the 14 December 2026 54-org Australian study.
Interactive browser version: https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/

Usage:
  au-supply-chain-ai-validator --preset wa_mining_mets_pronto
  au-supply-chain-ai-validator --preset east_coast_freight_3pl --spec > cor-guardrails.txt
  au-supply-chain-ai-validator --preset wa_mining_mets_pronto --csv > cor-checklist.csv
  au-supply-chain-ai-validator --check-cor --consignment-id CON-2026-041 --origin "Welshpool WA" --destination "Karratha WA" --consignor "Pilbara Industrial" --abn "51 824 753 556" --gross-kg 41200 --width-m 2.45 --height-m 4.2 --length-m 18.8 --voc-expiry 2027-06-30 --fatigue-confirmed
  au-supply-chain-ai-validator --check-variance --rate-kg 0.42 --fuel-pct 14.5 --declared-kg 1200 --weighbridge-kg 1310 --invoiced 680
  au-supply-chain-ai-validator --check-abn "51 824 753 556"
  au-supply-chain-ai-validator --study [--json]

Options:
  --preset <id>             ${AU_SUPPLY_PRESETS.map((p) => p.id).join(' | ')}
  --sector <id>             ${Object.keys(AU_SUPPLY_SECTORS).join(' | ')}
  --stack <id>              ${Object.keys(AU_SUPPLY_STACKS).join(' | ')}
  --connectivity <id>       ${Object.keys(AU_SUPPLY_CONNECTIVITY).join(' | ')}
  --dockets <n>             Monthly dockets/PODs/WOs (20-15000, default: 680)
  --exception-rate <pct>    Average exception rate % (1-50, default: 14)
  --hourly-rate <aud>       Ops/dispatch loaded AUD/hr (45-220, default: 98)
  --rate-math               Confirm deterministic rate/tonnage math control
  --offline-queue           Confirm offline-tolerant idempotent FIFO retry queue
  --safety-trace            Confirm verbatim source-clause & WHS/QA traceability
  --cor-gate                Confirm HVNL CoR / VOC / mass / DG validation gate
  --supervisor-signoff      Confirm human dispatch/maintenance supervisor sign-off
  --all-controls            Confirm all 5 operational guardrails
  --spec                    Print the full Supply Chain & METS AI Guardrail Spec (.txt)
  --csv                     Export the 7-control CoR, ERP & Docket Exception CSV
  --check-cor               Validate HVNL CoR mass, dimensions, VOC, DG & manifest (exit 0 pass / 2 block)
    --consignment-id <id>   Manifest / consignment note reference
    --origin <loc>          Origin depot or mine site
    --destination <loc>     Destination depot or mine site
    --consignor <name>      Consignor / shipper name
    --abn <abn>             Carrier 11-digit ABN (ATO Mod-89 validated)
    --vehicle-class <id>    ${Object.keys(HVNL_STANDARD_LIMITS).join(' | ')}
    --gross-kg <kg>         Declared gross mass in kg
    --limit-kg <kg>         Override legal GVM/GCM mass limit in kg
    --width-m <m>           Load width in metres (standard limit 2.5m)
    --height-m <m>          Load height in metres (standard limit 4.3m)
    --length-m <m>          Combination length in metres
    --oversize-permit <ref> NHVR / state oversize permit reference
    --voc-expiry <iso>      Driver VOC / site induction expiry YYYY-MM-DD
    --fatigue-confirmed     Confirm HVNL work-diary / fatigue check passed
    --dg                    Flag load as ADG Code Dangerous Goods
    --dg-class <class>      ADG Code class (1-9, e.g. 3, 5.1, 8)
    --un-number <un>        4-digit UN number (e.g. UN1202)
    --sds-attached          Confirm SDS / Emergency Procedure Guide attached
    --dg-placard            Confirm ADG vehicle placarding & segregation
    --as-of <iso>           Reference date YYYY-MM-DD (default: 2026-12-14)
  --check-variance          Validate freight rate-card, fuel levy & weighbridge variance (exit 0 pass / 2 quarantine)
    --rate-kg <aud>         Contracted AUD per kg ex-GST
    --min-charge <aud>      Minimum consignment charge ex-GST (default: 65)
    --fuel-pct <pct>        Contracted fuel surcharge % (default: 14.5)
    --declared-kg <kg>      Declared manifest weight kg
    --weighbridge-kg <kg>   Weighbridge actual weight kg
    --cubic-kg <kg>         Cubic volumetric weight kg
    --invoiced <aud>        Carrier invoiced subtotal ex-GST AUD
    --tolerance <pct>       Allowed variance tolerance % (default: 2.5)
  --check-abn <abn>         Validate an 11-digit Australian ABN via ATO Modulus-89
  --study                   Print the 14 Dec 2026 54-org AU Supply Chain & Mining study
  --json                    Output structured JSON
  --version                 Print version
  --help                    Show this help text
`);
  process.exit(0);
}

if (hasFlag('version') || hasFlag('v')) {
  console.log('1.0.0');
  process.exit(0);
}

const asJson = hasFlag('json');

if (hasFlag('check-abn')) {
  const res = validateAuAbnMod89(typeof getFlag('check-abn') === 'string' ? getFlag('check-abn') : '');
  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(res.valid ? `VALID ATO Mod-89 ABN: ${res.formatted}` : `INVALID ABN: ${res.reason}`);
  }
  process.exit(res.valid ? 0 : 1);
}

if (hasFlag('check-cor')) {
  const res = validateCorManifest({
    consignmentId: getFlag('consignment-id', ''),
    origin: getFlag('origin', ''),
    destination: getFlag('destination', ''),
    consignor: getFlag('consignor', ''),
    dispatchDate: typeof getFlag('dispatch-date') === 'string' ? getFlag('dispatch-date') : '2026-12-14',
    carrierAbn: getFlag('abn', ''),
    vehicleClass: typeof getFlag('vehicle-class') === 'string' ? getFlag('vehicle-class') : 'general_access_semi',
    grossMassKg: hasFlag('gross-kg') ? Number(getFlag('gross-kg')) : undefined,
    maxMassKg: hasFlag('limit-kg') ? Number(getFlag('limit-kg')) : undefined,
    widthM: hasFlag('width-m') ? Number(getFlag('width-m')) : 0,
    heightM: hasFlag('height-m') ? Number(getFlag('height-m')) : 0,
    lengthM: hasFlag('length-m') ? Number(getFlag('length-m')) : 0,
    oversizePermitRef: typeof getFlag('oversize-permit') === 'string' ? getFlag('oversize-permit') : '',
    driverVocExpiry: typeof getFlag('voc-expiry') === 'string' ? getFlag('voc-expiry') : '',
    fatigueLogConfirmed: hasFlag('fatigue-confirmed'),
    isDangerousGoods: hasFlag('dg'),
    dgClass: typeof getFlag('dg-class') === 'string' ? getFlag('dg-class') : '',
    unNumber: typeof getFlag('un-number') === 'string' ? getFlag('un-number') : '',
    sdsAttached: hasFlag('sds-attached'),
    dgPlacardConfirmed: hasFlag('dg-placard'),
    asOfDate: typeof getFlag('as-of') === 'string' ? getFlag('as-of') : '2026-12-14',
  });
  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`CoR Manifest Gate:   ${res.action} (passed: ${res.passed})`);
    console.log(`Vehicle Class:       ${res.vehicleLabel}`);
    console.log(`Mass Check:          ${res.massCheck.grossMassKg} kg / ${res.massCheck.maxMassKg} kg (${res.massCheck.utilizationPct}%)`);
    console.log(`Idempotency Hash:    ${res.idempotencyHash}`);
    if (res.blocks.length) {
      console.log('Blocking Grounds:');
      res.blocks.forEach((b, i) => console.log(`  ${i + 1}. ${b}`));
    }
    if (res.warnings.length) {
      console.log('Warnings:');
      res.warnings.forEach((w, i) => console.log(`  ${i + 1}. ${w}`));
    }
  }
  process.exit(res.passed ? 0 : 2);
}

if (hasFlag('check-variance')) {
  const res = evaluateFreightRateVariance({
    contractedRatePerKgAud: getFlag('rate-kg', 0.42),
    minimumChargeExGstAud: getFlag('min-charge', 65),
    fuelLevyPct: getFlag('fuel-pct', 14.5),
    declaredWeightKg: getFlag('declared-kg', 1200),
    weighbridgeWeightKg: getFlag('weighbridge-kg', getFlag('declared-kg', 1200)),
    cubicWeightKg: getFlag('cubic-kg', 0),
    invoicedExGstAud: getFlag('invoiced', 0),
    tolerancePct: getFlag('tolerance', 2.5),
  });
  if (asJson) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    console.log(`Action:              ${res.action}`);
    console.log(`Chargeable Weight:   ${res.chargeableWeightKg} kg`);
    console.log(`Expected (ex-GST):   A$${res.expectedExGstAud.toFixed(2)} | 10% AU GST: A$${res.gstAud.toFixed(2)} | Inc-GST: A$${res.expectedIncGstAud.toFixed(2)}`);
    console.log(`Invoiced (ex-GST):   A$${res.invoicedExGstAud.toFixed(2)} | Variance: A$${res.varianceAud.toFixed(2)} (${res.variancePct}%)`);
    if (res.reasons.length) {
      console.log('Quarantine Reasons:');
      res.reasons.forEach((r, i) => console.log(`  ${i + 1}. ${r}`));
    }
  }
  process.exit(res.quarantined ? 2 : 0);
}

if (hasFlag('study')) {
  if (asJson) {
    console.log(JSON.stringify(AU_SUPPLY_STUDY_DEC_2026, null, 2));
  } else {
    const s = AU_SUPPLY_STUDY_DEC_2026;
    const t = s.totals;
    console.log(`${s.studyTitle} (${s.checkedDate})`);
    console.log(`URLs Checked:          ${s.urlsChecked} (${s.readableSites} readable, ${s.excludedSites} excluded)`);
    console.log(`AI / Automation:       ${t.mentionsAiOrAutomation}/${s.readableSites} (${t.mentionsAiOrAutomationPct}%) | Software: 72% (13/18) vs Operators: 3% (1/36)`);
    console.log(`EDI / API / ERP Sync:  ${t.mentionsEdiApiErpIntegration}/${s.readableSites} (${t.mentionsEdiApiErpIntegrationPct}%)`);
    console.log(`CoR / Safety / Trace:  ${t.mentionsCorSafetyOrExceptionControls}/${s.readableSites} (${t.mentionsCorSafetyOrExceptionControlsPct}%)`);
    console.log(`Remote / Offline/POD:  ${t.mentionsRemoteOfflineOrTrackingPod}/${s.readableSites} (${t.mentionsRemoteOfflineOrTrackingPodPct}%)`);
    console.log(`AU Residency / Cyber:  ${t.mentionsAuResidencyPrivacyOrCyber}/${s.readableSites} (${t.mentionsAuResidencyPrivacyOrCyberPct}%)`);
    console.log('');
    console.log('Segments:');
    for (const seg of s.segments) {
      console.log(`  - ${seg.segment} (n=${seg.readable}/${seg.checked}): AI ${seg.mentionsAiOrAutomationPct}% | EDI/ERP ${seg.mentionsEdiApiErpIntegrationPct}% | CoR/Safety ${seg.mentionsCorSafetyOrExceptionControlsPct}% | Remote/POD ${seg.mentionsRemoteOfflineOrTrackingPodPct}% | Cyber ${seg.mentionsAuResidencyPrivacyOrCyberPct}%`);
    }
    console.log('');
    console.log(`Full interactive study: ${s.source}`);
  }
  process.exit(0);
}

const presetId = typeof getFlag('preset') === 'string' ? getFlag('preset') : null;
const preset = presetId ? getSupplyPresetById(presetId) : null;
const baseControls = preset ? { ...preset.controls } : {};
const allControls = hasFlag('all-controls');

const controls = {
  deterministicRateMath: allControls || hasFlag('rate-math') || Boolean(baseControls.deterministicRateMath),
  offlineIdempotentQueue: allControls || hasFlag('offline-queue') || Boolean(baseControls.offlineIdempotentQueue),
  sourceClauseSafetyTrace: allControls || hasFlag('safety-trace') || Boolean(baseControls.sourceClauseSafetyTrace),
  corVocDgGate: allControls || hasFlag('cor-gate') || Boolean(baseControls.corVocDgGate),
  humanSupervisorSignoff: allControls || hasFlag('supervisor-signoff') || Boolean(baseControls.humanSupervisorSignoff),
};

const result = evaluateAuSupplyChainMiningErp({
  sector: hasFlag('sector') ? String(getFlag('sector')) : (preset?.sector ?? 'mining_mets'),
  stack: hasFlag('stack') ? String(getFlag('stack')) : (preset?.stack ?? 'pronto_mex'),
  connectivity: hasFlag('connectivity') ? String(getFlag('connectivity')) : (preset?.connectivity ?? 'regional_intermittent_fifo'),
  monthlyDockets: hasFlag('dockets') ? Number(getFlag('dockets')) : (preset?.monthlyDockets ?? 680),
  exceptionRatePct: hasFlag('exception-rate') ? Number(getFlag('exception-rate')) : (preset?.exceptionRatePct ?? 14),
  hourlyOpsRateAud: hasFlag('hourly-rate') ? Number(getFlag('hourly-rate')) : (preset?.hourlyOpsRateAud ?? 98),
  controls,
});

if (hasFlag('spec')) {
  console.log(result.guardrailSpecTxt);
  process.exit(0);
}

if (hasFlag('csv')) {
  process.stdout.write(result.exceptionChecklistCsv);
  process.exit(0);
}

if (asJson) {
  console.log(JSON.stringify(result, null, 2));
} else {
  console.log(`Verdict:                    ${result.verdict} (severity: ${result.severity})`);
  console.log(`Sector:                     ${result.sector.label}`);
  console.log(`ERP / TMS / WMS Stack:      ${result.stack.label}`);
  console.log(`Connectivity:               ${result.connectivity.label}`);
  console.log(`Monthly Dockets:            ${result.monthlyDockets}/mo (${result.exceptionRatePct}% exceptions)`);
  console.log(`Ops Hours Recovered:        ${result.annualOpsHoursRecovered} hrs/yr (46 AU wks; A$${result.annualOpsCapacityValueAud.toLocaleString('en-AU')}/yr)`);
  console.log(`Uncaught Variance Exposure: A$${result.varianceExposureAud.toLocaleString('en-AU')}/yr across ${result.annualExceptionDockets} exception dockets`);
  console.log(`Offline / FIFO Resilience:  ${result.offlineResilienceVerdict}`);
  console.log(`Controls Confirmed:         ${result.passedControls}/${result.maxControls}`);
  console.log('');
  console.log(`Summary: ${result.summary}`);
  if (result.criticalGaps.length > 0) {
    console.log('');
    console.log('Open Risks To Close Before Cutover:');
    result.criticalGaps.forEach((g, idx) => console.log(`  ${idx + 1}. ${g}`));
  }
}

process.exit(result.severity === 'high' ? 2 : 0);
