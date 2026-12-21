/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  BookmarkPlus,
  Copy,
  Download,
  FileSpreadsheet,
  RotateCcw,
} from 'lucide-react';
import type {
  CalcOptions,
  HistorySnapshot,
  KpiItemInput,
  MtdSettings,
  PsmFocusItem,
  ShiftType,
  StoreMeta,
} from './types/kpi';
import {
  DEFAULT_BEANSPOT_SUB_ITEMS,
  DEFAULT_KPI_ITEMS,
  DEFAULT_PSM_FOCUS_ITEMS,
  SAMPLE_ACTUALS_DAILY,
  SAMPLE_ACTUALS_MTD,
  SAMPLE_BEANSPOT_SUB_ITEMS_DAILY,
  SAMPLE_BEANSPOT_SUB_ITEMS_MTD,
  SAMPLE_PSM_FOCUS_ITEMS_DAILY,
  SAMPLE_PSM_FOCUS_ITEMS_MTD,
  SAMPLE_TARGETS_MTD,
  buildCsvContent,
  buildWhatsAppReport,
  computePsmFocusTotals,
  computeSummary,
  createDefaultMeta,
  createDefaultMtd,
  createDefaultOptions,
} from './data/defaultKpis';
import SummaryStrip from './components/SummaryStrip';
import KpiTable from './components/KpiTable';
import ChartsView from './components/ChartsView';
import HistoryView from './components/HistoryView';
import ReportModal from './components/ReportModal';

type ActiveTab = 'kalkulator' | 'grafik' | 'riwayat';

const DRAFT_STORAGE_KEY = 'pencapaian_toko_draft_v1';
const HISTORY_STORAGE_KEY = 'pencapaian_toko_history_v1';

const SHIFT_OPTIONS: ShiftType[] = ['Pagi', 'Siang', 'Malam', 'Full Day'];

function loadDraft(): {
  meta: StoreMeta;
  options: CalcOptions;
  mtd: MtdSettings;
  items: KpiItemInput[];
  psmFocusItems: PsmFocusItem[];
  autoSyncPsm: boolean;
  beanspotSubItems: PsmFocusItem[];
  autoSyncBeanspot: boolean;
} {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items) && parsed.items.length >= 8) {
        const mergedItems: KpiItemInput[] = [...parsed.items];
        DEFAULT_KPI_ITEMS.forEach((def) => {
          if (!mergedItems.some((item) => item.id === def.id)) {
            mergedItems.push({ ...def });
          }
        });
        const focusItems =
          Array.isArray(parsed.psmFocusItems) && parsed.psmFocusItems.length === 10
            ? parsed.psmFocusItems
            : DEFAULT_PSM_FOCUS_ITEMS.map((item) => ({ ...item }));
        const beanspotItems =
          Array.isArray(parsed.beanspotSubItems) && parsed.beanspotSubItems.length === 3
            ? parsed.beanspotSubItems
            : DEFAULT_BEANSPOT_SUB_ITEMS.map((item) => ({ ...item }));
        return {
          meta: { ...createDefaultMeta(), ...(parsed.meta || {}) },
          options: { ...createDefaultOptions(), ...(parsed.options || {}) },
          mtd: { ...createDefaultMtd(), ...(parsed.mtd || {}) },
          items: mergedItems,
          psmFocusItems: focusItems,
          autoSyncPsm:
            typeof parsed.autoSyncPsm === 'boolean' ? parsed.autoSyncPsm : true,
          beanspotSubItems: beanspotItems,
          autoSyncBeanspot:
            typeof parsed.autoSyncBeanspot === 'boolean' ? parsed.autoSyncBeanspot : true,
        };
      }
    }
  } catch {
    // Ignore storage read errors and fall back to defaults
  }
  return {
    meta: createDefaultMeta(),
    options: createDefaultOptions(),
    mtd: createDefaultMtd(),
    items: DEFAULT_KPI_ITEMS.map((item) => ({ ...item })),
    psmFocusItems: DEFAULT_PSM_FOCUS_ITEMS.map((item) => ({ ...item })),
    autoSyncPsm: true,
    beanspotSubItems: DEFAULT_BEANSPOT_SUB_ITEMS.map((item) => ({ ...item })),
    autoSyncBeanspot: true,
  };
}

