import { Monitor, Smartphone, Wrench } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { deviceById } from "../data/devices";
import { cn } from "../lib/util";
import { useSimStore } from "../store/useSimStore";
import type { AppId } from "../store/types";
import { PhonePanel } from "./phone/PhonePanel";
import { MissionComplete } from "./MissionComplete";
import { FlashDialog } from "./FlashDialog";
import { appById, APPS } from "./desktop/apps";
import { DesktopIcons } from "./desktop/DesktopIcons";
import { HintBar } from "./desktop/HintBar";
import { StartMenu } from "./desktop/StartMenu";
import { Taskbar } from "./desktop/Taskbar";
import { ToastHub } from "./desktop/ToastHub";
import { WindowFrame } from "./desktop/WindowFrame";
import { Browser } from "./windows/Browser";
import { DeviceManager } from "./windows/DeviceManager";
import { EDLRescue } from "./windows/EDLRescue";
import { FileExplorer } from "./windows/FileExplorer";
import { Installer } from "./windows/Installer";
import { MiiUnlock } from "./windows/MiiUnlock";
import { OdonFlasher } from "./windows/OdonFlasher";
import { Terminal } from "./windows/Terminal";

function useContainerSize() {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1000, height: 700 });

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const update = () => setSize({ width: node.clientWidth, height: node.clientHeight });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return { ref, size };
}

function useCompact() {
  const [compact, setCompact] = useState(() => typeof window !== "undefined" && window.innerWidth < 1024);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 1023px)");
    const update = () => setCompact(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return compact;
}

const WINDOW_TITLES: Record<AppId, string> = {
  ...(Object.fromEntries(APPS.map((app) => [app.id, app.title])) as Record<AppId, string>),
  installer: "Setup",
};

const renderApp = (app: AppId, compact: boolean) => {
  switch (app) {
    case "devicemanager":
      return <DeviceManager />;
    case "browser":
      return <Browser />;
    case "files":
      return <FileExplorer />;
    case "terminal":
      return <Terminal />;
    case "odon":
      return <OdonFlasher />;
    case "miunlock":
      return <MiiUnlock />;
    case "edl":
      return <EDLRescue />;
    case "installer":
      return <Installer compact={compact} />;
    default:
      return null;
  }
};

export function GameScreen() {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const compact = useCompact();
  const compactTab = state.compactTab;
  const { ref, size } = useContainerSize();

  const windows = Object.values(state.windows).filter((win) => win.open && !win.minimized);

  const desktop = (
    <div
      ref={ref}
      className="wallpaper relative h-full min-h-0 w-full overflow-hidden rounded-xl border border-white/10"
    >
      <DesktopIcons compact={compact} />
      <HintBar />

      {windows.map((win) => {
        const appId = (Object.keys(state.windows) as AppId[]).find((id) => state.windows[id] === win);
        if (!appId) return null;
        const meta = appById(appId);
        const Icon = meta?.icon ?? Wrench;
        return (
          <div key={appId} data-window className="contents">
            <WindowFrame
              app={appId}
              title={WINDOW_TITLES[appId]}
              icon={<Icon className="h-3 w-3" />}
              compact={compact}
              containerW={size.width}
              containerH={size.height}
              accent={device?.accent}
            >
              {renderApp(appId, compact)}
            </WindowFrame>
          </div>
        );
      })}

      <ToastHub />
      <StartMenu />
      <Taskbar />
    </div>
  );

  if (compact) {
    return (
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-void">
        <div className="flex shrink-0 items-center gap-1 border-b border-white/10 bg-[#070d17] px-2 py-1.5">
          <button
            type="button"
            onClick={() => state.setCompactTab("desktop")}
            aria-pressed={compactTab === "desktop"}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium",
              compactTab === "desktop" ? "bg-white/[0.1] text-white" : "text-slate-400 hover:bg-white/[0.06]",
            )}
          >
            <Monitor className="h-3.5 w-3.5" /> Lab PC
          </button>
          <button
            type="button"
            onClick={() => state.setCompactTab("phone")}
            aria-pressed={compactTab === "phone"}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium",
              compactTab === "phone" ? "bg-white/[0.1] text-white" : "text-slate-400 hover:bg-white/[0.06]",
            )}
          >
            <Smartphone className="h-3.5 w-3.5" /> Phone
            <span className={cn("h-1.5 w-1.5 rounded-full", state.phone.connected ? "bg-accent" : "bg-slate-600")} />
          </button>
        </div>
        <div className="min-h-0 flex-1">
          {compactTab === "desktop" ? desktop : <PhonePanel compact />}
        </div>
        <FlashDialog />
        <MissionComplete />
      </div>
    );
  }

  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-void p-2">
      <div className="grid h-full min-h-0 w-full grid-cols-[minmax(0,1fr)_minmax(340px,30%)] gap-2">
        <div className="min-h-0 min-w-0">{desktop}</div>
        <PhonePanel />
      </div>
      <FlashDialog />
      <MissionComplete />
    </div>
  );
}
