import { Fragment, useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Minus,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import type {
  CalcOptions,
  ComputedKpiRow,
  ComputedSummary,
  KpiStatus,
  PsmFocusItem,
  UnitOption,
} from '../types/kpi';
import {
  UNIT_OPTIONS,
  computePsmFocusRow,
  computePsmFocusTotals,
  formatNumberId,
  formatPercent,
  formatSignedGap,
  getStatusMeta,
} from '../data/defaultKpis';

interface KpiTableProps {
  summary: ComputedSummary;
  options: CalcOptions;
  psmFocusItems: PsmFocusItem[];
  autoSyncPsm: boolean;
  onToggleAutoSyncPsm: (enabled: boolean) => void;
  onUpdatePsmFocus: (
    id: string,
    field: 'name' | 'target' | 'actual',
    value: string
  ) => void;
  onResetPsmFocus: () => void;
  beanspotSubItems: PsmFocusItem[];
  autoSyncBeanspot: boolean;
  onToggleAutoSyncBeanspot: (enabled: boolean) => void;
  onUpdateBeanspotSub: (
    id: string,
    field: 'name' | 'target' | 'actual',
    value: string
  ) => void;
  onResetBeanspotSub: () => void;
  onUpdateField: (
    id: string,
    field: 'target' | 'actual' | 'weight' | 'unit',
    value: string
  ) => void;
}

function StatusCell({ status }: { status: KpiStatus }) {
  const meta = getStatusMeta(status);
  const Icon =
    status === 'achieved'
      ? CheckCircle2
      : status === 'approaching'
        ? AlertTriangle
        : status === 'behind'
          ? XCircle
          : Minus;

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${meta.textClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function ProgressTrack({ pct, status }: { pct: number; status: KpiStatus }) {
  const meta = getStatusMeta(status);
  const clampedWidth = Math.max(0, Math.min(100, pct));

  return (
    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
      <div
        className={`h-full rounded-full transition-transform duration-200 origin-left ${meta.barClass}`}
        style={{
          width: '100%',
          transform: `scaleX(${clampedWidth / 100})`,
        }}
      />
    </div>
  );
}

function renderRowExtraMtd(row: ComputedKpiRow, remainingDays: number) {
  const dec = row.item.unit === 'Rp' ? 0 : 1;
  return (
    <>
      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
        {formatNumberId(row.proratedTarget, dec)}
      </td>
      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs font-medium whitespace-nowrap">
        <span className={getStatusMeta(row.status).textClass}>
          {row.hasActual ? formatPercent(row.pacePct) : '0,0%'}
        </span>
      </td>
      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
        {row.hasActual ? formatNumberId(row.projectedTotal, 0) : '—'}
      </td>
      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
        {row.remaining > 0 && remainingDays > 0
          ? `${formatNumberId(row.neededPerRemainingDay, dec)}/hr`
          : row.status === 'achieved'
            ? 'Tuntas'
            : '—'}
      </td>
    </>
  );
}

export default function KpiTable({
  summary,
  options,
  psmFocusItems,
  autoSyncPsm,
  onToggleAutoSyncPsm,
  onUpdatePsmFocus,
  onResetPsmFocus,
  beanspotSubItems,
  autoSyncBeanspot,
  onToggleAutoSyncBeanspot,
  onUpdateBeanspotSub,
  onResetBeanspotSub,
  onUpdateField,
}: KpiTableProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    psm: true,
    beanspot: true,
  });
  const toggleGroup = (key: string) =>
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const isMtd = options.periodMode === 'mtd';
  const weightInvalid =
    options.useWeights && Math.abs(summary.totalWeight - 100) > 0.05;

  const psmTotals = computePsmFocusTotals(psmFocusItems);
  const beanspotTotals = computePsmFocusTotals(beanspotSubItems);

  const subGroupMap: Record<
    string,
    {
      title: string;
      collapsedLabel: string;
      syncLabel: string;
      parentLabel: string;
      summaryBadge: string;
      placeholderPrefix: string;
      items: PsmFocusItem[];
      totals: ReturnType<typeof computePsmFocusTotals>;
      autoSync: boolean;
      expanded: boolean;
      onToggleSync: (enabled: boolean) => void;
      onUpdate: (id: string, field: 'name' | 'target' | 'actual', value: string) => void;
      onReset: () => void;
    }
  > = {
    psm: {
      title: '10 Item Fokus PSM',
      collapsedLabel: '10 Item Fokus',
      syncLabel: 'Jumlahkan otomatis ke PSM',
      parentLabel: 'PSM',
      summaryBadge: 'Total 10 item',
      placeholderPrefix: 'Item fokus',
      items: psmFocusItems,
      totals: psmTotals,
      autoSync: autoSyncPsm,
      expanded: Boolean(expandedGroups.psm),
      onToggleSync: onToggleAutoSyncPsm,
      onUpdate: onUpdatePsmFocus,
      onReset: onResetPsmFocus,
    },
    beanspot: {
      title: 'Rincian BEANSPOT (COFFEDAY, IHB, RTE)',
      collapsedLabel: '3 Sub-item',
      syncLabel: 'Jumlahkan otomatis ke BEANSPOT',
      parentLabel: 'BEANSPOT',
      summaryBadge: 'Total 3 item',
      placeholderPrefix: 'Sub-item',
      items: beanspotSubItems,
      totals: beanspotTotals,
      autoSync: autoSyncBeanspot,
      expanded: Boolean(expandedGroups.beanspot),
      onToggleSync: onToggleAutoSyncBeanspot,
      onUpdate: onUpdateBeanspotSub,
      onReset: onResetBeanspotSub,
    },
  };

  const totalCols =
    7 + (options.useWeights ? 1 : 0) + (isMtd ? 4 : 0) + (options.showStdRatio ? 1 : 0);

  return (
    <section
      aria-label="Tabel Perhitungan Pencapaian"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Desktop / Tablet Spreadsheet Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
              <th className="py-3 pl-5 pr-3 w-56">Indikator</th>
              <th className="py-3 px-2 w-24">Satuan</th>
              <th className="py-3 px-3 text-right w-32">Target</th>
              <th className="py-3 px-3 text-right w-32">Aktual</th>
              {options.useWeights && (
                <th className="py-3 px-2 text-right w-24">Bobot (%)</th>
              )}
              <th className="py-3 px-3 text-right w-40">Pencapaian</th>
              <th className="py-3 px-3 text-right w-28">Selisih</th>
              {isMtd && (
                <>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Target Pro-rata</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Pace MTD</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Est. Akhir Bln</th>
                  <th className="py-3 px-3 text-right whitespace-nowrap">Kebutuhan</th>
                </>
              )}
              {options.showStdRatio && (
                <th className="py-3 px-3 text-right whitespace-nowrap">Rasio / STD</th>
              )}
              <th className="py-3 pl-3 pr-5 text-left w-32">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {summary.rows.map((row) => {
              const barPct = isMtd ? row.pacePct : row.achievementPct;
              const subGroup = subGroupMap[row.item.id];
              const targetLocked = Boolean(
                subGroup && subGroup.autoSync && subGroup.totals.hasAnyTarget
              );
              const actualLocked = Boolean(
                subGroup && subGroup.autoSync && subGroup.totals.hasAnyActual
              );
              return (
                <Fragment key={row.item.id}>
                  <tr className="hover:bg-slate-50/70 transition-colors">
                    {/* Indicator */}
                    <td className="py-3 pl-5 pr-3">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono tabular-nums text-xs text-slate-400 w-4 shrink-0">
                          {row.item.orderLabel}.
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-slate-900">
                              {row.item.name}
                            </span>
                            {subGroup && (
                              <button
                                type="button"
                                onClick={() => toggleGroup(row.item.id)}
                                aria-expanded={subGroup.expanded}
                                className="inline-flex items-center gap-0.5 text-[11px] font-medium text-sky-700 hover:text-sky-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                {subGroup.expanded ? 'Sembunyikan' : subGroup.collapsedLabel}
                                {subGroup.expanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                              </button>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 truncate">
                            {row.item.subtitle}
                            {subGroup && (targetLocked || actualLocked) && (
                              <span className="text-sky-700"> · {subGroup.summaryBadge}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Unit */}
                    <td className="py-3 px-2">
                      <select
                        aria-label={`Satuan ${row.item.name}`}
                        value={row.item.unit}
                        onChange={(e) =>
                          onUpdateField(row.item.id, 'unit', e.target.value as UnitOption)
                        }
                        className="w-full h-9 px-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-colors"
                      >
                        {UNIT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Target Input */}
                    <td className="py-3 px-3">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        readOnly={targetLocked}
                        aria-label={`Target ${row.item.name}`}
                        title={
                          targetLocked && subGroup
                            ? `Otomatis dijumlahkan dari rincian ${subGroup.parentLabel}`
                            : undefined
                        }
                        value={row.item.target}
                        onChange={(e) => onUpdateField(row.item.id, 'target', e.target.value)}
                        placeholder="0"
                        className={`w-full h-9 px-2.5 text-right font-mono tabular-nums text-sm border rounded-md transition-colors focus:outline-none ${
                          targetLocked
                            ? 'text-slate-700 bg-slate-100 border-slate-200 cursor-default'
                            : 'text-slate-900 bg-white border-slate-200 focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600'
                        }`}
                      />
                    </td>

                    {/* Actual Input */}
                    <td className="py-3 px-3">
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="any"
                        readOnly={actualLocked}
                        aria-label={`Aktual ${row.item.name}`}
                        title={
                          actualLocked && subGroup
                            ? `Otomatis dijumlahkan dari rincian ${subGroup.parentLabel}`
                            : undefined
                        }
                        value={row.item.actual}
                        onChange={(e) => onUpdateField(row.item.id, 'actual', e.target.value)}
                        placeholder="0"
                        className={`w-full h-9 px-2.5 text-right font-mono tabular-nums text-sm font-medium border rounded-md transition-colors focus:outline-none ${
                          actualLocked
                            ? 'text-slate-800 bg-slate-100 border-slate-200 cursor-default'
                            : 'text-slate-900 bg-sky-50/40 border-slate-300 focus:bg-white focus:ring-2 focus:ring-sky-600/25 focus:border-sky-600'
                        }`}
                      />
                    </td>

                    {/* Optional Weight Input */}
                    {options.useWeights && (
                      <td className="py-3 px-2">
                        <input
                          type="number"
                          inputMode="decimal"
                          min="0"
                          max="100"
                          step="any"
                          aria-label={`Bobot ${row.item.name}`}
                          value={row.item.weight}
                          onChange={(e) => onUpdateField(row.item.id, 'weight', e.target.value)}
                          placeholder="0"
                          className="w-full h-9 px-2 text-right font-mono tabular-nums text-xs text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-colors"
                        />
                      </td>
                    )}

                    {/* Achievement % + bar */}
                    <td className="py-3 px-3">
                      <div className="flex flex-col gap-1.5 items-end">
                        <span
                          className={`font-mono tabular-nums text-sm font-semibold ${
                            row.hasActual ? getStatusMeta(row.status).textClass : 'text-slate-400'
                          }`}
                        >
                          {formatPercent(row.achievementPct)}
                        </span>
                        <ProgressTrack pct={barPct} status={row.status} />
                      </div>
                    </td>

                    {/* Gap */}
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs whitespace-nowrap">
                      {row.hasActual ? (
                        <span
                          className={
                            row.gap >= 0 ? 'text-emerald-700 font-medium' : 'text-red-700 font-medium'
                          }
                        >
                          {formatSignedGap(row.gap, row.item.unit)}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>

                    {/* MTD extra columns */}
                    {isMtd && renderRowExtraMtd(row, summary.remainingDays)}

                    {/* STD Ratio */}
                    {options.showStdRatio && (
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                        {row.stdRatioPct !== null
                          ? formatPercent(row.stdRatioPct)
                          : row.item.id === 'std'
                            ? 'Basis'
                            : '—'}
                      </td>
                    )}

                    {/* Status */}
                    <td className="py-3 pl-3 pr-5">
                      <StatusCell status={row.status} />
                    </td>
                  </tr>

                  {/* Expandable sub-item rows directly beneath parent indicator (PSM / BEANSPOT) */}
                  {subGroup && subGroup.expanded && (
                    <>
                      <tr className="bg-slate-50/90 border-t border-slate-200/80">
                        <td colSpan={totalCols} className="py-2 pl-11 pr-5">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2 text-xs text-slate-700">
                              <span className="font-semibold text-slate-900">
                                {subGroup.title}
                              </span>
                              <span className="text-slate-400" aria-hidden="true">
                                ·
                              </span>
                              <span className="text-slate-500">
                                {subGroup.totals.filledCount}/{subGroup.items.length} terisi
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-4">
                              <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={subGroup.autoSync}
                                  onChange={(e) => subGroup.onToggleSync(e.target.checked)}
                                  className="w-3.5 h-3.5 rounded border-slate-300 text-slate-900 focus:ring-sky-600"
                                />
                                {subGroup.syncLabel}
                              </label>
                              <button
                                type="button"
                                onClick={subGroup.onReset}
                                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                                Kosongkan angka
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>

                      {subGroup.items.map((sub) => {
                        const sRow = computePsmFocusRow(sub, summary.stdActual);
                        return (
                          <tr
                            key={sub.id}
                            className="bg-slate-50/55 hover:bg-slate-50 transition-colors"
                          >
                            <td className="py-2 pl-11 pr-2" colSpan={2}>
                              <div className="flex items-center gap-2">
                                <span className="font-mono tabular-nums text-xs text-slate-400 w-7 shrink-0">
                                  {row.item.orderLabel}.{sub.index}
                                </span>
                                <input
                                  type="text"
                                  aria-label={`Nama ${subGroup.parentLabel} ${sub.index}`}
                                  value={sub.name}
                                  onChange={(e) =>
                                    subGroup.onUpdate(sub.id, 'name', e.target.value)
                                  }
                                  placeholder={`${subGroup.placeholderPrefix} ${sub.index}`}
                                  className="w-full h-8 px-2.5 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 placeholder:text-slate-400 placeholder:font-normal"
                                />
                              </div>
                            </td>

                            <td className="py-2 px-3">
                              <input
                                type="number"
                                inputMode="decimal"
                                min="0"
                                step="any"
                                aria-label={`Target ${sub.name || sub.index}`}
                                value={sub.target}
                                onChange={(e) =>
                                  subGroup.onUpdate(sub.id, 'target', e.target.value)
                                }
                                placeholder="0"
                                className="w-full h-8 px-2.5 text-right font-mono tabular-nums text-xs text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                              />
                            </td>

                            <td className="py-2 px-3">
                              <input
                                type="number"
                                inputMode="decimal"
                                min="0"
                                step="any"
                                aria-label={`Aktual ${sub.name || sub.index}`}
                                value={sub.actual}
                                onChange={(e) =>
                                  subGroup.onUpdate(sub.id, 'actual', e.target.value)
                                }
                                placeholder="0"
                                className="w-full h-8 px-2.5 text-right font-mono tabular-nums text-xs font-medium text-slate-900 bg-sky-50/35 border border-slate-300 rounded-md focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-600/25 focus:border-sky-600"
                              />
                            </td>

                            {options.useWeights && (
                              <td className="py-2 px-2 text-right text-[11px] text-slate-400">
                                —
                              </td>
                            )}

                            <td className="py-2 px-3">
                              <div className="flex flex-col gap-1 items-end">
                                <span
                                  className={`font-mono tabular-nums text-xs font-medium ${
                                    sRow.hasActual && sRow.targetNum > 0
                                      ? getStatusMeta(sRow.status).textClass
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {sRow.targetNum > 0 ? formatPercent(sRow.achievementPct) : '—'}
                                </span>
                                <ProgressTrack pct={sRow.achievementPct} status={sRow.status} />
                              </div>
                            </td>

                            <td className="py-2 px-3 text-right font-mono tabular-nums text-xs whitespace-nowrap">
                              {sRow.hasActual && sRow.targetNum > 0 ? (
                                <span
                                  className={
                                    sRow.gap >= 0 ? 'text-emerald-700' : 'text-red-700'
                                  }
                                >
                                  {formatSignedGap(sRow.gap, row.item.unit)}
                                </span>
                              ) : (
                                <span className="text-slate-400">—</span>
                              )}
                            </td>

                            {isMtd && (
                              <td
                                colSpan={4}
                                className="py-2 px-3 text-right text-[11px] text-slate-400"
                              >
                                —
                              </td>
                            )}

                            {options.showStdRatio && (
                              <td className="py-2 px-3 text-right font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                                {sRow.stdRatioPct !== null
                                  ? formatPercent(sRow.stdRatioPct)
                                  : '—'}
                              </td>
                            )}

                            <td className="py-2 pl-3 pr-5">
                              <StatusCell status={sRow.status} />
                            </td>
                          </tr>
                        );
                      })}
                    </>
                  )}
                </Fragment>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="bg-slate-50 border-t border-slate-200 text-xs font-semibold text-slate-800">
              <td className="py-3 pl-5 pr-3" colSpan={4}>
                Total / Rata-rata ({summary.achievedCount} dari {summary.rows.length} tercapai)
              </td>
              {options.useWeights && (
                <td
                  className={`py-3 px-2 text-right font-mono tabular-nums ${
                    weightInvalid ? 'text-amber-700' : 'text-slate-900'
                  }`}
                >
                  {summary.totalWeight.toFixed(1).replace(/\.0$/, '')}%
                </td>
              )}
              <td className="py-3 px-3 text-right font-mono tabular-nums text-sm text-slate-900">
                {formatPercent(summary.averagePct)}
              </td>
              <td className="py-3 px-3" />
              {isMtd && (
                <>
                  <td className="py-3 px-3" />
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-sm text-slate-900">
                    {formatPercent(summary.paceAveragePct)}
                  </td>
                  <td className="py-3 px-3" colSpan={2} />
                </>
              )}
              {options.showStdRatio && <td className="py-3 px-3" />}
              <td className="py-3 pl-3 pr-5 text-slate-500 font-normal">
                {options.capAtHundred ? 'Maks 100%' : 'Apa adanya'}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Mobile Touch-Friendly List */}
      <div className="md:hidden divide-y divide-slate-200">
        {summary.rows.map((row) => {
          const barPct = isMtd ? row.pacePct : row.achievementPct;
          const subGroup = subGroupMap[row.item.id];
          const targetLocked = Boolean(
            subGroup && subGroup.autoSync && subGroup.totals.hasAnyTarget
          );
          const actualLocked = Boolean(
            subGroup && subGroup.autoSync && subGroup.totals.hasAnyActual
          );
          return (
            <div key={row.item.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono tabular-nums text-xs text-slate-400">
                      {row.item.orderLabel}.
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {row.item.name}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {row.item.subtitle}
                    {subGroup && (targetLocked || actualLocked) && (
                      <span className="text-sky-700"> · {subGroup.summaryBadge}</span>
                    )}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`font-mono tabular-nums text-base font-semibold ${
                      row.hasActual ? getStatusMeta(row.status).textClass : 'text-slate-400'
                    }`}
                  >
                    {formatPercent(row.achievementPct)}
                  </p>
                  <div className="mt-0.5 flex justify-end">
                    <StatusCell status={row.status} />
                  </div>
                </div>
              </div>

              <ProgressTrack pct={barPct} status={row.status} />

              <div className="grid grid-cols-3 gap-2.5">
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">
                    Target
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    readOnly={targetLocked}
                    value={row.item.target}
                    onChange={(e) => onUpdateField(row.item.id, 'target', e.target.value)}
                    placeholder="0"
                    className={`w-full h-11 px-2.5 text-right font-mono tabular-nums text-sm border rounded-lg focus:outline-none ${
                      targetLocked
                        ? 'text-slate-700 bg-slate-100 border-slate-200'
                        : 'text-slate-900 bg-white border-slate-200 focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600'
                    }`}
                  />
                </label>

                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-700 mb-1">
                    Aktual
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    readOnly={actualLocked}
                    value={row.item.actual}
                    onChange={(e) => onUpdateField(row.item.id, 'actual', e.target.value)}
                    placeholder="0"
                    className={`w-full h-11 px-2.5 text-right font-mono tabular-nums text-sm font-semibold border rounded-lg focus:outline-none ${
                      actualLocked
                        ? 'text-slate-800 bg-slate-100 border-slate-200'
                        : 'text-slate-900 bg-sky-50/50 border-slate-300 focus:bg-white focus:ring-2 focus:ring-sky-600/25 focus:border-sky-600'
                    }`}
                  />
                </label>

                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">
                    Satuan
                  </span>
                  <select
                    value={row.item.unit}
                    onChange={(e) =>
                      onUpdateField(row.item.id, 'unit', e.target.value as UnitOption)
                    }
                    className="w-full h-11 px-2 text-xs text-slate-700 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                  >
                    {UNIT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                <span>
                  Selisih:{' '}
                  <span
                    className={`font-mono tabular-nums font-medium ${
                      !row.hasActual
                        ? 'text-slate-400'
                        : row.gap >= 0
                          ? 'text-emerald-700'
                          : 'text-red-700'
                    }`}
                  >
                    {row.hasActual ? formatSignedGap(row.gap, row.item.unit) : '—'}
                  </span>
                </span>
                {isMtd && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Pace:{' '}
                      <span className="font-mono tabular-nums font-medium text-slate-800">
                        {formatPercent(row.pacePct)}
                      </span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Kebutuhan:{' '}
                      <span className="font-mono tabular-nums text-slate-800">
                        {row.remaining > 0 && summary.remainingDays > 0
                          ? `${formatNumberId(row.neededPerRemainingDay, 1)}/hr`
                          : 'Tuntas'}
                      </span>
                    </span>
                  </>
                )}
                {options.showStdRatio && row.stdRatioPct !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>
                      Rasio STD:{' '}
                      <span className="font-mono tabular-nums text-slate-800">
                        {formatPercent(row.stdRatioPct)}
                      </span>
                    </span>
                  </>
                )}
              </div>

              {options.useWeights && (
                <label className="flex items-center justify-between pt-1">
                  <span className="text-xs text-slate-500">Bobot penilaian (%)</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min="0"
                    max="100"
                    step="any"
                    value={row.item.weight}
                    onChange={(e) => onUpdateField(row.item.id, 'weight', e.target.value)}
                    className="w-24 h-10 px-2.5 text-right font-mono tabular-nums text-sm text-slate-900 bg-white border border-slate-200 rounded-lg"
                  />
                </label>
              )}

              {/* Mobile Sub-items under PSM / BEANSPOT */}
              {subGroup && (
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleGroup(row.item.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-800 cursor-pointer"
                    >
                      {subGroup.title} ({subGroup.totals.filledCount}/{subGroup.items.length})
                      {subGroup.expanded ? (
                        <ChevronUp className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                    {subGroup.expanded && (
                      <button
                        type="button"
                        onClick={subGroup.onReset}
                        className="text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
                      >
                        Kosongkan
                      </button>
                    )}
                  </div>

                  {subGroup.expanded && (
                    <div className="space-y-2.5">
                      <label className="inline-flex items-center gap-2 text-xs text-slate-600 select-none">
                        <input
                          type="checkbox"
                          checked={subGroup.autoSync}
                          onChange={(e) => subGroup.onToggleSync(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-300 text-slate-900"
                        />
                        {subGroup.syncLabel}
                      </label>

                      <div className="divide-y divide-slate-100 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden">
                        {subGroup.items.map((sub) => {
                          const sRow = computePsmFocusRow(sub, summary.stdActual);
                          return (
                            <div key={sub.id} className="p-3 space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="font-mono tabular-nums text-xs text-slate-400 w-6 shrink-0">
                                  {row.item.orderLabel}.{sub.index}
                                </span>
                                <input
                                  type="text"
                                  value={sub.name}
                                  onChange={(e) =>
                                    subGroup.onUpdate(sub.id, 'name', e.target.value)
                                  }
                                  placeholder={`Nama ${subGroup.placeholderPrefix.toLowerCase()} ${sub.index}`}
                                  className="flex-1 h-9 px-2.5 text-xs font-medium text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 placeholder:font-normal"
                                />
                                <span
                                  className={`font-mono tabular-nums text-xs font-semibold shrink-0 w-12 text-right ${
                                    sRow.hasActual && sRow.targetNum > 0
                                      ? getStatusMeta(sRow.status).textClass
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {sRow.targetNum > 0 ? formatPercent(sRow.achievementPct) : '—'}
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2 pl-8">
                                <input
                                  type="number"
                                  inputMode="decimal"
                                  min="0"
                                  step="any"
                                  value={sub.target}
                                  onChange={(e) =>
                                    subGroup.onUpdate(sub.id, 'target', e.target.value)
                                  }
                                  placeholder="Target"
                                  className="w-full h-9 px-2.5 text-right font-mono tabular-nums text-xs text-slate-900 bg-white border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                                />
                                <input
                                  type="number"
                                  inputMode="decimal"
                                  min="0"
                                  step="any"
                                  value={sub.actual}
                                  onChange={(e) =>
                                    subGroup.onUpdate(sub.id, 'actual', e.target.value)
                                  }
                                  placeholder="Aktual"
                                  className="w-full h-9 px-2.5 text-right font-mono tabular-nums text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-600/25 focus:border-sky-600"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        <div className="p-4 bg-slate-50 flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700">
            Rata-rata ({summary.achievedCount}/{summary.rows.length} tercapai)
          </span>
          <span className="font-mono tabular-nums font-semibold text-slate-900">
            {formatPercent(isMtd ? summary.paceAveragePct : summary.averagePct)}
          </span>
        </div>
      </div>

      {weightInvalid && (
        <div className="px-5 py-3 bg-amber-50 border-t border-amber-200 text-xs text-amber-800">
          Total bobot saat ini{' '}
          <span className="font-mono tabular-nums font-semibold">
            {summary.totalWeight.toFixed(1).replace(/\.0$/, '')}%
          </span>
          . Sistem tetap menormalisasi perhitungan secara proporsional; sesuaikan hingga 100% jika perlu.
        </div>
      )}
    </section>
  );
}
