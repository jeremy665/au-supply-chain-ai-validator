/**
 * Australian Supply Chain, Freight, 3PL & Mining/METS AI ERP Validator:
 * - Deterministic HVNL Chain of Responsibility (CoR) mass, dimension, ADG Dangerous Goods,
 *   VOC expiry, ATO Modulus-89 carrier ABN, and manifest completeness gate
 * - SHA-256 docket idempotency hashing for intermittent regional / Pilbara / FIFO links
 * - FIFO / remote offline dispatch safety-gate & 46-week ops-hours evaluator (<200/mo honest
 *   native TMS/WMS verdict, offline safety toggle -> HIGH SAFETY / DISPATCH RISK)
 * - Deterministic freight rate-card, fuel levy, weighbridge/cubic weight & 10% AU GST variance gate
 * - Embedded 14 December 2026 54-org Australian Supply Chain & Mining AI benchmark (73 checked)
 *
 * Interactive browser benchmark & full 54-site Australian study:
 * https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/
 *
 * Operational engineering specification helper only; not formal legal, HVNL CoR, or WHS advice.
 */

import { createHash } from 'node:crypto';

export const AU_SUPPLY_SECTORS = {
  mining_mets: {
    id: 'mining_mets',
    label: 'WA / QLD Mining & METS Contractor',
    minsPerRoutineDocket: 11,
    minsPerException: 28,
    avgDocketValueAud: 4200,
    varianceLeakPct: 0.028,
    complianceNote: 'Mine-spec principal tenders, SAP/Pronto/MEX maintenance work orders, subcontractor VOC and site mobilisation tickets, and Pilbara/Goldfields/Bowen Basin FIFO shift handovers.',
  },
  freight_3pl: {
    id: 'freight_3pl',
    label: 'East Coast Freight, Transport & 3PL Operator',
    minsPerRoutineDocket: 6,
    minsPerException: 18,
    avgDocketValueAud: 1450,
    varianceLeakPct: 0.03,
    complianceNote: 'Heavy Vehicle National Law (HVNL) Chain of Responsibility (CoR) mass/fatigue checks, consignment notes, scanned POD reconciliation, regional fuel levies, and demurrage variance.',
  },
  distribution_wms: {
    id: 'distribution_wms',
    label: 'Multi-Branch Industrial & Wholesale Distribution',
    minsPerRoutineDocket: 7,
    minsPerException: 20,
    avgDocketValueAud: 2800,
    varianceLeakPct: 0.025,
    complianceNote: 'Three-way PO-to-receipt-to-invoice matching, DIFOT service levels, SKU/unit-of-measure conversions, backorder allocation, and Dangerous Goods (ADG Code) manifest validation.',
  },
  agribusiness: {
    id: 'agribusiness',
    label: 'Regional Agribusiness, Grain & Bulk Haulage',
    minsPerRoutineDocket: 9,
    minsPerException: 22,
    avgDocketValueAud: 3600,
    varianceLeakPct: 0.025,
    complianceNote: 'Weighbridge tonnage dockets, moisture/grade variances, chemical and QA export certificates, seasonal carrier onboarding, and intermittent regional mobile coverage.',
  },
};

export const AU_SUPPLY_STACKS = {
  pronto_mex: {
    id: 'pronto_mex',
    label: 'Pronto Xi / MEX Maintenance',
    captureFactor: 0.52,
    integrationRule: 'Pronto Xi APIs and MEX Maintenance integrations (SAP, Xero, MYOB) must receive AI-parsed maintenance defect logs, parts requisitions, and tender compliance matrices as Draft work orders only, with deterministic stock-code lookup and supervisor sign-off before plant release.',
  },
  cargowise_tms: {
    id: 'cargowise_tms',
    label: 'CargoWise / CartonCloud / MachShip',
    captureFactor: 0.55,
    integrationRule: 'Connect inbound consignment notes, scanned PODs, and carrier rate schedules via EDI/XML or REST webhooks into Staging/Pending queues. Verify lane zone, cubic weight, fuel surcharge, and Dangerous Goods flags deterministically before billing release.',
  },
  netsuite_cin7: {
    id: 'netsuite_cin7',
    label: 'NetSuite / Cin7 / Unleashed',
    captureFactor: 0.55,
    integrationRule: 'Respect ERP rate limits (for example Cin7 Core 60 calls/min and NetSuite concurrency caps) with batch queueing. Enforce deterministic 3-way PO, SKU, pack-size, and 10% AU GST math before creating Draft sales orders or supplier bills.',
  },
  sap_enterprise: {
    id: 'sap_enterprise',
    label: 'SAP S/4HANA / Enterprise ERP',
    captureFactor: 0.48,
    integrationRule: 'Keep commercial AI extraction strictly decoupled from core SAP tables via an idempotent middleware queue inside your Australian cloud tenant. Validate vendor master, plant code, cost centre, and WHS/CoR hold flags before posting parked IDocs or OData drafts.',
  },
  spreadsheets_email: {
    id: 'spreadsheets_email',
    label: 'Spreadsheets & Shared Dispatch Inbox',
    captureFactor: 0.40,
    integrationRule: 'Running AI docket extraction over ad-hoc Excel rate sheets and shared dispatch inboxes multiplies duplicate manifests and billing leakage. Lock one master carrier rate table and SKU register (or adopt native AU TMS/WMS SaaS) before automating dispatch.',
  },
};

export const AU_SUPPLY_CONNECTIVITY = {
  metro_always_on: {
    id: 'metro_always_on',
    label: 'Metro / Depot Always-On Broadband',
  },
  regional_intermittent_fifo: {
    id: 'regional_intermittent_fifo',
    label: 'Regional / Pilbara / FIFO Intermittent Connectivity',
  },
};

