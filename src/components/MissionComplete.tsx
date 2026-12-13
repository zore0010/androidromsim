import { ArrowRight, Award, Clock3, Flame, RotateCcw, ShieldCheck, Sparkles, Trophy } from "lucide-react";
import { deviceById } from "../data/devices";
import { formatDuration } from "../lib/util";
import { cn } from "../lib/util";
import { useSimStore } from "../store/useSimStore";
import type { TechnicianRank } from "../lib/util";
import { Button } from "./ui";

const rankCopy: Record<TechnicianRank, { title: string; body: string }> = {
  S: { title: "Flawless recovery", body: "No bricks, no shortcuts. The shop would hire you." },
  A: { title: "Clean install", body: "One or two bruises, but the phone left the bench alive." },
  B: { title: "It boots — eventually", body: "The flash worked. The process is a story for the forum." },
  C: { title: "Technically alive", body: "The phone survived. So did your curiosity, apparently." },
};

const rankTone: Record<TechnicianRank, { text: string; ring: string; glow: string }> = {
  S: { text: "text-accent", ring: "border-accent/40", glow: "rgba(53,224,200,0.35)" },
  A: { text: "text-[#8fd3ff]", ring: "border-[#8fd3ff]/40", glow: "rgba(143,211,255,0.3)" },
  B: { text: "text-warn", ring: "border-warn/40", glow: "rgba(240,185,90,0.28)" },
  C: { text: "text-slate-400", ring: "border-white/20", glow: "rgba(148,163,184,0.2)" },
};

export function MissionComplete() {
  const mission = useSimStore((s) => s.mission);
  const state = useSimStore();
  if (!mission) return null;

  const device = deviceById(mission.deviceId);
  const tone = rankTone[mission.rank];
  const copy = rankCopy[mission.rank];

  const replay = () => {
    const deviceId = state.deviceId;
    const goal = state.goal;
    state.newRun();
    if (deviceId) state.selectDevice(deviceId);
    if (goal) state.setGoal(goal);
    state.startRun();
  };

  return (
    <div className="fixed inset-0 z-[110] overflow-y-auto bg-[#04070d]/88 p-4 backdrop-blur-md" role="dialog" aria-label="Mission complete">
      <div className="mx-auto flex min-h-full max-w-2xl items-center justify-center">
        <div className="anim-fade-up relative w-full overflow-hidden rounded-2xl border border-white/12 bg-[#0a121d] shadow-[0_50px_140px_-30px_rgba(0,0,0,1)]">
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-64 opacity-70"
            style={{ background: `radial-gradient(60% 100% at 50% 0%, ${tone.glow} 0%, transparent 70%)` }}
            aria-hidden="true"
          />

          <div className="relative px-5 pt-6 pb-5 sm:px-7">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[9px] tracking-[0.24em] text-slate-500 uppercase">
                <Sparkles className="h-3 w-3" /> mission complete
              </span>
              <span className="font-mono text-[9px] text-slate-600">
                {new Date(mission.finishedAt).toLocaleDateString("en-GB")}
              </span>
            </div>

            <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h1 className="text-2xl leading-tight font-semibold tracking-tight text-white sm:text-3xl">
                  {mission.romName} is running.
                </h1>
                <p className="mt-1 text-[12px] text-slate-400">
                  {device?.name ?? mission.deviceName} · <span className="font-mono">{mission.codename}</span> ·{" "}
                  {mission.romKind === "stock" ? "official firmware" : "custom firmware"}
                </p>
                <div className={cn("mt-3 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px]", tone.ring, tone.text)}>
                  <ShieldCheck className="h-3 w-3" /> Boot verified
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "grid h-24 w-24 shrink-0 place-items-center rounded-2xl border bg-black/30",
                    tone.ring,
                  )}
                  style={{ boxShadow: `0 0 45px -12px ${tone.glow}` }}
                >
                  <span className={cn("text-5xl font-black tracking-tight", tone.text)}>{mission.rank}</span>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[12px] leading-5 text-slate-400">
              <span className={cn("font-medium", tone.text)}>{copy.title}.</span> {copy.body}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <Stat icon={<Clock3 className="h-3 w-3" />} label="Bench time" value={formatDuration(mission.elapsedMs)} />
              <Stat icon={<Flame className="h-3 w-3" />} label="Soft bricks" value={String(mission.softBricks)} tone={mission.softBricks ? "text-warn" : "text-slate-100"} />
              <Stat icon={<Flame className="h-3 w-3" />} label="Hard bricks" value={String(mission.hardBricks)} tone={mission.hardBricks ? "text-danger" : "text-slate-100"} />
              <Stat icon={<Trophy className="h-3 w-3" />} label="Score" value={`${mission.score}/100`} />
            </div>

            <div className="mt-4 rounded-lg border border-white/[0.07] bg-black/25 px-3 py-2.5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Award className="h-3 w-3" /> Best rank{" "}
                  <span className={cn("font-mono font-semibold", state.career.bestRank ? rankTone[state.career.bestRank].text : "text-slate-400")}>
                    {state.career.bestRank ?? "—"}
                  </span>
                </span>
                <span>Runs {state.career.runs}</span>
                <span>Booted {state.career.completed}</span>
                <span>
                  Lifetime {state.career.softBricks} soft / {state.career.hardBricks} hard
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <Button variant="primary" onClick={replay} icon={<RotateCcw className="h-4 w-4" />}>
                Replay this setup
              </Button>
              <Button variant="secondary" onClick={state.newRun} icon={<ArrowRight className="h-4 w-4" />}>
                New device
              </Button>
              <Button variant="ghost" onClick={state.clearMission}>
                Keep exploring
              </Button>
            </div>

            <p className="mt-4 text-[9px] leading-4 text-slate-600">
              Rank is based on bricks and whether the selected goal booted. Career stats are stored locally in this browser.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon, label, value, tone }: { icon: React.ReactNode; label: string; value: string; tone?: string }) {
  return (
    <div className="rounded-lg border border-white/[0.07] bg-white/[0.02] px-2.5 py-2">
      <div className="flex items-center gap-1 font-mono text-[8px] tracking-wider text-slate-500 uppercase">
        {icon} {label}
      </div>
      <div className={cn("mt-0.5 font-mono text-[13px] font-semibold tabular-nums", tone ?? "text-slate-100")}>{value}</div>
    </div>
  );
}
