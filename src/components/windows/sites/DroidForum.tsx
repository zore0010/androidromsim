import { ArrowLeft, Download, Flame, Pin, Search, Wrench } from "lucide-react";
import { toolsCatalog } from "../../../data/tools";
import { forumThreads, threadById } from "../../../data/websites";
import type { GuideSection } from "../../../data/types";
import { useSimStore } from "../../../store/useSimStore";
import { cn } from "../../../lib/util";
import { ToolDownloadButton } from "./shared";

const tagTone: Record<string, string> = {
  Guide: "bg-[#1d5fd0]/10 text-[#1d5fd0]",
  PSA: "bg-[#c2410c]/10 text-[#c2410c]",
  Tool: "bg-emerald-600/10 text-emerald-700",
  Discussion: "bg-slate-500/10 text-slate-600",
};

function Section({ section }: { section: GuideSection }) {
  return (
    <div className="space-y-2">
      {section.heading ? <h3 className="pt-2 text-[15px] font-semibold text-slate-900">{section.heading}</h3> : null}
      {section.paragraphs?.map((p) => (
        <p key={p} className="text-[12.5px] leading-6 text-slate-700">
          {p}
        </p>
      ))}
      {section.list ? (
        <ul className="space-y-1.5 pl-1">
          {section.list.map((item) => (
            <li key={item} className="flex gap-2 text-[12.5px] leading-6 text-slate-700">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#ff8a3d]" />
              {item}
            </li>
          ))}
        </ul>
      ) : null}
      {section.code ? (
        <pre className="overflow-x-auto rounded-md bg-[#171b21] px-3 py-2 font-mono text-[11px] leading-5 text-[#9fe6c4]">
          {section.code.join("\n")}
        </pre>
      ) : null}
      {section.warning ? (
        <div className="rounded-md border-l-2 border-[#d97706] bg-[#fffbeb] px-3 py-2 text-[12px] leading-5 text-[#92400e]">
          {section.warning}
        </div>
      ) : null}
    </div>
  );
}

