import { BookOpen, ChevronRight, Flame, Globe2, HardDriveDownload, Search, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { forumThreads } from "../../../data/websites";
import { useSimStore } from "../../../store/useSimStore";

export function StartPage() {
  const navigate = useSimStore((s) => s.navigate);
  const openAddress = useSimStore((s) => s.openAddress);
  const [query, setQuery] = useState("");

  return (
    <div className="min-h-full bg-[#f4f6f9] text-slate-800">
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
          <button type="button" onClick={() => navigate("surfsim://start")} className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-[#12203a]">
              <Globe2 className="h-4 w-4 text-[#56d6c2]" />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-slate-900">SurfSim</span>
          </button>
          <div className="flex gap-4 text-[11px] text-slate-500">
            <button type="button" onClick={() => navigate("surfsim://droidforum")} className="hover:text-slate-900">
              Community
            </button>
            <button type="button" onClick={() => navigate("surfsim://romvault")} className="hover:text-slate-900">
              ROMVault
            </button>
            <button type="button" onClick={() => navigate("surfsim://stockfirm")} className="hover:text-slate-900">
              Firmware
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="text-center">
          <div className="font-mono text-[10px] tracking-[0.3em] text-slate-400 uppercase">Lab browser · offline mirror</div>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">
            Search the <span className="text-[#0f766e]">flashing scene</span>
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-[12.5px] leading-6 text-slate-500">
            Three sites are reachable from this lab: the DroidForum community, the ROMVault build archive and the official
            StockFirmMirror. Everything else is offline.
          </p>
        </div>

        <form
          className="mx-auto mt-6 flex max-w-xl items-center gap-2 rounded-full border border-slate-300 bg-white px-2 py-1.5 shadow-sm"
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) openAddress(query);
          }}
        >
          <Search className="ml-2 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="droidforum, romvault, stockfirm …"
            className="min-w-0 flex-1 bg-transparent px-1 py-1 text-[13px] text-slate-800 placeholder:text-slate-400 focus:outline-none"
            aria-label="Search the lab web"
          />
          <button type="submit" className="rounded-full bg-[#12203a] px-4 py-1.5 text-[12px] font-medium text-white hover:bg-[#1b2f52]">
            Go
          </button>
        </form>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          {[
            {
              url: "surfsim://droidforum",
              icon: Flame,
              title: "DroidForum",
              copy: "Unlock master list, PSA threads and the current PC toolkit downloads.",
              tone: "text-[#c2410c] bg-[#fff1e7]",
            },
            {
              url: "surfsim://romvault",
              icon: HardDriveDownload,
              title: "ROMVault",
              copy: "Community builds for every codename in the lab. Check the codename and the hash.",
              tone: "text-[#0f766e] bg-[#e6faf5]",
            },
            {
              url: "surfsim://stockfirm",
              icon: ShieldCheck,
              title: "StockFirmMirror",
              copy: "Signed regional firmware. The only safe image for an EDL rescue.",
              tone: "text-[#1d4ed8] bg-[#e8efff]",
            },
          ].map((site) => {
            const Icon = site.icon;
            return (
              <button
                key={site.url}
                type="button"
                onClick={() => navigate(site.url)}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white p-4 text-left transition-shadow hover:shadow-md"
              >
                <span className={`grid h-9 w-9 place-items-center rounded-lg ${site.tone}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="mt-3 flex items-center gap-1 text-[13px] font-semibold text-slate-900">
                  {site.title}
                  <ChevronRight className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-1 text-[11px] leading-5 text-slate-500">{site.copy}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-900">
            <BookOpen className="h-4 w-4 text-slate-400" /> Start here
          </div>
          <div className="mt-2 divide-y divide-slate-100">
            {forumThreads.slice(0, 4).map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => navigate(`surfsim://droidforum/${thread.id}`)}
                className="flex w-full items-center gap-2 py-2 text-left text-[11.5px] text-slate-600 hover:text-slate-900"
              >
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[9px] uppercase text-slate-500">
                  {thread.tag}
                </span>
                <span className="min-w-0 flex-1 truncate">{thread.title}</span>
                <ChevronRight className="h-3 w-3 shrink-0 text-slate-300" />
              </button>
            ))}
          </div>
        </div>

        <p className="mt-8 text-center text-[10px] text-slate-400">
          SurfSim is a fictional browser inside the Android ROM Flashing Simulator. No real site is contacted.
        </p>
      </main>
    </div>
  );
}