export const AU_SUPPLY_CONTROLS = [
  { id: 'deterministicRateMath', label: 'Deterministic SKU, freight rate-card, fuel levy & tonnage math (zero LLM arithmetic)' },
  { id: 'offlineIdempotentQueue', label: 'Offline-tolerant idempotent retry queue (zero lost or duplicate regional/FIFO dockets)' },
  { id: 'sourceClauseSafetyTrace', label: 'Verbatim source-clause & WHS/QA safety traceability on tenders and work orders' },
  { id: 'corVocDgGate', label: 'Chain of Responsibility (HVNL/CoR), VOC tickets, mass-limit & Dangerous Goods gate' },
  { id: 'humanSupervisorSignoff', label: 'Mandatory human dispatch or maintenance supervisor sign-off before ERP posting' },
];

export const AU_SUPPLY_PRESETS = [
  {
    id: 'wa_mining_mets_pronto',
    label: 'WA Mining & METS (Pronto/MEX, Pilbara FIFO)',
    sector: 'mining_mets',
    stack: 'pronto_mex',
    monthlyDockets: 680,
    exceptionRatePct: 14,
    hourlyOpsRateAud: 98,
    connectivity: 'regional_intermittent_fifo',
    controls: {
      deterministicRateMath: true,
      offlineIdempotentQueue: true,
      sourceClauseSafetyTrace: true,
      corVocDgGate: true,
      humanSupervisorSignoff: true,
    },
  },
  {
    id: 'east_coast_freight_3pl',
    label: 'East Coast Freight & 3PL (CargoWise/MachShip)',
    sector: 'freight_3pl',
    stack: 'cargowise_tms',
    monthlyDockets: 1450,
    exceptionRatePct: 12,
    hourlyOpsRateAud: 78,
    connectivity: 'metro_always_on',
    controls: {
      deterministicRateMath: false,
      offlineIdempotentQueue: true,
      sourceClauseSafetyTrace: true,
      corVocDgGate: false,
      humanSupervisorSignoff: true,
    },
  },
  {
    id: 'multi_branch_distribution',
    label: 'Multi-Branch Distribution (Cin7/NetSuite)',
    sector: 'distribution_wms',
    stack: 'netsuite_cin7',
    monthlyDockets: 920,
    exceptionRatePct: 11,
    hourlyOpsRateAud: 82,
    connectivity: 'metro_always_on',
    controls: {
      deterministicRateMath: true,
      offlineIdempotentQueue: false,
      sourceClauseSafetyTrace: true,
      corVocDgGate: true,
      humanSupervisorSignoff: true,
    },
  },
  {
    id: 'regional_agribusiness_bulk',
    label: 'Regional Agribusiness & Bulk Haulage',
    sector: 'agribusiness',
    stack: 'spreadsheets_email',
    monthlyDockets: 420,
    exceptionRatePct: 16,
    hourlyOpsRateAud: 74,
    connectivity: 'regional_intermittent_fifo',
    controls: {
      deterministicRateMath: false,
      offlineIdempotentQueue: false,
      sourceClauseSafetyTrace: true,
      corVocDgGate: true,
      humanSupervisorSignoff: false,
    },
  },
  {
    id: 'small_single_depot_carrier',
    label: 'Small Single-Depot Carrier [Native SaaS First]',
    sector: 'freight_3pl',
    stack: 'spreadsheets_email',
    monthlyDockets: 140,
    exceptionRatePct: 8,
    hourlyOpsRateAud: 68,
    connectivity: 'metro_always_on',
    controls: {
      deterministicRateMath: false,
      offlineIdempotentQueue: false,
      sourceClauseSafetyTrace: false,
      corVocDgGate: false,
      humanSupervisorSignoff: true,
    },
  },
];

