import {
  AlertTriangle,
  ArrowUpRight,
  ChevronDown,
  Cpu,
  HardDriveDownload,
  Info,
  Search,
  ShieldAlert,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useMemo, useState } from "react";
import { devices, deviceById } from "../../../data/devices";
import { familyById, romFiles } from "../../../data/roms";
import type { RomFile } from "../../../data/types";
import { cn } from "../../../lib/util";
import { useSimStore } from "../../../store/useSimStore";
import { RomDownloadButton } from "./shared";

const methodLabel: Record<RomFile["method"], string> = {
  odin: "Odon · .tar",
  sideload: "Recovery sideload",
  "fastboot-update": "fastbootx update",
  "flash-all": "fastbootx flash-all",
};

export function RomVault() {
  const currentDeviceId = useSimStore((s) => s.deviceId);
  const navigate = useSimStore((s) => s.navigate);
  const pushToast = useSimStore((s) => s.pushToast);
  const [scope, setScope] = useState<string>(currentDeviceId ?? "all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"newest" | "size" | "name">("newest");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = romFiles.filter((rom) => {
      const family = familyById(rom.familyId);
      if (!family || family.kind === "stock") return false;
      if (scope !== "all" && rom.deviceId !== scope) return false;
      if (!q) return true;
      const device = deviceById(rom.deviceId);
      return (
        rom.fileName.toLowerCase().includes(q) ||
        family.name.toLowerCase().includes(q) ||
        (device?.codename ?? "").includes(q) ||
        (device?.name ?? "").toLowerCase().includes(q)
      );
    });
    return rows.sort((a, b) => {
      if (sort === "size") return b.sizeMB - a.sizeMB;
      if (sort === "name") return a.fileName.localeCompare(b.fileName);
      return b.id.localeCompare(a.id);
    });
  }, [query, scope, sort]);

  const scopeDevice = scope === "all" ? null : deviceById(scope);

  return (
    <div className="min-h-full bg-[#0b1018] text-slate-200">
      <header className="border-b border-white/10 bg-[#0e1522]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3">
          <button type="button" onClick={() => navigate("surfsim://romvault")} className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-[#0f3d38]">
              <HardDriveDownload className="h-4 w-4 text-[#4ee0c2]" />
            </span>
            <span className="text-[15px] font-black tracking-tight text-white">
              ROM<span className="text-[#4ee0c2]">Vault</span>
            </span>
          </button>
          <span className="hidden border-l border-white/10 pl-5 text-[10px] text-slate-500 sm:inline">
            Community build archive · 2,481 codenames
          </span>
          <nav className="ml-auto flex items-center gap-4 text-[11px] text-slate-400">
            <button type="button" onClick={() => setScope(currentDeviceId ?? "all")} className="hover:text-white">
              My device
            </button>
            <button type="button" onClick={() => setScope("all")} className="hover:text-white">
              Browse all
            </button>
            <span className="rounded bg-[#4ee0c2]/10 px-2 py-1 font-mono text-[9px] text-[#7df0d8]">mirror 3 · slow</span>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-5">
        <div className="overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#12271f] via-[#0d1820] to-[#141024] p-5">
          <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.24em] text-[#4ee0c2] uppercase">
            <Sparkles className="h-3 w-3" /> Build archive · January 2026
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white">
            {scopeDevice ? `Builds for ${scopeDevice.name}` : "Every supported codename, one archive"}
          </h1>
          <p className="mt-1 max-w-2xl text-[12px] leading-5 text-slate-400">
            Maintainers upload here. ROMVault checks the container signature, not your device. Verify the package
            codename and MD5 before you flash.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-slate-500" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search builds, codenames, maintainers"
              className="min-w-0 flex-1 bg-transparent text-[11px] text-slate-200 placeholder:text-slate-600 focus:outline-none"
              aria-label="Search ROMVault"
            />
          </div>
          <label className="relative">
            <span className="sr-only">Sort builds</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="appearance-none rounded-lg border border-white/10 bg-[#0e1522] py-2 pr-8 pl-3 text-[11px] text-slate-300 focus:outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="size">Largest first</option>
              <option value="name">File name</option>
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setScope("all")}
            className={cn(
              "rounded-full border px-2.5 py-1 text-[10px] transition-colors",
              scope === "all"
                ? "border-[#4ee0c2]/40 bg-[#4ee0c2]/10 text-[#8ff5e0]"
                : "border-white/10 text-slate-400 hover:bg-white/[0.05]",
            )}
          >
            All devices
          </button>
          {devices.map((device) => {
            const active = scope === device.id;
            const mine = currentDeviceId === device.id;
            return (
              <button
                key={device.id}
                type="button"
                onClick={() => setScope(device.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] transition-colors",
                  active
                    ? "border-[#4ee0c2]/40 bg-[#4ee0c2]/10 text-[#8ff5e0]"
                    : "border-white/10 text-slate-400 hover:bg-white/[0.05]",
                )}
              >
                <Smartphone className="h-3 w-3" />
                {device.codename}
                {mine ? <span className="rounded bg-[#4ee0c2]/15 px-1 font-mono text-[8px] text-[#7df0d8]">yours</span> : null}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-400/20 bg-amber-400/[0.06] px-3 py-2 text-[10.5px] leading-4 text-amber-200/90">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            A file name is not a codename. Open the package properties after downloading: the internal codename must match
            your phone exactly.{" "}
            <button
              type="button"
              onClick={() => navigate("surfsim://droidforum/codename-trap")}
              className="underline decoration-amber-300/40 underline-offset-2 hover:text-white"
            >
              Read the PSA
            </button>
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {filtered.map((rom) => {
            const family = familyById(rom.familyId);
            const device = deviceById(rom.deviceId);
            if (!family || !device) return null;
            const mine = currentDeviceId === rom.deviceId;
            return (
              <article
                key={rom.id}
                className={cn(
                  "flex flex-col rounded-xl border bg-white/[0.02] p-4 transition-colors",
                  mine ? "border-[#4ee0c2]/25" : "border-white/[0.08]",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase"
                        style={{ color: family.accent, background: `${family.accent}1a` }}
                      >
                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: family.accent }} />
                        {family.kind === "modded" ? "Modded OEM" : "Community"}
                      </span>
                      <span className="font-mono text-[9px] text-slate-500">{rom.version}</span>
                      {mine ? (
                        <span className="rounded bg-[#4ee0c2]/10 px-1.5 py-0.5 font-mono text-[8px] text-[#7df0d8]">
                          your device
                        </span>
                      ) : null}
                    </div>
                    <h2 className="mt-1.5 truncate text-[14px] font-semibold text-white">{family.name}</h2>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-500">
                      {device.name} · {device.codename} · {rom.android}
                    </div>
                  </div>
                  <div className="shrink-0">
                    <RomDownloadButton rom={rom} source="romvault" />
                  </div>
                </div>

                <p className="mt-2 text-[11px] leading-4 text-slate-400">
                  {family.tagline}. {rom.warnings[0] ?? "Maintainer build."}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg bg-black/30 px-2.5 py-2 text-[9.5px]">
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <Cpu className="h-3 w-3" />
                    <span className="font-mono">{device.codename}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-slate-500">
                    <HardDriveDownload className="h-3 w-3" />
                    <span className="font-mono">{rom.sizeMB.toLocaleString()} MB</span>
                  </div>
                  <div className="text-slate-500">
                    Flash via <span className="text-slate-300">{methodLabel[rom.method]}</span>
                  </div>
                  <div className="truncate text-right font-mono text-[9px] text-slate-500" title={rom.listedMd5}>
                    MD5 {rom.listedMd5.slice(0, 12)}…
                  </div>
                </div>

                {rom.internalCodename !== device.codename ? (
                  <div className="mt-2 flex items-start gap-1.5 rounded border border-[#ff8a3d]/30 bg-[#ff8a3d]/[0.08] px-2 py-1.5 text-[10px] leading-4 text-[#ffc29d]">
                    <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" />
                    Package metadata reports <span className="font-mono">{rom.internalCodename}</span>, not{" "}
                    <span className="font-mono">{device.codename}</span>. Unofficial repack.
                  </div>
                ) : null}

                <div className="mt-auto flex items-center justify-between pt-2 text-[9px] text-slate-600">
                  <span className="inline-flex items-center gap-1">
                    <ShieldAlert className="h-3 w-3" /> Uploaded by{" "}
                    {rom.familyId === "graphene" ? "graphene-team" : `${rom.deviceId}_maintainer`}
                  </span>
                  <button
                    type="button"
                    onClick={() => pushToast("info", "Build notes", `${rom.fileName} · ${rom.warnings.join(" ") || "No extra notes."}`)}
                    className="inline-flex items-center gap-0.5 hover:text-slate-300"
                  >
                    notes <ArrowUpRight className="h-2.5 w-2.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 ? (
          <div className="mt-6 rounded-xl border border-dashed border-white/10 py-10 text-center text-[12px] text-slate-500">
            No builds match this filter.
          </div>
        ) : null}

        <p className="mt-6 text-center text-[9.5px] text-slate-600">
          ROMVault is a fictional archive for the simulator. Community ROM names are used as parody references only.
        </p>
      </main>
    </div>
  );
}
