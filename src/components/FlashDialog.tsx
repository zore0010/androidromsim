import { AlertTriangle, CheckCircle2, ChevronRight, Plug, ShieldAlert, Terminal, XCircle } from "lucide-react";
import { useEffect, useRef } from "react";
import { toolLabel } from "../lib/flashEngine";
import { cn, formatBytes } from "../lib/util";
import { useSimStore } from "../store/useSimStore";
import { Button, Progress } from "./ui";

export function FlashDialog() {
  const flash = useSimStore((s) => s.flash);
  const acknowledge = useSimStore((s) => s.acknowledgeFlash);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [flash?.logs.length, flash?.status]);

  if (!flash) return null;

  const done = flash.status === "done";
  const outcome = flash.outcome;
  const tone = !done ? "warn" : outcome === "ok" ? "accent" : outcome === "soft" ? "warn" : "danger";

  const banner =
    !done
      ? null
      : outcome === "ok"
        ? {
            icon: CheckCircle2,
            title: "Flash completed",
            body: "The package wrote cleanly. The device will reboot into the new system.",
          }
        : outcome === "soft"
          ? {
              icon: AlertTriangle,
              title: "Flash failed · bootloop",
              body: "The write was rejected or the system cannot mount data. The device is soft-bricked.",
            }
          : {
              icon: XCircle,
              title: "Critical failure · hard brick",
              body: "The boot chain is broken. Only EDL rescue can bring this phone back.",
            };

  return (
    <div
      className="fixed bottom-16 left-1/2 z-[92] w-[min(94vw,600px)] -translate-x-1/2"
      role="dialog"
      aria-label="Flash progress"
    >
      <div className="anim-fade-up overflow-hidden rounded-xl border border-white/12 bg-[#0a121d]/97 shadow-[0_30px_90px_-18px_rgba(0,0,0,0.95)] backdrop-blur-xl">
        <div className="flex items-center gap-2 border-b border-white/[0.08] bg-white/[0.03] px-3 py-2">
          <span
            className={cn(
              "grid h-7 w-7 place-items-center rounded-md",
              done ? (outcome === "ok" ? "bg-accent/15 text-accent" : "bg-danger/15 text-danger") : "bg-warn/15 text-warn",
            )}
          >
            <Terminal className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[11.5px] font-semibold text-slate-100">
              {done ? "Flash finished" : "Flashing…"} · {toolLabel(flash.tool)}
            </div>
            <div className="truncate font-mono text-[9px] text-slate-500">{flash.fileName}</div>
          </div>
          <span className="ml-auto shrink-0 font-mono text-[10px] tabular-nums text-slate-400">{Math.round(flash.progress)}%</span>
        </div>

        <div className="px-3 pt-2.5">
          <Progress value={flash.progress} tone={tone} />
          <div className="mt-1 flex flex-wrap items-center justify-between gap-1 font-mono text-[8.5px] text-slate-500">
            <span>
              {formatBytes(Math.round((flash.totalMB * 1024 * 1024 * flash.progress) / 100))} /{" "}
              {formatBytes(flash.totalMB * 1024 * 1024)}
            </span>
            <span className="inline-flex items-center gap-1">
              {!done ? (
                <>
                  <Plug className="h-2.5 w-2.5 text-danger" /> Unplugging now will brick the device
                </>
              ) : (
                <>
                  <ShieldAlert className="h-2.5 w-2.5" /> {flash.risks.length} issue(s) detected
                </>
              )}
            </span>
          </div>
        </div>

        {banner ? (
          <div
            className={cn(
              "mx-3 mt-2 flex items-start gap-2 rounded-lg border px-2.5 py-2",
              outcome === "ok" ? "border-accent/25 bg-accent/[0.06]" : outcome === "soft" ? "border-warn/25 bg-warn/[0.06]" : "border-danger/30 bg-danger/[0.08]",
            )}
          >
            <banner.icon className={cn("mt-0.5 h-4 w-4 shrink-0", outcome === "ok" ? "text-accent" : outcome === "soft" ? "text-warn" : "text-danger")} />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-100">{banner.title}</div>
              <div className="mt-0.5 text-[10px] leading-4 text-slate-400">{banner.body}</div>
              {flash.risks.length ? (
                <ul className="mt-1.5 space-y-1">
                  {flash.risks.map((risk) => (
                    <li key={risk.code} className="flex items-start gap-1.5 text-[9px] leading-4 text-slate-400">
                      <span
                        className={cn(
                          "mt-1 h-1 w-1 shrink-0 rounded-full",
                          risk.severity === "hard" ? "bg-danger" : "bg-warn",
                        )}
                      />
                      <span>
                        <span className={cn("font-mono text-[8px]", risk.severity === "hard" ? "text-danger" : "text-warn")}>
                          {risk.severity.toUpperCase()}
                        </span>{" "}
                        {risk.message}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}

        <div ref={logRef} className="mx-3 mt-2 h-32 overflow-y-auto rounded-lg border border-white/[0.07] bg-black/50 p-2 font-mono text-[9px] leading-4">
          {flash.logs.map((line) => (
            <div
              key={line.id}
              className={cn(
                "break-words whitespace-pre-wrap",
                line.kind === "error" ? "text-[#ff9b9b]" : line.kind === "muted" ? "text-slate-500" : "text-slate-300",
              )}
            >
              {line.text}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-2.5">
          <span className="font-mono text-[8.5px] text-slate-600">
            {done ? "Review the log, then continue." : "Keep the phone connected to COM5."}
          </span>
          {done ? (
            <Button variant={outcome === "ok" ? "primary" : "danger"} size="sm" onClick={acknowledge} icon={<ChevronRight className="h-3.5 w-3.5" />}>
              {outcome === "ok" ? "Boot the device" : "Acknowledge"}
            </Button>
          ) : (
            <span className="inline-flex items-center gap-1 rounded bg-danger/10 px-2 py-1 font-mono text-[9px] text-[#ffb3b3]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" /> writing
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
