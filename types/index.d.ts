export interface SupplySectorDef {
  id: string;
  label: string;
  minsPerRoutineDocket: number;
  minsPerException: number;
  avgDocketValueAud: number;
  varianceLeakPct: number;
  complianceNote: string;
}

export interface SupplyStackDef {
  id: string;
  label: string;
  captureFactor: number;
  integrationRule: string;
}

export interface SupplyControlsInput {
  deterministicRateMath?: boolean;
  offlineIdempotentQueue?: boolean;
  sourceClauseSafetyTrace?: boolean;
  corVocDgGate?: boolean;
  humanSupervisorSignoff?: boolean;
}

export interface SupplyEvalInput {
  sector?: 'mining_mets' | 'freight_3pl' | 'distribution_wms' | 'agribusiness';
  stack?: 'pronto_mex' | 'cargowise_tms' | 'netsuite_cin7' | 'sap_enterprise' | 'spreadsheets_email';
  connectivity?: 'metro_always_on' | 'regional_intermittent_fifo';
  monthlyDockets?: number;
  exceptionRatePct?: number;
  hourlyOpsRateAud?: number;
  controls?: SupplyControlsInput;
}

export interface CorManifestInput {
  consignmentId?: string;
  origin?: string;
  destination?: string;
  consignor?: string;
  dispatchDate?: string;
  carrierAbn?: string;
  vehicleClass?: 'general_access_rigid' | 'general_access_semi' | 'b_double_26m' | 'road_train_double';
  grossMassKg?: number;
  maxMassKg?: number;
  widthM?: number;
  heightM?: number;
  lengthM?: number;
  oversizePermitRef?: string;
  driverVocExpiry?: string;
  fatigueLogConfirmed?: boolean;
  loadRestraintConfirmed?: boolean;
  isDangerousGoods?: boolean;
  dgClass?: string | number;
  unNumber?: string;
  sdsAttached?: boolean;
  dgPlacardConfirmed?: boolean;
  asOfDate?: string;
}

export interface FreightRateVarianceInput {
  contractedRatePerKgAud?: number;
  minimumChargeExGstAud?: number;
  fuelLevyPct?: number;
  declaredWeightKg?: number;
  weighbridgeWeightKg?: number;
  cubicWeightKg?: number;
  invoicedExGstAud?: number;
  tolerancePct?: number;
}

export const AU_SUPPLY_SECTORS: Record<string, SupplySectorDef>;
export const AU_SUPPLY_STACKS: Record<string, SupplyStackDef>;
export const AU_SUPPLY_CONNECTIVITY: Record<string, { id: string; label: string }>;
export const AU_SUPPLY_CONTROLS: Array<{ id: string; label: string }>;
export const AU_SUPPLY_PRESETS: Array<Record<string, unknown>>;
export const AU_SUPPLY_STUDY_DEC_2026: Record<string, unknown>;
export const HVNL_STANDARD_LIMITS: Record<string, { label: string; maxMassKg: number; maxWidthM: number; maxHeightM: number; maxLengthM: number }>;

export function getSupplyPresetById(id: string): Record<string, unknown> | null;
export function validateAuAbnMod89(raw: string): { valid: boolean; digits: string; formatted: string | null; remainder: number | null; reason: string };
export function computeDocketIdempotencyHash(docket?: Record<string, unknown>): string;
export function validateCorManifest(manifest?: CorManifestInput): Record<string, unknown>;
export function evaluateFreightRateVariance(input?: FreightRateVarianceInput): Record<string, unknown>;
export function evaluateAuSupplyChainMiningErp(raw?: SupplyEvalInput): Record<string, unknown>;
