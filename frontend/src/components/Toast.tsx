import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { CheckCircle2, Info, X, AlertCircle } from "lucide-react";

export type ToastVariant = "success" | "error" | "info";

type Toast = {
  id: number;
  message: string;
  variant: ToastVariant;
  durationMs: number;
};

type ToastContextValue = {
  show: (message: string, options?: { variant?: ToastVariant; durationMs?: number }) => void;
  success: (message: string, durationMs?: number) => void;
  error: (message: string, durationMs?: number) => void;
  info: (message: string, durationMs?: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

const variantIcon: Record<ToastVariant, ReactNode> = {
  success: <CheckCircle2 size={18} />,
  error: <AlertCircle size={18} />,
  info: <Info size={18} />,
};

const variantClass: Record<ToastVariant, string> = {
  success: "toast toast-success",
  error: "toast toast-error",
  info: "toast toast-info",
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback<ToastContextValue["show"]>(
    (message, options) => {
      idRef.current += 1;
      const id = idRef.current;
      const toast: Toast = {
        id,
        message,
        variant: options?.variant ?? "info",
        durationMs: options?.durationMs ?? 3200,
      };
      setToasts((current) => [...current, toast]);
      window.setTimeout(() => dismiss(id), toast.durationMs);
    },
    [dismiss],
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      show,
      success: (message, durationMs) => show(message, { variant: "success", durationMs }),
      error: (message, durationMs) => show(message, { variant: "error", durationMs }),
      info: (message, durationMs) => show(message, { variant: "info", durationMs }),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}) {
  // Mount animation triggers a reflow so transitions re-run on subsequent toasts.
  const [mountedIds, setMountedIds] = useState<Set<number>>(new Set());
  useEffect(() => {
    setMountedIds((current) => {
      const next = new Set(current);
      for (const toast of toasts) next.add(toast.id);
      return next;
    });
  }, [toasts]);

  return (
    <div className="toast-viewport" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`${variantClass[toast.variant]} ${mountedIds.has(toast.id) ? "toast-enter" : ""}`}
          role={toast.variant === "error" ? "alert" : "status"}
        >
          <span className="toast-icon">{variantIcon[toast.variant]}</span>
          <span className="toast-message">{toast.message}</span>
          <button
            type="button"
            className="toast-close"
            aria-label="Dismiss"
            onClick={() => onDismiss(toast.id)}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
