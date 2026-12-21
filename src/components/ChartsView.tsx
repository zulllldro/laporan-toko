import type { CalcOptions, ComputedSummary } from '../types/kpi';
import {
  formatPercent,
  formatSignedGap,
  formatValueWithUnit,
  getStatusMeta,
} from '../data/defaultKpis';

interface ChartsViewProps {
  summary: ComputedSummary;
  options: CalcOptions;
  onGoToCalculator: () => void;
}

export default function ChartsView({
  summary,
  options,
  onGoToCalculator,
}: ChartsViewProps) {
  const isMtd = options.periodMode === 'mtd';
  const metricLabel = isMtd ? 'Pace MTD (%)' : 'Pencapaian (%)';

  const getMetricPct = (row: ComputedSummary['rows'][number]) =>
    isMtd ? row.pacePct : row.achievementPct;

  const maxPct = Math.max(
    120,
    ...summary.rows.map((r) => Math.ceil(getMetricPct(r) / 20) * 20)
  );
  const targetLinePos = (100 / maxPct) * 100;

  const rankedRows = [...summary.rows].sort(
    (a, b) => getMetricPct(b) - getMetricPct(a)
  );

  const priorityRows = summary.rows
    .filter((r) => r.hasActual && r.status !== 'achieved')
    .sort((a, b) => getMetricPct(a) - getMetricPct(b));

  if (summary.filledCount === 0) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Belum ada data untuk ditampilkan
        </h2>
        <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
          Masukkan angka aktual pada tabel kalkulator agar grafik perbandingan dan
          daftar prioritas kejar target muncul di sini.
        </p>
        <button
          type="button"
          onClick={onGoToCalculator}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Isi Angka di Kalkulator
        </button>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* Main Horizontal Comparison Chart */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-5 border-b border-slate-100">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Perbandingan {metricLabel}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Garis putus-putus menandakan batas target 100% · Skala grafik hingga{' '}
              <span className="font-mono tabular-nums">{maxPct}%</span>
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600 shrink-0">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-600" aria-hidden="true" />
              Tercapai (≥100%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" aria-hidden="true" />
              Mendekati (80–99%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-600" aria-hidden="true" />
              Kurang (&lt;80%)
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {rankedRows.map((row) => {
            const pct = getMetricPct(row);
            const widthRatio = Math.max(0, Math.min(1, pct / maxPct));
            const statusMeta = getStatusMeta(row.status);
            return (
              <div
                key={row.item.id}
                className="grid grid-cols-1 sm:grid-cols-[150px_1fr_110px] gap-2 sm:gap-4 items-center"
              >
                <div className="flex items-baseline justify-between sm:block">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {row.item.name}
                  </div>
                  <div className="text-xs text-slate-500 font-mono tabular-nums">
                    {formatValueWithUnit(row.actualNum, row.item.unit)} /{' '}
                    {formatValueWithUnit(row.targetNum, row.item.unit)}
                  </div>
                </div>

                {/* Bar container with 100% dashed reference line */}
                <div className="relative h-7 bg-slate-100 rounded-md overflow-hidden">
                  <div
                    className={`h-full rounded-md transition-transform duration-300 origin-left ${statusMeta.barClass}`}
                    style={{
                      width: '100%',
                      transform: `scaleX(${widthRatio})`,
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-px border-l border-dashed border-slate-500/80"
                    style={{ left: `${targetLinePos}%` }}
                  />
                </div>

                <div className="flex sm:flex-col items-baseline justify-between sm:items-end text-right">
                  <span className={`font-mono tabular-nums text-sm font-semibold ${statusMeta.textClass}`}>
                    {formatPercent(pct)}
                  </span>
                  <span className="text-xs text-slate-500 font-mono tabular-nums">
                    {row.hasActual ? formatSignedGap(row.gap, row.item.unit) : '—'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* X-Axis ticks aligned with bars on desktop */}
        <div className="hidden sm:grid sm:grid-cols-[150px_1fr_110px] gap-4 mt-3">
          <div />
          <div className="relative h-4 text-[11px] font-mono tabular-nums text-slate-400">
            <span className="absolute left-0">0%</span>
            <span
              className="absolute -translate-x-1/2 font-medium text-slate-600"
              style={{ left: `${targetLinePos}%` }}
            >
              100%
            </span>
            <span className="absolute right-0">{maxPct}%</span>
          </div>
          <div />
        </div>
      </section>

      {/* Bottom Split: Priority Gaps & STD Participation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Priority Gaps */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col">
          <h3 className="text-base font-semibold text-slate-900">
            Prioritas Kejar Target
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Indikator yang masih di bawah 100%, diurutkan dari yang paling jauh.
          </p>

          {priorityRows.length === 0 ? (
            <p className="mt-6 text-sm text-emerald-700 font-medium">
              Semua indikator yang sudah diisi telah mencapai 100% atau lebih.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {priorityRows.map((row) => (
                <li
                  key={row.item.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {row.item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Kurang{' '}
                      <span className="font-mono tabular-nums font-medium text-slate-700">
                        {formatValueWithUnit(row.remaining, row.item.unit)}
                      </span>
                      {isMtd && summary.remainingDays > 0 && (
                        <>
                          {' '}
                          · butuh{' '}
                          <span className="font-mono tabular-nums text-slate-700">
                            {formatValueWithUnit(row.neededPerRemainingDay, row.item.unit, 1)}/hari
                          </span>
                        </>
                      )}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-mono tabular-nums text-sm font-semibold ${
                        getStatusMeta(row.status).textClass
                      }`}
                    >
                      {formatPercent(getMetricPct(row))}
                    </span>
                    <p className="text-xs text-slate-500">
                      {getStatusMeta(row.status).label}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Rasio terhadap STD */}
        <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col">
          <h3 className="text-base font-semibold text-slate-900">
            Rasio Kontribusi terhadap STD
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Persentase konversi indikator promo & member dibanding total struk (STD:{' '}
            <span className="font-mono tabular-nums font-medium text-slate-700">
              {formatValueWithUnit(summary.stdActual, 'struk')}
            </span>
            ).
          </p>

          {summary.stdActual <= 0 ? (
            <p className="mt-6 text-sm text-slate-500">
              Isi angka aktual pada baris <span className="font-semibold text-slate-700">STD</span>{' '}
              untuk menghitung rasio konversi otomatis.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {summary.rows
                .filter((r) => r.item.includeInStdRatio)
                .map((row) => (
                  <li
                    key={row.item.id}
                    className="py-3 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {row.item.name}
                      </p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        {formatValueWithUnit(row.actualNum, row.item.unit)} ÷{' '}
                        {formatValueWithUnit(summary.stdActual, 'struk')}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-sm font-semibold text-slate-900">
                      {row.stdRatioPct !== null ? formatPercent(row.stdRatioPct) : '0,0%'}
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
