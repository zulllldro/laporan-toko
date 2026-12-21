import { useMemo, useState } from 'react';
import { Copy, RotateCcw, Search, Trash2 } from 'lucide-react';
import type { HistorySnapshot, ShiftType } from '../types/kpi';
import {
  computeSummary,
  formatIndonesianDate,
  formatPercent,
  buildWhatsAppReport,
} from '../data/defaultKpis';

interface HistoryViewProps {
  history: HistorySnapshot[];
  onLoadSnapshot: (snapshot: HistorySnapshot) => void;
  onDeleteSnapshot: (id: string) => void;
  onCopyText: (text: string, message: string) => void;
  onGoToCalculator: () => void;
}

const SHIFT_FILTERS: ('Semua' | ShiftType)[] = [
  'Semua',
  'Pagi',
  'Siang',
  'Malam',
  'Full Day',
];

export default function HistoryView({
  history,
  onLoadSnapshot,
  onDeleteSnapshot,
  onCopyText,
  onGoToCalculator,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [shiftFilter, setShiftFilter] = useState<'Semua' | ShiftType>('Semua');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter((entry) => {
      if (shiftFilter !== 'Semua' && entry.meta.shift !== shiftFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.meta.storeName.toLowerCase().includes(q) ||
        entry.meta.storeCode.toLowerCase().includes(q) ||
        entry.meta.staffName.toLowerCase().includes(q) ||
        entry.meta.date.includes(q) ||
        entry.meta.note.toLowerCase().includes(q)
      );
    });
  }, [history, query, shiftFilter]);

  if (history.length === 0) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-10 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Riwayat simpanan masih kosong
        </h2>
        <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
          Setelah mengisi angka pencapaian di tab Kalkulator, tekan{' '}
          <span className="font-medium text-slate-700">Simpan Riwayat</span> agar
          arsip shift dan harian tersimpan otomatis di perangkat ini.
        </p>
        <button
          type="button"
          onClick={onGoToCalculator}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Kembali ke Kalkulator
        </button>
      </section>
    );
  }

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari toko, tanggal, petugas..."
            aria-label="Cari riwayat"
            className="w-full h-10 pl-9 pr-3 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 transition-colors"
          />
        </div>

        <div
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto"
          role="group"
          aria-label="Filter Shift"
        >
          {SHIFT_FILTERS.map((shift) => {
            const active = shiftFilter === shift;
            return (
              <button
                key={shift}
                type="button"
                onClick={() => setShiftFilter(shift)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {shift}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-500">
          Tidak ada riwayat yang cocok dengan pencarian atau filter shift ini.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {filtered.map((entry) => {
            const modeText =
              entry.options.periodMode === 'mtd' ? 'Bulanan (MTD)' : `Shift ${entry.meta.shift}`;
            const avgClass =
              entry.averagePct >= 100
                ? 'text-emerald-700'
                : entry.averagePct >= 80
                  ? 'text-amber-700'
                  : 'text-red-700';

            return (
              <div
                key={entry.id}
                className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 className="text-sm font-semibold text-slate-900">
                      {entry.meta.storeName.trim() || 'Toko'}
                      {entry.meta.storeCode.trim() ? ` (${entry.meta.storeCode.trim()})` : ''}
                    </h3>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-600">
                      {formatIndonesianDate(entry.meta.date)}
                    </span>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-600">{modeText}</span>
                    {entry.meta.staffName.trim() && (
                      <>
                        <span className="text-xs text-slate-400" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-xs text-slate-500">
                          {entry.meta.staffName.trim()}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    <span className={`font-mono tabular-nums font-semibold ${avgClass}`}>
                      {formatPercent(entry.averagePct)}
                    </span>
                    <span className="mx-2 text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span>
                      {entry.achievedCount}/{entry.totalCount} indikator tercapai
                    </span>
                    {entry.meta.note.trim() && (
                      <>
                        <span className="mx-2 text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="truncate">{entry.meta.note.trim()}</span>
                      </>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onLoadSnapshot(entry)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Muat
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const snapSummary = computeSummary(
                        entry.items,
                        entry.options,
                        entry.mtd
                      );
                      const text = buildWhatsAppReport(
                        entry.meta,
                        entry.options,
                        snapSummary,
                        entry.psmFocusItems ?? [],
                        entry.beanspotSubItems ?? []
                      );
                      onCopyText(text, 'Laporan riwayat disalin ke clipboard');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    Salin WA
                  </button>

                  {pendingDeleteId === entry.id ? (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSnapshot(entry.id);
                        setPendingDeleteId(null);
                      }}
                      className="px-3 py-1.5 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Konfirmasi Hapus
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(entry.id)}
                      aria-label="Hapus riwayat"
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
