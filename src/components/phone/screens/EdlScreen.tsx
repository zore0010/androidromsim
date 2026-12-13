import { Cable, Cpu, Radio } from "lucide-react";
import { deviceById } from "../../../data/devices";
import { useSimStore } from "../../../store/useSimStore";

export function EdlScreen() {
  const device = deviceById(useSimStore((s) => s.deviceId));

  return (
    <div className="flex h-full flex-col bg-black px-4 py-4 font-mono text-slate-300">
      <div className="flex items-center justify-between text-[7.5px] tracking-[0.24em] text-[#ff9d6b] uppercase">
        <span>qualcomm emergency</span>
        <span>9008</span>
      </div>

      <div className="mt-10 flex flex-col items-center text-center">
        <div className="grid h-12 w-12 place-items-center rounded-full border border-[#ff9d6b]/40 bg-[#ff9d6b]/10">
          <Cpu className="h-6 w-6 text-[#ff9d6b]" />
        </div>
        <div className="mt-3 text-[13px] font-bold tracking-wide text-white">QDLoader 9008</div>
        <div className="mt-1 text-[7.5px] tracking-[0.2em] text-slate-500 uppercase">emergency download mode</div>
        <p className="mt-3 max-w-[22ch] text-[8px] leading-4 text-slate-500">
          Display and boot chain are offline. The PC can talk to the device over USB.
        </p>
      </div>

      <div className="mt-6 space-y-1 rounded border border-white/10 bg-white/[0.03] p-2 text-[8px] leading-4">
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">SoC</span>
          <span>{device?.chipset}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Transport</span>
          <span>USB · COM7</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">Mode</span>
          <span className="text-[#ff9d6b]">EDL</span>
        </div>
      </div>

      <div className="mt-auto flex items-center justify-center gap-1.5 border-t border-white/10 pt-2 text-[7.5px] text-slate-500">
        <Cable className="h-2.5 w-2.5" /> <Radio className="h-2.5 w-2.5" /> Waiting for EDLRescue
      </div>
    </div>
  );
}
