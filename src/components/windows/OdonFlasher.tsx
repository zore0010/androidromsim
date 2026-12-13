import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Flame,
  FolderOpen,
  Play,
  RefreshCw,
  ShieldAlert,
  Usb,
} from "lucide-react";
import { useMemo, useState } from "react";
import { deviceById } from "../../data/devices";
import { romFileById } from "../../data/roms";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";
import { Button, Progress, Toggle } from "../ui";

const SLOTS = [
  { key: "BL", label: "Bootloader" },
  { key: "AP", label: "AP / System" },
  { key: "CP", label: "Modem" },
  { key: "CSC", label: "Region / CSC" },
] as const;

export function OdonFlasher() {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const [apFileId, setApFileId] = useState<string | null>(null);
  const [slotMenu, setSlotMenu] = useState(false);
  const [autoReboot, setAutoReboot] = useState(true);
  const [resetTime, setResetTime] = useState(true);

  const packages = useMemo(
    () => state.files.filter((f) => f.status === "ready" && (f.kind === "tar" || f.kind === "zip")),
    [state.files],
  );
  const apFile = packages.find((f) => f.id === apFileId) ?? state.files.find((f) => f.id === state.selectedFileId && f.status === "ready") ?? null;
  const rom = apFile?.romFileId ? romFileById(apFile.romFileId) : null;
  const connected = state.phone.connected && state.phone.boot === "download";
  const ready = connected && state.tools.driverpack && Boolean(apFile) && apFile?.status === "ready";
  const flash = state.flash;

  const start = () => {
    if (!apFile || !rom) {
      state.pushToast("error", "No package selected", "Load a .tar package into the AP slot first.");
      return;
    }
    state.startFlash({ tool: "odin", fileId: apFile.id, romFileId: rom.id, method: "odin" });
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#0c131f]">
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.03] px-3 py-2">
        <Flame className="h-4 w-4 text-[#ffb26b]" />
        <span className="text-[12px] font-semibold text-slate-100">Odon3 v3.14.1</span>
        <span className="font-mono text-[10px] text-slate-500">· Samsing firmware utility</span>
        <span
          className={cn(
            "ml-auto inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[9px]",
            connected
              ? "border-accent/30 bg-accent/10 text-accent"
              : "border-white/10 bg-white/[0.03] text-slate-500",
          )}
        >
          <span className={cn("h-1.5 w-1.5 rounded-full", connected ? "bg-accent" : "bg-slate-600")} />
          {connected ? "COM5 · Added!!" : "waiting for device"}
        </span>
        <button
          type="button"
          onClick={() => state.pushToast("info", "Port scan", connected ? "Odon sees the Download Mode interface on COM5." : "No download interface. Re-check the cable and Download Mode.")}
          className="grid h-7 w-7 place-items-center rounded text-slate-400 hover:bg-white/10 hover:text-white"
          aria-label="Rescan ports"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {!state.tools.driverpack ? (
        <div className="flex items-start gap-2 border-b border-warn/20 bg-warn/[0.06] px-3 py-2 text-[10.5px] text-warn">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          DriverPack Pro is not installed. Odon cannot open the Samsing USB interface without the composite driver.
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="grid gap-2 sm:grid-cols-2">
          {SLOTS.map((slot) => {
            const isAp = slot.key === "AP";
            const filled = isAp ? apFile : null;
            return (
              <div
                key={slot.key}
                className={cn(
                  "rounded-lg border p-2.5",
                  isAp && filled ? "border-[#ffb26b]/30 bg-[#ffb26b]/[0.05]" : "border-white/[0.08] bg-white/[0.02]",
                )}
              >
                <div className="flex items-center gap-1.5">
                  <span className="rounded bg-black/40 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">{slot.key}</span>
                  <span className="text-[10.5px] text-slate-300">{slot.label}</span>
                  {isAp ? (
                    <span className="ml-auto rounded bg-[#ffb26b]/15 px-1.5 py-0.5 font-mono text-[8px] text-[#ffcf9c]">
                      required
                    </span>
                  ) : (
                    <span className="ml-auto font-mono text-[8px] text-slate-600">auto</span>
                  )}
                </div>

                {isAp ? (
                  <div className="relative mt-2">
                    <button
                      type="button"
                      onClick={() => setSlotMenu((v) => !v)}
                      disabled={state.flash?.status === "running"}
                      className="flex w-full items-center gap-2 rounded-md border border-white/10 bg-black/40 px-2 py-1.5 text-left text-[10px] text-slate-300 hover:border-white/20 disabled:opacity-50"
                    >
                      <FolderOpen className="h-3 w-3 shrink-0 text-slate-500" />
                      <span className="min-w-0 flex-1 truncate">{apFile ? apFile.name : "Select a .tar package"}</span>
                      <ChevronDown className="h-3 w-3 shrink-0 text-slate-500" />
                    </button>
                    {slotMenu ? (
                      <div className="absolute z-20 mt-1 max-h-44 w-full overflow-y-auto rounded-md border border-white/10 bg-[#0e1725] p-1 shadow-2xl">
                        {packages.length === 0 ? (
                          <div className="px-2 py-2 text-[10px] text-slate-500">No ready packages. Download firmware first.</div>
                        ) : (
                          packages.map((file) => (
                            <button
                              key={file.id}
                              type="button"
                              onClick={() => {
                                setApFileId(file.id);
                                setSlotMenu(false);
                                state.selectFile(file.id);
                              }}
                              className="flex w-full flex-col rounded px-2 py-1.5 text-left hover:bg-white/[0.07]"
                            >
                              <span className="truncate text-[10px] text-slate-200">{file.name}</span>
                              <span className="font-mono text-[8.5px] text-slate-500">
                                {file.kind.toUpperCase()} · {romFileById(file.romFileId)?.version ?? "unknown build"}
                              </span>
                            </button>
                          ))
                        )}
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <div className="mt-2 rounded-md border border-dashed border-white/10 px-2 py-1.5 text-[9.5px] text-slate-600">
                    {apFile ? "Filled from the AP package" : "—"}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-2 rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Toggle checked={autoReboot} onChange={setAutoReboot} label="Auto reboot" />
            <Toggle checked={resetTime} onChange={setResetTime} label="F. Reset Time" />
            <div className="flex items-center gap-2 opacity-50">
              <input type="checkbox" disabled className="h-3 w-3 accent-[#35e0c8]" aria-label="Repartition (requires PIT)" />
              <span className="text-[11px] text-slate-400">Re-Partition (needs PIT)</span>
            </div>
          </div>
        </div>

        {rom ? (
          <div className="mt-2 rounded-lg border border-white/[0.08] bg-black/25 p-2.5 text-[10px]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-slate-500">
                Package <span className="text-slate-300">{rom.version}</span>
              </span>
              <span className="text-slate-500">
                Size <span className="font-mono text-slate-300">{rom.sizeMB.toLocaleString()} MB</span>
              </span>
              <span className="text-slate-500">
                Build target <span className="font-mono text-slate-300">{rom.internalCodename}</span>
              </span>
            </div>
            {device && rom.internalCodename !== device.codename ? (
              <div className="mt-1.5 flex items-center gap-1.5 text-[9.5px] text-slate-500">
                <ShieldAlert className="h-3 w-3 text-warn" />
                Odon does not validate manufacturer metadata. Make sure the file matches this phone before starting.
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="mt-2 rounded-lg border border-white/[0.06] bg-black/40 p-2.5 font-mono text-[9.5px] leading-4 text-slate-500">
          {connected && state.tools.driverpack ? (
            <>
              <div className="text-[#8ff5e0]">&lt;ID:0/005&gt; Added!!</div>
              <div>&lt;ID:0/005&gt; Odon engine v3.14.1</div>
              <div>&lt;ID:0/005&gt; Connected to port COM5</div>
              {apFile ? <div>&lt;ID:0/005&gt; File analysis: {apFile.name}</div> : <div>&lt;ID:0/005&gt; Waiting for a package…</div>}
            </>
          ) : (
            <>
              <div>&lt;ID:0/005&gt; &lt;OSM&gt; ALL threads completed. (succeed 0 / failed 0)</div>
              <div className="text-slate-600">Open Download Mode on the phone, then press Start.</div>
            </>
          )}
        </div>

        {flash && flash.tool === "odin" ? (
          <div className="mt-2 rounded-lg border border-[#ffb26b]/20 bg-[#ffb26b]/[0.04] p-2.5">
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-slate-300">{flash.status === "running" ? "Writing package…" : "Operation finished"}</span>
              <span className="font-mono text-slate-400">{Math.round(flash.progress)}%</span>
            </div>
            <Progress value={flash.progress} tone={flash.status === "running" ? "warn" : flash.outcome === "ok" ? "accent" : "danger"} className="mt-1.5" />
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.07] px-3 py-2">
        <span
          className={cn(
            "inline-flex items-center gap-1 text-[10px]",
            connected ? "text-slate-400" : "text-slate-600",
          )}
        >
          <Usb className="h-3 w-3" />
          {state.phone.boot === "download" ? "Download Mode detected" : "Device not in Download Mode"}
        </span>
        <span className="ml-auto flex items-center gap-2">
          {ready ? (
            <span className="inline-flex items-center gap-1 text-[10px] text-accent">
              <CheckCircle2 className="h-3 w-3" /> Ready
            </span>
          ) : null}
          <Button
            variant="primary"
            disabled={!ready || flash?.status === "running"}
            onClick={start}
            icon={<Play className="h-3.5 w-3.5" />}
            className="bg-[#ffb26b] text-[#2a1405] hover:bg-[#ffc68c]"
          >
            Start
          </Button>
        </span>
      </div>
    </div>
  );
}
