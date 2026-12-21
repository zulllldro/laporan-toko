export type PeriodMode = 'daily' | 'mtd';

export type ShiftType = 'Pagi' | 'Siang' | 'Malam' | 'Full Day';

export type UnitOption = 'pcs' | 'trx' | 'pack' | 'kg' | 'butir' | 'struk' | 'member' | 'Rp';

export type KpiStatus = 'achieved' | 'approaching' | 'behind' | 'empty';

export interface KpiItemInput {
  id: string;
  orderLabel: string;
  name: string;
  subtitle: string;
  unit: UnitOption;
  target: string;
  actual: string;
  weight: string;
  includeInStdRatio: boolean;
}

export interface PsmFocusItem {
  id: string;
  index: number;
  name: string;
  target: string;
  actual: string;
}

export interface StoreMeta {
  storeName: string;
  storeCode: string;
  date: string;
  shift: ShiftType;
  staffName: string;
  note: string;
}

export interface MtdSettings {
  elapsedDays: string;
  totalDays: string;
}

export interface CalcOptions {
  periodMode: PeriodMode;
  capAtHundred: boolean;
  showStdRatio: boolean;
  useWeights: boolean;
}

export interface ComputedKpiRow {
  item: KpiItemInput;
  targetNum: number;
  actualNum: number;
  hasActual: boolean;
  weightNum: number;
  achievementPct: number;
  effectivePctForAverage: number;
  gap: number;
  remaining: number;
  status: KpiStatus;
  stdRatioPct: number | null;
  proratedTarget: number;
  pacePct: number;
  projectedTotal: number;
  neededPerRemainingDay: number;
}

export interface ComputedSummary {
  rows: ComputedKpiRow[];
  filledCount: number;
  achievedCount: number;
  approachingCount: number;
  behindCount: number;
  averagePct: number;
  paceAveragePct: number;
  totalWeight: number;
  stdActual: number;
  stdTarget: number;
  remainingDays: number;
  elapsedDays: number;
  totalDays: number;
  bestRow: ComputedKpiRow | null;
  lowestRow: ComputedKpiRow | null;
}

export interface HistorySnapshot {
  id: string;
  savedAt: string;
  meta: StoreMeta;
  options: CalcOptions;
  mtd: MtdSettings;
  items: KpiItemInput[];
  psmFocusItems?: PsmFocusItem[];
  autoSyncPsm?: boolean;
  beanspotSubItems?: PsmFocusItem[];
  autoSyncBeanspot?: boolean;
  averagePct: number;
  achievedCount: number;
  totalCount: number;
}
