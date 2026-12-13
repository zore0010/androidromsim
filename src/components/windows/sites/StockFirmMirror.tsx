import {
  AlertTriangle,
  BadgeCheck,
  ChevronDown,
  Globe2,
  HardDriveDownload,
  Info,
  LifeBuoy,
  Lock,
  Search,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useMemo, useState } from "react";
import { devices, deviceById } from "../../../data/devices";
import { romFiles } from "../../../data/roms";
import type { RomFile } from "../../../data/types";
import { cn } from "../../../lib/util";
import { useSimStore } from "../../../store/useSimStore";
import { RomDownloadButton } from "./shared";

const methodLabel: Record<RomFile["method"], string> = {
  odin: "Odon archive",
  sideload: "Recovery package",
  "fastboot-update": "FastBootX package",
  "flash-all": "FastBootX flash-all",
};

export function StockFirmMirror() {
  const currentDeviceId = useSimStore((s) => s.deviceId);
  const navigate = useSimStore((s) => s.navigate);
  const [scope, setScope] = useState(currentDeviceId ?? devices[0].id);
  const [region, setRegion] = useState<string>("all");
  const [query, setQuery] = useState("");

  const device = deviceById(scope) ?? devices[0];

  const regionOptions = useMemo(() => {
    const rows = romFiles.filter((r) => r.familyId === "stock" && r.deviceId === scope);
    return ["all", ...Array.from(new Set(rows.map((r) => r.region ?? "Global")))];
  }, [scope]);

  const packages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return romFiles
      .filter((rom) => rom.familyId === "stock" && rom.deviceId === scope)
      .filter((rom) => (region === "all" ? true : (rom.region ?? "Global") === region))
      .filter((rom) => (q ? rom.fileName.toLowerCase().includes(q) || rom.version.toLowerCase().includes(q) : true));
  }, [query, region, scope]);

  return (
    <div className="min-h-full bg-[#f3f5f8] text-slate-800">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-[#0d2d55]">
              <ShieldCheck className="h-4 w-4 text-white" />
            </span>
            <div>
              <div className="text-[14px] leading-tight font-bold tracking-tight text-[#0d2d55]">StockFirmMirror</div>
              <div className="font-mono text-[8px] tracking-[0.18em] text-slate-400 uppercase">official firmware relay</div>
            </div>
          </div>
          <nav className="ml-auto flex items-center gap-4 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <BadgeCheck className="h-3.5 w-3.5 text-[#0d7a3d]" /> Signature checked
            </span>
            <span className="hidden items-center gap-1 sm:inline-flex">
              <Globe2 className="h-3.5 w-3.5" /> Regions
            </span>
            <button type="button" onClick={() => navigate("surfsim://droidforum/edl-recovery")} className="inline-flex items-center gap-1 hover:text-slate-800">
              <LifeBuoy className="h-3.5 w-3.5" /> Rescue docs
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-5">
        <div className="rounded-xl border border-[#0d2d55]/15 bg-[#0d2d55] p-5 text-white">
          <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.24em] text-[#7fb3ff] uppercase">
            <Lock className="h-3 w-3" /> Signed factory images
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Official regional firmware</h1>
          <p className="mt-1 max-w-2xl text-[12px] leading-5 text-slate-300">
            Factory packages for repair and EDL recovery. The SKU code in the file name must match the device region.
            Cross-region packages generally boot, then hit a region-lock screen.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Select device</span>
            <select
              value={scope}
              onChange={(e) => {
                setScope(e.target.value);
                setRegion("all");
              }}
              className="appearance-none rounded-lg border border-slate-300 bg-white py-2 pr-8 pl-3 text-[11.5px] font-medium text-slate-700 focus:outline-none"
            >
              {devices.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} · {d.codename}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </label>

          <div className="flex flex-1 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-1.5">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search build code or file name"
              className="min-w-0 flex-1 bg-transparent text-[11px] text-slate-700 placeholder:text-slate-400 focus:outline-none"
              aria-label="Search firmware"
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[9px] tracking-wider text-slate-400 uppercase">Region</span>
          {regionOptions.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setRegion(code)}
              className={cn(
                "rounded border px-2 py-1 text-[10px] transition-colors",
                region === code
                  ? "border-[#0d2d55] bg-[#0d2d55] text-white"
                  : "border-slate-300 bg-white text-slate-500 hover:border-slate-400",
              )}
            >
              {code === "all" ? "All" : code}
              {code === device.region ? " · device" : ""}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[10.5px] leading-4 text-amber-800">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            This unit reports <span className="font-mono font-semibold">{device.region}</span> as its sales region. Under
            normal conditions choose a <span className="font-semibold">{device.region}</span> package. StockFirmMirror
            serves other regions for repair experiments; the device may reject them.
          </span>
        </div>

        <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
            <Smartphone className="h-4 w-4 text-slate-400" />
            <span className="text-[12px] font-semibold text-slate-800">
              {device.name} — {device.codename}
            </span>
            <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-slate-500">
              <ShieldCheck className="h-3 w-3 text-[#0d7a3d]" /> {packages.length} signed package
              {packages.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {packages.map((rom) => {
              const mismatch = (rom.region ?? "Global") !== device.region;
              return (
                <div key={rom.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100">
                    <HardDriveDownload className="h-4 w-4 text-[#0d2d55]" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-800">{rom.version}</span>
                      <span
                        className={cn(
                          "rounded px-1.5 py-0.5 font-mono text-[9px]",
                          mismatch ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700",
                        )}
                      >
                        {rom.region ?? "Global"}
                      </span>
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] text-slate-500">{rom.android}</span>
                    </div>
                    <div className="mt-0.5 truncate font-mono text-[9.5px] text-slate-400" title={rom.fileName}>
                      {rom.fileName}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9.5px] text-slate-500">
                      <span>{rom.sizeMB.toLocaleString()} MB</span>
                      <span>· {methodLabel[rom.method]}</span>
                      <span className="font-mono" title={rom.listedMd5}>
                        · MD5 {rom.listedMd5.slice(0, 10)}…
                      </span>
                      {mismatch ? (
                        <span className="inline-flex items-center gap-1 text-amber-600">
                          <AlertTriangle className="h-3 w-3" /> region mismatch
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-600">
                          <BadgeCheck className="h-3 w-3" /> matches device SKU
                        </span>
                      )}
                    </div>
                  </div>
                  <RomDownloadButton rom={rom} source="stockfirm" tone="light" />
                </div>
              );
            })}
            {packages.length === 0 ? (
              <div className="px-4 py-10 text-center text-[11.5px] text-slate-400">
                No packages for this region. Select “All”.
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-800">
              <Info className="h-3.5 w-3.5 text-slate-400" /> Why the region matters
            </div>
            <p className="mt-1 text-[10.5px] leading-5 text-slate-500">
              The CSC/region blob configures the modem, carrier profiles and the setup wizard. Flashing another region's
              package is not a hardware failure; it is a configuration that the device refuses to accept.
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3">
            <div className="flex items-center gap-2 text-[11.5px] font-semibold text-slate-800">
              <LifeBuoy className="h-3.5 w-3.5 text-slate-400" /> EDL rescue
            </div>
            <p className="mt-1 text-[10.5px] leading-5 text-slate-500">
              A hard-bricked Qualcomm phone can only be revived with the stock package for its exact codename. Download
              it here, verify the hash, then use EDLRescue.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-[9.5px] text-slate-400">
          StockFirmMirror is a fictional firmware relay. Vendor names are parodies used inside the simulator.
        </p>
      </main>
    </div>
  );
}