export function DroidForum({ threadId }: { threadId?: string }) {
  const navigate = useSimStore((s) => s.navigate);
  const thread = threadId ? threadById(threadId) : null;

  return (
    <div className="min-h-full bg-[#eef1f5] text-slate-800">
      <header className="bg-[#161a20] text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <button
            type="button"
            onClick={() => navigate("surfsim://droidforum")}
            className="flex items-baseline gap-1.5 text-lg font-black tracking-tight"
          >
            DROID<span className="text-[#ff8a3d]">FORUM</span>
          </button>
          <span className="hidden border-l border-white/15 pl-4 text-[10px] text-slate-400 sm:inline">
            Independent Android community · est. 2009
          </span>
          <nav className="ml-auto hidden gap-4 text-[11px] text-slate-300 sm:flex">
            <span className="text-white">Forums</span>
            <span>Guides</span>
            <span>Tools</span>
            <span>Wiki</span>
          </nav>
          <div className="flex items-center gap-1.5 rounded bg-white/10 px-2 py-1 text-slate-400">
            <Search className="h-3 w-3" />
            <span className="text-[10px]">Search</span>
          </div>
        </div>
        <div className="border-t border-white/10 bg-[#0f1216]">
          <div className="mx-auto flex max-w-5xl gap-4 px-4 py-1.5 font-mono text-[9px] tracking-wide text-slate-500 uppercase">
            <span className="text-[#ff8a3d]">Forums</span>
            <span>›</span>
            <span>{thread ? thread.tag : "General"}</span>
            <span className="ml-auto text-slate-600">14,882 online · 2.4M members</span>
          </div>
        </div>
      </header>

      {!thread ? (
        <main className="mx-auto max-w-5xl px-4 py-5">
          <div className="overflow-hidden rounded-lg bg-gradient-to-br from-[#20262f] via-[#161a20] to-[#2a1a12] p-6 text-white">
            <div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.2em] text-[#ff8a3d] uppercase">
              <Flame className="h-3 w-3" /> Latest from the flashing desk
            </div>
            <h1 className="mt-2 max-w-xl text-2xl leading-tight font-bold">
              Where bootloaders get broken — and occasionally fixed.
            </h1>
            <p className="mt-2 max-w-2xl text-[12px] leading-5 text-slate-300">
              Guides are written by people who bricked the same phone twice. Read the pinned threads before you open a
              terminal.
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <h2 className="text-[13px] font-semibold text-slate-900">Threads</h2>
            <div className="flex gap-1 text-[10px]">
              {["All", "Guides", "PSA", "Tools"].map((tag, i) => (
                <span
                  key={tag}
                  className={cn(
                    "rounded px-2 py-1",
                    i === 0 ? "bg-[#161a20] text-white" : "bg-white text-slate-500",
                  )}
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-2 divide-y divide-slate-200 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {forumThreads.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(`surfsim://droidforum/${item.id}`)}
                className="flex w-full items-start gap-3 px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
              >
                <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded bg-slate-100 text-slate-500">
                  {item.pinned ? <Pin className="h-3 w-3" /> : <Wrench className="h-3 w-3" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-1.5">
                    <span className={cn("rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase", tagTone[item.tag])}>
                      {item.tag}
                    </span>
                    <span className="text-[12.5px] font-semibold text-slate-800">{item.title}</span>
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-[11px] text-slate-500">{item.summary}</span>
                  <span className="mt-1 block font-mono text-[9px] text-slate-400">
                    {item.author} · {item.replies} replies · {item.views.toLocaleString()} views · {item.updated}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-center text-[10px] text-slate-400">
            Powered by DroidForum 4.2 · Parody community for the WinSim lab
          </p>
        </main>
      ) : (
        <main className="mx-auto max-w-4xl px-4 py-4">
          <button
            type="button"
            onClick={() => navigate("surfsim://droidforum")}
            className="mb-3 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3 w-3" /> Back to threads
          </button>

          <article className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn("rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase", tagTone[thread.tag])}>
                {thread.tag}
              </span>
              {thread.pinned ? (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500 uppercase">
                  Pinned
                </span>
              ) : null}
            </div>
            <h1 className="mt-2 text-xl leading-snug font-bold text-slate-900">{thread.title}</h1>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[9px] text-slate-400">
              <span>{thread.author}</span>
              <span>· {thread.updated}</span>
              <span>· {thread.views.toLocaleString()} views</span>
            </div>

            <div className="mt-4 space-y-3">
              {thread.sections.map((section, i) => (
                <Section key={i} section={section} />
              ))}
            </div>

            {thread.tools?.length ? (
              <div className="mt-5 rounded-lg border border-slate-200 bg-[#f7f8fa] p-3">
                <div className="text-[12px] font-semibold text-slate-800">Downloads from this thread</div>
                <div className="mt-2 space-y-2">
                  {thread.tools.map((id) => {
                    const tool = toolsCatalog.find((t) => t.id === id)!;
                    return (
                      <div key={id} className="flex flex-wrap items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-2">
                        <Download className="h-3.5 w-3.5 text-[#1d5fd0]" />
                        <div className="min-w-0">
                          <div className="text-[11px] font-medium text-slate-800">
                            {tool.name} <span className="font-normal text-slate-400">v{tool.version}</span>
                          </div>
                          <div className="text-[9.5px] text-slate-500">
                            {tool.fileName} · {tool.sizeMB} MB · {tool.downloads.toLocaleString()} downloads
                          </div>
                        </div>
                        <div className="ml-auto">
                          <ToolDownloadButton toolId={id} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            <div className="mt-5 border-t border-slate-200 pt-3">
              <div className="text-[11px] font-semibold text-slate-700">Replies</div>
              <div className="mt-2 space-y-2">
                <div className="rounded-md bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                  <span className="font-mono text-[9px] text-slate-400">brickwatch · 2h</span>
                  <p className="mt-0.5">Pinned this on the wiki. The checksum step is not optional, folks.</p>
                </div>
                <div className="rounded-md bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                  <span className="font-mono text-[9px] text-slate-400">fuxi_fanatic · 1h</span>
                  <p className="mt-0.5">If your timer says 0 and the quota is empty, it is the quota. Wait for reset.</p>
                </div>
              </div>
            </div>
          </article>
        </main>
      )}

      <footer className="border-t border-slate-200 bg-white/60 py-3 text-center text-[9px] text-slate-400">
        DroidForum is a fictional community for the Android ROM Flashing Simulator.
      </footer>
    </div>
  );
}