export const AU_SUPPLY_STUDY_DEC_2026 = {
  studyTitle: 'Australian Supply Chain, Freight, Mining & METS AI and ERP Integration Benchmark (Dec 2026)',
  checkedDate: '2026-12-14',
  source: 'https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/',
  urlsChecked: 73,
  readableSites: 54,
  excludedSites: 19,
  operatorReadableSites: 36,
  softwareReadableSites: 18,
  totals: {
    mentionsAiOrAutomation: 14,
    mentionsAiOrAutomationPct: 26,
    mentionsEdiApiErpIntegration: 8,
    mentionsEdiApiErpIntegrationPct: 15,
    mentionsCorSafetyOrExceptionControls: 8,
    mentionsCorSafetyOrExceptionControlsPct: 15,
    mentionsRemoteOfflineOrTrackingPod: 17,
    mentionsRemoteOfflineOrTrackingPodPct: 31,
    mentionsAuResidencyPrivacyOrCyber: 3,
    mentionsAuResidencyPrivacyOrCyberPct: 6,
  },
  operatorTotals: {
    readable: 36,
    mentionsAiOrAutomation: 1,
    mentionsAiOrAutomationPct: 3,
    mentionsEdiApiErpIntegration: 0,
    mentionsEdiApiErpIntegrationPct: 0,
    mentionsCorSafetyOrExceptionControls: 3,
    mentionsCorSafetyOrExceptionControlsPct: 8,
    mentionsRemoteOfflineOrTrackingPod: 11,
    mentionsRemoteOfflineOrTrackingPodPct: 31,
    mentionsAuResidencyPrivacyOrCyber: 0,
    mentionsAuResidencyPrivacyOrCyberPct: 0,
  },
  segments: [
    {
      segment: 'AU Freight, 3PL & Transport',
      checked: 23,
      readable: 17,
      mentionsAiOrAutomation: 1,
      mentionsAiOrAutomationPct: 6,
      mentionsEdiApiErpIntegration: 0,
      mentionsEdiApiErpIntegrationPct: 0,
      mentionsCorSafetyOrExceptionControls: 1,
      mentionsCorSafetyOrExceptionControlsPct: 6,
      mentionsRemoteOfflineOrTrackingPod: 6,
      mentionsRemoteOfflineOrTrackingPodPct: 35,
      mentionsAuResidencyPrivacyOrCyber: 0,
      mentionsAuResidencyPrivacyOrCyberPct: 0,
      note: '35% (6/17) highlight regional transport, freight tracking, or proof of delivery, yet only 6% (Toll Group) mention practical AI capability, only 6% (Linfox) cite Chain of Responsibility on their homepage, and 0% surface EDI/API integration or cybersecurity controls publicly.',
    },
    {
      segment: 'AU Mining & METS Contractors',
      checked: 28,
      readable: 19,
      mentionsAiOrAutomation: 0,
      mentionsAiOrAutomationPct: 0,
      mentionsEdiApiErpIntegration: 0,
      mentionsEdiApiErpIntegrationPct: 0,
      mentionsCorSafetyOrExceptionControls: 2,
      mentionsCorSafetyOrExceptionControlsPct: 11,
      mentionsRemoteOfflineOrTrackingPod: 5,
      mentionsRemoteOfflineOrTrackingPodPct: 26,
      mentionsAuResidencyPrivacyOrCyber: 0,
      mentionsAuResidencyPrivacyOrCyberPct: 0,
      note: '26% (5/19) cite remote Pilbara, Goldfields, Hunter Valley, or Mount Isa operations and 11% (Rio Tinto, SRK Consulting) highlight traceability or reconciliation, while 0% of readable contractor homepages mention AI, ERP/API integration, or AU data residency.',
    },
    {
      segment: 'AU ERP, WMS & Mine-Tech Software',
      checked: 22,
      readable: 18,
      mentionsAiOrAutomation: 13,
      mentionsAiOrAutomationPct: 72,
      mentionsEdiApiErpIntegration: 8,
      mentionsEdiApiErpIntegrationPct: 44,
      mentionsCorSafetyOrExceptionControls: 5,
      mentionsCorSafetyOrExceptionControlsPct: 28,
      mentionsRemoteOfflineOrTrackingPod: 6,
      mentionsRemoteOfflineOrTrackingPodPct: 33,
      mentionsAuResidencyPrivacyOrCyber: 3,
      mentionsAuResidencyPrivacyOrCyberPct: 17,
      note: '72% (13/18) market AI or automation and 44% (8/18) cite EDI, API, or accounting/ERP integrations, yet only 28% (5/18) surface traceability, reconciliation, or safety governance and only 17% (3/18: CartonCloud, WiseTech Global, CargoWise) publish cybersecurity or ISO 27001 / SOC 2 posture.',
    },
  ],
  verifiedLeaders: [
    { name: 'CartonCloud', segment: 'WMS / 3PL Software', note: 'Sole readable site matching all five signals: AI assistant (Fletch), EDI and API workflows, full audit trails and item-level traceability, real-time warehouse tracking, and ISO 27001 / SOC 2 security.' },
    { name: 'MachShip', segment: 'Freight Software', note: 'Matches four signals: predictive AI freight intelligence, managed carrier integrations, booking-to-reconciliation workflows, and unified shipment visibility.' },
    { name: 'Unleashed Software', segment: 'Inventory / ERP', note: 'Matches four signals: AI inventory workflows, 30+ Xero and ERP connections, batch and serial-number traceability, and raw-material to finished-goods tracking.' },
    { name: 'WiseTech Global & CargoWise', segment: 'Freight / Trade ERP', note: 'Order-to-cash carrier automation and CargoWise Neo AI tools paired with explicit cybersecurity and data-security statements (2 of only 3 sites citing security).' },
    { name: 'Linfox', segment: 'Freight / 3PL Operator', note: 'Sole readable Australian freight operator explicitly surfacing Chain of Responsibility (CoR) safety governance in public homepage body text.' },
    { name: 'Maptek, K2fly & MEX', segment: 'Mine-Tech / CMMS', note: 'Maptek and K2fly highlight material reconciliation and safety/resource governance, while MEX explicitly documents SAP, Xero, and MYOB integrations for maintenance teams.' },
  ],
};

export const HVNL_STANDARD_LIMITS = {
  general_access_rigid: { label: 'General Access Rigid Truck', maxMassKg: 22500, maxWidthM: 2.5, maxHeightM: 4.3, maxLengthM: 12.5 },
  general_access_semi: { label: 'General Access Prime Mover + Semi-Trailer', maxMassKg: 42500, maxWidthM: 2.5, maxHeightM: 4.3, maxLengthM: 19.0 },
  b_double_26m: { label: '26m B-Double (GML)', maxMassKg: 62500, maxWidthM: 2.5, maxHeightM: 4.3, maxLengthM: 26.0 },
  road_train_double: { label: 'Type 1 Road Train (GML)', maxMassKg: 79000, maxWidthM: 2.5, maxHeightM: 4.3, maxLengthM: 36.5 },
};

