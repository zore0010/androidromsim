import { Lightbulb, LogOut, Search, ShieldAlert } from "lucide-react";
import { APPS } from "./apps";
import { useSimStore } from "../../store/useSimStore";
import { cn } from "../../lib/util";

export function StartMenu() {
  const open = useSimStore((s) => s.startMenuOpen);
  const toggleStartMenu = useSimStore((s) => s.toggleStartMenu);
  const openApp = useSimStore((s) => s.openApp);
  const hints = useSimStore((s) => s.hints);
  const toggleHints = useSimStore((s) => s.toggleHints);
  const backToSelect = useSimStore((s) => s.backToSelect);
  const deviceName = useSimStore((s) => s.deviceId);

  if (!open) return null;

  return (
    <>
      <button
        type="button"
        aria-label="Close Start menu"
        className="absolute inset-0 z-[65] cursor-default bg-black/20"
        onClick={toggleStartMenu}
      />
      <div
        role="dialog"
        aria-label="Start menu"
        className="absolute bottom-14 left-2 z-[72] w-[min(94vw,440px)] overflow-hidden rounded-xl border border-white/10 bg-[#0a1320]/95 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.9)] backdrop-blur-2xl"
      >
        <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-accent/15 font-mono text-[11px] font-bold text-accent">
            LT
          </div>
          <div>
            <div className="text-[12px] font-medium text-slate-100">lab.tech</div>
            <div className="font-mono text-[10px] text-slate-500">WinSim 11 Pro · {deviceName ?? "no device"}</div>
          </div>
          <div className="ml-auto grid h-8 w-8 place-items-center rounded-md text-slate-500">
            <Search className="h-4 w-4" />
          </div>
        </div>

        <div className="p-2">
          <div className="px-2 pt-1 pb-2 font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">Pinned</div>
          <div className="grid grid-cols-3 gap-1">
            {APPS.map((app) => {
              const Icon = app.icon;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className="flex flex-col items-start gap-1.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/[0.07]"
                >
                  <Icon className="h-5 w-5 text-accent/90" aria-hidden="true" />
                  <span className="text-[11px] leading-tight text-slate-200">{app.short}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-white/[0.07] p-2">
          <button type="button" onClick={toggleHints} className="menu-item">
            <Lightbulb className={cn("h-4 w-4", hints ? "text-accent" : "text-slate-500")} />
            Beginner hints
            <span className={cn("ml-auto font-mono text-[10px]", hints ? "text-accent" : "text-slate-500")}>
              {hints ? "ON" : "OFF"}
            </span>
          </button>
          <button type="button" onClick={backToSelect} className="menu-item">
            <LogOut className="h-4 w-4 text-slate-500" />
            Change device
          </button>
        </div>

        <div className="flex items-center gap-2 border-t border-white/[0.07] px-3 py-2 text-[10px] text-slate-500">
          <ShieldAlert className="h-3 w-3" />
          Simulated environment · no real hardware is touched
        </div>
      </div>
    </>
  );
}
