import {
  FileArchive,
  FileCog,
  FolderOpen,
  HardDrive,
  Package,
  Play,
  ShieldCheck,
  ShieldX,
  Trash2,
  Unlock,
} from "lucide-react";
import { deviceById } from "../../data/devices";
import type { SimFile } from "../../store/types";
import { useSimStore } from "../../store/useSimStore";
import { cn, formatBytes } from "../../lib/util";
import { Button, EmptyHint, Progress } from "../ui";

const kindLabel: Record<SimFile["kind"], string> = {
  zip: "ZIP archive",
  tar: "Odin package",
  tgz: "Fastboot package",
  img: "Disk image",
  exe: "Windows installer",
};

function FileIcon({ file }: { file: SimFile }) {
  if (file.kind === "exe") return <FileCog className="h-4 w-4 text-[#8fb8ff]" />;
  if (file.kind === "img") return <HardDrive className="h-4 w-4 text-[#c4a7ff]" />;
  if (file.kind === "tar") return <Package className="h-4 w-4 text-[#ffb26b]" />;
  return <FileArchive className="h-4 w-4 text-accent" />;
}

export function FileExplorer() {
  const state = useSimStore();
  const files = state.files;
  const selected = files.find((f) => f.id === state.selectedFileId) ?? files[0] ?? null;
  const device = deviceById(state.deviceId);
  const job = selected ? state.downloads.find((d) => d.fileId === selected.id) : null;

  const statusFor = (file: SimFile) => {
    const dl = state.downloads.find((d) => d.fileId === file.id);
    if (dl) return `Downloading ${Math.round(dl.progress * 100)}%`;
    if (!file.verified) return "Ready · unverified";
    return file.actualMd5 === file.listedMd5 ? "Verified" : "Checksum mismatch";
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2">
        <FolderOpen className="h-4 w-4 text-warn" />
        <span className="font-mono text-[11px] text-slate-400">This PC › Downloads</span>
        <span className="ml-auto font-mono text-[10px] text-slate-500">{files.length} items</span>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 overflow-y-auto">
          {files.length === 0 ? (
            <div className="p-4">
              <EmptyHint>
                Downloads is empty. Open SurfSim and grab a firmware package or the driver bundle.
              </EmptyHint>
            </div>
          ) : (
            <table className="w-full table-fixed border-collapse text-left">
              <thead className="sticky top-0 z-10 bg-[#0d1725]">
                <tr className="font-mono text-[9px] tracking-[0.14em] text-slate-500 uppercase">
                  <th className="w-[52%] px-3 py-1.5 font-normal">Name</th>
                  <th className="w-[16%] px-2 py-1.5 font-normal">Size</th>
                  <th className="w-[32%] px-2 py-1.5 font-normal">Status</th>
                </tr>
              </thead>
              <tbody>
                {files.map((file) => {
                  const dl = state.downloads.find((d) => d.fileId === file.id);
                  const active = selected?.id === file.id;
                  return (
                    <tr
                      key={file.id}
                      onClick={() => state.selectFile(file.id)}
                      className={cn(
                        "cursor-pointer border-b border-white/[0.04] text-[11px] transition-colors",
                        active ? "bg-accent/10" : "hover:bg-white/[0.04]",
                      )}
                    >
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          <FileIcon file={file} />
                          <div className="min-w-0">
                            <div className="truncate text-slate-200" title={file.name}>
                              {file.name}
                            </div>
                            <div className="text-[9px] text-slate-500">{kindLabel[file.kind]}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-2 py-2 font-mono text-[10px] whitespace-nowrap text-slate-400">
                        {formatBytes(file.sizeBytes)}
                      </td>
                      <td className="px-2 py-2">
                        {dl ? (
                          <div className="flex items-center gap-2">
                            <Progress value={dl.progress * 100} className="h-1 w-16" showShimmer={false} />
                            <span className="font-mono text-[9px] text-slate-400">{Math.round(dl.progress * 100)}%</span>
                          </div>
                        ) : (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 text-[10px]",
                              !file.verified
                                ? "text-slate-500"
                                : file.actualMd5 === file.listedMd5
                                  ? "text-accent"
                                  : "text-danger",
                            )}
                          >
                            {file.verified ? (
                              file.actualMd5 === file.listedMd5 ? (
                                <ShieldCheck className="h-3 w-3" />
                              ) : (
                                <ShieldX className="h-3 w-3" />
                              )
                            ) : null}
                            {statusFor(file)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        <aside className="hidden w-[250px] shrink-0 overflow-y-auto border-l border-white/[0.07] bg-black/25 p-3 sm:block">
          {selected ? (
            <>
              <div className="flex items-start gap-2">
                <span className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 bg-white/[0.04]">
                  <FileIcon file={selected} />
                </span>
                <div className="min-w-0">
                  <div className="line-clamp-2 text-[11px] font-medium text-slate-100" title={selected.name}>
                    {selected.name}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-500">{kindLabel[selected.kind]}</div>
                </div>
              </div>

              <dl className="mt-3 space-y-1.5 text-[10px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Size</dt>
                  <dd className="font-mono text-slate-300">{formatBytes(selected.sizeBytes)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500">Source</dt>
                  <dd className="text-slate-300">{selected.source}</dd>
                </div>
                {selected.internalCodename ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Codename</dt>
                    <dd
                      className={cn(
                        "font-mono",
                        device && selected.internalCodename !== device.codename ? "text-danger" : "text-slate-300",
                      )}
                    >
                      {selected.internalCodename}
                    </dd>
                  </div>
                ) : null}
                {selected.region ? (
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Region</dt>
                    <dd
                      className={cn(
                        "font-mono",
                        device && selected.region !== device.region ? "text-warn" : "text-slate-300",
                      )}
                    >
                      {selected.region}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-3 rounded-md border border-white/[0.07] bg-black/30 p-2">
                <div className="font-mono text-[8px] tracking-widest text-slate-500 uppercase">Published MD5</div>
                <div className="mt-0.5 font-mono text-[9px] break-all text-slate-400">{selected.listedMd5}</div>
                <div className="mt-2 font-mono text-[8px] tracking-widest text-slate-500 uppercase">Local MD5</div>
                <div
                  className={cn(
                    "mt-0.5 font-mono text-[9px] break-all",
                    selected.actualMd5 === selected.listedMd5 ? "text-slate-400" : "text-danger",
                  )}
                >
                  {selected.actualMd5}
                </div>
              </div>

              {selected.verified && selected.actualMd5 !== selected.listedMd5 ? (
                <div className="mt-3 rounded-md border border-danger/30 bg-danger/10 px-2 py-1.5 text-[10px] leading-snug text-[#ffb3b3]">
                  Do not flash this file. Delete it and download again from a different mirror.
                </div>
              ) : null}

              <div className="mt-3 grid gap-1.5">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={job !== undefined}
                  onClick={() => state.verifyFile(selected.id)}
                  icon={<ShieldCheck className="h-3.5 w-3.5" />}
                >
                  Verify MD5
                </Button>

                {selected.kind === "exe" ? (
                  <Button
                    size="sm"
                    variant="primary"
                    disabled={job !== undefined}
                    onClick={() => state.openInstaller(selected.id)}
                    icon={<Play className="h-3.5 w-3.5" />}
                  >
                    Run installer
                  </Button>
                ) : null}

                {selected.kind === "zip" && selected.status === "ready" ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => state.extractFile(selected.id)}
                    icon={<Unlock className="h-3.5 w-3.5" />}
                  >
                    Extract images
                  </Button>
                ) : null}

                {selected.kind === "tar" ? (
                  <Button size="sm" variant="secondary" onClick={() => state.openApp("odon")}>
                    Open in Odon
                  </Button>
                ) : null}

                {selected.kind === "tgz" ? (
                  <Button size="sm" variant="secondary" onClick={() => state.openApp("edl")}>
                    Use in EDLRescue
                  </Button>
                ) : null}

                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => state.deleteFile(selected.id)}
                  icon={<Trash2 className="h-3.5 w-3.5" />}
                >
                  Delete
                </Button>
              </div>

              {selected.note ? <p className="mt-3 text-[10px] leading-snug text-slate-500">{selected.note}</p> : null}
            </>
          ) : (
            <p className="text-[11px] text-slate-500">Select a file to inspect it.</p>
          )}
        </aside>
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-1.5 text-[10px] text-slate-500">
        <span>Click a row to select · double-click an installer to run it</span>
        <span className="font-mono">{state.downloads.length ? `${state.downloads.length} downloading` : "idle"}</span>
      </div>
    </div>
  );
}
