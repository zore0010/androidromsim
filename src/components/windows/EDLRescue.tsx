import {
  AlertTriangle,
  Cable,
  CheckCircle2,
  Cpu,
  LifeBuoy,
  Play,
  ShieldCheck,
  ShieldX,
  Smartphone,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { deviceById } from "../../data/devices";
import { familyById, romFileById } from "../../data/roms";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";
import { Button, Progress } from "../ui";

const STEPS = [
  "Opening QDLoader 9008 transport",
  "Authenticating Sahara programmer",
  "Writing PBL / XBL boot chain",
  "Restoring modem and CSC partitions",
  "Resetting device",
];

export function EDLRescue() {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const stockFiles = useMemo(() => {
    return state.files.filter((file) => {
      if (file.status !== "ready" || !file.romFileId) return false;
      const rom = romFileById(file.romFileId);
      return rom?.familyId === "stock";
    });
  }, [state.files]);

  const recommended = stockFiles.find((file) => {
    const rom = file.romFileId ? romFileById(file.romFileId) : null;
    return rom && device && rom.internalCodename === device.codename && (rom.region ?? "Global") === device.region;
  });
  const selected = stockFiles.find((f) => f.id === selectedId) ?? recommended ?? stockFiles[0] ?? null;
  const selectedRom = selected?.romFileId ? romFileById(selected.romFileId) : null;
  const inEdl = state.phone.boot === "edl";

  const startRescue = () => {
    if (!inEdl) {
      state.pushToast("error", "No QDLoader device", "Short the test points and connect USB until 9008 appears in Device Manager.");
      return;
    }
    if (!selected) {
      state.pushToast("error", "No firmware selected", "Download the matching stock package from StockFirmMirror first.");
      return;
    }
    setBusy(true);
    setStep(0);
    timers.current.forEach(clearTimeout);
    timers.current = STEPS.map((_, index) =>
      setTimeout(() => setStep(index + 1), (index + 1) * 720),
    );
    timers.current.push(
      setTimeout(() => {
        state.completeEdlRescue(selected.id);
        setBusy(false);
        setStep(0);
      }, STEPS.length * 720 + 400),
    );
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#0a1018]">
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.03] px-3 py-2">
        <LifeBuoy className="h-4 w-4 text-[#8fb8ff]" />
        <span className="text-[12px] font-semibold text-slate-100">EDLRescue</span>
        <span className="font-mono text-[10px] text-slate-500">v2.0 · Qualcomm 9008</span>
        <span
          className={cn(
            "ml-auto inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px]",
            inEdl ? "border-[#8fb8ff]/30 bg-[#8fb8ff]/10 text-[#a9c8ff]" : "border-white/10 bg-white/[0.03] text-slate-500",
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", inEdl ? "bg-[#8fb8ff]" : "bg-slate-600")} />
          {inEdl ? "COM7 · 9008" : "no EDL device"}
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        <div className="rounded-lg border border-[#8fb8ff]/20 bg-[#8fb8ff]/[0.05] p-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#8fb8ff]" />
            <span className="text-[12px] font-semibold text-slate-100">
              {device ? `${device.name} · ${device.codename}` : "No device selected"}
            </span>
            <span className="ml-auto font-mono text-[9px] text-slate-500">{device?.chipset}</span>
          </div>
          <p className="mt-1 text-[10.5px] leading-4 text-slate-400">
            Emergency download bypasses the boot chain. Use only when fastboot, recovery and Download Mode are all
            unreachable. The firmware must be the official image for this exact codename.
          </p>
        </div>

        {!inEdl ? (
          <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-200">
              <Zap className="h-3.5 w-3.5 text-warn" /> Enter EDL with the test points
            </div>
            <ol className="mt-2 space-y-1.5">
              {[
                "Remove the back cover from the phone panel.",
                "Short both gold test points and keep them shorted.",
                "Connect the USB cable. Device Manager changes to Qualcomm HS-USB QDLoader 9008.",
                "Release the pins. The phone stays in EDL until power is removed.",
              ].map((line, index) => (
                <li key={line} className="flex gap-2 text-[10.5px] leading-4 text-slate-400">
                  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full border border-white/10 font-mono text-[8px] text-slate-500">
                    {index + 1}
                  </span>
                  {line}
                </li>
              ))}
            </ol>
            {state.phone.boot === "dead" ? (
              <Button
                size="sm"
                variant="secondary"
                className="mt-2"
                onClick={state.toggleBackCover}
                icon={<Smartphone className="h-3.5 w-3.5" />}
              >
                {state.phone.testPointOpen ? "Close back cover" : "Remove back cover"}
              </Button>
            ) : null}
          </div>
        ) : null}

        <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-medium text-slate-200">Firmware package</span>
            <span className="font-mono text-[9px] text-slate-500">{stockFiles.length} stock package(s) downloaded</span>
          </div>

          {stockFiles.length === 0 ? (
            <div className="mt-2 flex items-start gap-2 rounded border border-warn/20 bg-warn/[0.06] px-2.5 py-2 text-[10px] leading-4 text-warn">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                No stock firmware in Downloads. Open StockFirmMirror, download the package for {device?.codename ?? "this codename"},
                then verify it.
              </span>
            </div>
          ) : (
            <div className="mt-2 space-y-1.5">
              {stockFiles.map((file) => {
                const rom = file.romFileId ? romFileById(file.romFileId) : null;
                const family = rom ? familyById(rom.familyId) : null;
                const matchDevice = rom && device ? rom.internalCodename === device.codename : false;
                const matchRegion = rom && device ? (rom.region ?? "Global") === device.region : false;
                const active = selected?.id === file.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => setSelectedId(file.id)}
                    className={cn(
                      "flex w-full items-start gap-2 rounded-md border px-2.5 py-2 text-left transition-colors",
                      active ? "border-[#8fb8ff]/40 bg-[#8fb8ff]/[0.07]" : "border-white/[0.07] bg-black/20 hover:bg-white/[0.04]",
                    )}
                  >
                    <span className="mt-0.5">
                      {!family ? null : matchDevice ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
                      ) : (
                        <ShieldX className="h-3.5 w-3.5 text-danger" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-mono text-[10px] text-slate-200">{file.name}</span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[9px] text-slate-500">
                        <span>{rom?.version}</span>
                        <span>· {rom?.region ?? "Global"}</span>
                        <span>· {file.sizeBytes > 0 ? `${(file.sizeBytes / 1024 ** 3).toFixed(2)} GB` : ""}</span>
                        {matchDevice ? (
                          <span className="text-accent">codename ok</span>
                        ) : rom ? (
                          <span className="text-danger">codename {rom.internalCodename}</span>
                        ) : null}
                        {matchDevice && !matchRegion ? <span className="text-warn">region differs</span> : null}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {selected ? (
            <div className="mt-2 rounded-md border border-white/[0.07] bg-black/30 p-2 text-[9.5px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Published MD5</span>
                <span className="truncate font-mono text-slate-400" title={selected.listedMd5}>
                  {selected.listedMd5}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2">
                <span className="text-slate-500">Local MD5</span>
                <span className={cn("truncate font-mono", selected.actualMd5 === selected.listedMd5 ? "text-slate-400" : "text-danger")} title={selected.actualMd5}>
                  {selected.actualMd5}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between">
                <span className={cn("inline-flex items-center gap-1", selected.verified ? "text-accent" : "text-warn")}>
                  <ShieldCheck className="h-3 w-3" />
                  {selected.verified ? (selected.actualMd5 === selected.listedMd5 ? "verified" : "checksum mismatch") : "not verified"}
                </span>
                <button
                  type="button"
                  onClick={() => state.verifyFile(selected.id)}
                  className="rounded bg-white/[0.06] px-2 py-0.5 text-[9px] text-slate-300 hover:bg-white/[0.12]"
                >
                  Verify
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {busy ? (
          <div className="rounded-lg border border-[#8fb8ff]/25 bg-[#8fb8ff]/[0.05] p-3">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Cable className="h-3.5 w-3.5 text-[#8fb8ff]" /> Rescue in progress
              </span>
              <span className="font-mono text-slate-400">{Math.round((step / STEPS.length) * 100)}%</span>
            </div>
            <Progress value={(step / STEPS.length) * 100} tone="accent2" className="mt-2" />
            <div className="mt-2 space-y-1 font-mono text-[9px] text-slate-500">
              {STEPS.map((label, index) => (
                <div key={label} className={cn(index < step ? "text-[#a9c8ff]" : "text-slate-600")}>
                  {index < step ? "✓" : index === step ? "›" : "·"} {label}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="rounded-lg border border-white/[0.06] bg-black/25 px-3 py-2 text-[9.5px] leading-4 text-slate-500">
          <ShieldX className="mr-1 inline h-3 w-3 text-slate-500" />
          EDLRescue refuses mismatched codenames. A wrong image leaves the phone in 9008 — or worse. This tool is a
          simulation; real EDL work can permanently destroy a device.
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-2">
        <span className={cn("inline-flex items-center gap-1 font-mono text-[9.5px]", inEdl ? "text-[#a9c8ff]" : "text-slate-600")}>
          <span className={cn("h-1.5 w-1.5 rounded-full", inEdl ? "bg-[#8fb8ff]" : "bg-slate-700")} />
          {inEdl ? "QDLoader 9008 · ready" : "waiting for emergency download mode"}
        </span>
        <Button
          variant="primary"
          onClick={startRescue}
          disabled={!inEdl || !selected || busy || state.flash?.status === "running"}
          icon={<Play className="h-3.5 w-3.5" />}
        >
          {busy ? "Rescuing…" : "Start rescue"}
        </Button>
      </div>
    </div>
  );
}
