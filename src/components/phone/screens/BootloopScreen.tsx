import { AlertTriangle, Power, RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import { deviceById } from "../../../data/devices";
import { familyById } from "../../../data/roms";
import { useSimStore } from "../../../store/useSimStore";

const brandMark: Record<string, string> = {
  xiaomew: "XIAOMEW",
  samsing: "SAMSING",
  goggle: "GOGGLE",
};

export function BootloopScreen() {
  const phone = useSimStore((s) => s.phone);
  const device = deviceById(useSimStore((s) => s.deviceId));
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setCycle((n) => n + 1), 1500);
    return () => clearInterval(t);
  }, []);

  const family = phone.installedRomId ? familyById(phone.installedRomId) : null;
  const label = family?.home.label ?? brandMark[device?.brand ?? "goggle"] ?? "ANDROID";
  const accent = family?.accent ?? device?.accent ?? "#ff6b6b";

  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-black px-4">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{ background: `radial-gradient(70% 60% at 50% 40%, ${accent}33 0%, transparent 70%)` }}
        aria-hidden="true"
      />
      <div className="relative flex flex-col items-center">
        <div
          className="font-mono text-[18px] font-black tracking-[0.22em]"
          style={{ color: accent }}
        >
          {label.toUpperCase()}
        </div>
        <div className="mt-1 text-[7px] tracking-[0.4em] text-slate-500 uppercase">powered by android</div>

        <div className="mt-6 flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: accent,
                opacity: Math.floor(cycle / 0.5) % 3 === i ? 1 : 0.25,
              }}
            />
          ))}
        </div>
        <div className="mt-3 font-mono text-[8px] tracking-wider text-slate-500">starting system…</div>
      </div>

      <div className="relative mt-8 w-full rounded-md border border-danger/25 bg-danger/[0.07] px-2.5 py-2 text-[8px] leading-4 text-[#ffb3b3]">
        <div className="flex items-center gap-1.5 font-semibold text-[9px]">
          <AlertTriangle className="h-3 w-3" /> Bootloop detected
        </div>
        <p className="mt-0.5 text-[#e8a4a4]">{phone.softBrickReason ?? "The system restarts before Android finishes booting."}</p>
        <div className="mt-1.5 flex items-center gap-1 text-slate-500">
          <Power className="h-2.5 w-2.5" /> Hold Power 10 s to force a reboot
          <RotateCw className="ml-auto h-2.5 w-2.5" />
        </div>
      </div>
    </div>
  );
}
