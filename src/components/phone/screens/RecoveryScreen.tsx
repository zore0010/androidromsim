import { CheckCircle2, HardDrive, Terminal } from "lucide-react";
import { useSimStore } from "../../../store/useSimStore";
import { cn } from "../../../lib/util";

const ITEMS = [
  { label: "Reboot system now", hint: "reboot into Android" },
  { label: "Apply update from ADB", hint: "sideload a package" },
  { label: "Wipe data / factory reset", hint: "format /data and /cache" },
  { label: "View recovery logs", hint: "last session" },
];

export function RecoveryScreen() {
  const phone = useSimStore((s) => s.phone);
  const select = useSimStore((s) => s.selectRecoveryItem);
  const action = useSimStore((s) => s.recoveryAction);
  const twrp = phone.recoverKind === "twrp";

  return (
    <div className={cn("flex h-full flex-col px-3 py-3", twrp ? "bg-[#101418]" : "bg-black")}>
      <div className="flex items-end justify-between border-b border-white/10 pb-2">
        <div>
          <div className={cn("font-mono text-[13px] font-bold tracking-tight", twrp ? "text-[#8fdcff]" : "text-[#f5a623]")}>
            {twrp ? "TWRP 3.7.1_12-0" : "Android Recovery"}
          </div>
          <div className="mt-0.5 font-mono text-[7.5px] tracking-wider text-slate-500 uppercase">
            {twrp ? "fuxi · unofficial maintainer build" : "stock · signature enforced"}
          </div>
        </div>
        <div className={cn("rounded px-1.5 py-0.5 font-mono text-[7.5px]", twrp ? "bg-[#8fdcff]/10 text-[#8fdcff]" : "bg-[#f5a623]/10 text-[#f5a623]")}>
          {phone.dataWiped ? "data formatted" : "data intact"}
        </div>
      </div>

      <div className="mt-3 space-y-1">
        {ITEMS.map((item, index) => {
          const active = phone.recoveryIndex === index;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => select(index)}
              className={cn(
                "flex w-full items-center gap-2 rounded px-2 py-2 text-left transition-colors",
                active
                  ? twrp
                    ? "bg-[#8fdcff]/15 text-white ring-1 ring-[#8fdcff]/40"
                    : "bg-[#f5a623]/15 text-[#ffd58a] ring-1 ring-[#f5a623]/50"
                  : "text-slate-300 hover:bg-white/[0.06]",
              )}
            >
              <span className={cn("font-mono text-[9px]", active ? "opacity-100" : "opacity-0")}>›</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[10px] font-medium">{item.label}</span>
                <span className="block text-[7.5px] text-slate-500">{item.hint}</span>
              </span>
              {index === 2 && phone.dataWiped ? <CheckCircle2 className="h-3 w-3 text-accent" /> : null}
            </button>
          );
        })}
      </div>

      {twrp ? (
        <div className="mt-3 rounded border border-[#8fdcff]/15 bg-[#8fdcff]/[0.04] px-2 py-1.5 font-mono text-[8px] leading-4 text-[#a9d9f0]">
          <Terminal className="mr-1 inline h-2.5 w-2.5" />
          adbridge sideload &lt;package.zip&gt; is available.
        </div>
      ) : (
        <div className="mt-3 rounded border border-[#f5a623]/20 bg-[#f5a623]/[0.05] px-2 py-1.5 font-mono text-[8px] leading-4 text-[#c99b52]">
          E: signature verification is enforced. Unsigned packages are rejected.
        </div>
      )}

      <div className="mt-auto border-t border-white/10 pt-2">
        <div className="flex items-center justify-between font-mono text-[7.5px] text-slate-500">
          <span>Vol ± move · Power select</span>
          <span className="inline-flex items-center gap-1">
            <HardDrive className="h-2.5 w-2.5" /> {phone.connected ? "USB" : "no cable"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => action(phone.recoveryIndex)}
          className={cn(
            "mt-1.5 w-full rounded py-1.5 text-[9px] font-semibold",
            twrp ? "bg-[#8fdcff] text-[#04222e]" : "bg-[#f5a623] text-[#2a1a02]",
          )}
        >
          Activate selected
        </button>
      </div>
    </div>
  );
}
