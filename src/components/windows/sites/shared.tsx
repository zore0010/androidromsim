import { Check, Download, Loader2 } from "lucide-react";
import type { DownloadSource } from "../../../store/types";
import { useSimStore } from "../../../store/useSimStore";
import type { RomFile, ToolDef } from "../../../data/types";
import { cn } from "../../../lib/util";
import { toolById } from "../../../data/tools";

export function RomDownloadButton({
  rom,
  source,
  tone = "dark",
}: {
  rom: RomFile;
  source: DownloadSource;
  tone?: "dark" | "light";
}) {
  const file = useSimStore((s) => s.files.find((f) => f.romFileId === rom.id));
  const job = useSimStore((s) => (file ? s.downloads.find((d) => d.fileId === file.id) : undefined));
  const start = useSimStore((s) => s.startRomDownload);

  if (job) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium",
          tone === "light" ? "bg-slate-200 text-slate-600" : "bg-white/10 text-slate-300",
        )}
      >
        <Loader2 className="h-3 w-3 animate-spin" />
        {Math.round(job.progress * 100)}%
      </span>
    );
  }
  if (file?.status === "ready") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium",
          tone === "light" ? "bg-emerald-50 text-emerald-700" : "bg-accent/10 text-accent",
        )}
      >
        <Check className="h-3 w-3" /> In Downloads
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={() => start(rom.id, source)}
      className={cn(
        "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold transition-colors",
        tone === "light"
          ? "bg-[#1d5fd0] text-white hover:bg-[#1a53b8]"
          : "bg-accent text-[#04201c] hover:bg-[#5eead6]",
      )}
    >
      <Download className="h-3 w-3" /> Download
    </button>
  );
}

export function ToolDownloadButton({ toolId, tone = "light" }: { toolId: ToolDef["id"]; tone?: "dark" | "light" }) {
  const tool = toolById(toolId);
  const installed = useSimStore((s) => s.tools[toolId]);
  const file = useSimStore((s) => s.files.find((f) => f.toolId === toolId));
  const job = useSimStore((s) => (file ? s.downloads.find((d) => d.fileId === file.id) : undefined));
  const start = useSimStore((s) => s.startToolDownload);
  const openInstaller = useSimStore((s) => s.openInstaller);

  if (installed) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium",
          tone === "light" ? "bg-emerald-50 text-emerald-700" : "bg-accent/10 text-accent",
        )}
      >
        <Check className="h-3 w-3" /> Installed
      </span>
    );
  }
  if (job) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md bg-slate-200 px-2 py-1 text-[10px] font-medium text-slate-600">
        <Loader2 className="h-3 w-3 animate-spin" /> {Math.round(job.progress * 100)}%
      </span>
    );
  }
  if (file?.status === "ready") {
    return (
      <button
        type="button"
        onClick={() => openInstaller(file.id)}
        className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-2 py-1 text-[10px] font-semibold text-white hover:bg-slate-700"
      >
        Run installer
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => start(toolId)}
      className="inline-flex items-center gap-1 rounded-md bg-[#1d5fd0] px-2 py-1 text-[10px] font-semibold text-white hover:bg-[#1a53b8]"
    >
      <Download className="h-3 w-3" /> {tool.sizeMB} MB
    </button>
  );
}