function loadHistory(): HistorySnapshot[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export default function App() {
  const initial = useMemo(() => loadDraft(), []);
  const [activeTab, setActiveTab] = useState<ActiveTab>('kalkulator');
  const [meta, setMeta] = useState<StoreMeta>(initial.meta);
  const [options, setOptions] = useState<CalcOptions>(initial.options);
  const [mtd, setMtd] = useState<MtdSettings>(initial.mtd);
  const [items, setItems] = useState<KpiItemInput[]>(initial.items);
  const [psmFocusItems, setPsmFocusItems] = useState<PsmFocusItem[]>(
    initial.psmFocusItems
  );
  const [autoSyncPsm, setAutoSyncPsm] = useState<boolean>(initial.autoSyncPsm);
  const [beanspotSubItems, setBeanspotSubItems] = useState<PsmFocusItem[]>(
    initial.beanspotSubItems
  );
  const [autoSyncBeanspot, setAutoSyncBeanspot] = useState<boolean>(
    initial.autoSyncBeanspot
  );
  const [history, setHistory] = useState<HistorySnapshot[]>(() => loadHistory());
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const summary = useMemo(
    () => computeSummary(items, options, mtd),
    [items, options, mtd]
  );

  const reportText = useMemo(
    () => buildWhatsAppReport(meta, options, summary, psmFocusItems, beanspotSubItems),
    [meta, options, summary, psmFocusItems, beanspotSubItems]
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          meta,
          options,
          mtd,
          items,
          psmFocusItems,
          autoSyncPsm,
          beanspotSubItems,
          autoSyncBeanspot,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [
    meta,
    options,
    mtd,
    items,
    psmFocusItems,
    autoSyncPsm,
    beanspotSubItems,
    autoSyncBeanspot,
  ]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore quota errors
    }
  }, [history]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2600);
  };

  const syncPsmFromFocus = (nextFocus: PsmFocusItem[], shouldSync: boolean) => {
    if (!shouldSync) return;
    const totals = computePsmFocusTotals(nextFocus);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== 'psm') return item;
        return {
          ...item,
          target: totals.hasAnyTarget ? String(totals.totalTarget) : item.target,
          actual: totals.hasAnyActual ? String(totals.totalActual) : item.actual,
        };
      })
    );
  };

  const handleUpdatePsmFocus = (
    id: string,
    field: 'name' | 'target' | 'actual',
    value: string
  ) => {
    setPsmFocusItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      );
      if (field === 'target' || field === 'actual') {
        syncPsmFromFocus(next, autoSyncPsm);
      }
      return next;
    });
  };

  const handleToggleAutoSyncPsm = (enabled: boolean) => {
    setAutoSyncPsm(enabled);
    if (enabled) {
      syncPsmFromFocus(psmFocusItems, true);
    }
  };

  const handleResetPsmFocus = () => {
    setPsmFocusItems(DEFAULT_PSM_FOCUS_ITEMS.map((item) => ({ ...item })));
    showToast('10 item fokus PSM dikosongkan');
  };

  const syncBeanspotFromSubs = (nextSubs: PsmFocusItem[], shouldSync: boolean) => {
    if (!shouldSync) return;
    const totals = computePsmFocusTotals(nextSubs);
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== 'beanspot') return item;
        return {
          ...item,
          target: totals.hasAnyTarget ? String(totals.totalTarget) : item.target,
          actual: totals.hasAnyActual ? String(totals.totalActual) : item.actual,
        };
      })
    );
  };

  const handleUpdateBeanspotSub = (
    id: string,
    field: 'name' | 'target' | 'actual',
    value: string
  ) => {
    setBeanspotSubItems((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      );
      if (field === 'target' || field === 'actual') {
        syncBeanspotFromSubs(next, autoSyncBeanspot);
      }
      return next;
    });
  };

  const handleToggleAutoSyncBeanspot = (enabled: boolean) => {
    setAutoSyncBeanspot(enabled);
    if (enabled) {
      syncBeanspotFromSubs(beanspotSubItems, true);
    }
  };

  const handleResetBeanspotSub = () => {
    setBeanspotSubItems(DEFAULT_BEANSPOT_SUB_ITEMS.map((item) => ({ ...item })));
    showToast('Angka COFFEDAY, IHB, dan RTE dikosongkan');
  };

  const handleUpdateField = (
    id: string,
    field: 'target' | 'actual' | 'weight' | 'unit',
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleCopyText = async (text: string, successMsg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      showToast(successMsg);
    }
  };

  const handleDownloadCsv = () => {
    const csv = buildCsvContent(
      meta,
      options,
      summary,
      psmFocusItems,
      beanspotSubItems
    );
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeStore = (meta.storeCode || meta.storeName || 'toko')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    link.href = url;
    link.download = `pencapaian-${safeStore}-${meta.date || 'hari-ini'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('File CSV berhasil diunduh');
  };

  const handleSaveSnapshot = () => {
    const snapshot: HistorySnapshot = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      meta: { ...meta },
      options: { ...options },
      mtd: { ...mtd },
      items: items.map((item) => ({ ...item })),
      psmFocusItems: psmFocusItems.map((item) => ({ ...item })),
      autoSyncPsm,
      beanspotSubItems: beanspotSubItems.map((item) => ({ ...item })),
      autoSyncBeanspot,
      averagePct:
        options.periodMode === 'mtd' ? summary.paceAveragePct : summary.averagePct,
      achievedCount: summary.achievedCount,
      totalCount: summary.rows.length,
    };
    setHistory((prev) => [snapshot, ...prev]);
    showToast('Disimpan ke riwayat perangkat');
  };

  const handleLoadSnapshot = (snapshot: HistorySnapshot) => {
    setMeta({ ...snapshot.meta });
    setOptions({ ...snapshot.options });
    setMtd({ ...snapshot.mtd });
    const mergedSnapshotItems = snapshot.items.map((item) => ({ ...item }));
    DEFAULT_KPI_ITEMS.forEach((def) => {
      if (!mergedSnapshotItems.some((item) => item.id === def.id)) {
        mergedSnapshotItems.push({ ...def });
      }
    });
    setItems(mergedSnapshotItems);
    setPsmFocusItems(
      Array.isArray(snapshot.psmFocusItems) && snapshot.psmFocusItems.length === 10
        ? snapshot.psmFocusItems.map((item) => ({ ...item }))
        : DEFAULT_PSM_FOCUS_ITEMS.map((item) => ({ ...item }))
    );
    setAutoSyncPsm(
      typeof snapshot.autoSyncPsm === 'boolean' ? snapshot.autoSyncPsm : true
    );
    setBeanspotSubItems(
      Array.isArray(snapshot.beanspotSubItems) && snapshot.beanspotSubItems.length === 3
        ? snapshot.beanspotSubItems.map((item) => ({ ...item }))
        : DEFAULT_BEANSPOT_SUB_ITEMS.map((item) => ({ ...item }))
    );
    setAutoSyncBeanspot(
      typeof snapshot.autoSyncBeanspot === 'boolean' ? snapshot.autoSyncBeanspot : true
    );
    setActiveTab('kalkulator');
    showToast('Data riwayat dimuat ke kalkulator');
  };

  const handleDeleteSnapshot = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
    showToast('Riwayat dihapus');
  };

  const handleFillExample = () => {
    if (options.periodMode === 'mtd') {
      const sampleFocus = SAMPLE_PSM_FOCUS_ITEMS_MTD.map((item) => ({ ...item }));
      const sampleBeanspot = SAMPLE_BEANSPOT_SUB_ITEMS_MTD.map((item) => ({ ...item }));
      setPsmFocusItems(sampleFocus);
      setBeanspotSubItems(sampleBeanspot);
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          target: SAMPLE_TARGETS_MTD[item.id] ?? item.target,
          actual: SAMPLE_ACTUALS_MTD[item.id] ?? item.actual,
        }))
      );
      setMtd((prev) => ({
        elapsedDays: prev.elapsedDays || '21',
        totalDays: prev.totalDays || '30',
      }));
      showToast('Contoh angka bulanan (MTD) & sub-item diisi');
    } else {
      const sampleFocus = SAMPLE_PSM_FOCUS_ITEMS_DAILY.map((item) => ({ ...item }));
      const sampleBeanspot = SAMPLE_BEANSPOT_SUB_ITEMS_DAILY.map((item) => ({ ...item }));
      setPsmFocusItems(sampleFocus);
      setBeanspotSubItems(sampleBeanspot);
      setItems((prev) =>
        prev.map((item) => ({
          ...item,
          actual: SAMPLE_ACTUALS_DAILY[item.id] ?? item.actual,
        }))
      );
      showToast('Contoh angka harian & sub-item diisi');
    }
  };

  const handleResetActuals = () => {
    setItems((prev) => prev.map((item) => ({ ...item, actual: '' })));
    setPsmFocusItems((prev) => prev.map((item) => ({ ...item, actual: '' })));
    setBeanspotSubItems((prev) => prev.map((item) => ({ ...item, actual: '' })));
    showToast('Semua angka aktual dikosongkan');
  };

  const handleSwitchPeriod = (mode: 'daily' | 'mtd') => {
    setOptions((prev) => ({ ...prev, periodMode: mode }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Clean 3-Zone Top Bar Contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('kalkulator');
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Pencapaian Toko
          </a>

          {/* Zone 2: Clean typographic navigation tabs */}
          <nav
            aria-label="Navigasi Utama"
            className="hidden sm:flex items-center gap-6 h-full"
          >
            {(
              [
                { id: 'kalkulator', label: 'Kalkulator' },
                { id: 'grafik', label: 'Grafik' },
                { id: 'riwayat', label: `Riwayat (${history.length})` },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative h-full inline-flex items-center text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active ? 'text-slate-900' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Copy className="w-4 h-4" aria-hidden="true" />
            Salin Laporan
          </button>
        </div>

        {/* Mobile Tab Strip inside same concise header */}
        <div className="sm:hidden border-t border-slate-100 px-4 flex items-center gap-6 h-11 overflow-x-auto">
          {(
            [
              { id: 'kalkulator', label: 'Kalkulator' },
              { id: 'grafik', label: 'Grafik' },
              { id: 'riwayat', label: `Riwayat (${history.length})` },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative h-full inline-flex items-center text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-slate-900' : 'text-slate-500'
                }`}
              >
                {tab.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900"
                  />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Page Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              LAPORAN TOKO KP BOLED (1J5R)
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              PSM · PWP · SERGAP · SUGERR · TEBUS 10K · TELUR · STD · NEW MEMBER · BEANSPOT · STD MEMBER
            </p>
          </div>

          {/* Mode Toggle below header */}
          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg self-start md:self-auto"
            role="group"
            aria-label="Mode Perhitungan"
          >
            <button
              type="button"
              onClick={() => handleSwitchPeriod('daily')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                options.periodMode === 'daily'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Harian / Shift
            </button>
            <button
              type="button"
              onClick={() => handleSwitchPeriod('mtd')}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                options.periodMode === 'mtd'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bulanan (MTD)
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <SummaryStrip summary={summary} options={options} />

        {/* Tab Content */}
        {activeTab === 'kalkulator' && (
          <div className="space-y-5">
            {/* Store Meta & Calculation Controls Panel */}
            <section
              aria-label="Informasi Toko dan Pengaturan Hitung"
              className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 mb-1">
                    Nama Toko
                  </span>
                  <input
                    type="text"
                    value={meta.storeName}
                    onChange={(e) =>
                      setMeta((prev) => ({ ...prev, storeName: e.target.value }))
                    }
                    placeholder="Contoh: Toko Melati"
                    className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 mb-1">
                    Kode Toko
                  </span>
                  <input
                    type="text"
                    value={meta.storeCode}
                    onChange={(e) =>
                      setMeta((prev) => ({ ...prev, storeCode: e.target.value }))
                    }
                    placeholder="Opsional"
                    className="w-full h-10 px-3 text-sm font-mono text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 mb-1">
                    Tanggal
                  </span>
                  <input
                    type="date"
                    value={meta.date}
                    onChange={(e) =>
                      setMeta((prev) => ({ ...prev, date: e.target.value }))
                    }
                    className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                  />
                </label>

                {options.periodMode === 'daily' ? (
                  <label className="block">
                    <span className="block text-xs font-medium text-slate-600 mb-1">
                      Shift
                    </span>
                    <select
                      value={meta.shift}
                      onChange={(e) =>
                        setMeta((prev) => ({
                          ...prev,
                          shift: e.target.value as ShiftType,
                        }))
                      }
                      className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                    >
                      {SHIFT_OPTIONS.map((shift) => (
                        <option key={shift} value={shift}>
                          {shift}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="block">
                      <span className="block text-xs font-medium text-slate-600 mb-1">
                        Hari ke-
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={mtd.elapsedDays}
                        onChange={(e) =>
                          setMtd((prev) => ({ ...prev, elapsedDays: e.target.value }))
                        }
                        className="w-full h-10 px-2.5 text-center font-mono tabular-nums text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                      />
                    </label>
                    <label className="block">
                      <span className="block text-xs font-medium text-slate-600 mb-1">
                        Total Hari
                      </span>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={mtd.totalDays}
                        onChange={(e) =>
                          setMtd((prev) => ({ ...prev, totalDays: e.target.value }))
                        }
                        className="w-full h-10 px-2.5 text-center font-mono tabular-nums text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                      />
                    </label>
                  </div>
                )}

                <label className="block">
                  <span className="block text-xs font-medium text-slate-600 mb-1">
                    Nama Petugas
                  </span>
                  <input
                    type="text"
                    value={meta.staffName}
                    onChange={(e) =>
                      setMeta((prev) => ({ ...prev, staffName: e.target.value }))
                    }
                    placeholder="Opsional"
                    className="w-full h-10 px-3 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600"
                  />
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                {/* Checkboxes for calculation options */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-700">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={options.capAtHundred}
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          capAtHundred: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-sky-600"
                    />
                    Batasi rata-rata maks 100%
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={options.showStdRatio}
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          showStdRatio: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-sky-600"
                    />
                    Tampilkan rasio ke STD
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={options.useWeights}
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          useWeights: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded border-slate-300 text-slate-900 focus:ring-sky-600"
                    />
                    Gunakan bobot (%)
                  </label>
                </div>

                {/* Quick Utility Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFillExample}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" aria-hidden="true" />
                    Isi Contoh
                  </button>
                  <button
                    type="button"
                    onClick={handleResetActuals}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset Aktual
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadCsv}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    Unduh CSV
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveSnapshot}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-sky-700 rounded-md hover:bg-sky-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    Simpan Riwayat
                  </button>
                </div>
              </div>
            </section>

            {/* Main KPI Table */}
            <KpiTable
              summary={summary}
              options={options}
              psmFocusItems={psmFocusItems}
              autoSyncPsm={autoSyncPsm}
              onToggleAutoSyncPsm={handleToggleAutoSyncPsm}
              onUpdatePsmFocus={handleUpdatePsmFocus}
              onResetPsmFocus={handleResetPsmFocus}
              beanspotSubItems={beanspotSubItems}
              autoSyncBeanspot={autoSyncBeanspot}
              onToggleAutoSyncBeanspot={handleToggleAutoSyncBeanspot}
              onUpdateBeanspotSub={handleUpdateBeanspotSub}
              onResetBeanspotSub={handleResetBeanspotSub}
              onUpdateField={handleUpdateField}
            />

            {/* Optional Note Field + Formula Guide */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
              <label className="block bg-white border border-slate-200 rounded-xl p-4 sm:p-5">
                <span className="block text-xs font-medium text-slate-600 mb-2">
                  Catatan Evaluasi / Tindak Lanjut
                </span>
                <textarea
                  rows={2}
                  value={meta.note}
                  onChange={(e) =>
                    setMeta((prev) => ({ ...prev, note: e.target.value }))
                  }
                  placeholder="Contoh: Fokus penawaran Tebus 10K dan pendaftaran member di kasir sore..."
                  className="w-full px-3 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:ring-2 focus:ring-sky-600/20 focus:border-sky-600 resize-y"
                />
              </label>

              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 text-xs text-slate-600 space-y-2">
                <h2 className="text-xs font-semibold text-slate-900">
                  Rumus Perhitungan
                </h2>
                <p>
                  <span className="font-medium text-slate-800">Pencapaian</span> = (Aktual ÷ Target) × 100%
                </p>
                <p>
                  <span className="font-medium text-slate-800">Selisih</span> = Aktual − Target
                </p>
                {options.periodMode === 'mtd' && (
                  <>
                    <p>
                      <span className="font-medium text-slate-800">Target Pro-rata</span> = Target × (Hari ke- ÷ Total Hari)
                    </p>
                    <p>
                      <span className="font-medium text-slate-800">Pace MTD</span> = (Aktual ÷ Target Pro-rata) × 100%
                    </p>
                  </>
                )}
                <p className="text-slate-500 pt-1">
                  Tercapai ≥ 100% · Mendekati 80–99,9% · Kurang &lt; 80%
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'grafik' && (
          <ChartsView
            summary={summary}
            options={options}
            onGoToCalculator={() => setActiveTab('kalkulator')}
          />
        )}

        {activeTab === 'riwayat' && (
          <HistoryView
            history={history}
            onLoadSnapshot={handleLoadSnapshot}
            onDeleteSnapshot={handleDeleteSnapshot}
            onCopyText={handleCopyText}
            onGoToCalculator={() => setActiveTab('kalkulator')}
          />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>Pencapaian Toko — Tersimpan otomatis di perangkat ini</span>
          <span>10 indikator: PSM, PWP, SERGAP, SUGERR, TEBUS 10K, TELUR, STD, NEW MEMBER, BEANSPOT, STD MEMBER</span>
        </div>
      </footer>

      {/* Report Modal */}
      <ReportModal
        open={reportOpen}
        reportText={reportText}
        onClose={() => setReportOpen(false)}
        onCopy={() => handleCopyText(reportText, 'Laporan WhatsApp disalin ke clipboard')}
        onDownloadCsv={handleDownloadCsv}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg shadow-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
