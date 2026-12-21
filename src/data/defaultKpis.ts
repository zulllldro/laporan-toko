import type {
  CalcOptions,
  ComputedKpiRow,
  ComputedSummary,
  KpiItemInput,
  KpiStatus,
  MtdSettings,
  PsmFocusItem,
  StoreMeta,
  UnitOption,
} from '../types/kpi';

export const UNIT_OPTIONS: { value: UnitOption; label: string }[] = [
  { value: 'pcs', label: 'Pcs' },
  { value: 'trx', label: 'Trx' },
  { value: 'pack', label: 'Pack' },
  { value: 'kg', label: 'Kg' },
  { value: 'butir', label: 'Butir' },
  { value: 'struk', label: 'Struk' },
  { value: 'member', label: 'Member' },
  { value: 'Rp', label: 'Rp' },
];

export const DEFAULT_KPI_ITEMS: KpiItemInput[] = [
  {
    id: 'psm',
    orderLabel: '1',
    name: 'PSM',
    subtitle: 'Promo Serba Murah',
    unit: 'pcs',
    target: '50',
    actual: '',
    weight: '10',
    includeInStdRatio: true,
  },
  {
    id: 'pwp',
    orderLabel: '2',
    name: 'PWP',
    subtitle: 'Purchase With Purchase',
    unit: 'trx',
    target: '30',
    actual: '',
    weight: '10',
    includeInStdRatio: true,
  },
  {
    id: 'sergap',
    orderLabel: '3',
    name: 'SERGAP',
    subtitle: 'Serbu Harga Promo',
    unit: 'pcs',
    target: '40',
    actual: '',
    weight: '10',
    includeInStdRatio: true,
  },
  {
    id: 'sugerr',
    orderLabel: '4',
    name: 'SUGERR',
    subtitle: 'Produk Sugesti Fokus',
    unit: 'pcs',
    target: '35',
    actual: '',
    weight: '10',
    includeInStdRatio: true,
  },
  {
    id: 'tebus_10k',
    orderLabel: '5',
    name: 'TEBUS 10K',
    subtitle: 'Tebus Murah Rp10.000',
    unit: 'pcs',
    target: '25',
    actual: '',
    weight: '10',
    includeInStdRatio: true,
  },
  {
    id: 'telur',
    orderLabel: '6',
    name: 'TELUR',
    subtitle: 'Penjualan Telur',
    unit: 'kg',
    target: '20',
    actual: '',
    weight: '10',
    includeInStdRatio: false,
  },
  {
    id: 'std',
    orderLabel: '7',
    name: 'STD',
    subtitle: 'Struk Transaksi per Hari',
    unit: 'struk',
    target: '450',
    actual: '',
    weight: '10',
    includeInStdRatio: false,
  },
  {
    id: 'new_member',
    orderLabel: '8',
    name: 'NEW MEMBER',
    subtitle: 'Pendaftaran Member Baru',
    unit: 'member',
    target: '15',
    actual: '',
    weight: '10',
    includeInStdRatio: true,
  },
  {
    id: 'beanspot',
    orderLabel: '9',
    name: 'BEANSPOT',
    subtitle: 'Kopi & Minuman Ready-to-Drink',
    unit: 'pcs',
    target: '25',
    actual: '',
    weight: '10',
    includeInStdRatio: true,
  },
  {
    id: 'std_member',
    orderLabel: '10',
    name: 'STD MEMBER',
    subtitle: 'Struk Transaksi Member per Hari',
    unit: 'struk',
    target: '180',
    actual: '',
    weight: '10',
    includeInStdRatio: true,
  },
];

export const DEFAULT_PSM_FOCUS_ITEMS: PsmFocusItem[] = Array.from(
  { length: 10 },
  (_, idx) => ({
    id: `psm_focus_${idx + 1}`,
    index: idx + 1,
    name: '',
    target: '',
    actual: '',
  })
);

