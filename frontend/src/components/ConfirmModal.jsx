import { AlertTriangle, Loader2, X } from 'lucide-react';

export default function ConfirmModal({ isOpen, onCancel, onConfirm, title, message, confirmText, cancelText, isLoading, confirmVariant }) {
  if (!isOpen) return null;

  const btnColor = confirmVariant === 'danger'
    ? 'bg-red-500 hover:bg-red-600'
    : 'bg-gradient-to-r from-purple-600 to-cyan-500 hover:shadow-lg hover:shadow-purple-500/30';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-bg2 rounded-2xl border border-border shadow-xl w-full max-w-md animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="font-display text-xl font-bold text-text">{title}</h2>
          <button onClick={onCancel} className="w-8 h-8 rounded-lg bg-bg hover:bg-bg3 flex items-center justify-center text-text2 hover:text-text transition-all cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <p className="text-text2 leading-relaxed">{message}</p>
          </div>
          <div className="flex gap-3">
            <button onClick={onCancel} disabled={isLoading}
              className="flex-1 py-3 bg-bg border border-border rounded-xl text-text2 font-semibold text-sm hover:bg-bg3 transition-all cursor-pointer disabled:opacity-50">
              {cancelText || 'Cancel'}
            </button>
            <button onClick={onConfirm} disabled={isLoading}
              className={`flex-1 py-3 rounded-xl font-bold text-white text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer ${btnColor}`}>
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isLoading ? 'Deleting...' : (confirmText || 'Delete')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
