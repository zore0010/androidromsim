import { Cable, CircleAlert, CircuitBoard, Smartphone } from "lucide-react";
import { useSimStore } from "../../../store/useSimStore";
import { cn } from "../../../lib/util";

export function DeadScreen() {
  const phone = useSimStore((s) => s.phone);
  const toggleBackCover = useSimStore((s) => s.toggleBackCover);
  const toggleTestPoint = useSimStore((s) => s.toggleTestPoint);

  if (!phone.testPointOpen) {
    return <div className="h-full w-full bg-black" aria-label="Phone screen is off. The device is dead." />;
  }

  return (
    <div className="flex h-full flex-col bg-[#060a0d] px-3 py-3">
      <div className="flex items-center justify-between font-mono text-[7.5px] tracking-wider text-slate-500 uppercase">
        <span>back cover removed</span>
        <span className="text-danger">no boot chain</span>
      </div>

      <div className="relative mt-3 flex-1 overflow-hidden rounded-md border border-[#1d2a24] bg-[radial-gradient(120%_100%_at_50%_0%,#16241e_0%,#0a120e_60%,#050806_100%)] p-3">
        <CircuitBoard className="pointer-events-none absolute -right-6 -bottom-4 h-28 w-28 text-white/[0.03]" aria-hidden="true" />
        <div className="relative flex h-full flex-col items-center justify-center text-center">
          <div className="rounded border border-[#3a4a3f] bg-[#0e1712] px-3 py-2 shadow-lg">
            <div className="font-mono text-[7px] tracking-[0.2em] text-[#7b8f82] uppercase">main board</div>
            <div className="mt-1 flex items-center gap-3">
              <TestPoint index={0} on={phone.testPoints[0]} onToggle={() => toggleTestPoint(0)} />
              <span className="font-mono text-[6px] text-[#4e5f53]">TP</span>
              <TestPoint index={1} on={phone.testPoints[1]} onToggle={() => toggleTestPoint(1)} />
            </div>
          </div>
          <p className="mt-3 max-w-[24ch] text-[8px] leading-4 text-slate-500">
            Short both test points, then connect the USB cable to expose the Qualcomm 9008 loader.
          </p>
          <button
            type="button"
            onClick={toggleBackCover}
            className="mt-2 inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-2 py-1 text-[7.5px] text-slate-400 hover:bg-white/[0.1]"
          >
            <Smartphone className="h-2.5 w-2.5" /> Attach back cover
          </button>
        </div>
      </div>

      <div className="mt-2 space-y-1">
        <div className="flex items-center gap-1 font-mono text-[7.5px] text-slate-500">
          <CircleAlert className="h-2.5 w-2.5 text-danger" />
          {phone.hardBrickReason ?? "No response from the boot chain."}
        </div>
        <div className="flex items-center gap-1 font-mono text-[7.5px] text-slate-600">
          <Cable className="h-2.5 w-2.5" />
          {phone.connected ? "USB attached — waiting for pins" : "USB disconnected"}
        </div>
      </div>
    </div>
  );
}

function TestPoint({ index, on, onToggle }: { index: number; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`Toggle test point ${index + 1}`}
      aria-pressed={on}
      className={cn(
        "grid h-7 w-7 place-items-center rounded-full border-2 transition-all",
        on
          ? "border-[#ffd76b] bg-[#ffd76b] shadow-[0_0_14px_2px_rgba(255,215,107,0.65)]"
          : "border-[#7a6a35] bg-[#3a3218] hover:border-[#b49a4d]",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", on ? "bg-[#5c4a00]" : "bg-[#9c8642]")} />
    </button>
  );
}
