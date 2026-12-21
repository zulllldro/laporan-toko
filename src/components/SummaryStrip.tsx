import type { CalcOptions, ComputedSummary } from '../types/kpi';
import { formatPercent } from '../data/defaultKpis';

interface SummaryStripProps {
  summary: ComputedSummary;
  options: CalcOptions;
}

export default function SummaryStrip({ summary, options }: SummaryStripProps) {
  const displayAvgPct =
    options.periodMode === 'mtd' ? summary.paceAveragePct : summary.averagePct;
  const avgLabel =
    options.periodMode === 'mtd' ? 'Rata-rata Pace MTD' : 'Rata-rata Pencapaian';
  const avgSubtext =
    options.periodMode === 'mtd'
      ? `Total bulan ini: ${formatPercent(summary.averagePct)}`
      : options.capAtHundred
        ? 'Dibatasi maksimal 100% per item'
        : options.useWeights
          ? `Bobot terhitung: ${summary.totalWeight.toFixed(1).replace(/\.0$/, '')}%`
          : `Rata-rata dari ${summary.rows.length} indikator`;

  const avgColorClass =
    summary.filledCount === 0
      ? 'text-slate-900'
      : displayAvgPct >= 100
        ? 'text-emerald-700'
        : displayAvgPct >= 80
          ? 'text-amber-700'
          : 'text-red-700';

  const priorityCount = summary.approachingCount + summary.behindCount;

  return (
    <section
      aria-label="Ringkasan Pencapaian"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        {/* Metric 1: Average Achievement / Pace */}
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">{avgLabel}</p>
          <p
            className={`mt-2 text-3xl font-semibold tracking-tight font-mono tabular-nums ${avgColorClass}`}
          >
            {formatPercent(displayAvgPct)}
          </p>
          <p className="mt-1.5 text-xs text-slate-500">{avgSubtext}</p>
        </div>

        {/* Metric 2: Indicators Achieved */}
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Indikator Tercapai</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight font-mono tabular-nums text-slate-900">
            {summary.achievedCount}
            <span className="text-lg font-normal text-slate-400">
              {' '}
              / {summary.rows.length}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {summary.filledCount === 0
              ? 'Belum ada angka realisasi'
              : `${summary.filledCount} dari ${summary.rows.length} indikator diisi`}
          </p>
        </div>

        {/* Metric 3: Needs Attention */}
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Belum Tercapai</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight font-mono tabular-nums text-slate-900">
            {priorityCount}
            <span className="text-lg font-normal text-slate-400"> item</span>
          </p>
          <p className="mt-1.5 text-xs text-slate-500">
            {summary.approachingCount} mendekati · {summary.behindCount} kurang
          </p>
        </div>

        {/* Metric 4: Best / Lowest highlight */}
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">
            {options.periodMode === 'mtd' ? 'Sisa Hari Berjalan' : 'Tertinggi & Terendah'}
          </p>
          {options.periodMode === 'mtd' ? (
            <>
              <p className="mt-2 text-3xl font-semibold tracking-tight font-mono tabular-nums text-slate-900">
                {summary.remainingDays}
                <span className="text-lg font-normal text-slate-400"> hari</span>
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Hari ke-{summary.elapsedDays} dari {summary.totalDays} hari
              </p>
            </>
          ) : summary.bestRow && summary.lowestRow ? (
            <>
              <p className="mt-2 text-lg font-semibold text-slate-900 truncate">
                {summary.bestRow.item.name}
                <span className="ml-2 font-mono tabular-nums text-emerald-700 text-base">
                  {formatPercent(summary.bestRow.achievementPct)}
                </span>
              </p>
              <p className="mt-2 text-xs text-slate-500 truncate">
                Terendah: {summary.lowestRow.item.name}{' '}
                <span className="font-mono tabular-nums text-slate-700">
                  {formatPercent(summary.lowestRow.achievementPct)}
                </span>
              </p>
            </>
          ) : (
            <>
              <p className="mt-2 text-3xl font-semibold tracking-tight font-mono tabular-nums text-slate-300">
                —
              </p>
              <p className="mt-1.5 text-xs text-slate-500">
                Isi kolom Aktual untuk melihat peringkat
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
