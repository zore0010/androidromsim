import { CheckCircle2, FolderOpen, ShieldCheck, Terminal, Wrench } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toolById } from "../../data/tools";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";
import { Button, Progress, Toggle } from "../ui";

export function Installer({ compact }: { compact: boolean }) {
  const fileId = useSimStore((s) => s.installerFileId);
  const file = useSimStore((s) => s.files.find((f) => f.id === fileId));
  const installTool = useSimStore((s) => s.installTool);
  const closeApp = useSimStore((s) => s.closeApp);
  const pushToast = useSimStore((s) => s.pushToast);

  const tool = file?.toolId ? toolById(file.toolId) : null;
  const [agreed, setAgreed] = useState(false);
  const [launch, setLaunch] = useState(true);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"welcome" | "running" | "done">("welcome");

  useEffect(() => {
    setProgress(0);
    setPhase("welcome");
    setAgreed(false);
  }, [fileId]);

  useEffect(() => {
    if (phase !== "running") return;
    const timer = setInterval(() => {
      setProgress((p) => {
        const next = Math.min(100, p + 4 + Math.random() * 9);
        if (next >= 100) {
          clearInterval(timer);
          setPhase("done");
        }
        return next;
      });
    }, 120);
    return () => clearInterval(timer);
  }, [phase]);

  const steps = useMemo(
    () => [
      { at: 0, label: "Extracting installer payload" },
      { at: 32, label: "Registering USB composite driver" },
      { at: 64, label: "Writing command-line shims to PATH" },
      { at: 90, label: "Verifying installation" },
    ],
    [],
  );

  if (!file || !tool) {
    return (
      <div className="grid min-h-0 flex-1 place-items-center p-6 text-center text-[12px] text-slate-500">
        No installer selected.
      </div>
    );
  }

  const currentStep = [...steps].reverse().find((s) => progress >= s.at) ?? steps[0];

  const finish = () => {
    installTool(file.id);
    if (launch) {
      pushToast("info", "Installer launched", `${tool.name} is available from the Terminal.`);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#0d1522]">
      <div className="flex items-center gap-2.5 border-b border-white/[0.07] bg-white/[0.03] px-4 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-accent/15">
          <Wrench className="h-4 w-4 text-accent" />
        </span>
        <div>
          <div className="text-[13px] font-semibold text-slate-100">{tool.name} Setup</div>
          <div className="font-mono text-[10px] text-slate-500">
            v{tool.version} · {file.name}
          </div>
        </div>
      </div>

      {phase === "welcome" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <p className="text-[12px] leading-5 text-slate-300">{tool.description}</p>

            <div className="space-y-2 rounded-lg border border-white/[0.07] bg-black/25 p-3 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Install location</span>
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-300">
                  <FolderOpen className="h-3 w-3" /> C:\LabTools\{tool.id}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Required space</span>
                <span className="font-mono text-[10px] text-slate-300">{tool.sizeMB} MB</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-500">Publisher</span>
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-300">
                  <ShieldCheck className="h-3 w-3 text-accent" /> Signed by WinSim Lab Builds
                </span>
              </div>
            </div>

            <Toggle
              checked={launch}
              onChange={setLaunch}
              label={`Add ${tool.id === "driverpack" ? "driver service" : tool.name + " command"} to PATH`}
              description="Lets the terminal find the command without an absolute path."
            />

            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] p-3 text-[11px] leading-4 text-slate-400">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-3.5 w-3.5 accent-[#35e0c8]"
              />
              <span>
                I understand this is a simulated installer inside a game. No files are written to the real computer.
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-3">
            <span className="font-mono text-[10px] text-slate-500">{compact ? "" : "WinSim installer runtime 4.1"}</span>
            <div className="flex gap-2">
              <Button variant="ghost" onClick={() => closeApp("installer")}>
                Cancel
              </Button>
              <Button variant="primary" disabled={!agreed} onClick={() => setPhase("running")}>
                Install
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {phase === "running" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 p-4">
            <div className="flex items-center gap-2 text-[12px] text-slate-200">
              <Terminal className="h-4 w-4 text-accent" />
              Installing {tool.name}…
            </div>
            <Progress value={progress} tone="accent" />
            <div className="space-y-1.5">
              {steps.map((step) => (
                <div
                  key={step.label}
                  className={cn(
                    "flex items-center gap-2 text-[11px]",
                    progress >= step.at ? "text-slate-300" : "text-slate-600",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-4 w-4 place-items-center rounded-full border",
                      progress >= step.at ? "border-accent/40 bg-accent/10" : "border-white/10",
                    )}
                  >
                    {progress >= step.at ? <CheckCircle2 className="h-2.5 w-2.5 text-accent" /> : null}
                  </span>
                  {step.label}
                </div>
              ))}
            </div>
            <div className="rounded-md border border-white/[0.07] bg-black/40 px-2.5 py-2 font-mono text-[10px] leading-4 text-slate-500">
              <div>{`> extracting ${file.name} … ${Math.round(progress)}%`}</div>
              <div>{`> ${currentStep.label.toLowerCase()} …`}</div>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.07] px-4 py-3">
            <span className="font-mono text-[10px] text-slate-500">Do not close this window</span>
            <span className="font-mono text-[11px] text-accent">{Math.round(progress)}%</span>
          </div>
        </div>
      ) : null}

      {phase === "done" ? (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-accent/15">
              <CheckCircle2 className="h-6 w-6 text-accent" />
            </span>
            <div className="text-[14px] font-semibold text-slate-100">{tool.name} installed</div>
            <p className="max-w-[40ch] text-[11px] leading-5 text-slate-400">
              {tool.id === "driverpack"
                ? "Device Manager will now recognise the phones instead of showing an Unknown Device. Re-check the USB entry."
                : `Open Terminal and type \`${tool.id === "adbridge" ? "adbridge" : "fastbootx"} devices\` to test it.`}
            </p>
            <code className="rounded border border-white/10 bg-black/40 px-2 py-1 font-mono text-[10px] text-slate-300">
              {tool.id === "adbridge" ? "adbridge devices" : tool.id === "fastbootx" ? "fastbootx devices" : "Device Manager → Scan"}
            </code>
          </div>
          <div className="flex justify-end border-t border-white/[0.07] px-4 py-3">
            <Button variant="primary" onClick={finish} icon={<CheckCircle2 className="h-4 w-4" />}>
              Finish
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
