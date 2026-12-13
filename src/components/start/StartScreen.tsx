import {
  ArrowRight,
  BatteryFull,
  Check,
  ChevronRight,
  Cpu,
  HardDrive,
  Lock,
  Monitor,
  Play,
  RotateCcw,
  ShieldAlert,
  Smartphone,
  Timer,
  Trophy,
  Usb,
  Wrench,
} from "lucide-react";
import { devices, difficultyLabels, brandNames, unlockLabels } from "../../data/devices";
import { familiesForBrand, romFamilies } from "../../data/roms";
import type { Device } from "../../data/types";
import type { CSSProperties } from "react";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";
import { Button, SegBar } from "../ui";

const unlockSteps: Record<Device["brand"], string[]> = {
  xiaomew: ["Bind Mii account", "168 h wait + quota", "FastBootX unlock", "Confirm on phone"],
  samsing: ["OEM unlocking", "Vol+ / Vol− + USB", "Hold Vol+ 3 s", "Odon flash"],
  goggle: ["OEM unlocking", "Volume Down + Power", "fastbootx unlock", "Confirm on phone"],
};

const rankTone: Record<string, string> = {
  S: "text-accent",
  A: "text-[#8fd3ff]",
  B: "text-warn",
  C: "text-slate-400",
};

export function StartScreen() {
  const deviceId = useSimStore((s) => s.deviceId);
  const goal = useSimStore((s) => s.goal);
  const career = useSimStore((s) => s.career);
  const hasSave = useSimStore((s) => Boolean(s.deviceId && s.runStartedAt));
  const selectDevice = useSimStore((s) => s.selectDevice);
  const setGoal = useSimStore((s) => s.setGoal);
  const startRun = useSimStore((s) => s.startRun);
  const resumeRun = useSimStore((s) => s.resumeRun);
  const resetAll = useSimStore((s) => s.resetAll);

  const device = devices.find((d) => d.id === deviceId) ?? null;
  const goals = device ? familiesForBrand(device.brand) : romFamilies.filter((f) => f.kind !== "stock");
  const selectedGoal = goal ? romFamilies.find((f) => f.id === goal.familyId) ?? null : null;

  const chooseDevice = (next: Device) => {
    selectDevice(next.id);
    const allowed = familiesForBrand(next.brand).map((f) => f.id);
    if (goal && !allowed.includes(goal.familyId)) setGoal(null);
  };

  return (
    <div className="relative h-full overflow-y-auto wallpaper">
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="start-glow pointer-events-none absolute inset-x-0 top-0 h-[520px]" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-6 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-lg border border-accent/30 bg-accent/10">
              <Smartphone className="h-5 w-5 text-accent" />
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.28em] text-accent/80">SIMSERIES · 2026</div>
              <div className="text-sm font-semibold tracking-tight text-slate-100">Android ROM Flashing Simulator</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="chip border-accent/25 bg-accent/[0.08] text-accent/90">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Browser build · no install
            </span>
            <button
              onClick={resetAll}
              className="btn-ghost px-2 text-[11px] text-slate-400"
              title="Clear saved session and career data"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </header>

        <section className="mt-14 grid items-end gap-10 lg:mt-20 lg:grid-cols-[1.25fr_0.75fr]">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] tracking-[0.2em] text-slate-500 uppercase">
              <span className="h-px w-8 bg-slate-600" /> Bootloader lab, session 01
            </div>
            <h1 className="mt-5 max-w-[19ch] text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-white">
              Learn the flash.
              <br />
              <span className="text-accent">Keep the phone.</span>
            </h1>
            <p className="mt-6 max-w-[56ch] text-[15px] leading-relaxed text-slate-400">
              A working Windows desktop, a phone that reacts to every key, and a firmware scene that punishes shortcuts.
              Install drivers, verify checksums, earn an unlock, then brick it anyway — and bring it back from EDL.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                disabled={!device}
                onClick={startRun}
                className="h-11 px-5 text-[13px]"
                icon={<Play className="h-4 w-4" />}
              >
                {device ? `Enter the lab with ${device.name}` : "Select a device to begin"}
              </Button>
              {hasSave ? (
                <Button
                  variant="secondary"
                  onClick={resumeRun}
                  className="h-11 px-4 text-[13px]"
                  icon={<ArrowRight className="h-4 w-4" />}
                >
                  Resume saved session
                </Button>
              ) : null}
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-2">
                <Usb className="h-3.5 w-3.5 text-slate-400" /> Real ADB &amp; fastboot syntax
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldAlert className="h-3.5 w-3.5 text-slate-400" /> Seeded, reproducible bricks
              </span>
              <span className="inline-flex items-center gap-2">
                <Timer className="h-3.5 w-3.5 text-slate-400" /> Fast-forwardable clock
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-black/25 p-5">
            <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">
              <span>Technician file</span>
              <Trophy className="h-3.5 w-3.5 text-slate-500" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-white/[0.03] p-2.5">
                <div className="text-xl font-semibold tabular-nums text-white">{career.runs}</div>
                <div className="font-mono text-[9px] tracking-widest text-slate-500 uppercase">Runs</div>
              </div>
              <div className="rounded-lg bg-white/[0.03] p-2.5">
                <div className="text-xl font-semibold tabular-nums text-white">{career.completed}</div>
                <div className="font-mono text-[9px] tracking-widest text-slate-500 uppercase">Booted</div>
              </div>
              <div className="rounded-lg bg-white/[0.03] p-2.5">
                <div className={cn("text-xl font-semibold", career.bestRank ? rankTone[career.bestRank] : "text-slate-500")}>
                  {career.bestRank ?? "—"}
                </div>
                <div className="font-mono text-[9px] tracking-widest text-slate-500 uppercase">Best</div>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-white/[0.06] px-3 py-2 text-[11px]">
              <span className="text-slate-500">Bricks survived</span>
              <span className="font-mono text-slate-300">
                {career.softBricks} soft / {career.hardBricks} hard
              </span>
            </div>
            {career.entries.length ? (
              <div className="mt-4 space-y-1.5">
                {career.entries.slice(0, 3).map((entry) => (
                  <div key={`${entry.date}-${entry.romName}`} className="flex items-center gap-2 text-[11px] text-slate-400">
                    <span className={cn("w-4 font-mono font-bold", rankTone[entry.rank])}>{entry.rank}</span>
                    <span className="truncate">{entry.romName}</span>
                    <span className="ml-auto shrink-0 font-mono text-[10px] text-slate-600">{entry.deviceName}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-[11px] leading-relaxed text-slate-600">
                No sessions logged yet. Your first device is waiting below.
              </p>
            )}
          </div>
        </section>

        <section className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="font-mono text-[10px] tracking-[0.24em] text-slate-500 uppercase">Step 01 · Hardware</div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">Choose a patient</h2>
            </div>
            <div className="text-[11px] text-slate-500">Every model ships a different unlock path, chipset and regional SKU.</div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {devices.map((d) => {
              const selected = d.id === deviceId;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => chooseDevice(d)}
                  data-selected={selected}
                  aria-pressed={selected}
                  style={{ "--card-accent": d.accent } as CSSProperties}
                  className="device-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-[10px] tracking-[0.2em] uppercase" style={{ color: d.accent }}>
                        {brandNames[d.brand]}
                      </div>
                      <div className="mt-1 text-[15px] font-semibold text-white">{d.name}</div>
                      <div className="mt-1 font-mono text-[11px] text-slate-500">
                        {d.codename} · {d.region} SKU
                      </div>
                    </div>
                    <div
                      className={cn(
                        "grid h-6 w-6 place-items-center rounded-full border",
                        selected ? "border-transparent bg-accent text-[#04201c]" : "border-white/15 text-transparent",
                      )}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  </div>

                  <p className="text-[12px] leading-5 text-slate-400">{d.blurb}</p>

                  <div className="grid grid-cols-3 gap-2 border-t border-white/[0.06] pt-3 text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Cpu className="h-3 w-3" /> {d.vendor}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Monitor className="h-3 w-3" /> {d.display.split("·")[1]?.trim() ?? "120 Hz"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <HardDrive className="h-3 w-3" /> {d.storage.split(" ")[0]}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <SegBar level={d.difficulty} />
                      <span className="text-[10px] text-slate-500">{difficultyLabels[d.difficulty]}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                      <Lock className="h-3 w-3" /> {unlockLabels[d.brand].split("·")[0]}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5">
            <div className="font-mono text-[10px] tracking-[0.24em] text-slate-500 uppercase">Step 02 · Target</div>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-white">Pick a goal, or improvise</h2>
            <p className="mt-1 text-[12px] text-slate-400">
              {device
                ? `Builds listed below are supported by ${device.name} (${device.codename}).`
                : "Select a device first — the list filters to supported ROMs."}
            </p>

            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Target ROM">
              <button
                type="button"
                onClick={() => setGoal(null)}
                aria-pressed={!goal}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left text-[12px] transition-colors",
                  !goal
                    ? "border-accent/50 bg-accent/[0.08] text-accent"
                    : "border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.05]",
                )}
              >
                <span className="font-medium">Free hunt</span>
                <span className="mt-0.5 block text-[10px] text-slate-500">Any working custom ROM ends the session</span>
              </button>
              {goals.map((f) => {
                const active = goal?.familyId === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    disabled={!device}
                    onClick={() => setGoal({ familyId: f.id })}
                    aria-pressed={active}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-left text-[12px] transition-colors disabled:opacity-40",
                      active
                        ? "border-accent/50 bg-accent/[0.08] text-accent"
                        : "border-white/10 bg-white/[0.02] text-slate-300 hover:bg-white/[0.05]",
                    )}
                  >
                    <span className="flex items-center gap-1.5 font-medium">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: f.accent }} />
                      {f.name}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-slate-500">{f.tagline}</span>
                  </button>
                );
              })}
            </div>

            {selectedGoal ? (
              <div className="mt-4 rounded-lg border border-white/[0.07] bg-black/20 p-3 text-[12px] leading-relaxed text-slate-400">
                <span className="font-medium text-slate-200">{selectedGoal.name}:</span> {selectedGoal.description}
              </div>
            ) : null}
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-5">
            <div className="font-mono text-[10px] tracking-[0.24em] text-slate-500 uppercase">Unlock route</div>
            {device ? (
              <>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-lg font-semibold text-white">{brandNames[device.brand]}</span>
                  <span className="font-mono text-[11px] text-slate-500">{device.codename}</span>
                </div>
                <ol className="mt-4 space-y-2">
                  {unlockSteps[device.brand].map((step, index) => (
                    <li key={step} className="flex items-center gap-2.5 text-[12px] text-slate-400">
                      <span className="grid h-5 w-5 place-items-center rounded-full border border-white/10 font-mono text-[9px] text-slate-500">
                        {index + 1}
                      </span>
                      {step}
                    </li>
                  ))}
                </ol>
                <div className="mt-4 flex items-center justify-between rounded-lg bg-black/25 px-3 py-2 text-[10px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <BatteryFull className="h-3 w-3" /> {device.battery}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Wrench className="h-3 w-3" /> {device.oemSkin}
                  </span>
                </div>
              </>
            ) : (
              <p className="mt-4 text-[12px] text-slate-500">No device selected.</p>
            )}
          </div>
        </section>

        <section className="mt-12 rounded-xl border border-accent/20 bg-accent/[0.04] p-5 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <div className="flex items-center gap-2 text-[13px] font-medium text-white">
              <Wrench className="h-4 w-4 text-accent" />
              {device ? `Ready: ${device.name} · ${device.codename} · ${device.region}` : "Pick a device to unlock the lab"}
            </div>
            <p className="mt-1 max-w-[70ch] text-[11px] leading-relaxed text-slate-400">
              {selectedGoal
                ? `Goal: boot ${selectedGoal.name}. ${selectedGoal.kind === "modded" ? "Modded OEM build — expect extra warnings." : "Community build — verify the codename and hash before you flash."}`
                : "Free hunt: any working custom ROM completes the session. Bricks still count against your rank."}
            </p>
          </div>
          <div className="mt-4 flex shrink-0 items-center gap-2 sm:mt-0">
            <Button
              variant="primary"
              onClick={startRun}
              disabled={!device}
              className="h-10 px-4 text-[12px]"
              icon={<ChevronRight className="h-4 w-4" />}
            >
              Start session
            </Button>
          </div>
        </section>

        <footer className="mt-10 flex flex-col gap-2 border-t border-white/[0.06] pt-5 text-[10px] leading-relaxed text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Brand, ROM and tool names in the lab are parodies. LineageOS, GrapheneOS, crDroid and Evolution X are
            referenced as community projects. This is a simulation — never flash a real device based on a game.
          </p>
          <span className="font-mono tracking-widest whitespace-nowrap">WINSIM 11 · BUILD 26.1</span>
        </footer>
      </div>
    </div>
  );
}
