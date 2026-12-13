import {
  AlertTriangle,
  Cable,
  ChevronDown,
  Cpu,
  Power,
  RotateCcw,
  Smartphone,
  TerminalSquare,
  Unplug,
  Usb,
  Volume1,
  Volume2,
  Wrench,
} from "lucide-react";
import { useRef, useState } from "react";
import { deviceById } from "../../data/devices";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";
import { PhoneScreen } from "./PhoneScreen";

const modeLabel: Record<string, string> = {
  off: "Powered off",
  os: "Android running",
  custom: "Android running",
  bootloader: "Fastboot",
  download: "Download Mode",
  recovery: "Recovery",
  bootloop: "Bootloop",
  dead: "No boot chain",
  edl: "Qualcomm 9008",
};

export function PhonePanel({ compact = false }: { compact?: boolean }) {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const phone = state.phone;
  const [combosOpen, setCombosOpen] = useState(false);
  const longPress = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longFired = useRef(false);

  const flashing = state.flash?.status === "running";
  const inDownload = phone.boot === "download";
  const dead = phone.boot === "dead";
  const noResponse = phone.boot === "dead" || phone.boot === "edl";

  const startPower = () => {
    longFired.current = false;
    if (longPress.current) clearTimeout(longPress.current);
    longPress.current = setTimeout(() => {
      longFired.current = true;
      state.powerLongPress();
    }, 650);
  };

  const endPower = () => {
    if (longPress.current) {
      clearTimeout(longPress.current);
      longPress.current = null;
    }
    if (!longFired.current) state.powerTap();
  };

  const startVolume = (dir: "up" | "down") => {
    if (dir === "up" && inDownload) {
      state.holdDownloadUnlock(true);
      return;
    }
    state.volumeTap(dir);
  };

  const endVolume = (dir: "up" | "down") => {
    if (dir === "up" && inDownload) state.holdDownloadUnlock(false);
  };

  const toggleCable = () => {
    if (phone.connected) state.unplugCable();
    else state.plugCable();
  };

  const keyProps = (kind: "power" | "up" | "down") => {
    if (kind === "power") {
      return {
        onPointerDown: (e: React.PointerEvent) => {
          e.preventDefault();
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          startPower();
        },
        onPointerUp: () => endPower(),
        onPointerCancel: () => {
          if (longPress.current) clearTimeout(longPress.current);
        },
        onPointerLeave: () => {
          if (longPress.current) clearTimeout(longPress.current);
        },
        onClick: (e: React.MouseEvent) => e.preventDefault(),
      };
    }
    const dir = kind === "up" ? ("up" as const) : ("down" as const);
    return {
      onPointerDown: (e: React.PointerEvent) => {
        e.preventDefault();
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        startVolume(dir);
      },
      onPointerUp: () => endVolume(dir),
      onPointerCancel: () => endVolume(dir),
      onPointerLeave: () => endVolume(dir),
      onClick: (e: React.MouseEvent) => e.preventDefault(),
    };
  };

  return (
    <aside className="flex h-full min-h-0 flex-col border-l border-white/10 bg-[#070c14]">
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2">
        <span className="grid h-7 w-7 place-items-center rounded-md bg-white/[0.05]">
          <Smartphone className="h-3.5 w-3.5 text-accent" />
        </span>
        <div className="min-w-0">
          <div className="truncate text-[11px] font-semibold text-slate-100">{device?.name ?? "No device"}</div>
          <div className="font-mono text-[9px] text-slate-500">
            {device?.codename ?? "—"} · SIM4A22091
          </div>
        </div>
        <span
          className={cn(
            "ml-auto shrink-0 rounded-full border px-1.5 py-0.5 font-mono text-[8px]",
            noResponse
              ? "border-danger/30 bg-danger/10 text-[#ffb3b3]"
              : phone.boot === "bootloop"
                ? "border-warn/30 bg-warn/10 text-warn"
                : phone.boot === "off"
                  ? "border-white/10 bg-white/[0.03] text-slate-500"
                  : "border-accent/25 bg-accent/[0.06] text-accent",
          )}
        >
          {modeLabel[phone.boot]}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-[min(100%,290px)]">
            <div className="phone-shell relative aspect-[9/19.4] rounded-[2.4rem] p-[7px]">
              <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-black">
                <div className="phone-screen h-full w-full">
                  <PhoneScreen />
                </div>
                <div className="pointer-events-none absolute top-[7px] left-1/2 z-40 h-[9px] w-[9px] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10">
                  <span className="absolute inset-[2px] rounded-full bg-[#0a0f18]" />
                </div>
              </div>

              <button
                type="button"
                {...keyProps("power")}
                aria-label="Power button (tap to toggle, hold for power menu)"
                title="Power · tap / hold"
                className="absolute -right-[3px] top-[21%] h-9 w-[4px] rounded-r-sm bg-[#2b3444] ring-1 ring-white/10 transition-colors hover:bg-[#3b4759]"
              />
              <button
                type="button"
                {...keyProps("up")}
                aria-label="Volume up button"
                title="Volume up"
                className="absolute -right-[3px] top-[38%] h-10 w-[4px] rounded-r-sm bg-[#2b3444] ring-1 ring-white/10 transition-colors hover:bg-[#3b4759]"
              />
              <button
                type="button"
                {...keyProps("down")}
                aria-label="Volume down button"
                title="Volume down"
                className="absolute -right-[3px] top-[51%] h-10 w-[4px] rounded-r-sm bg-[#2b3444] ring-1 ring-white/10 transition-colors hover:bg-[#3b4759]"
              />
            </div>

            <div className="absolute -left-2 bottom-3 flex items-center gap-1 rounded-full border border-white/10 bg-black/50 px-1.5 py-0.5 backdrop-blur">
              <Cpu className="h-2.5 w-2.5 text-slate-500" />
              <span className="font-mono text-[6.5px] text-slate-400">{device?.chipset.split(" ")[0] ?? "SoC"}</span>
            </div>
          </div>

          <div className="grid w-full grid-cols-3 gap-1.5">
            <ControlKey label="Power" hint="tap / hold" {...keyProps("power")} icon={<Power className="h-3.5 w-3.5" />} />
            <ControlKey label="Vol +" hint={inDownload ? "hold 3 s" : "up"} {...keyProps("up")} icon={<Volume2 className="h-3.5 w-3.5" />} />
            <ControlKey label="Vol −" hint="down" {...keyProps("down")} icon={<Volume1 className="h-3.5 w-3.5" />} />
          </div>

          <button
            type="button"
            onClick={toggleCable}
            aria-pressed={phone.connected}
            className={cn(
              "flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors",
              flashing
                ? "border-danger/40 bg-danger/10"
                : phone.connected
                  ? "border-accent/30 bg-accent/[0.06] hover:bg-accent/[0.1]"
                  : "border-white/10 bg-white/[0.02] hover:bg-white/[0.06]",
            )}
          >
            <span
              className={cn(
                "grid h-7 w-7 place-items-center rounded-md",
                flashing ? "bg-danger/15 text-danger" : phone.connected ? "bg-accent/15 text-accent" : "bg-white/[0.05] text-slate-500",
              )}
            >
              {phone.connected ? <Usb className="h-3.5 w-3.5" /> : <Unplug className="h-3.5 w-3.5" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[10.5px] font-medium text-slate-200">USB cable</span>
              <span className={cn("block font-mono text-[8px]", flashing ? "text-danger" : "text-slate-500")}>
                {flashing
                  ? "FLASHING — do not unplug"
                  : phone.connected
                    ? phone.boot === "edl"
                      ? "COM7 · QDLoader 9008"
                      : "connected · COM5"
                    : "disconnected"}
              </span>
            </span>
            <span
              className={cn(
                "relative h-5 w-9 shrink-0 rounded-full border transition-colors",
                phone.connected ? "border-accent/40 bg-accent/70" : "border-white/15 bg-white/10",
              )}
              aria-hidden="true"
            >
              <span
                className={cn(
                  "absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-white transition-all",
                  phone.connected ? "left-[18px]" : "left-[3px]",
                )}
              />
            </span>
          </button>

          <div className="w-full rounded-lg border border-white/[0.07] bg-white/[0.02]">
            <button
              type="button"
              onClick={() => setCombosOpen((v) => !v)}
              aria-expanded={combosOpen}
              className="flex w-full items-center gap-2 px-2.5 py-2 text-left"
            >
              <Wrench className="h-3.5 w-3.5 text-slate-500" />
              <span className="text-[10px] font-medium text-slate-300">Hardware combos</span>
              <span className="ml-auto font-mono text-[8px] text-slate-600">{device?.brand === "samsing" ? "download mode" : "volume + power"}</span>
              <ChevronDown className={cn("h-3 w-3 text-slate-500 transition-transform", combosOpen && "rotate-180")} />
            </button>
            {combosOpen ? (
              <div className="grid grid-cols-3 gap-1.5 border-t border-white/[0.06] p-2">
                <ComboButton
                  label="Fastboot"
                  keys="Vol− + Pwr"
                  onClick={state.comboBootloader}
                  disabled={dead || phone.boot === "edl" || device?.brand === "samsing"}
                  title={device?.brand === "samsing" ? "Samsing devices use Download Mode, not fastboot." : undefined}
                />
                <ComboButton
                  label="Recovery"
                  keys="Vol+ + Pwr"
                  onClick={state.comboRecovery}
                  disabled={dead || phone.boot === "edl"}
                />
                <ComboButton
                  label="Download"
                  keys="Vol± + USB"
                  onClick={state.comboDownload}
                  disabled={dead || phone.boot === "edl" || device?.brand !== "samsing"}
                  title={device?.brand !== "samsing" ? "Download Mode is Samsing-only." : undefined}
                />
              </div>
            ) : null}
          </div>

          {dead ? (
            <div className="w-full rounded-lg border border-danger/25 bg-danger/[0.06] p-2.5">
              <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#ffb3b3]">
                <AlertTriangle className="h-3.5 w-3.5" /> Hard brick
              </div>
              <p className="mt-0.5 text-[9px] leading-4 text-slate-400">
                {phone.hardBrickReason ?? "No boot chain responded."}
              </p>
              <button
                type="button"
                onClick={state.toggleBackCover}
                className="mt-1.5 inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.05] px-2 py-1 text-[9px] text-slate-300 hover:bg-white/[0.1]"
              >
                <Cable className="h-3 w-3" />
                {phone.testPointOpen ? "Attach back cover" : "Remove back cover"}
              </button>

              {phone.testPointOpen ? (
                <div className="mt-2 rounded-md border border-white/[0.07] bg-black/30 p-2">
                  <div className="text-[8.5px] text-slate-400">Short both test points:</div>
                  <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                    {[0, 1].map((index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => state.toggleTestPoint(index as 0 | 1)}
                        aria-pressed={phone.testPoints[index]}
                        className={cn(
                          "rounded border py-1.5 font-mono text-[9px] transition-colors",
                          phone.testPoints[index]
                            ? "border-[#ffd76b]/50 bg-[#ffd76b]/15 text-[#ffe1a1]"
                            : "border-white/10 bg-white/[0.03] text-slate-400 hover:bg-white/[0.07]",
                        )}
                      >
                        TP{index + 1} {phone.testPoints[index] ? "shorted" : "open"}
                      </button>
                    ))}
                  </div>
                  <div className="mt-1.5 font-mono text-[8px] text-slate-500">
                    {phone.testPoints[0] && phone.testPoints[1]
                      ? phone.connected
                        ? "9008 transport opening…"
                        : "Both pins shorted. Plug in USB."
                      : "Release when 9008 appears in Device Manager."}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}

          <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-black/20 px-2.5 py-1.5 text-[8px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <RotateCcw className="h-2.5 w-2.5" /> {state.simOffsetMs ? "lab clock offset" : "real-time clock"}
            </span>
            <button
              type="button"
              onClick={() => state.openApp("terminal")}
              className="inline-flex items-center gap-1 hover:text-slate-300"
            >
              <TerminalSquare className="h-2.5 w-2.5" /> Terminal
            </button>
          </div>
        </div>
      </div>

      {!compact ? (
        <div className="border-t border-white/[0.06] px-3 py-2 text-center font-mono text-[8px] text-slate-600">
          {device?.brand === "xiaomew"
            ? "Xiaomew: bind account · wait 168 h · roll quota"
            : device?.brand === "samsing"
              ? "Samsing: OEM unlock · Download Mode · hold Vol+"
              : "Goggle: OEM unlock · fastbootx flashing unlock"}
        </div>
      ) : null}
    </aside>
  );
}

function ControlKey({
  label,
  hint,
  icon,
  ...props
}: {
  label: string;
  hint: string;
  icon: React.ReactNode;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...props}
      className="flex select-none flex-col items-center gap-0.5 rounded-lg border border-white/10 bg-white/[0.03] py-1.5 text-slate-300 transition-colors hover:bg-white/[0.08] active:bg-white/[0.12]"
    >
      {icon}
      <span className="text-[8.5px] font-medium">{label}</span>
      <span className="font-mono text-[7px] text-slate-600">{hint}</span>
    </button>
  );
}

function ComboButton({
  label,
  keys,
  onClick,
  disabled,
  title,
}: {
  label: string;
  keys: string;
  onClick: () => void;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="flex flex-col items-center rounded-md border border-white/[0.08] bg-black/25 px-1 py-1.5 transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-35"
    >
      <span className="text-[8.5px] font-medium text-slate-300">{label}</span>
      <span className="mt-0.5 font-mono text-[6.5px] text-slate-500">{keys}</span>
    </button>
  );
}