export const SAMPLE_PSM_FOCUS_ITEMS_DAILY: PsmFocusItem[] = [
  { id: 'psm_focus_1', index: 1, name: 'Air Mineral 600ml', target: '10', actual: '12' },
  { id: 'psm_focus_2', index: 2, name: 'Teh Botol 450ml', target: '6', actual: '7' },
  { id: 'psm_focus_3', index: 3, name: 'Mie Instan Goreng', target: '8', actual: '9' },
  { id: 'psm_focus_4', index: 4, name: 'Kopi Susu Kaleng', target: '5', actual: '4' },
  { id: 'psm_focus_5', index: 5, name: 'Biskuit Cokelat', target: '4', actual: '5' },
  { id: 'psm_focus_6', index: 6, name: 'Susu UHT 250ml', target: '5', actual: '6' },
  { id: 'psm_focus_7', index: 7, name: 'Snack Keripik', target: '4', actual: '3' },
  { id: 'psm_focus_8', index: 8, name: 'Roti Tawar Mini', target: '3', actual: '3' },
  { id: 'psm_focus_9', index: 9, name: 'Tisu Wajah Travel', target: '3', actual: '3' },
  { id: 'psm_focus_10', index: 10, name: 'Sabun Cair Refill', target: '2', actual: '2' },
];

export const SAMPLE_PSM_FOCUS_ITEMS_MTD: PsmFocusItem[] = SAMPLE_PSM_FOCUS_ITEMS_DAILY.map(
  (item) => ({
    ...item,
    target: String(parseNumericInput(item.target) * 30),
    actual: String(parseNumericInput(item.actual) * 20),
  })
);

export const DEFAULT_BEANSPOT_SUB_ITEMS: PsmFocusItem[] = [
  { id: 'beanspot_coffeday', index: 1, name: 'COFFEDAY', target: '', actual: '' },
  { id: 'beanspot_ihb', index: 2, name: 'IHB', target: '', actual: '' },
  { id: 'beanspot_rte', index: 3, name: 'RTE', target: '', actual: '' },
];

export const SAMPLE_BEANSPOT_SUB_ITEMS_DAILY: PsmFocusItem[] = [
  { id: 'beanspot_coffeday', index: 1, name: 'COFFEDAY', target: '10', actual: '12' },
  { id: 'beanspot_ihb', index: 2, name: 'IHB', target: '8', actual: '9' },
  { id: 'beanspot_rte', index: 3, name: 'RTE', target: '7', actual: '6' },
];

export const SAMPLE_BEANSPOT_SUB_ITEMS_MTD: PsmFocusItem[] = [
  { id: 'beanspot_coffeday', index: 1, name: 'COFFEDAY', target: '300', actual: '240' },
  { id: 'beanspot_ihb', index: 2, name: 'IHB', target: '240', actual: '180' },
  { id: 'beanspot_rte', index: 3, name: 'RTE', target: '210', actual: '120' },
];

export const SAMPLE_ACTUALS_DAILY: Record<string, string> = {
  psm: '54',
  pwp: '28',
  sergap: '32',
  sugerr: '36',
  tebus_10k: '22',
  telur: '24',
  std: '468',
  new_member: '11',
  beanspot: '27',
  std_member: '192',
};

export const SAMPLE_TARGETS_MTD: Record<string, string> = {
  psm: '1500',
  pwp: '900',
  sergap: '1200',
  sugerr: '1050',
  tebus_10k: '750',
  telur: '600',
  std: '13500',
  new_member: '450',
  beanspot: '750',
  std_member: '5400',
};

export const SAMPLE_ACTUALS_MTD: Record<string, string> = {
  psm: '1080',
  pwp: '605',
  sergap: '690',
  sugerr: '765',
  tebus_10k: '510',
  telur: '465',
  std: '9720',
  new_member: '278',
  beanspot: '540',
  std_member: '3890',
};

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDaysInCurrentMonth(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
}

