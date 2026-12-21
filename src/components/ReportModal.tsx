import { Check, Copy, Download, X } from 'lucide-react';
import { useState } from 'react';

interface ReportModalProps {
  open: boolean;
  reportText: string;
  onClose: () => void;
  onCopy: () => void;
  onDownloadCsv: () => void;
}

export default function ReportModal({
  open,
  reportText,
  onClose,
  onCopy,
  onDownloadCsv,
}: ReportModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopyClick = () => {
    onCopy();
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 id="report-modal-title" className="text-base font-semibold text-slate-900">
              Format Laporan Siap Kirim
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Salin teks ini untuk dikirim ke grup WhatsApp toko atau unduh sebagai CSV.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5">
          <pre className="w-full max-h-[360px] overflow-y-auto p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs leading-relaxed text-slate-800 whitespace-pre-wrap select-all">
            {reportText}
          </pre>
        </div>

        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onDownloadCsv}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            Unduh CSV
          </button>
          <button
            type="button"
            onClick={handleCopyClick}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                Salin Teks WhatsApp
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
