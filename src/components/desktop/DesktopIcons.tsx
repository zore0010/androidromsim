import { Download } from "lucide-react";
import { useState } from "react";
import { APPS } from "./apps";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";

export function DesktopIcons({ compact }: { compact: boolean }) {
  const openApp = useSimStore((s) => s.openApp);
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <div
      className={cn(
        "absolute z-[5]",
        compact
          ? "inset-x-0 top-0 flex gap-1 overflow-x-auto p-2"
          : "top-3 left-3 grid grid-flow-col grid-rows-6 gap-0.5",
      )}
    >
      {APPS.map((app) => {
        const Icon = app.icon;
        return (
          <button
            key={app.id}
            type="button"
            onClick={() => {
              setSelected(app.id);
              openApp(app.id);
            }}
            className={cn(
              "flex shrink-0 flex-col items-center gap-1 rounded-md border border-transparent p-1.5 text-center transition-colors",
              compact ? "w-[64px]" : "w-[78px]",
              selected === app.id ? "border-white/10 bg-white/10" : "hover:bg-white/[0.07]",
            )}
            title={`Open ${app.title}`}
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-gradient-to-b from-white/[0.12] to-white/[0.02] shadow-inner">
              <Icon className="h-4.5 w-4.5 text-accent" aria-hidden="true" />
            </span>
            <span className="line-clamp-2 text-[10px] leading-tight text-slate-300">{app.short}</span>
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => {
          setSelected("Download");
          openApp("files");
        }}
        className={cn(
          "flex shrink-0 flex-col items-center gap-1 rounded-md border border-transparent p-1.5 text-center transition-colors hover:bg-white/[0.07]",
          compact ? "w-[64px]" : "w-[78px]",
          selected === "Download" && "border-white/10 bg-white/10",
        )}
        title="Open the Download folder"
      >
        <span className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 bg-gradient-to-b from-white/[0.12] to-white/[0.02] shadow-inner">
          <Download className="h-4.5 w-4.5 text-slate-300" aria-hidden="true" />
        </span>
        <span className="text-[10px] leading-tight text-slate-300">Download</span>
      </button>
    </div>
  );
}
