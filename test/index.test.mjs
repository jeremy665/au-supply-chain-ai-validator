import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import {
  AU_SUPPLY_PRESETS,
  AU_SUPPLY_STUDY_DEC_2026,
  getSupplyPresetById,
  validateAuAbnMod89,
  computeDocketIdempotencyHash,
  validateCorManifest,
  evaluateFreightRateVariance,
  evaluateAuSupplyChainMiningErp,
} from '../src/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, '../bin/cli.js');

test('embedded 54-org Australian Supply Chain & Mining benchmark matches Dec 2026 study', () => {
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.urlsChecked, 73);
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.readableSites, 54);
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.excludedSites, 19);
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.totals.mentionsAiOrAutomationPct, 26);
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.totals.mentionsEdiApiErpIntegrationPct, 15);
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.totals.mentionsCorSafetyOrExceptionControlsPct, 15);
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.totals.mentionsRemoteOfflineOrTrackingPodPct, 31);
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.totals.mentionsAuResidencyPrivacyOrCyberPct, 6);
  assert.equal(AU_SUPPLY_STUDY_DEC_2026.operatorTotals.mentionsAiOrAutomationPct, 3);
  const miningSeg = AU_SUPPLY_STUDY_DEC_2026.segments.find((s) => s.segment.includes('Mining'));
  const softwareSeg = AU_SUPPLY_STUDY_DEC_2026.segments.find((s) => s.segment.includes('Software'));
  assert.equal(miningSeg.mentionsAiOrAutomationPct, 0);
  assert.equal(softwareSeg.mentionsAiOrAutomationPct, 72);
});

test('WA Mining & METS preset with 5/5 controls clears SAFE PILOT WITH CO-R & VARIANCE GATE', () => {
  const preset = getSupplyPresetById('wa_mining_mets_pronto');
  assert.ok(preset);
  const res = evaluateAuSupplyChainMiningErp(preset);
  assert.equal(res.verdict, 'SAFE PILOT WITH CO-R & VARIANCE GATE');
  assert.equal(res.severity, 'safe');
  assert.equal(res.passedControls, 5);
  assert.equal(res.activeAuWeeks, 46);
  assert.ok(res.annualOpsHoursRecovered > 500);
  assert.ok(res.varianceExposureAud > 50000);
  assert.match(res.offlineResilienceVerdict, /^PASS:/);
  assert.match(res.guardrailSpecTxt, /theaiconsultancy\.com\.au\/supply-chain-mining-ai-erp-benchmark-australia/);
  assert.match(res.exceptionChecklistCsv, /SC-01/);
  assert.match(res.exceptionChecklistCsv, /SC-07/);
});

test('FIFO / remote offline connectivity without offlineIdempotentQueue triggers HIGH SAFETY / DISPATCH RISK', () => {
  const preset = getSupplyPresetById('wa_mining_mets_pronto');
  const res = evaluateAuSupplyChainMiningErp({
    ...preset,
    connectivity: 'regional_intermittent_fifo',
    controls: {
      ...preset.controls,
      offlineIdempotentQueue: false,
    },
  });
  assert.equal(res.verdict, 'HIGH SAFETY / DISPATCH RISK');
  assert.equal(res.severity, 'high');
  assert.match(res.offlineResilienceVerdict, /^FAIL:/);
  assert.ok(res.criticalGaps.some((g) => /Regional\/FIFO offline resilience failure/i.test(g)));
});

test('below 200 monthly dockets returns honest USE NATIVE TMS / WMS FIRST verdict', () => {
  const res = evaluateAuSupplyChainMiningErp({
    sector: 'freight_3pl',
    stack: 'cargowise_tms',
    connectivity: 'metro_always_on',
    monthlyDockets: 140,
    exceptionRatePct: 8,
    hourlyOpsRateAud: 68,
    controls: {
      deterministicRateMath: true,
      offlineIdempotentQueue: true,
      sourceClauseSafetyTrace: true,
      corVocDgGate: true,
      humanSupervisorSignoff: true,
    },
  });
  assert.equal(res.isNativeFirst, true);
  assert.equal(res.verdict, 'USE NATIVE TMS / WMS FIRST');
  assert.equal(res.severity, 'native');
});

test('ATO Modulus-89 ABN validation passes official ATO sample and rejects corrupted digits', () => {
  const ok = validateAuAbnMod89('51 824 753 556');
  assert.equal(ok.valid, true);
  assert.equal(ok.formatted, '51 824 753 556');
  const bad = validateAuAbnMod89('51 824 753 557');
  assert.equal(bad.valid, false);
  assert.notEqual(bad.remainder, 0);
  const short = validateAuAbnMod89('12345');
  assert.equal(short.valid, false);
});