export function createDefaultMeta(): StoreMeta {
  return {
    storeName: '',
    storeCode: '',
    date: getTodayIso(),
    shift: 'Full Day',
    staffName: '',
    note: '',
  };
}

export function createDefaultMtd(): MtdSettings {
  const now = new Date();
  return {
    elapsedDays: String(now.getDate()),
    totalDays: String(getDaysInCurrentMonth()),
  };
}

export function createDefaultOptions(): CalcOptions {
  return {
    periodMode: 'daily',
    capAtHundred: false,
    showStdRatio: false,
    useWeights: false,
  };
}

export function parseNumericInput(raw: string): number {
  if (!raw || raw.trim() === '') return 0;
  const cleaned = raw.replace(/[^\d.,-]/g, '').replace(',', '.');
  const parsed = Number.parseFloat(cleaned);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function formatNumberId(value: number, maxDecimals = 0): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxDecimals,
  }).format(value);
}

export function formatValueWithUnit(value: number, unit: UnitOption, decimals = 0): string {
  if (unit === 'Rp') {
    return `Rp ${formatNumberId(value, 0)}`;
  }
  const formatted = formatNumberId(value, unit === 'kg' ? 1 : decimals);
  return `${formatted} ${unit}`;
}

export function formatPercent(value: number): string {
  if (!Number.isFinite(value)) return '0,0%';
  return `${new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)}%`;
}

export function formatSignedGap(gap: number, unit: UnitOption): string {
  const abs = Math.abs(gap);
  const sign = gap > 0 ? '+' : gap < 0 ? '-' : '';
  if (unit === 'Rp') {
    return `${sign}Rp ${formatNumberId(abs, 0)}`;
  }
  const decimals = unit === 'kg' && !Number.isInteger(abs) ? 1 : 0;
  return `${sign}${formatNumberId(abs, decimals)}`;
}

export function getStatusLabel(status: KpiStatus): string {
  switch (status) {
    case 'achieved':
      return 'Tercapai';
    case 'approaching':
      return 'Mendekati';
    case 'behind':
      return 'Kurang';
    default:
      return 'Belum Diisi';
  }
}

export function getStatusMeta(status: KpiStatus): {
  label: string;
  textClass: string;
  barClass: string;
  dotColor: string;
  waIcon: string;
} {
  switch (status) {
    case 'achieved':
      return {
        label: 'Tercapai',
        textClass: 'text-emerald-700',
        barClass: 'bg-emerald-600',
        dotColor: '#16A34A',
        waIcon: '✅',
      };
    case 'approaching':
      return {
        label: 'Mendekati',
        textClass: 'text-amber-700',
        barClass: 'bg-amber-500',
        dotColor: '#D97706',
        waIcon: '⚠️',
      };
    case 'behind':
      return {
        label: 'Kurang',
        textClass: 'text-red-700',
        barClass: 'bg-red-600',
        dotColor: '#DC2626',
        waIcon: '❌',
      };
    default:
      return {
        label: 'Belum Diisi',
        textClass: 'text-slate-400',
        barClass: 'bg-slate-300',
        dotColor: '#CBD5E1',
        waIcon: '⚪',
      };
  }
}

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const dateObj = new Date(year, month, day);
  if (Number.isNaN(dateObj.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);
}

export function computePsmFocusTotals(focusItems: PsmFocusItem[]) {
  const hasAnyTarget = focusItems.some((item) => item.target.trim() !== '');
  const hasAnyActual = focusItems.some((item) => item.actual.trim() !== '');
  const totalTarget = focusItems.reduce((sum, item) => sum + parseNumericInput(item.target), 0);
  const totalActual = focusItems.reduce((sum, item) => sum + parseNumericInput(item.actual), 0);
  const filledCount = focusItems.filter(
    (item) =>
      item.name.trim() !== '' || item.target.trim() !== '' || item.actual.trim() !== ''
  ).length;
  return {
    hasAnyTarget,
    hasAnyActual,
    totalTarget,
    totalActual,
    filledCount,
  };
}

