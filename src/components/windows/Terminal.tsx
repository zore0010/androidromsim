import { CornerDownLeft, Eraser, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useSimStore } from "../../store/useSimStore";
import { cn } from "../../lib/util";

const COMMANDS = [
  "help",
  "adbridge devices",
  "adbridge reboot bootloader",
  "adbridge reboot recovery",
  "adbridge reboot download",
  "adbridge reboot system",
  "adbridge sideload ",
  "fastbootx devices",
  "fastbootx flashing unlock",
  "fastbootx flash boot ",
  "fastbootx flash recovery ",
  "fastbootx flash vbmeta ",
  "fastbootx -w",
  "fastbootx update ",
  "fastbootx flash-all ",
  "fastbootx reboot recovery",
  "fastbootx reboot system",
  "checksum ",
  "cls",
];

export function Terminal() {
  const log = useSimStore((s) => s.terminalLog);
  const files = useSimStore((s) => s.files);
  const tools = useSimStore((s) => s.tools);
  const exec = useSimStore((s) => s.exec);
  const clearTerminal = useSimStore((s) => s.clearTerminal);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log.length]);

  const complete = () => {
    const value = input;
    const pool = [...COMMANDS, ...files.filter((f) => f.status === "ready").map((f) => f.name)];
    const matches = pool.filter((c) => c.toLowerCase().startsWith(value.toLowerCase()));
    if (matches.length === 1) setInput(matches[0]);
    else if (value.trim().endsWith(" ")) {
      const lastToken = value.slice(0, -1).split(/\s+/).pop() ?? "";
      const fileMatches = files.filter((f) => f.name.toLowerCase().includes(lastToken.toLowerCase()));
      if (fileMatches.length === 1) setInput(value.slice(0, value.length - lastToken.length) + fileMatches[0].name);
    }
  };

  const submit = (raw: string) => {
    const value = raw.trim();
    if (!value) return;
    exec(value);
    setHistory((h) => [value, ...h].slice(0, 40));
    setHistoryIndex(-1);
    setInput("");
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit(input);
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      complete();
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(history.length - 1, historyIndex + 1);
      if (next >= 0) {
        setHistoryIndex(next);
        setInput(history[next]);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = historyIndex - 1;
      if (next < 0) {
        setHistoryIndex(-1);
        setInput("");
      } else {
        setHistoryIndex(next);
        setInput(history[next]);
      }
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#05080e]">
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.03] px-3 py-1.5">
        <span className="font-mono text-[10px] text-slate-500">C:\Users\lab</span>
        <span className="ml-auto flex items-center gap-1.5">
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 font-mono text-[9px]",
              tools.adbridge ? "bg-accent/15 text-accent" : "bg-white/5 text-slate-500",
            )}
          >
            adb {tools.adbridge ? "ok" : "missing"}
          </span>
          <span
            className={cn(
              "rounded-full px-1.5 py-0.5 font-mono text-[9px]",
              tools.fastbootx ? "bg-accent/15 text-accent" : "bg-white/5 text-slate-500",
            )}
          >
            fastboot {tools.fastbootx ? "ok" : "missing"}
          </span>
          <button
            type="button"
            onClick={clearTerminal}
            className="grid h-6 w-6 place-items-center rounded text-slate-500 hover:bg-white/10 hover:text-white"
            aria-label="Clear terminal"
            title="Clear"
          >
            <Eraser className="h-3.5 w-3.5" />
          </button>
        </span>
      </div>

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-3">
        <div className="term space-y-0.5">
          {log.map((line) => (
            <div
              key={line.id}
              className={cn(
                "break-words whitespace-pre-wrap",
                line.kind === "input" && "text-slate-200",
                line.kind === "output" && "text-slate-400",
                line.kind === "error" && "text-danger",
                line.kind === "success" && "text-term",
                line.kind === "muted" && "text-slate-500",
              )}
            >
              {line.text || "\u00A0"}
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1 border-t border-white/[0.05] px-2 pt-1.5">
        {["adbridge devices", "fastbootx devices", "checksum ", "help"].map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => {
              setInput(cmd);
              inputRef.current?.focus();
            }}
            className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9px] text-slate-400 hover:bg-white/10 hover:text-slate-200"
          >
            {cmd.trim()}
          </button>
        ))}
        <span className="ml-auto hidden font-mono text-[9px] text-slate-600 sm:inline">Tab to complete · ↑ history</span>
      </div>

      <form
        className="flex items-center gap-2 border-t border-white/[0.07] px-3 py-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <Play className="h-3 w-3 shrink-0 text-accent" aria-hidden="true" />
        <label htmlFor="term-input" className="sr-only">
          Terminal command
        </label>
        <input
          id="term-input"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="adbridge devices"
          autoComplete="off"
          spellCheck={false}
          className="term min-w-0 flex-1 bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Run command"
          className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-accent/15 text-accent hover:bg-accent/25"
        >
          <CornerDownLeft className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
