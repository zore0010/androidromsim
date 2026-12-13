import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "../../lib/util";
import type { ToastKind } from "../../store/types";
import { useSimStore } from "../../store/useSimStore";

const icons: Record<ToastKind, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warn: AlertTriangle,
  error: XCircle,
};

const tones: Record<ToastKind, string> = {
  info: "text-[#8fb8ff]",
  success: "text-accent",
  warn: "text-warn",
  error: "text-danger",
};

export function ToastHub() {
  const toasts = useSimStore((s) => s.toasts);
  const dismissToast = useSimStore((s) => s.dismissToast);

  if (!toasts.length) return null;

  return (
    <div className="absolute right-3 bottom-14 z-[85] flex w-[min(90%,340px)] flex-col gap-2" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = icons[toast.kind];
        return (
          <div
            key={toast.id}
            className="anim-toast flex items-start gap-2.5 rounded-lg border border-white/10 bg-[#0c1523]/95 p-2.5 shadow-xl backdrop-blur-xl"
          >
            <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", tones[toast.kind])} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <div className="text-[12px] leading-tight font-medium text-slate-100">{toast.title}</div>
              {toast.message ? (
                <div className="mt-0.5 text-[11px] leading-snug text-slate-400">{toast.message}</div>
              ) : null}
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="grid h-5 w-5 shrink-0 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
