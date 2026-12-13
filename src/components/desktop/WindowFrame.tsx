import { Maximize2, Minimize2, X } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { cn } from "../../lib/util";
import type { AppId } from "../../store/types";
import { useSimStore } from "../../store/useSimStore";

interface Props {
  app: AppId;
  title: string;
  icon: ReactNode;
  children: ReactNode;
  compact: boolean;
  containerW: number;
  containerH: number;
  accent?: string;
}

export function WindowFrame({ app, title, icon, children, compact, containerW, containerH, accent }: Props) {
  const win = useSimStore((s) => s.windows[app]);
  const focused = useSimStore((s) => s.focused === app);
  const closeApp = useSimStore((s) => s.closeApp);
  const focusApp = useSimStore((s) => s.focusApp);
  const minimizeApp = useSimStore((s) => s.minimizeApp);
  const toggleMaximize = useSimStore((s) => s.toggleMaximize);
  const moveWindow = useSimStore((s) => s.moveWindow);
  const resizeWindow = useSimStore((s) => s.resizeWindow);

  const drag = useRef<{ px: number; py: number; x: number; y: number } | null>(null);
  const resize = useRef<{ px: number; py: number; w: number; h: number } | null>(null);

  if (!win.open || win.minimized) return null;

  const frameStyle: React.CSSProperties = compact
    ? { left: 4, top: 4, width: Math.max(280, containerW - 8), height: Math.max(240, containerH - 8), zIndex: win.z + 40 }
    : win.maximized
      ? { left: 0, top: 0, width: containerW, height: containerH, zIndex: win.z + 40 }
      : {
          left: Math.min(win.x, Math.max(0, containerW - 180)),
          top: Math.min(win.y, Math.max(0, containerH - 120)),
          width: Math.min(win.w, containerW),
          height: Math.min(win.h, containerH),
          zIndex: win.z + 40,
        };

  const startDrag = (e: React.PointerEvent) => {
    if (compact || win.maximized) return;
    if ((e.target as HTMLElement).closest("[data-nodrag]")) return;
    focusApp(app);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, x: win.x, y: win.y };
  };

  const onDragMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const nextX = drag.current.x + (e.clientX - drag.current.px);
    const nextY = drag.current.y + (e.clientY - drag.current.py);
    moveWindow(app, Math.min(Math.max(0, nextX), Math.max(0, containerW - 160)), Math.min(Math.max(0, nextY), Math.max(0, containerH - 60)));
  };

  const endDrag = () => {
    drag.current = null;
  };

  const startResize = (e: React.PointerEvent) => {
    e.stopPropagation();
    focusApp(app);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    resize.current = { px: e.clientX, py: e.clientY, w: win.w, h: win.h };
  };

  const onResizeMove = (e: React.PointerEvent) => {
    if (!resize.current) return;
    resizeWindow(
      app,
      Math.min(resize.current.w + (e.clientX - resize.current.px), containerW),
      Math.min(resize.current.h + (e.clientY - resize.current.py), containerH),
    );
  };

  return (
    <div
      role="dialog"
      aria-label={title}
      className={cn(
        "win-surface absolute flex flex-col overflow-hidden rounded-lg transition-shadow",
        focused ? "shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)] ring-1 ring-white/10" : "opacity-[0.98]",
      )}
      style={frameStyle}
      onPointerDown={() => focusApp(app)}
    >
      <div
        className="win-titlebar shrink-0 cursor-default"
        onPointerDown={startDrag}
        onPointerMove={onDragMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDoubleClick={() => !compact && toggleMaximize(app)}
        style={compact ? undefined : { cursor: "grab" }}
      >
        <span className="grid h-5 w-5 shrink-0 place-items-center rounded text-slate-400" aria-hidden="true">
          {icon}
        </span>
        <span className="truncate text-[12px] font-medium tracking-tight text-slate-300">{title}</span>
        <span className="ml-auto flex items-center gap-0.5" data-nodrag>
          <button
            type="button"
            aria-label={win.maximized ? "Restore window" : "Maximize window"}
            onClick={() => toggleMaximize(app)}
            className="grid h-7 w-8 place-items-center rounded text-slate-400 hover:bg-white/10 hover:text-white"
          >
            {win.maximized ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            aria-label="Minimize window"
            onClick={() => minimizeApp(app)}
            className="grid h-7 w-8 place-items-center rounded text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <span className="block h-[2px] w-3 rounded bg-current" />
          </button>
          <button
            type="button"
            aria-label="Close window"
            onClick={() => closeApp(app)}
            className="grid h-7 w-8 place-items-center rounded text-slate-400 hover:bg-danger/80 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-[#0b121e]">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-60"
          style={{ background: accent ?? "#35e0c8" }}
          aria-hidden="true"
        />
        {children}
      </div>

      {!compact && !win.maximized ? (
        <div
          className="absolute right-0 bottom-0 z-10 h-4 w-4 cursor-nwse-resize"
          onPointerDown={startResize}
          onPointerMove={onResizeMove}
          onPointerUp={() => (resize.current = null)}
          onPointerCancel={() => (resize.current = null)}
          aria-hidden="true"
        >
          <div className="absolute right-1 bottom-1 h-2 w-2 border-r-2 border-b-2 border-white/20" />
        </div>
      ) : null}
    </div>
  );
}