export function computePsmFocusRow(item: PsmFocusItem, stdActual: number) {
  const targetNum = parseNumericInput(item.target);
  const hasActual = item.actual.trim() !== '';
  const actualNum = parseNumericInput(item.actual);
  const achievementPct = targetNum > 0 ? (actualNum / targetNum) * 100 : 0;
  const gap = actualNum - targetNum;
  let status: KpiStatus = 'empty';
  if (hasActual && targetNum > 0) {
    if (achievementPct >= 100) {
      status = 'achieved';
    } else if (achievementPct >= 80) {
      status = 'approaching';
    } else {
      status = 'behind';
    }
  }
  const stdRatioPct = stdActual > 0 && hasActual ? (actualNum / stdActual) * 100 : null;
  return {
    item,
    targetNum,
    actualNum,
    hasActual,
    achievementPct,
    gap,
    status,
    stdRatioPct,
  };
}

export function computeSummary(
  items: KpiItemInput[],
  options: CalcOptions,
  mtd: MtdSettings
): ComputedSummary {
  const totalDays = Math.max(1, Math.min(31, Math.round(parseNumericInput(mtd.totalDays) || 30)));
  const elapsedDays = Math.max(1, Math.min(totalDays, Math.round(parseNumericInput(mtd.elapsedDays) || 1)));
  const remainingDays = Math.max(0, totalDays - elapsedDays);

  const stdItem = items.find((i) => i.id === 'std');
  const stdActual = stdItem ? parseNumericInput(stdItem.actual) : 0;
  const stdTarget = stdItem ? parseNumericInput(stdItem.target) : 0;

  const totalWeight = items.reduce((acc, item) => acc + parseNumericInput(item.weight), 0);

  const rows: ComputedKpiRow[] = items.map((item) => {
    const targetNum = parseNumericInput(item.target);
    const hasActual = item.actual.trim() !== '';
    const actualNum = parseNumericInput(item.actual);
    const weightNum = parseNumericInput(item.weight);

    const achievementPct = targetNum > 0 ? (actualNum / targetNum) * 100 : 0;
    const effectivePctForAverage = options.capAtHundred
      ? Math.min(100, achievementPct)
      : achievementPct;
    const gap = actualNum - targetNum;
    const remaining = Math.max(0, targetNum - actualNum);

    const proratedTarget =
      options.periodMode === 'mtd' ? (targetNum * elapsedDays) / totalDays : targetNum;
    const pacePct = proratedTarget > 0 ? (actualNum / proratedTarget) * 100 : 0;
    const projectedTotal =
      options.periodMode === 'mtd' ? (actualNum / elapsedDays) * totalDays : actualNum;
    const neededPerRemainingDay =
      options.periodMode === 'mtd'
        ? remainingDays > 0
          ? remaining / remainingDays
          : remaining
        : remaining;

    const referencePct = options.periodMode === 'mtd' ? pacePct : achievementPct;
    let status: KpiStatus = 'empty';
    if (hasActual && targetNum > 0) {
      if (referencePct >= 100) {
        status = 'achieved';
      } else if (referencePct >= 80) {
        status = 'approaching';
      } else {
        status = 'behind';
      }
    } else if (targetNum > 0 && !hasActual) {
      status = 'empty';
    }

    const stdRatioPct =
      item.includeInStdRatio && stdActual > 0 ? (actualNum / stdActual) * 100 : null;

    return {
      item,
      targetNum,
      actualNum,
      hasActual,
      weightNum,
      achievementPct,
      effectivePctForAverage,
      gap,
      remaining,
      status,
      stdRatioPct,
      proratedTarget,
      pacePct,
      projectedTotal,
      neededPerRemainingDay,
    };
  });

  const filledCount = rows.filter((r) => r.hasActual).length;
  const achievedCount = rows.filter((r) => r.status === 'achieved').length;
  const approachingCount = rows.filter((r) => r.status === 'approaching').length;
  const behindCount = rows.filter((r) => r.status === 'behind').length;

  let averagePct = 0;
  let paceAveragePct = 0;

  if (options.useWeights && totalWeight > 0) {
    averagePct =
      rows.reduce((sum, r) => sum + r.effectivePctForAverage * r.weightNum, 0) / totalWeight;
    paceAveragePct =
      rows.reduce((sum, r) => {
        const effPace = options.capAtHundred ? Math.min(100, r.pacePct) : r.pacePct;
        return sum + effPace * r.weightNum;
      }, 0) / totalWeight;
  } else {
    const validRows = rows.filter((r) => r.targetNum > 0);
    if (validRows.length > 0) {
      averagePct =
        validRows.reduce((sum, r) => sum + r.effectivePctForAverage, 0) / validRows.length;
      paceAveragePct =
        validRows.reduce((sum, r) => {
          const effPace = options.capAtHundred ? Math.min(100, r.pacePct) : r.pacePct;
          return sum + effPace;
        }, 0) / validRows.length;
    }
  }

  const scoredRows = rows.filter((r) => r.hasActual && r.targetNum > 0);
  const sortKey = (r: ComputedKpiRow) =>
    options.periodMode === 'mtd' ? r.pacePct : r.achievementPct;

  const sortedDesc = [...scoredRows].sort((a, b) => sortKey(b) - sortKey(a));
  const bestRow = sortedDesc.length > 0 ? sortedDesc[0] : null;
  const lowestRow = sortedDesc.length > 0 ? sortedDesc[sortedDesc.length - 1] : null;

  return {
    rows,
    filledCount,
    achievedCount,
    approachingCount,
    behindCount,
    averagePct,
    paceAveragePct,
    totalWeight,
    stdActual,
    stdTarget,
    remainingDays,
    elapsedDays,
    totalDays,
    bestRow,
    lowestRow,
  };
}

