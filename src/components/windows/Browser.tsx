import { ArrowLeft, ArrowRight, Bookmark, Globe, Home, Lock, RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import { bookmarks, parseUrl, threadById } from "../../data/websites";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";
import { DroidForum } from "./sites/DroidForum";
import { RomVault } from "./sites/RomVault";
import { StartPage } from "./sites/StartPage";
import { StockFirmMirror } from "./sites/StockFirmMirror";

function siteTitle(url: string) {
  if (url.startsWith("surfsim://droidforum")) {
    const id = url.split("/")[3];
    const thread = id ? threadById(id) : null;
    return thread ? `${thread.title} — DroidForum` : "DroidForum";
  }
  if (url.startsWith("surfsim://romvault")) return "ROMVault";
  if (url.startsWith("surfsim://stockfirm")) return "StockFirmMirror";
  return "SurfSim Start";
}

export function Browser() {
  const url = useSimStore((s) => s.browserUrl);
  const index = useSimStore((s) => s.browserIndex);
  const history = useSimStore((s) => s.browserHistory);
  const back = useSimStore((s) => s.browserBack);
  const forward = useSimStore((s) => s.browserForward);
  const openAddress = useSimStore((s) => s.openAddress);
  const navigate = useSimStore((s) => s.navigate);
  const pushToast = useSimStore((s) => s.pushToast);
  const [address, setAddress] = useState(url);

  useEffect(() => {
    setAddress(url);
  }, [url]);

  const canBack = index > 0;
  const canForward = index < history.length - 1;

  const renderSite = () => {
    if (url.startsWith("surfsim://droidforum")) {
      const threadId = url.split("/")[3];
      return <DroidForum threadId={threadId || undefined} />;
    }
    if (url.startsWith("surfsim://romvault")) return <RomVault />;
    if (url.startsWith("surfsim://stockfirm")) return <StockFirmMirror />;
    return <StartPage />;
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#0b121e]">
      <div className="flex flex-wrap items-center gap-1 border-b border-white/[0.07] bg-[#101a29] px-2 py-1.5">
        <button
          type="button"
          onClick={back}
          disabled={!canBack}
          aria-label="Back"
          className="grid h-7 w-7 place-items-center rounded text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-30"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={forward}
          disabled={!canForward}
          aria-label="Forward"
          className="grid h-7 w-7 place-items-center rounded text-slate-400 hover:bg-white/10 hover:text-white disabled:opacity-30"
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => {
            navigate("surfsim://start");
            pushToast("info", "Reconnected", "The lab network reloaded the page.");
          }}
          aria-label="Reload"
          className="grid h-7 w-7 place-items-center rounded text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <RotateCw className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => navigate("surfsim://start")}
          aria-label="Home page"
          className="grid h-7 w-7 place-items-center rounded text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <Home className="h-3.5 w-3.5" />
        </button>

        <form
          className="mx-1 flex min-w-0 flex-1 items-center gap-1.5 rounded-md border border-white/10 bg-black/40 px-2 py-1"
          onSubmit={(e) => {
            e.preventDefault();
            openAddress(address);
          }}
        >
          <Lock className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
          <label htmlFor="browser-address" className="sr-only">
            Address bar
          </label>
          <input
            id="browser-address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            spellCheck={false}
            autoComplete="off"
            placeholder="surfsim://…"
            className="min-w-0 flex-1 bg-transparent font-mono text-[11px] text-slate-200 placeholder:text-slate-600 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-slate-300 hover:bg-white/20"
            aria-label="Open address"
          >
            Go
          </button>
        </form>

        <span className="hidden max-w-[220px] truncate text-[10px] text-slate-500 lg:inline">{siteTitle(url)}</span>
      </div>

      <div className="flex items-center gap-0.5 border-b border-white/[0.06] bg-[#0b1626] px-2 py-1">
        <Bookmark className="mr-1 h-3 w-3 text-slate-600" aria-hidden="true" />
        {bookmarks.map((mark) => {
          const active = mark.url === url || (mark.url !== "surfsim://start" && url.startsWith(mark.url));
          return (
            <button
              key={mark.id}
              type="button"
              onClick={() => navigate(mark.url)}
              className={cn(
                "inline-flex items-center gap-1 rounded px-2 py-1 text-[10px] transition-colors",
                active ? "bg-white/[0.08] text-slate-100" : "text-slate-400 hover:bg-white/[0.06] hover:text-slate-200",
              )}
            >
              <Globe className="h-2.5 w-2.5" aria-hidden="true" />
              {mark.label}
            </button>
          );
        })}
        <span className="ml-auto hidden font-mono text-[9px] text-slate-600 sm:inline">offline lab intranet</span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">{renderSite()}</div>
    </div>
  );
}
