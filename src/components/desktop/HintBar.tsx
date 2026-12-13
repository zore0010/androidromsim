import { ArrowUpRight, Lightbulb, X } from "lucide-react";
import { getHint } from "../../lib/hints";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";

export function HintBar() {
  const state = useSimStore();
  const { hints, toggleHints, openApp } = state;
  if (!hints) return null;

  const hint = getHint(state);

  return (
    <div className="absolute bottom-14 left-3 z-[66] w-[min(58%,540px)]">
      <div
        className={cn(
          "flex items-start gap-2.5 rounded-lg border bg-[#0a1420]/92 px-2.5 py-2 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.9)] backdrop-blur-xl",
          hint.tone === "danger"
            ? "border-danger/30"
            : hint.tone === "warn"
              ? "border-warn/25"
              : "border-accent/20",
        )}
      >
        <div
          className={cn(
            "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md",
            hint.tone === "danger"
              ? "bg-danger/15 text-danger"
              : hint.tone === "warn"
                ? "bg-warn/15 text-warn"
                : "bg-accent/12 text-accent",
          )}
        >
          <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="font-mono text-[9px] tracking-[0.16em] text-slate-500 uppercase">
              Step {hint.step}/{hint.total}
            </span>
            <span className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: hint.total }).map((_, i) => (
                <span
                  key={i}
                  className={cn(
                    "h-1 w-3 rounded-full",
                    i + 1 < hint.step ? "bg-accent/60" : i + 1 === hint.step ? "bg-accent" : "bg-white/10",
                  )}
                />
              ))}
            </span>
            <span className="text-[12px] font-medium text-slate-100">{hint.title}</span>
          </div>
          <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-400">{hint.body}</p>
        </div>

        {hint.app && hint.action ? (
          <button
            type="button"
            onClick={() => openApp(hint.app!)}
            className="mt-0.5 inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-white/[0.05] px-2 py-1.5 text-[11px] font-medium text-slate-200 hover:bg-white/[0.12]"
          >
            {hint.action}
            <ArrowUpRight className="h-3 w-3" />
          </button>
        ) : null}

        <button
          type="button"
          aria-label="Turn off hints"
          onClick={toggleHints}
          className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
