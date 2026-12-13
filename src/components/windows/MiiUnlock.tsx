import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  FastForward,
  KeyRound,
  Lock,
  LogIn,
  ShieldAlert,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useEffect, useState } from "react";
import { deviceById } from "../../data/devices";
import { cn, formatCountdown } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";
import { Button, Progress } from "../ui";

export function MiiUnlock() {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const [, setTick] = useState(0);
  const [account, setAccount] = useState("lab.tech@mii.example");
  const [password, setPassword] = useState("sim-password");

  useEffect(() => {
    const t = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const now = Date.now() + state.simOffsetMs;
  const boundAt = state.phone.mi.boundAt;
  const elapsed = boundAt ? now - boundAt : 0;
  const hoursLeft = boundAt ? Math.max(0, 168 - elapsed / 3_600_000) : 168;
  const daysLeft = hoursLeft / 24;
  const day = Math.floor(now / 86_400_000);
  const quotaToday = state.phone.mi.quotaGranted && state.phone.mi.quotaCheckedDay === day;
  const quotaChecked = state.phone.mi.quotaCheckedDay === day;
  const supported = device?.brand === "xiaomew";
  const clock = new Date(now);

  if (!supported) {
    return (
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 bg-[#0c131f] p-6 text-center">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-white/[0.04]">
          <ShieldAlert className="h-5 w-5 text-warn" />
        </span>
        <div className="text-[13px] font-semibold text-slate-100">MiiUnlock is Xiaomew-only</div>
        <p className="max-w-[42ch] text-[11px] leading-5 text-slate-400">
          {device ? `${device.name} unlocks through ${device.brand === "samsing" ? "Download Mode (hold Volume Up)" : "FastBootX (fastbootx flashing unlock)"}.` : "Select a device first."}
        </p>
        <Button variant="secondary" size="sm" onClick={() => state.openApp("browser")}>
          Read the unlock master list
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#0c131f]">
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.03] px-3 py-2">
        <KeyRound className="h-4 w-4 text-[#ff9d6b]" />
        <span className="text-[12px] font-semibold text-slate-100">MiiUnlock</span>
        <span className="font-mono text-[10px] text-slate-500">v4.6 · community tool</span>
        <span className="ml-auto font-mono text-[9px] text-slate-500">
          {clock.toLocaleDateString("en-GB")} · day {day}
        </span>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3">
        <div className="rounded-lg border border-[#ff9d6b]/20 bg-[#ff9d6b]/[0.05] p-3">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-[#ff9d6b]" />
            <span className="text-[12px] font-semibold text-slate-100">{device?.name}</span>
            <span className="ml-auto font-mono text-[10px] text-slate-500">{device?.codename}</span>
          </div>
          <p className="mt-1 text-[10.5px] leading-4 text-slate-400">
            Unlock eligibility is bound to the Mii account, not the PC. All three gates must pass: account bound, 168
            hours elapsed, daily quota granted.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <Gate done={Boolean(boundAt)} label="Account bound" />
          <Gate done={hoursLeft <= 0} label="168 h elapsed" />
          <Gate done={quotaToday} label="Quota today" />
        </div>

        <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
              <Clock className="h-3.5 w-3.5 text-slate-400" /> Wait timer
            </span>
            <span className={cn("font-mono text-[11px]", hoursLeft > 0 ? "text-warn" : "text-accent")}>
              {formatCountdown(hoursLeft * 3_600_000)}
            </span>
          </div>
          <Progress value={boundAt ? Math.min(100, (elapsed / (168 * 3_600_000)) * 100) : 0} tone={hoursLeft > 0 ? "warn" : "accent"} className="mt-2" />
          <div className="mt-1 flex justify-between font-mono text-[9px] text-slate-500">
            <span>{boundAt ? `bound ${new Date(boundAt).toLocaleDateString("en-GB")}` : "not bound"}</span>
            <span>{hoursLeft > 0 ? `${daysLeft.toFixed(1)} days left` : "window open"}</span>
          </div>
        </div>

        <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
              <CalendarClock className="h-3.5 w-3.5 text-slate-400" /> Daily community quota
            </span>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-mono text-[9px]",
                quotaToday ? "bg-accent/15 text-accent" : quotaChecked ? "bg-danger/15 text-[#ffb3b3]" : "bg-white/5 text-slate-500",
              )}
            >
              {quotaToday ? "slot reserved" : quotaChecked ? "exhausted" : "unchecked"}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <Button size="sm" variant="secondary" onClick={state.checkQuota} icon={<Sparkles className="h-3.5 w-3.5" />}>
              Check quota
            </Button>
            <Button size="sm" variant="ghost" onClick={() => state.fastForward(24)} icon={<FastForward className="h-3.5 w-3.5" />}>
              +1 day
            </Button>
            <Button size="sm" variant="ghost" onClick={() => state.fastForward(168)} icon={<FastForward className="h-3.5 w-3.5" />}>
              +7 days
            </Button>
            <span className="ml-auto font-mono text-[9px] text-slate-600">{clock.toLocaleTimeString("en-GB")}</span>
          </div>
        </div>

        <div className="rounded-lg border border-white/[0.08] bg-white/[0.02] p-3">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
            <LogIn className="h-3.5 w-3.5 text-slate-400" /> Sign in to MiiUnlock
          </div>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            <input
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="field h-8 text-[11px]"
              aria-label="Mii account"
              placeholder="account id"
            />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="field h-8 text-[11px]"
              aria-label="Password"
              placeholder="password"
            />
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <Button size="sm" variant="secondary" onClick={() => state.miLogin(account)}>
              Sign in
            </Button>
            <span className="font-mono text-[9px] text-slate-500">
              {state.phone.mi.account ? `signed in as ${state.phone.mi.account}` : "not signed in"}
            </span>
          </div>
        </div>

        {!state.phone.mi.boundAt ? (
          <div className="flex items-start gap-2 rounded-lg border border-warn/25 bg-warn/[0.06] px-3 py-2 text-[10.5px] leading-4 text-warn">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            Bind the account on the phone first: Settings → Developer options → Mi Account binding. The 168-hour timer
            starts there.
          </div>
        ) : null}

        <Button
          variant="primary"
          className="w-full"
          onClick={state.requestXiaomewUnlock}
          icon={<KeyRound className="h-4 w-4" />}
          disabled={state.phone.boot === "dead" || state.phone.boot === "edl"}
        >
          Request bootloader unlock
        </Button>

        <div className="rounded-lg border border-white/[0.06] bg-black/25 px-3 py-2 text-[9.5px] leading-4 text-slate-500">
          <Lock className="mr-1 inline h-3 w-3" />
          The unlock wipes userdata. After approval, the phone asks for confirmation with the volume keys. This tool is
          fictional; real Xiaomew unlock policy is whatever the vendor says it is.
        </div>
      </div>
    </div>
  );
}

function Gate({ done, label }: { done: boolean; label: string }) {
  return (
    <div className={cn("rounded-md border px-2 py-1.5 text-center", done ? "border-accent/25 bg-accent/[0.06]" : "border-white/[0.07] bg-black/20")}>
      <div className="flex justify-center">
        {done ? <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> : <Lock className="h-3.5 w-3.5 text-slate-600" />}
      </div>
      <div className={cn("mt-1 text-[9px] leading-tight", done ? "text-accent" : "text-slate-500")}>{label}</div>
    </div>
  );
}
