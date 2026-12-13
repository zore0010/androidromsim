import { AlertTriangle, ChevronLeft, Lock, Smartphone, Unlock } from "lucide-react";
import { useEffect, useState } from "react";
import { deviceById } from "../../../data/devices";
import { useSimStore } from "../../../store/useSimStore";

export function BootloaderScreen() {
  const phone = useSimStore((s) => s.phone);
  const device = deviceById(useSimStore((s) => s.deviceId));
  const confirmUnlock = useSimStore((s) => s.confirmUnlock);
  const cancelUnlock = useSimStore((s) => s.cancelUnlock);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setElapsed((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex h-full flex-col bg-black px-4 py-5 font-mono text-[10px] text-slate-300">
      <div className="flex items-center justify-between text-[8px] tracking-widest text-slate-600 uppercase">
        <span>fastboot mode</span>
        <span>{String(Math.floor(elapsed / 60)).padStart(2, "0")}:{String(elapsed % 60).padStart(2, "0")}</span>
      </div>

      <div className="mt-4 space-y-2">
        <div className="text-[24px] leading-none font-bold tracking-[0.18em] text-white">FASTBOOT</div>
        <div className="text-[8px] tracking-[0.3em] text-slate-500 uppercase">mode active</div>
      </div>

      <div className="mt-4 rounded border border-white/10 bg-white/[0.03] p-2.5 leading-5">
        <Row label="Product" value={device?.codename ?? "unknown"} />
        <Row label="Variant" value={device?.region ?? "Global"} />
        <Row label="Device" value={device?.name ?? "—"} />
        <Row label="Serial" value="SIM4A22091" />
        <Row label="Secure boot" value="yes" />
        <Row
          label="Bootloader"
          value={phone.bootloaderUnlocked ? "unlocked" : "locked"}
          tone={phone.bootloaderUnlocked ? "text-[#5ef0c0]" : "text-[#ffcc66]"}
        />
      </div>

      <div className="mt-3 flex items-center gap-2 text-[9px] text-slate-500">
        {phone.bootloaderUnlocked ? <Unlock className="h-3 w-3 text-[#5ef0c0]" /> : <Lock className="h-3 w-3 text-[#ffcc66]" />}
        {phone.bootloaderUnlocked ? "Flashing is permitted." : "Flashing is not allowed in Lock State."}
      </div>

      {phone.unlockRequested ? (
        <div className="mt-3 rounded-md border border-[#ff8a3d]/40 bg-[#ff8a3d]/10 p-2.5 text-[9.5px] leading-4 text-[#ffd2b0]">
          <div className="flex items-center gap-1.5 font-semibold text-white">
            <AlertTriangle className="h-3.5 w-3.5 text-[#ff8a3d]" /> Unlock bootloader?
          </div>
          <p className="mt-1">All data will be erased. This cannot be undone.</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={confirmUnlock}
              className="rounded bg-[#ff8a3d] px-2 py-1.5 text-[9px] font-semibold text-black"
            >
              Vol Up · Unlock
            </button>
            <button
              type="button"
              onClick={cancelUnlock}
              className="rounded border border-white/15 bg-black/40 px-2 py-1.5 text-[9px] text-slate-300"
            >
              Vol Down · Cancel
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-auto space-y-1 border-t border-white/10 pt-2 text-[8.5px] leading-4 text-slate-500">
        <div className="flex items-center gap-1.5">
          <Smartphone className="h-3 w-3" /> Use `fastbootx` on the lab PC.
        </div>
        <div className="flex items-center gap-1">
          <ChevronLeft className="h-2.5 w-2.5" /> Volume keys navigate · Power selects
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-[8.5px] tracking-wider text-slate-500 uppercase">{label}</span>
      <span className={`text-[9.5px] ${tone ?? "text-slate-200"}`}>{value}</span>
    </div>
  );
}