test('validateCorManifest approves compliant manifest and computes deterministic SHA-256 idempotency hash', () => {
  const manifest = {
    consignmentId: 'CON-2026-041',
    origin: 'Welshpool WA',
    destination: 'Karratha WA',
    consignor: 'Pilbara Industrial Supplies',
    dispatchDate: '2026-12-14',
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
    asOfDate: '2026-12-14',
  };
  const res = validateCorManifest(manifest);
  assert.equal(res.passed, true);
  assert.equal(res.action, 'RELEASE_DRAFT_TO_SUPERVISOR');
  assert.equal(res.blocks.length, 0);
  assert.equal(res.warnings.length, 1); // near 95% mass limit warning
  assert.equal(res.idempotencyHash.length, 64);
  assert.equal(res.idempotencyHash, computeDocketIdempotencyHash(manifest));
});

test('validateCorManifest blocks overweight, oversize without permit, expired VOC, and incomplete ADG Dangerous Goods', () => {
  const res = validateCorManifest({
    consignmentId: 'CON-BAD-99',
    origin: 'Perth WA',
    destination: 'Newman WA',
    consignor: 'Desert Haulage',
    carrierAbn: '51 824 753 557',
    vehicleClass: 'general_access_semi',
    grossMassKg: 45800,
    widthM: 2.9,
    heightM: 4.5,
    lengthM: 19.5,
    driverVocExpiry: '2026-11-01',
    fatigueLogConfirmed: false,
    isDangerousGoods: true,
    dgClass: '99',
    unNumber: 'INVALID',
    sdsAttached: false,
    dgPlacardConfirmed: false,
    asOfDate: '2026-12-14',
  });
  assert.equal(res.passed, false);
  assert.equal(res.action, 'BLOCK_COR_DISPATCH_HOLD');
  assert.equal(res.massCheck.passed, false);
  assert.equal(res.massCheck.massOverKg, 3300);
  assert.equal(res.dimensionCheck.passed, false);
  assert.equal(res.dgCheck.passed, false);
  assert.ok(res.blocks.length >= 8);
});

test('validateCorManifest clears oversize dimensions when valid NHVR permit reference is recorded', () => {
  const res = validateCorManifest({
    consignmentId: 'CON-OS-01',
    origin: 'Kwinana WA',
    destination: 'Port Hedland WA',
    consignor: 'WA Heavy Engineering',
    carrierAbn: '51 824 753 556',
    vehicleClass: 'general_access_semi',
    grossMassKg: 38000,
    widthM: 3.1,
    heightM: 4.4,
    lengthM: 18.5,
    oversizePermitRef: 'MRWA-OSOM-2026-8812',
    driverVocExpiry: '2027-08-01',
    fatigueLogConfirmed: true,
    asOfDate: '2026-12-14',
  });
  assert.equal(res.passed, true);
  assert.equal(res.dimensionCheck.passed, true);
  assert.ok(res.warnings.some((w) => /MRWA-OSOM-2026-8812/.test(w)));
});

test('evaluateFreightRateVariance catches carrier billing overcharge and weighbridge drift', () => {
  const clean = evaluateFreightRateVariance({
    contractedRatePerKgAud: 0.42,
    fuelLevyPct: 14.5,
    declaredWeightKg: 1200,
    weighbridgeWeightKg: 1200,
    invoicedExGstAud: 577.08,
    tolerancePct: 2.5,
  });
  assert.equal(clean.quarantined, false);
  assert.equal(clean.action, 'DRAFT_READY_FOR_ERP');
  assert.equal(clean.expectedExGstAud, 577.08);
  assert.equal(clean.gstAud, 57.71);

  const overcharged = evaluateFreightRateVariance({
    contractedRatePerKgAud: 0.42,
    fuelLevyPct: 14.5,
    declaredWeightKg: 1200,
    weighbridgeWeightKg: 1320,
    invoicedExGstAud: 710,
    tolerancePct: 2.5,
  });
  assert.equal(overcharged.quarantined, true);
  assert.equal(overcharged.action, 'QUARANTINE_RATE_WEIGHT_EXCEPTION');
  assert.equal(overcharged.reasons.length, 2);
});

test('CLI executes presets, study export, CoR gate, and returns exit code 2 on high risk', () => {
  const studyJson = execFileSync(process.execPath, [CLI_PATH, '--study', '--json'], { encoding: 'utf8' });
  const parsed = JSON.parse(studyJson);
  assert.equal(parsed.readableSites, 54);
  assert.equal(AU_SUPPLY_PRESETS.length, 5);

  const safeOut = execFileSync(process.execPath, [CLI_PATH, '--preset', 'wa_mining_mets_pronto', '--json'], { encoding: 'utf8' });
  assert.equal(JSON.parse(safeOut).verdict, 'SAFE PILOT WITH CO-R & VARIANCE GATE');

  let highExit = 0;
  try {
    execFileSync(process.execPath, [CLI_PATH, '--preset', 'east_coast_freight_3pl', '--json'], { encoding: 'utf8' });
  } catch (err) {
    highExit = err.status;
  }
  assert.equal(highExit, 2);

  let corBlockExit = 0;
  try {
    execFileSync(process.execPath, [CLI_PATH, '--check-cor', '--gross-kg', '50000', '--abn', '51824753556'], { encoding: 'utf8' });
  } catch (err) {
    corBlockExit = err.status;
  }
  assert.equal(corBlockExit, 2);
});
