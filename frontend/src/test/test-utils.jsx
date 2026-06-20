import { ToastProvider } from '../context/ToastContext';

export function withProviders(ui) {
  return <ToastProvider>{ui}</ToastProvider>;
}
