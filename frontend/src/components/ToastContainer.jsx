import { useToast } from '../context/ToastContext';
import { CheckCircle, XCircle, Info, X } from 'lucide-react';

const ICON_MAP = {
  success: CheckCircle,
  error: XCircle,
  info: Info,
};

const BG_MAP = {
  success: 'bg-green-500/10 border-green-500/20',
  error: 'bg-red-500/10 border-red-500/20',
  info: 'bg-blue-500/10 border-blue-500/20',
};

const ICON_COLOR_MAP = {
  success: 'text-green-600',
  error: 'text-red-600',
  info: 'text-blue-600',
};

const ToastContainer = () => {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const Icon = ICON_MAP[toast.type] || Info;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg backdrop-blur-md ${BG_MAP[toast.type] || BG_MAP.info} animate-slide-in-right`}
          >
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${ICON_COLOR_MAP[toast.type] || ICON_COLOR_MAP.info}`} />
            <p className="flex-1 text-sm font-medium text-text min-w-0">{toast.message}</p>
            <button onClick={() => removeToast(toast.id)} className="text-text3 hover:text-text transition-colors shrink-0 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