function clampNum(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function csvEscape(v) {
  const s = String(v ?? '').replace(/\r?\n/g, ' ');
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function parseIsoDate(iso) {
  if (!iso || typeof iso !== 'string') return null;
  const trimmed = iso.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return null;
  const ms = Date.parse(`${trimmed}T00:00:00Z`);
  return Number.isFinite(ms) ? ms : null;
}

/**
 * Look up a built-in Australian supply chain / mining preset by id.
 * @param {string} id
 */
export function getSupplyPresetById(id) {
  return AU_SUPPLY_PRESETS.find((p) => p.id === id) || null;
}

/**
 * Official ATO weighted Modulus-89 Australian Business Number (ABN) checksum validator.
 * @param {string} raw
 */
export function validateAuAbnMod89(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length !== 11) {
    return {
      valid: false,
      digits,
      formatted: null,
      remainder: null,
      reason: `ABN must contain exactly 11 digits (found ${digits.length}).`,
    };
  }
  const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
  let sum = 0;
  for (let i = 0; i < 11; i++) {
    const d = Number(digits[i]) - (i === 0 ? 1 : 0);
    sum += d * weights[i];
  }
  const remainder = sum % 89;
  const formatted = `${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5, 8)} ${digits.slice(8, 11)}`;
  return {
    valid: remainder === 0,
    digits,
    formatted,
    remainder,
    reason: remainder === 0
      ? 'Valid 11-digit Australian Business Number (ATO Modulus-89 checksum passed).'
      : `Failed ATO Modulus-89 checksum (remainder ${remainder}; expected 0).`,
  };
}

/**
 * Compute deterministic SHA-256 docket idempotency hash so intermittent regional/FIFO
 * store-and-forward retries never create duplicate manifests or ERP invoices.
 * @param {object} docket
 */
export function computeDocketIdempotencyHash(docket = {}) {
  const norm = {
    carrierAbn: String(docket.carrierAbn || '').replace(/\D/g, ''),
    consignmentId: String(docket.consignmentId || '').trim().toUpperCase(),
    dispatchDate: String(docket.dispatchDate || '').trim(),
    origin: String(docket.origin || '').trim().toUpperCase(),
    destination: String(docket.destination || '').trim().toUpperCase(),
    grossMassKg: Number.isFinite(Number(docket.grossMassKg)) ? Math.round(Number(docket.grossMassKg)) : 0,
  };
  const payload = `${norm.carrierAbn}|${norm.consignmentId}|${norm.dispatchDate}|${norm.origin}|${norm.destination}|${norm.grossMassKg}`;
  return createHash('sha256').update(payload).digest('hex');
}

/**
 * Deterministic HVNL Chain of Responsibility (CoR), mass/dimension, ADG Dangerous Goods,
 * driver VOC/fatigue, ATO Mod-89 carrier ABN, and manifest completeness validator.
 * @param {object} manifest
 */
export function validateCorManifest(manifest = {}) {
  const vehicleClassId = manifest.vehicleClass && HVNL_STANDARD_LIMITS[manifest.vehicleClass]
    ? manifest.vehicleClass
    : 'general_access_semi';
  const limits = HVNL_STANDARD_LIMITS[vehicleClassId];

  const blocks = [];
  const warnings = [];

  const consignmentId = String(manifest.consignmentId || '').trim();
  const origin = String(manifest.origin || '').trim();
  const destination = String(manifest.destination || '').trim();
  const consignor = String(manifest.consignor || '').trim();
  const dispatchDate = String(manifest.dispatchDate || '').trim();
  const asOfDate = String(manifest.asOfDate || '2026-12-14').trim();
  const asOfMs = parseIsoDate(asOfDate) ?? Date.parse('2026-12-14T00:00:00Z');

  // 1. Manifest completeness
  const missingFields = [];
  if (!consignmentId) missingFields.push('consignmentId');
  if (!origin) missingFields.push('origin');
  if (!destination) missingFields.push('destination');
  if (!consignor) missingFields.push('consignor');
  if (manifest.grossMassKg === undefined || manifest.grossMassKg === null || !Number.isFinite(Number(manifest.grossMassKg)) || Number(manifest.grossMassKg) <= 0) {
    missingFields.push('grossMassKg');
  }
  if (missingFields.length > 0) {
    blocks.push(`Incomplete freight manifest: missing required field(s) [${missingFields.join(', ')}].`);
  }

  // 2. Carrier ABN check (ATO Modulus-89)
  const abnCheck = validateAuAbnMod89(manifest.carrierAbn || '');
  if (!abnCheck.valid) {
    blocks.push(`Carrier ABN failed ATO Modulus-89 check: ${abnCheck.reason}`);
  }

  // 3. HVNL Mass limit check
  const grossMassKg = Number.isFinite(Number(manifest.grossMassKg)) ? Number(manifest.grossMassKg) : 0;
  const maxMassKg = Number.isFinite(Number(manifest.maxMassKg)) && Number(manifest.maxMassKg) > 0
    ? Number(manifest.maxMassKg)
    : limits.maxMassKg;
  const massOverKg = round2(grossMassKg - maxMassKg);
  const massUtilizationPct = maxMassKg > 0 ? round2((grossMassKg / maxMassKg) * 100) : 0;
  const massPassed = grossMassKg > 0 && grossMassKg <= maxMassKg;
  if (grossMassKg > maxMassKg) {
    blocks.push(`HVNL mass breach: declared gross mass ${grossMassKg.toLocaleString('en-AU')} kg exceeds ${maxMassKg.toLocaleString('en-AU')} kg limit for ${limits.label} by ${massOverKg.toLocaleString('en-AU')} kg.`);
  } else if (massUtilizationPct >= 95 && massPassed) {
    warnings.push(`Near HVNL mass limit (${massUtilizationPct}% of ${maxMassKg.toLocaleString('en-AU')} kg): verify weighbridge docket and axle-group load distribution prior to departure.`);
  }

  // 4. Dimension envelope check (AU standard 2.5m W x 4.3m H x class length unless oversize permit present)
  const widthM = Number.isFinite(Number(manifest.widthM)) ? Number(manifest.widthM) : 0;
  const heightM = Number.isFinite(Number(manifest.heightM)) ? Number(manifest.heightM) : 0;
  const lengthM = Number.isFinite(Number(manifest.lengthM)) ? Number(manifest.lengthM) : 0;
  const hasOversizePermit = Boolean(manifest.oversizePermitRef && String(manifest.oversizePermitRef).trim().length >= 3);
  const dimBreaches = [];
  if (widthM > limits.maxWidthM) dimBreaches.push(`width ${widthM}m > ${limits.maxWidthM}m`);
  if (heightM > limits.maxHeightM) dimBreaches.push(`height ${heightM}m > ${limits.maxHeightM}m`);
  if (lengthM > limits.maxLengthM) dimBreaches.push(`length ${lengthM}m > ${limits.maxLengthM}m`);
  const dimensionPassed = dimBreaches.length === 0 || hasOversizePermit;
  if (dimBreaches.length > 0 && !hasOversizePermit) {
    blocks.push(`HVNL dimension breach (${dimBreaches.join(', ')}) without a recorded NHVR / state oversize permit reference.`);
  } else if (dimBreaches.length > 0 && hasOversizePermit) {
    warnings.push(`Oversize load (${dimBreaches.join(', ')}) cleared under permit ${String(manifest.oversizePermitRef).trim()}: confirm pilot/escort and route curfew rules.`);
  }

  // 5. Driver VOC / Site Induction & Fatigue compliance
  const vocExpiryMs = parseIsoDate(manifest.driverVocExpiry);
  if (!manifest.driverVocExpiry) {
    blocks.push('Missing driver VOC / site induction expiry date (YYYY-MM-DD).');
  } else if (vocExpiryMs === null) {
    blocks.push(`Invalid driver VOC expiry date format "${manifest.driverVocExpiry}" (expected YYYY-MM-DD).`);
  } else if (vocExpiryMs < asOfMs) {
    blocks.push(`Driver VOC / site induction expired on ${manifest.driverVocExpiry} (reference date ${asOfDate}).`);
  }
  if (!manifest.fatigueLogConfirmed) {
    blocks.push('HVNL driver work-diary / fatigue compliance confirmation is missing.');
  }

  // 6. ADG Code Dangerous Goods gate
  const isDangerousGoods = Boolean(manifest.isDangerousGoods);
  const dgClass = manifest.dgClass !== undefined && manifest.dgClass !== null ? String(manifest.dgClass).trim() : '';
  const unNumber = String(manifest.unNumber || '').trim().toUpperCase();
  const sdsAttached = Boolean(manifest.sdsAttached);
  const dgPlacardConfirmed = Boolean(manifest.dgPlacardConfirmed);
  let dgPassed = true;
  if (isDangerousGoods) {
    if (!/^[1-9](\.[1-6])?$/.test(dgClass)) {
      dgPassed = false;
      blocks.push(`Dangerous Goods manifest requires a valid ADG Code class (1 to 9, e.g. 3, 5.1, 8); received "${dgClass || 'none'}".`);
    }
    if (!/^UN\d{4}$/.test(unNumber)) {
      dgPassed = false;
      blocks.push(`Dangerous Goods manifest requires a valid 4-digit UN number (e.g. UN1202); received "${unNumber || 'none'}".`);
    }
    if (!sdsAttached) {
      dgPassed = false;
      blocks.push('Dangerous Goods manifest missing attached Safety Data Sheet (SDS) / Emergency Procedure Guide.');
    }
    if (!dgPlacardConfirmed) {
      dgPassed = false;
      blocks.push('Dangerous Goods vehicle placarding and segregation check is not confirmed.');
    }
  }

  // 7. Load restraint check
  if (manifest.loadRestraintConfirmed === false) {
    blocks.push('NTC Load Restraint Guide verification failed or explicitly marked incomplete.');
  }

  const passed = blocks.length === 0;
  const idempotencyHash = computeDocketIdempotencyHash({
    carrierAbn: abnCheck.digits,
    consignmentId,
    dispatchDate: dispatchDate || asOfDate,
    origin,
    destination,
    grossMassKg,
  });

  return {
    passed,
    action: passed ? 'RELEASE_DRAFT_TO_SUPERVISOR' : 'BLOCK_COR_DISPATCH_HOLD',
    severity: passed ? 'safe' : 'high',
    vehicleClass: vehicleClassId,
    vehicleLabel: limits.label,
    idempotencyHash,
    missingFields,
    abnCheck,
    massCheck: {
      passed: massPassed,
      grossMassKg,
      maxMassKg,
      massOverKg: Math.max(0, massOverKg),
      utilizationPct: massUtilizationPct,
    },
    dimensionCheck: {
      passed: dimensionPassed,
      widthM,
      heightM,
      lengthM,
      hasOversizePermit,
      breaches: dimBreaches,
    },
    dgCheck: {
      isDangerousGoods,
      passed: dgPassed,
      dgClass: dgClass || null,
      unNumber: unNumber || null,
      sdsAttached,
      dgPlacardConfirmed,
    },
    blocks,
    warnings,
  };
}

/**
 * Deterministic freight rate-card, fuel surcharge, weighbridge/cubic weight, and 10% AU GST
 * invoice variance gate (eliminates LLM arithmetic on carrier bills).
 * @param {object} input
 */
export function evaluateFreightRateVariance(input = {}) {
  const contractedRatePerKgAud = clampNum(input.contractedRatePerKgAud, 0, 1000, 0.42);
  const minimumChargeExGstAud = clampNum(input.minimumChargeExGstAud, 0, 50000, 65);
  const fuelLevyPct = clampNum(input.fuelLevyPct, 0, 60, 14.5);
  const declaredWeightKg = clampNum(input.declaredWeightKg, 0, 200000, 1200);
  const weighbridgeWeightKg = clampNum(input.weighbridgeWeightKg, 0, 200000, declaredWeightKg);
  const cubicWeightKg = clampNum(input.cubicWeightKg, 0, 200000, 0);
  const invoicedExGstAud = clampNum(input.invoicedExGstAud, 0, 1000000, 0);
  const tolerancePct = clampNum(input.tolerancePct, 0, 25, 2.5);

  const chargeableWeightKg = Math.max(declaredWeightKg, weighbridgeWeightKg, cubicWeightKg);
  const baseFreightExGstAud = Math.max(minimumChargeExGstAud, chargeableWeightKg * contractedRatePerKgAud);
  const fuelLevyAud = round2(baseFreightExGstAud * (fuelLevyPct / 100));
  const expectedExGstAud = round2(baseFreightExGstAud + fuelLevyAud);
  const gstAud = round2(expectedExGstAud * 0.1);
  const expectedIncGstAud = round2(expectedExGstAud + gstAud);

  const varianceAud = round2(invoicedExGstAud - expectedExGstAud);
  const variancePct = expectedExGstAud > 0 ? round2((Math.abs(varianceAud) / expectedExGstAud) * 100) : 0;
  const weightDriftKg = round2(Math.abs(weighbridgeWeightKg - declaredWeightKg));
  const weightDriftPct = declaredWeightKg > 0 ? round2((weightDriftKg / declaredWeightKg) * 100) : 0;

  const reasons = [];
  if (variancePct > tolerancePct) {
    reasons.push(`Carrier invoice A$${invoicedExGstAud.toFixed(2)} ex-GST deviates from contracted rate + ${fuelLevyPct}% fuel levy (A$${expectedExGstAud.toFixed(2)} ex-GST) by A$${varianceAud.toFixed(2)} (${variancePct}% > ${tolerancePct}% tolerance).`);
  }
  if (weightDriftPct > 5) {
    reasons.push(`Weighbridge weight (${weighbridgeWeightKg} kg) differs from declared manifest weight (${declaredWeightKg} kg) by ${weightDriftKg} kg (${weightDriftPct}%).`);
  }

  const quarantined = reasons.length > 0;
  return {
    quarantined,
    action: quarantined ? 'QUARANTINE_RATE_WEIGHT_EXCEPTION' : 'DRAFT_READY_FOR_ERP',
    chargeableWeightKg: round2(chargeableWeightKg),
    baseFreightExGstAud: round2(baseFreightExGstAud),
    fuelLevyPct,
    fuelLevyAud,
    expectedExGstAud,
    gstAud,
    expectedIncGstAud,
    invoicedExGstAud: round2(invoicedExGstAud),
    varianceAud,
    variancePct,
    tolerancePct,
    weightDriftKg,
    weightDriftPct,
    reasons,
  };
}

/**
 * FIFO / remote offline dispatch safety-gate & 46-week Australian supply chain ERP evaluator.
 * Exact deterministic port of https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/
 * @param {object} raw
 */
export function evaluateAuSupplyChainMiningErp(raw = {}) {
  const sector = AU_SUPPLY_SECTORS[raw.sector] || AU_SUPPLY_SECTORS.mining_mets;
  const stack = AU_SUPPLY_STACKS[raw.stack] || AU_SUPPLY_STACKS.pronto_mex;
  const connectivity = AU_SUPPLY_CONNECTIVITY[raw.connectivity] || AU_SUPPLY_CONNECTIVITY.regional_intermittent_fifo;
  const monthlyDockets = Math.round(clampNum(raw.monthlyDockets, 20, 15000, 680));
  const exceptionRatePct = Math.round(clampNum(raw.exceptionRatePct, 1, 50, 14) * 10) / 10;
  const hourlyOpsRateAud = Math.round(clampNum(raw.hourlyOpsRateAud, 45, 220, 98));

  const controlsIn = raw.controls || {};
  const controls = {
    deterministicRateMath: Boolean(controlsIn.deterministicRateMath),
    offlineIdempotentQueue: Boolean(controlsIn.offlineIdempotentQueue),
    sourceClauseSafetyTrace: Boolean(controlsIn.sourceClauseSafetyTrace),
    corVocDgGate: Boolean(controlsIn.corVocDgGate),
    humanSupervisorSignoff: Boolean(controlsIn.humanSupervisorSignoff),
  };

  const passedControls = Object.values(controls).filter(Boolean).length;
  const maxControls = AU_SUPPLY_CONTROLS.length;
  const missingControls = AU_SUPPLY_CONTROLS.filter((c) => !controls[c.id]).map((c) => c.label);

  // Conservative 46 Australian active working weeks (52 - 4 wks leave - 2 wks public holidays/shutdown)
  const activeAuWeeks = 46;
  const weeklyDockets = monthlyDockets / 4.3333;
  const exceptionShare = exceptionRatePct / 100;
  const routineShare = 1 - exceptionShare;
  const manualHoursPerWeek = (weeklyDockets * (routineShare * sector.minsPerRoutineDocket + exceptionShare * sector.minsPerException)) / 60;
  const recoveredHoursPerWeek = manualHoursPerWeek * stack.captureFactor;
  const annualOpsHoursRecovered = Math.round(recoveredHoursPerWeek * activeAuWeeks);
  const annualOpsCapacityValueAud = Math.round(annualOpsHoursRecovered * hourlyOpsRateAud);

  // Uncaught rate-card, fuel-levy, SKU, or weighbridge weight variance exposure across annual exception dockets
  const annualExceptionDockets = Math.round(weeklyDockets * activeAuWeeks * exceptionShare);
  const varianceExposureAud = Math.round(annualExceptionDockets * sector.avgDocketValueAud * sector.varianceLeakPct);

  const isNativeFirst = monthlyDockets < 200;
  const isRegionalOffline = connectivity.id === 'regional_intermittent_fifo';

  const offlineResilienceVerdict = isRegionalOffline
    ? (controls.offlineIdempotentQueue
      ? 'PASS: Asynchronous store-and-forward queue with docket-hash idempotency protects Pilbara, Goldfields, and regional FIFO syncs.'
      : 'FAIL: Intermittent regional/FIFO connectivity without an idempotent retry queue risks dropped weighbridge tickets and duplicate ERP postings.')
    : (controls.offlineIdempotentQueue
      ? 'STRONG: Idempotent retry queue active across metro depots, guarding against carrier webhook bursts and ERP API timeouts.'
      : 'ADEQUATE FOR METRO ONLY: Always-on metro depot links work with webhook retry backoff, but add docket-hash deduplication before expanding to regional branches.');

  const criticalGaps = [];
  if (!controls.humanSupervisorSignoff) {
    criticalGaps.push('Missing mandatory human dispatch or maintenance supervisor sign-off: never let AI auto-release freight manifests, ERP invoices, or mine maintenance orders unsupervised.');
  }
  if (!controls.corVocDgGate) {
    criticalGaps.push('Missing Chain of Responsibility (HVNL/CoR), VOC ticket, mass-limit, and Dangerous Goods validation gate prior to dispatch or site mobilisation.');
  }
  if (!controls.deterministicRateMath) {
    criticalGaps.push(`Unguarded rate-card, SKU, and weight math: leaving freight levies, tonnage, or 3-way PO checks to language models exposes ~A$${varianceExposureAud.toLocaleString('en-AU')}/yr across ${annualExceptionDockets.toLocaleString('en-AU')} exception dockets.`);
  }
  if (isRegionalOffline && !controls.offlineIdempotentQueue) {
    criticalGaps.push('Regional/FIFO offline resilience failure: build an asynchronous store-and-forward queue with deterministic docket-hash idempotency so dropouts never duplicate or drop field tickets.');
  }
  if (!controls.sourceClauseSafetyTrace) {
    criticalGaps.push('Missing verbatim source-clause and WHS/QA traceability: every tender compliance check or defect classification must link directly to its source page or inspection photo.');
  }
  if (stack.id === 'spreadsheets_email' && !isNativeFirst) {
    criticalGaps.push('Disconnected spreadsheets and shared dispatch inboxes lack a locked master SKU and freight rate ledger: stabilise one master rate table or API-backed TMS/ERP before live AI dispatch.');
  }

  let severity = 'safe';
  let verdict = 'SAFE PILOT WITH CO-R & VARIANCE GATE';
  let summary = '';

  const requiredControlFail =
    !controls.humanSupervisorSignoff ||
    !controls.corVocDgGate ||
    !controls.deterministicRateMath ||
    (isRegionalOffline && !controls.offlineIdempotentQueue) ||
    stack.id === 'spreadsheets_email' ||
    passedControls < 4;

  if (isNativeFirst) {
    severity = 'native';
    verdict = 'USE NATIVE TMS / WMS FIRST';
    summary = `At ${monthlyDockets} dockets/PODs per month (~${annualOpsHoursRecovered} modelled ops hrs/yr across 46 AU weeks), custom AI engineering will not pay back cleanly. Adopt native CartonCloud, MachShip, TransVirtual, or Cin7 with Xero sync first, and revisit custom AI once monthly volume passes 200 to 300 dockets.`;
  } else if (requiredControlFail) {
    severity = 'high';
    verdict = 'HIGH SAFETY / DISPATCH RISK';
    summary = `${sector.label} on ${stack.label} faces ~A$${varianceExposureAud.toLocaleString('en-AU')}/yr in uncaught rate/weight variance across ${annualExceptionDockets.toLocaleString('en-AU')} annual exception dockets, with ${criticalGaps.length} safety, CoR, or ERP guardrail gap(s) blocking live cutover.`;
  } else {
    severity = 'safe';
    verdict = 'SAFE PILOT WITH CO-R & VARIANCE GATE';
    summary = `${sector.label} on ${stack.label} clears ${passedControls}/${maxControls} operational guardrails. Ready for a bounded 6-week Draft-only pilot recovering ~${annualOpsHoursRecovered.toLocaleString('en-AU')} ops hrs/yr (A$${annualOpsCapacityValueAud.toLocaleString('en-AU')}/yr capacity across 46 AU weeks) while trapping ~A$${varianceExposureAud.toLocaleString('en-AU')}/yr in rate/weight exceptions.`;
  }

  const guardrailRules = [
    'Deterministic rate-card, SKU & tonnage math: language models extract scanned PODs, weighbridge dockets, and tender PDFs into typed JSON; all freight zone rates, fuel surcharges, cubic weight, 3-way PO checks, and 10% AU GST math execute strictly in version-controlled code.',
    'HVNL Chain of Responsibility (CoR), VOC & Dangerous Goods gate: block dispatch or site mobilisation automatically whenever mass limits, ADG Class declarations, driver tickets, or subcontractor VOC/induction records fail validation.',
    `Idempotent Draft-only ERP writes on ${stack.label}: key every inbound docket by deterministic document hash so intermittent regional or FIFO retries never create duplicate manifests, and write strictly into Pending/Draft queues for supervisor sign-off.`,
    'Verbatim source-clause safety traceability: attach exact source PDF page references and original docket scans to every work order, tender compliance matrix, or short-delivery claim inside your Australian cloud tenant.',
  ];

  const guardrailSpecTxt = [
    'AUSTRALIAN SUPPLY CHAIN, FREIGHT & MINING AI ERP, DOCKET & CO-R GUARDRAIL SPEC (DEC 2026)',
    'Source: https://theaiconsultancy.com.au/supply-chain-mining-ai-erp-benchmark-australia/',
    'Operational engineering specification only (not formal legal, HVNL CoR, or WHS advice).',
    '',
    `Sector:                        ${sector.label}`,
    `Core ERP / TMS / WMS Stack:    ${stack.label}`,
    `Connectivity Profile:          ${connectivity.label}`,
    `Monthly Dockets / Work Orders: ${monthlyDockets.toLocaleString('en-AU')} / month (${exceptionRatePct}% avg exception rate)`,
    `Hourly Ops / Dispatch Rate:    A$${hourlyOpsRateAud} / hr`,
    `Modelled Ops Hours Recovered:  ${annualOpsHoursRecovered.toLocaleString('en-AU')} hrs/yr (46 AU weeks; ~A$${annualOpsCapacityValueAud.toLocaleString('en-AU')}/yr capacity)`,
    `Uncaught Variance Exposure:    A$${varianceExposureAud.toLocaleString('en-AU')}/yr across ${annualExceptionDockets.toLocaleString('en-AU')} annual exception dockets`,
    `Offline / FIFO Resilience:     ${offlineResilienceVerdict}`,
    `Readiness Verdict:             ${verdict} (${passedControls}/${maxControls} controls confirmed)`,
    '',
    '1. STACK INTEGRATION RULE',
    `- ${stack.integrationRule}`,
    `- Sector compliance scope: ${sector.complianceNote}`,
    '',
    '2. MANDATORY SAFETY, CO-R & ERP GUARDRAILS',
    ...guardrailRules.map((r, i) => `${i + 1}. ${r}`),
    '',
    '3. OPEN RISKS TO CLOSE BEFORE LIVE CUTOVER',
    ...(criticalGaps.length ? criticalGaps.map((g, i) => `${i + 1}. ${g}`) : ['1. All five supply chain, CoR, offline-retry, and supervisor approval guardrails are confirmed. Proceed to 50-docket historical replay testing.']),
    '',
    '4. AUSTRALIAN DATA SOVEREIGNTY & CYBER BOUNDARY',
    '- Run exclusively on commercial zero-data-retention APIs (zero model training on commercial freight rate cards, principal mining tenders, or customer manifests).',
    '- Deploy middleware, idempotent retry queues, and immutable supervisor audit logs inside your own Australian cloud account (100% client IP ownership).',
  ].join('\n');

  const csvHeader = ['Control ID', 'Domain', 'CoR / ERP / Docket Exception Control', 'Status', 'Engineering Threshold & Verification Action', 'Owner'];
  const csvRows = [
    ['SC-01', 'Rate & Weight Math', 'Deterministic SKU, freight rate-card, fuel surcharge & tonnage verification', controls.deterministicRateMath ? 'CONFIRMED' : 'HIGH RISK - BLOCK', `Eliminate LLM arithmetic; quarantine rate/weight variance (~A$${varianceExposureAud.toLocaleString('en-AU')}/yr exposure)`, '[Operations / Commercial Lead]'],
    ['SC-02', 'Offline / FIFO Sync', 'Asynchronous store-and-forward queue with deterministic docket-hash idempotency', controls.offlineIdempotentQueue ? 'CONFIRMED' : (isRegionalOffline ? 'HIGH RISK - BLOCK' : 'RECOMMENDED'), 'Verify zero dropped or duplicated dockets during simulated 4-hour Pilbara/regional link outage', '[Integration Engineer / IT]'],
    ['SC-03', 'WHS / QA Traceability', 'Verbatim source-clause & scan-page links on tenders, PODs & maintenance work orders', controls.sourceClauseSafetyTrace ? 'CONFIRMED' : 'ACTION REQUIRED', 'Attach source PDF page + hash to every extracted tender departure, work order, or claim', '[HSEQ / Reliability Lead]'],
    ['SC-04', 'HVNL CoR / VOC / DG', 'Chain of Responsibility mass-limit, VOC induction & Dangerous Goods compliance gate', controls.corVocDgGate ? 'CONFIRMED' : 'HIGH RISK - BLOCK', 'Hold dispatch or site mobilisation automatically on expired VOC, missing ADG declaration, or overweight load', '[Compliance / Fleet Manager]'],
    ['SC-05', 'Approval Gate', 'Mandatory human dispatch or maintenance supervisor sign-off before live ERP posting', controls.humanSupervisorSignoff ? 'CONFIRMED' : 'HIGH RISK - BLOCK', `Write strictly to Pending/Draft in ${stack.label}; log approver user ID + timestamp`, '[Dispatch / Maintenance Supervisor]'],
    ['SC-06', 'Historical Replay QA', '50-historical-docket exception & rate-variance regression suite before cutover', severity === 'native' ? 'USE NATIVE SAAS' : 'REQUIRED RULE', `Replay 50 real ${stack.label} dockets/PODs/WOs in staging with 0 silent math or duplicate errors`, '[Lead Engineer + Ops Lead]'],
    ['SC-07', 'AU Cyber & IP', 'Zero-training commercial APIs, AU cloud tenancy & full code ownership', severity === 'native' ? 'USE NATIVE SAAS' : 'REQUIRED RULE', 'Confirm ISO 27001 / zero-retention vendor terms and 100% client-owned middleware repo', '[Director / IT Security]'],
  ];
  const exceptionChecklistCsv = [csvHeader, ...csvRows].map((r) => r.map(csvEscape).join(',')).join('\n') + '\n';

  const studyDatasetJson = JSON.stringify({
    name: AU_SUPPLY_STUDY_DEC_2026.studyTitle,
    version: '1.0.0',
    checkedDate: AU_SUPPLY_STUDY_DEC_2026.checkedDate,
    source: AU_SUPPLY_STUDY_DEC_2026.source,
    licence: 'CC-BY-4.0 (observational body-only static-HTML homepage scan; never alleges deficiency)',
    study: AU_SUPPLY_STUDY_DEC_2026,
  }, null, 2);

  return {
    verdict,
    severity,
    summary,
    sector,
    stack,
    connectivity,
    monthlyDockets,
    exceptionRatePct,
    hourlyOpsRateAud,
    controls,
    passedControls,
    maxControls,
    missingControls,
    criticalGaps,
    guardrailRules,
    activeAuWeeks,
    annualOpsHoursRecovered,
    annualOpsCapacityValueAud,
    annualExceptionDockets,
    varianceExposureAud,
    offlineResilienceVerdict,
    isNativeFirst,
    guardrailSpecTxt,
    exceptionChecklistCsv,
    studyDatasetJson,
  };
}
