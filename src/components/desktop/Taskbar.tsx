import { Lightbulb, Wifi, Volume2, BatteryMedium, Plus } from "lucide-react";
import { useState } from "react";
import { APPS } from "./apps";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";

function formatClock(offset: number) {
  const date = new Date(Date.now() + offset);
  return {
    time: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
    day: date.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }),
    long: date.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" }),
  };
}

export function Taskbar() {
  const windows = useSimStore((s) => s.windows);
  const focused = useSimStore((s) => s.focused);
  const startMenuOpen = useSimStore((s) => s.startMenuOpen);
  const toggleStartMenu = useSimStore((s) => s.toggleStartMenu);
  const openApp = useSimStore((s) => s.openApp);
  const focusApp = useSimStore((s) => s.focusApp);
  const minimizeApp = useSimStore((s) => s.minimizeApp);
  const hints = useSimStore((s) => s.hints);
  const toggleHints = useSimStore((s) => s.toggleHints);
  const simOffsetMs = useSimStore((s) => s.simOffsetMs);
  const fastForward = useSimStore((s) => s.fastForward);

  const [clockOpen, setClockOpen] = useState(false);
  const clock = formatClock(simOffsetMs);

  return (
    <>
      <div className="absolute inset-x-0 bottom-0 z-[70] flex h-12 items-center gap-1 border-t border-white/10 bg-[#070d17]/90 px-2 backdrop-blur-2xl">
        <button
          type="button"
          onClick={toggleStartMenu}
          aria-label="Open Start menu"
          aria-expanded={startMenuOpen}
          className={cn(
            "grid h-9 w-9 place-items-center rounded-md transition-colors",
            startMenuOpen ? "bg-white/15 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white",
          )}
        >
          <span className="grid grid-cols-2 gap-[3px]">
            <span className="h-[7px] w-[7px] rounded-[1px] bg-accent" />
            <span className="h-[7px] w-[7px] rounded-[1px] bg-[#7d8cff]" />
            <span className="h-[7px] w-[7px] rounded-[1px] bg-slate-300" />
            <span className="h-[7px] w-[7px] rounded-[1px] bg-slate-500" />
          </span>
        </button>

        <div className="mx-1 h-6 w-px bg-white/10" aria-hidden="true" />

        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
          {APPS.map((app) => {
            const win = windows[app.id];
            const Icon = app.icon;
            const active = win.open && (focused === app.id || win.minimized);
            return (
              <button
                key={app.id}
                type="button"
                title={app.title}
                aria-label={app.title}
                data-active={active}
                onClick={() => {
                  if (win.open && focused === app.id) minimizeApp(app.id);
                  else if (win.open) focusApp(app.id);
                  else openApp(app.id);
                }}
                className="taskbar-btn shrink-0"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span className="hidden text-[11px] xl:inline">{app.short}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={toggleHints}
          aria-pressed={hints}
          title="Toggle beginner hints"
          className={cn(
            "taskbar-btn ml-1 shrink-0",
            hints && "text-accent",
          )}
        >
          <Lightbulb className="h-4 w-4" aria-hidden="true" />
          <span className="hidden text-[11px] lg:inline">Hints</span>
        </button>

        <div className="hidden items-center gap-1 px-2 text-slate-400 sm:flex">
          <Wifi className="h-4 w-4" aria-hidden="true" />
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <BatteryMedium className="h-4 w-4" aria-hidden="true" />
        </div>

        <button
          type="button"
          onClick={() => setClockOpen((v) => !v)}
          aria-expanded={clockOpen}
          aria-label="Lab clock and time travel"
          className="flex shrink-0 flex-col items-end rounded-md px-2 py-1 leading-tight hover:bg-white/10"
        >
          <span className="font-mono text-[11px] text-slate-200">{clock.time}</span>
          <span className="font-mono text-[9px] text-slate-500">{clock.day}</span>
        </button>
      </div>

      {clockOpen ? (
        <>
          <button
            type="button"
            aria-label="Close clock"
            className="absolute inset-0 z-[68] cursor-default"
            onClick={() => setClockOpen(false)}
          />
          <div className="absolute right-2 bottom-14 z-[75] w-[280px] rounded-xl border border-white/10 bg-[#0b1421]/95 p-3 shadow-2xl backdrop-blur-xl">
            <div className="font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">Simulated clock</div>
            <div className="mt-1 text-2xl font-semibold tracking-tight text-white">{clock.time}</div>
            <div className="text-[11px] text-slate-400">
              {clock.long} · {clock.day}
            </div>
            <div className="mt-3 rounded-lg border border-white/[0.07] bg-black/25 px-3 py-2 text-[10px] leading-relaxed text-slate-500">
              Xiaomew waits and daily quotas run on this clock. Advancing it does not affect real time.
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button type="button" className="btn-secondary h-8 gap-1 text-[11px]" onClick={() => fastForward(24)}>
                <Plus className="h-3 w-3" /> 1 day
              </button>
              <button type="button" className="btn-secondary h-8 gap-1 text-[11px]" onClick={() => fastForward(168)}>
                <Plus className="h-3 w-3" /> 7 days
              </button>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