export function buildWhatsAppReport(
  meta: StoreMeta,
  options: CalcOptions,
  summary: ComputedSummary,
  psmFocusItems: PsmFocusItem[] = [],
  beanspotSubItems: PsmFocusItem[] = []
): string {
  const modeLabel = options.periodMode === 'mtd' ? 'BULANAN (MTD)' : 'HARIAN / SHIFT';
  const headerStore = meta.storeName.trim()
    ? `${meta.storeName.trim()}${meta.storeCode.trim() ? ` (${meta.storeCode.trim()})` : ''}`
    : 'Toko';

  const lines: string[] = [
    `*LAPORAN PENCAPAIAN ${modeLabel}*`,
    `Toko: ${headerStore}`,
    `Tanggal: ${formatIndonesianDate(meta.date)}`,
  ];

  if (options.periodMode === 'daily') {
    lines.push(`Shift: ${meta.shift}`);
  } else {
    lines.push(
      `Periode: Hari ke-${summary.elapsedDays} dari ${summary.totalDays} hari (Sisa ${summary.remainingDays} hari)`
    );
  }

  if (meta.staffName.trim()) {
    lines.push(`Petugas: ${meta.staffName.trim()}`);
  }

  lines.push('');

  const activeFocusItems = psmFocusItems.filter(
    (f) => f.name.trim() !== '' || f.target.trim() !== '' || f.actual.trim() !== ''
  );
  const activeBeanspotItems = beanspotSubItems.filter(
    (b) => b.target.trim() !== '' || b.actual.trim() !== ''
  );

  summary.rows.forEach((row) => {
    const status = getStatusMeta(row.status);
    const actualText = formatValueWithUnit(row.actualNum, row.item.unit);
    const targetText = formatValueWithUnit(row.targetNum, row.item.unit);
    const pctText = formatPercent(row.achievementPct);

    if (options.periodMode === 'mtd') {
      lines.push(
        `${row.item.orderLabel}. ${row.item.name}: ${actualText} / ${targetText} (${pctText}) · Pace ${formatPercent(row.pacePct)} ${status.waIcon}`
      );
      if (row.remaining > 0 && summary.remainingDays > 0) {
        const needText = formatValueWithUnit(
          row.neededPerRemainingDay,
          row.item.unit,
          row.item.unit === 'Rp' ? 0 : 1
        );
        lines.push(`   Sisa/hari: ${needText} · Est. akhir bln: ${formatValueWithUnit(row.projectedTotal, row.item.unit, 0)}`);
      }
    } else {
      lines.push(
        `${row.item.orderLabel}. ${row.item.name}: ${actualText} / ${targetText} (${pctText}) ${status.waIcon}`
      );
    }

    if (options.showStdRatio && row.stdRatioPct !== null) {
      lines.push(`   Rasio ke STD: ${formatPercent(row.stdRatioPct)}`);
    }

    if (row.item.id === 'psm' && activeFocusItems.length > 0) {
      lines.push(`   _Rincian Item Fokus PSM (${activeFocusItems.length}/10):_`);
      activeFocusItems.forEach((focus) => {
        const fComputed = computePsmFocusRow(focus, summary.stdActual);
        const fName = focus.name.trim() || `Item Fokus ${focus.index}`;
        lines.push(
          `   - ${focus.index}. ${fName}: ${formatValueWithUnit(fComputed.actualNum, row.item.unit)} / ${formatValueWithUnit(fComputed.targetNum, row.item.unit)} (${formatPercent(fComputed.achievementPct)})`
        );
      });
    }

    if (row.item.id === 'beanspot' && activeBeanspotItems.length > 0) {
      lines.push(`   _Rincian BEANSPOT:_`);
      activeBeanspotItems.forEach((sub) => {
        const bComputed = computePsmFocusRow(sub, summary.stdActual);
        const bName = sub.name.trim() || `Sub-item ${sub.index}`;
        lines.push(
          `   - ${sub.index}. ${bName}: ${formatValueWithUnit(bComputed.actualNum, row.item.unit)} / ${formatValueWithUnit(bComputed.targetNum, row.item.unit)} (${formatPercent(bComputed.achievementPct)})`
        );
      });
    }
  });

  lines.push('');
  lines.push(
    `*Rata-rata Pencapaian:* ${formatPercent(summary.averagePct)}${options.capAtHundred ? ' (maks 100%)' : ''}`
  );
  if (options.periodMode === 'mtd') {
    lines.push(`*Rata-rata Pace MTD:* ${formatPercent(summary.paceAveragePct)}`);
  }
  lines.push(`*Tercapai:* ${summary.achievedCount} dari ${summary.rows.length} indikator`);

  if (meta.note.trim()) {
    lines.push(`*Catatan:* ${meta.note.trim()}`);
  }

  return lines.join('\n');
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvContent(
  meta: StoreMeta,
  options: CalcOptions,
  summary: ComputedSummary,
  psmFocusItems: PsmFocusItem[] = [],
  beanspotSubItems: PsmFocusItem[] = []
): string {
  const headers = [
    'No',
    'Indikator',
    'Keterangan',
    'Satuan',
    'Target',
    'Aktual',
    'Pencapaian (%)',
    'Selisih',
    'Status',
  ];

  if (options.periodMode === 'mtd') {
    headers.push('Target Berjalan', 'Pace (%)', 'Proyeksi Akhir Bulan', 'Kebutuhan / Sisa Hari');
  }
  if (options.showStdRatio) {
    headers.push('Rasio ke STD (%)');
  }
  if (options.useWeights) {
    headers.push('Bobot (%)');
  }

  const lines: string[] = [
    [`Toko: ${meta.storeName || '-'}`, `Kode: ${meta.storeCode || '-'}`, `Tanggal: ${meta.date}`, `Shift: ${meta.shift}`, `Petugas: ${meta.staffName || '-'}`]
      .map(escapeCsvCell)
      .join(','),
    '',
    headers.map(escapeCsvCell).join(','),
  ];

  const activeFocusItems = psmFocusItems.filter(
    (f) => f.name.trim() !== '' || f.target.trim() !== '' || f.actual.trim() !== ''
  );
  const activeBeanspotItems = beanspotSubItems.filter(
    (b) => b.target.trim() !== '' || b.actual.trim() !== ''
  );

  summary.rows.forEach((row) => {
    const cells: (string | number)[] = [
      row.item.orderLabel,
      row.item.name,
      row.item.subtitle,
      row.item.unit,
      row.targetNum,
      row.actualNum,
      Number(row.achievementPct.toFixed(1)),
      Number(row.gap.toFixed(1)),
      getStatusLabel(row.status),
    ];
    if (options.periodMode === 'mtd') {
      cells.push(
        Number(row.proratedTarget.toFixed(1)),
        Number(row.pacePct.toFixed(1)),
        Number(row.projectedTotal.toFixed(0)),
        Number(row.neededPerRemainingDay.toFixed(1))
      );
    }
    if (options.showStdRatio) {
      cells.push(row.stdRatioPct !== null ? Number(row.stdRatioPct.toFixed(1)) : '');
    }
    if (options.useWeights) {
      cells.push(row.weightNum);
    }
    lines.push(cells.map(escapeCsvCell).join(','));

    if (row.item.id === 'psm' && activeFocusItems.length > 0) {
      activeFocusItems.forEach((focus) => {
        const fComputed = computePsmFocusRow(focus, summary.stdActual);
        const fCells: (string | number)[] = [
          `1.${focus.index}`,
          focus.name.trim() || `Item Fokus ${focus.index}`,
          'Item Fokus PSM',
          row.item.unit,
          fComputed.targetNum,
          fComputed.actualNum,
          Number(fComputed.achievementPct.toFixed(1)),
          Number(fComputed.gap.toFixed(1)),
          getStatusLabel(fComputed.status),
        ];
        if (options.periodMode === 'mtd') {
          fCells.push('', '', '', '');
        }
        if (options.showStdRatio) {
          fCells.push(fComputed.stdRatioPct !== null ? Number(fComputed.stdRatioPct.toFixed(1)) : '');
        }
        if (options.useWeights) {
          fCells.push('');
        }
        lines.push(fCells.map(escapeCsvCell).join(','));
      });
    }

    if (row.item.id === 'beanspot' && activeBeanspotItems.length > 0) {
      activeBeanspotItems.forEach((sub) => {
        const bComputed = computePsmFocusRow(sub, summary.stdActual);
        const bCells: (string | number)[] = [
          `9.${sub.index}`,
          sub.name.trim() || `Sub-item ${sub.index}`,
          'Rincian BEANSPOT',
          row.item.unit,
          bComputed.targetNum,
          bComputed.actualNum,
          Number(bComputed.achievementPct.toFixed(1)),
          Number(bComputed.gap.toFixed(1)),
          getStatusLabel(bComputed.status),
        ];
        if (options.periodMode === 'mtd') {
          bCells.push('', '', '', '');
        }
        if (options.showStdRatio) {
          bCells.push(bComputed.stdRatioPct !== null ? Number(bComputed.stdRatioPct.toFixed(1)) : '');
        }
        if (options.useWeights) {
          bCells.push('');
        }
        lines.push(bCells.map(escapeCsvCell).join(','));
      });
    }
  });

  lines.push('');
  lines.push(`Rata-rata Pencapaian,${Number(summary.averagePct.toFixed(1))}%`);
  lines.push(`Indikator Tercapai,${summary.achievedCount}/${summary.rows.length}`);

  return '\uFEFF' + lines.join('\r\n');
}
