import {
  AlertTriangle,
  ArrowLeft,
  BatteryFull,
  Bell,
  Bug,
  Calculator,
  Camera,
  ChevronRight,
  CircleUser,
  Database,
  FolderOpen,
  Image,
  Info,
  KeyRound,
  Languages,
  Lock,
  LogOut,
  MessageSquare,
  Monitor,
  Phone,
  Power,
  RefreshCw,
  RotateCw,
  Settings as SettingsIcon,
  Shield,
  ShieldAlert,
  Signal,
  Smartphone,
  Sun,
  Usb,
  Volume2,
  Wifi,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { deviceById } from "../../../data/devices";
import { familyById } from "../../../data/roms";
import { cn } from "../../../lib/util";
import type { SettingsScreen } from "../../../store/types";
import { useSimStore } from "../../../store/useSimStore";
import { Toggle } from "../../ui";

function useClock() {
  const offset = useSimStore((s) => s.simOffsetMs);
  const [now, setNow] = useState(() => Date.now() + offset);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + offset), 1000);
    return () => clearInterval(t);
  }, [offset]);
  return new Date(now);
}

const brandWallpaper: Record<string, string> = {
  xiaomew: "radial-gradient(120% 90% at 20% 0%,#5a270d 0%,#2a1308 45%,#120a05 100%)",
  samsing: "radial-gradient(120% 100% at 80% 0%,#123056 0%,#0a1729 50%,#060b13 100%)",
  goggle: "radial-gradient(120% 100% at 50% 0%,#12352c 0%,#0a1c18 50%,#060d0b 100%)",
};

const brandAccent: Record<string, string> = {
  xiaomew: "#ff9d5c",
  samsing: "#7db4ff",
  goggle: "#6ee7b7",
};

export function AndroidScreen() {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const phone = state.phone;
  const family = phone.installedRomId ? familyById(phone.installedRomId) : null;
  const custom = phone.boot === "custom";
  const accent = custom ? family?.accent ?? device?.accent ?? "#35e0c8" : brandAccent[device?.brand ?? "goggle"] ?? "#35e0c8";
  const wallpaper = custom && family ? family.home.wallpaper : brandWallpaper[device?.brand ?? "goggle"] ?? brandWallpaper.goggle;
  const clock = useClock();

  return (
    <div className="relative h-full overflow-hidden" style={{ background: wallpaper }}>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/45" aria-hidden="true" />

      {phone.settingsOpen ? (
        <SettingsApp screen={phone.settingsScreen} familyName={family?.name ?? null} accent={accent} />
      ) : (
        <Launcher clock={clock} accent={accent} custom={custom} familyName={family?.name ?? null} />
      )}

      {phone.powerMenuOpen ? <PowerMenu accent={accent} /> : null}
      {phone.rsaPrompt ? <RsaPrompt /> : null}
    </div>
  );
}

function StatusBar({ light = false }: { light?: boolean }) {
  const clock = useClock();
  const phone = useSimStore((s) => s.phone);
  const time = clock.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const tone = light ? "text-slate-800" : "text-white/90";
  return (
    <div className={cn("flex h-6 items-center justify-between px-3 pt-1 font-mono text-[8px]", tone)}>
      <span className="tracking-wide">{time}</span>
      <span className="flex items-center gap-1.5">
        {phone.usbDebugging ? <Bug className="h-2.5 w-2.5" aria-label="USB debugging enabled" /> : null}
        <Signal className="h-2.5 w-2.5" />
        <Wifi className="h-2.5 w-2.5" />
        <BatteryFull className="h-3 w-3" />
      </span>
    </div>
  );
}

function Launcher({
  clock,
  accent,
  custom,
  familyName,
}: {
  clock: Date;
  accent: string;
  custom: boolean;
  familyName: string | null;
}) {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const time = clock.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const date = clock.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

  const apps = [
    { id: "phone", label: "Phone", icon: Phone, tint: "#4ade80" },
    { id: "messages", label: "Messages", icon: MessageSquare, tint: "#60a5fa" },
    { id: "camera", label: "Camera", icon: Camera, tint: "#94a3b8" },
    { id: "browser", label: "Browser", icon: Smartphone, tint: "#f472b6" },
    { id: "settings", label: "Settings", icon: SettingsIcon, tint: "#a3a3a3" },
    { id: "photos", label: "Photos", icon: Image, tint: "#fbbf24" },
    { id: "calc", label: "Calculator", icon: Calculator, tint: "#818cf8" },
    { id: "files", label: "Files", icon: FolderOpen, tint: "#f59e0b" },
  ];

  const open = (id: string) => {
    if (id === "settings") {
      state.openSettings();
      return;
    }
    state.pushToast("info", "Not part of the lab", "This app is simulated furniture. Settings is the interesting one.");
  };

  return (
    <div className="flex h-full flex-col">
      <StatusBar />

      <div className="flex items-start justify-between px-4 pt-3">
        <div>
          <div className="text-[6.5px] tracking-[0.22em] text-white/50 uppercase">{custom ? familyName ?? "Custom ROM" : device?.oemSkin}</div>
          <div className="mt-1 text-[38px] leading-none font-light tracking-tight text-white">{time}</div>
          <div className="mt-1 text-[8px] text-white/60">{date}</div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="grid h-7 w-7 place-items-center rounded-full border border-white/15 bg-black/25 text-[8px] font-bold" style={{ color: accent }}>
            {(device?.brandName ?? "A").slice(0, 1)}
          </div>
          {custom ? (
            <span className="rounded-full border px-1.5 py-0.5 text-[6px] font-medium" style={{ borderColor: `${accent}55`, color: accent, background: `${accent}14` }}>
              {familyName ?? "Custom"}
            </span>
          ) : null}
          {state.phone.bootloaderUnlocked ? (
            <span className="rounded-full border border-warn/30 bg-warn/10 px-1.5 py-0.5 text-[5.5px] tracking-wide text-warn uppercase">
              bootloader unlocked
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-4 px-3">
        {apps.map((app) => {
          const Icon = app.icon;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => open(app.id)}
              className="flex flex-col items-center gap-1 rounded-lg p-0.5 transition-transform active:scale-95"
            >
              <span
                className="grid h-9 w-9 place-items-center rounded-[10px] shadow-lg ring-1 ring-white/10"
                style={{ background: `linear-gradient(150deg, ${app.tint}dd, ${app.tint}66)` }}
              >
                <Icon className="h-4 w-4 text-[#081018]" strokeWidth={1.8} />
              </span>
              <span className="text-[6.5px] text-white/80">{app.label}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto pb-4">
        <div className="mx-3 flex items-center justify-around rounded-2xl border border-white/10 bg-black/25 px-2 py-2 backdrop-blur-md">
          {[apps[0], apps[1], apps[2], apps[4]].map((app) => {
            const Icon = app.icon;
            return (
              <button
                key={`dock-${app.id}`}
                type="button"
                onClick={() => open(app.id)}
                aria-label={app.label}
                className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.06] ring-1 ring-white/10 transition-transform active:scale-95"
              >
                <Icon className="h-4 w-4 text-white/85" strokeWidth={1.8} />
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex items-center justify-center gap-1.5 text-[6px] text-white/35">
          <span className="h-1 w-1 rounded-full bg-current" />
          <span className="h-1 w-1 rounded-full bg-current opacity-50" />
          <span className="h-1 w-1 rounded-full bg-current opacity-30" />
        </div>
      </div>
    </div>
  );
}

const rootRows = [
  { key: "network", label: "Network & internet", icon: Wifi, tint: "#2563eb" },
  { key: "display", label: "Display", icon: Monitor, tint: "#7c3aed" },
  { key: "sound", label: "Sound & vibration", icon: Volume2, tint: "#db2777" },
  { key: "battery", label: "Battery", icon: BatteryFull, tint: "#16a34a" },
  { key: "storage", label: "Storage", icon: Database, tint: "#ea580c" },
  { key: "about", label: "About phone", icon: Info, tint: "#475569" },
  { key: "dev", label: "Developer options", icon: Bug, tint: "#0f766e" },
  { key: "system", label: "System", icon: RefreshCw, tint: "#4f46e5" },
] as const;

function SettingsApp({ screen, familyName, accent }: { screen: SettingsScreen; familyName: string | null; accent: string }) {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const phone = state.phone;
  const clock = useClock();

  const back = () => {
    if (screen === "root") state.closeSettings();
    else if (screen === "account") state.setSettingsScreen("dev");
    else state.setSettingsScreen("root");
  };

  const title =
    screen === "root"
      ? "Settings"
      : screen === "about"
        ? "About phone"
        : screen === "dev"
          ? "Developer options"
          : screen === "account"
            ? "Mi Account"
            : "Display";

  return (
    <div className="flex h-full flex-col bg-[#f3f4f6] text-slate-900">
      <div className="bg-white/90 backdrop-blur">
        <StatusBar light />
        <div className="flex items-center gap-2 border-b border-slate-200 px-2 pb-2">
          <button
            type="button"
            onClick={back}
            aria-label={screen === "root" ? "Close settings" : "Back"}
            className="grid h-6 w-6 place-items-center rounded-md text-slate-600 hover:bg-slate-100"
          >
            {screen === "root" ? <X className="h-3.5 w-3.5" /> : <ArrowLeft className="h-3.5 w-3.5" />}
          </button>
          <div className="text-[11px] font-semibold tracking-tight">{title}</div>
          {screen === "root" ? (
            <span className="ml-auto font-mono text-[6.5px] text-slate-400">{familyName ?? device?.oemSkin}</span>
          ) : null}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {screen === "root" ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-slate-100">
                <CircleUser className="h-4 w-4 text-slate-500" />
              </span>
              <div className="min-w-0">
                <div className="text-[8.5px] font-medium">lab.tech</div>
                <div className="font-mono text-[6.5px] text-slate-400">{device?.name}</div>
              </div>
              <span className="ml-auto flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[6px] text-emerald-700">
                <Shield className="h-2 w-2" /> protected
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              {rootRows.map((row, index) => {
                const Icon = row.icon;
                const disabledRow = row.key === "dev" && !phone.devOptions;
                const allowedKeys = ["about", "display", "dev", "network", "sound", "battery", "storage", "system"];
                if (row.key === "dev" && !phone.devOptions) return null;
                return (
                  <button
                    key={row.key}
                    type="button"
                    disabled={disabledRow}
                    onClick={() => {
                      if (!allowedKeys.includes(row.key)) return;
                      if (row.key === "about" || row.key === "display" || row.key === "dev") {
                        state.setSettingsScreen(row.key as SettingsScreen);
                      } else {
                        state.pushToast("info", row.label, "Outside the scope of this lab. Firmware is the focus.");
                      }
                    }}
                    className={cn(
                      "flex w-full items-center gap-2 px-2.5 py-2 text-left text-[8.5px]",
                      index > 0 && "border-t border-slate-100",
                      "hover:bg-slate-50 disabled:opacity-40",
                    )}
                  >
                    <span className="grid h-6 w-6 place-items-center rounded-md" style={{ background: `${row.tint}14` }}>
                      <Icon className="h-3 w-3" style={{ color: row.tint }} />
                    </span>
                    <span className="flex-1">{row.label}</span>
                    {row.key === "about" ? (
                      <span className="font-mono text-[6.5px] text-slate-400">fuxi</span>
                    ) : null}
                    <ChevronRight className="h-3 w-3 text-slate-300" />
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[7px] leading-4 text-slate-500">
              {phone.devOptions ? (
                <span className="inline-flex items-center gap-1 text-emerald-600">
                  <CheckBadge /> Developer mode enabled
                </span>
              ) : (
                <>Tap Build number seven times in About phone to unlock developer options.</>
              )}
            </div>
          </div>
        ) : null}

        {screen === "about" ? <AboutSection /> : null}
        {screen === "dev" ? <DevSection /> : null}
        {screen === "account" ? <AccountSection clock={clock} /> : null}
        {screen === "display" ? <DisplaySection accent={accent} /> : null}
      </div>

      <div className="flex items-center justify-center border-t border-slate-200 bg-white py-1 font-mono text-[6px] text-slate-400">
        {screen === "root" ? "Android 14 · lab build" : "Settings · simulation"}
      </div>
    </div>
  );
}

function CheckBadge() {
  return <ShieldAlert className="h-2.5 w-2.5" />;
}

function Row({ label, value, onClick, mono = true }: { label: string; value: string; onClick?: () => void; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-2.5 py-1.5 first:border-t-0">
      <span className="text-[7.5px] text-slate-500">{label}</span>
      {onClick ? (
        <button type="button" onClick={onClick} className={cn("text-[7.5px] text-slate-800 underline decoration-dotted underline-offset-2", mono && "font-mono")}>
          {value}
        </button>
      ) : (
        <span className={cn("max-w-[56%] truncate text-right text-[7.5px] text-slate-800", mono && "font-mono")} title={value}>
          {value}
        </span>
      )}
    </div>
  );
}

function AboutSection() {
  const state = useSimStore();
  const phone = state.phone;
  const device = deviceById(state.deviceId);
  const family = phone.installedRomId ? familyById(phone.installedRomId) : null;
  const build = phone.installedRomName ? `${family?.name ?? "Custom"} · ${device?.stockBuild}` : `${device?.stockBuild} lab`;

  return (
    <div className="space-y-2">
      <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-2 py-3">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100">
          <Smartphone className="h-5 w-5 text-slate-500" />
        </span>
        <div className="mt-1.5 text-[9px] font-semibold">{device?.name}</div>
        <div className="font-mono text-[6.5px] text-slate-400">{device?.codename} · {device?.region}</div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <Row label="Model" value={device?.name ?? "—"} mono={false} />
        <Row label="Codename" value={device?.codename ?? "—"} />
        <Row label="Sales region" value={device?.region ?? "—"} />
        <Row label="Android version" value={family?.android ?? device?.shipAndroid ?? "Android 14"} mono={false} />
        <Row label="OEM skin" value={family?.name ?? device?.oemSkin ?? "—"} mono={false} />
        <Row label="Build number" value={build} onClick={phone.devOptions ? undefined : state.tapBuildNumber} />
        <Row label="Kernel" value="5.15.94-lab" />
        <Row label="Baseband" value={device?.vendor === "Exynos" ? "E1380XXU5" : "MPSS.DE.3.1"} />
        <Row label="Security patch" value="2025-12-05" />
        <Row label="Serial" value="SIM4A22091" />
      </div>

      {!phone.devOptions ? (
        <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2">
          <div className="flex items-center justify-between text-[7px] text-slate-500">
            <span>Developer options</span>
            <span className="font-mono">{phone.buildTaps}/7</span>
          </div>
          <div className="mt-1 flex gap-0.5">
            {Array.from({ length: 7 }).map((_, i) => (
              <span key={i} className={cn("h-1 flex-1 rounded-full", i < phone.buildTaps ? "bg-slate-700" : "bg-slate-200")} />
            ))}
          </div>
          <p className="mt-1 text-[6.5px] leading-3 text-slate-400">
            Tap the build number row above. {phone.buildTaps >= 4 && phone.buildTaps < 7 ? `${7 - phone.buildTaps} more taps.` : ""}
          </p>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => state.pushToast("info", "System update", "No updates available for a lab build.")}
        className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-left text-[8px] text-slate-700 hover:bg-slate-50"
      >
        System update
        <span className="float-right font-mono text-[6.5px] text-emerald-600">up to date</span>
      </button>

      {phone.installedRomKind === "stock" && state.goal?.familyId === "stock" && state.goal.region && state.goal.region !== device?.region ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-[7px] leading-4 text-amber-700">
          This stock image is a different region than the device SKU. A region-lock screen may appear on boot.
        </div>
      ) : null}
    </div>
  );
}

function DevSection() {
  const state = useSimStore();
  const phone = state.phone;
  const device = deviceById(state.deviceId);

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2">
        <Toggle
          checked={phone.usbDebugging}
          onChange={() => state.toggleUsbDebugging()}
          label="USB debugging"
          description="Allows ADBridge to talk to the device over USB."
        />
        <div className="mt-1.5 flex items-center justify-between text-[6.5px] text-slate-400">
          <span>ADB authorization</span>
          <span className={phone.adbAuthorized ? "text-emerald-600" : phone.rsaPrompt ? "text-amber-600" : "text-slate-500"}>
            {phone.adbAuthorized ? "trusted" : phone.rsaPrompt ? "prompt pending" : "not authorized"}
          </span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2">
        <Toggle
          checked={phone.oemUnlockToggle}
          onChange={() => state.toggleOemUnlock()}
          label="OEM unlocking"
          description="Required before any bootloader unlock can be requested."
        />
      </div>

      {device?.brand === "xiaomew" ? (
        <button
          type="button"
          onClick={() => state.setSettingsScreen("account")}
          className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-left hover:bg-slate-50"
        >
          <span className="grid h-6 w-6 place-items-center rounded-md bg-orange-50">
            <CircleUser className="h-3 w-3 text-orange-500" />
          </span>
          <span className="flex-1">
            <span className="block text-[8.5px]">Mi Account binding</span>
            <span className="block text-[6.5px] text-slate-400">
              {phone.mi.boundAt ? "bound · 168-hour window started" : "not bound"}
            </span>
          </span>
          <ChevronRight className="h-3 w-3 text-slate-300" />
        </button>
      ) : null}

      <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[6.5px] leading-3.5 text-slate-500">
        <div className="flex items-center justify-between">
          <span>Default USB configuration</span>
          <span className="font-mono text-slate-700">File transfer</span>
        </div>
        <div className="mt-1 flex items-center justify-between">
          <span>Stay awake</span>
          <span className="font-mono text-slate-700">off</span>
        </div>
        <div className="mt-1 flex items-center justify-between">
          <span>Revoke USB debugging authorizations</span>
          <span className="font-mono text-slate-400">n/a</span>
        </div>
      </div>

      <div className="flex items-start gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-2 text-[6.5px] leading-3.5 text-amber-700">
        <AlertTriangle className="mt-0.5 h-2.5 w-2.5 shrink-0" />
        Accept the RSA fingerprint prompt on this phone. Otherwise `adbridge devices` reports the device as unauthorized.
      </div>
    </div>
  );
}

function AccountSection({ clock }: { clock: Date }) {
  const state = useSimStore();
  const phone = state.phone;
  const boundAt = phone.mi.boundAt;
  const now = clock.getTime();
  const hoursLeft = boundAt ? Math.max(0, 168 - (now - boundAt) / 3_600_000) : 168;
  const progress = boundAt ? Math.min(100, ((now - boundAt) / (168 * 3_600_000)) * 100) : 0;
  const day = Math.floor(now / 86_400_000);
  const quota = phone.mi.quotaGranted && phone.mi.quotaCheckedDay === day;

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2">
        <div className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-orange-50">
            <CircleUser className="h-4 w-4 text-orange-500" />
          </span>
          <div>
            <div className="text-[8.5px] font-medium">{phone.mi.account ?? "No account"}</div>
            <div className="font-mono text-[6.5px] text-slate-400">
              {boundAt ? `bound ${new Date(boundAt).toLocaleDateString("en-GB")}` : "not bound"}
            </div>
          </div>
        </div>
        {!boundAt ? (
          <button
            type="button"
            onClick={state.bindAccount}
            className="mt-2 w-full rounded-lg bg-orange-500 py-1.5 text-[8px] font-semibold text-white active:bg-orange-600"
          >
            Bind this device to lab.tech@mii.example
          </button>
        ) : null}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2">
        <div className="flex items-center justify-between text-[7px]">
          <span className="text-slate-500">168-hour unlock window</span>
          <span className={cn("font-mono", hoursLeft > 0 ? "text-amber-600" : "text-emerald-600")}>
            {hoursLeft > 0 ? `${hoursLeft.toFixed(1)} h left` : "open"}
          </span>
        </div>
        <div className="mt-1 h-1 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-orange-400" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-1 flex items-center justify-between text-[6px] text-slate-400">
          <span>{boundAt ? new Date(boundAt).toLocaleString("en-GB") : "timer starts on bind"}</span>
          <span className="font-mono">day {day}</span>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[7px]">
        <span className="text-slate-500">Daily quota (today)</span>
        <span className={cn("font-mono", quota ? "text-emerald-600" : "text-slate-500")}>
          {quota ? "granted" : phone.mi.quotaCheckedDay === day ? "exhausted" : "unchecked"}
        </span>
      </div>

      <button
        type="button"
        onClick={() => state.openApp("miunlock")}
        className="flex w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-left text-[8px] hover:bg-slate-50"
      >
        <KeyRound className="h-3.5 w-3.5 text-slate-500" />
        Open MiiUnlock on the PC
        <ChevronRight className="ml-auto h-3 w-3 text-slate-300" />
      </button>

      <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[6.5px] leading-3.5 text-slate-500">
        The countdown is per account. Fast-forward the lab clock from the taskbar or MiiUnlock to skip the wait. A granted
        daily quota is required as well.
      </div>
    </div>
  );
}

function DisplaySection({ accent }: { accent: string }) {
  const [brightness, setBrightness] = useState(78);
  const [bootAnim, setBootAnim] = useState(true);
  const [dark, setDark] = useState(true);

  return (
    <div className="space-y-2">
      <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2">
        <div className="flex items-center justify-between text-[8px]">
          <span className="inline-flex items-center gap-1.5 text-slate-700">
            <Sun className="h-3 w-3" /> Brightness
          </span>
          <span className="font-mono text-[7px] text-slate-500">{brightness}%</span>
        </div>
        <input
          type="range"
          min={10}
          max={100}
          value={brightness}
          onChange={(e) => setBrightness(Number(e.target.value))}
          className="mt-1.5 w-full accent-slate-600"
          aria-label="Brightness"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white px-2.5 py-2">
        <Toggle checked={dark} onChange={setDark} label="Dark theme" description="Cosmetic only in this lab." />
        <div className="mt-2 border-t border-slate-100 pt-2">
          <Toggle checked={bootAnim} onChange={setBootAnim} label="Boot animation" description="Show the OEM logo during boot." />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <Row label="Refresh rate" value="120 Hz" />
        <Row label="Resolution" value="1440 × 3200" />
        <Row label="Font size" value="Default" mono={false} />
        <Row label="Accent colour" value={accent.toUpperCase()} />
      </div>

      <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-[6.5px] text-slate-500">
        <Languages className="h-3 w-3" /> English (United Kingdom)
      </div>
    </div>
  );
}

function PowerMenu({ accent }: { accent: string }) {
  const state = useSimStore();
  const device = deviceById(state.deviceId);

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end bg-black/60 p-3 backdrop-blur-[2px]">
      <button type="button" aria-label="Dismiss power menu" className="absolute inset-0" onClick={state.closePowerMenu} />
      <div className="relative rounded-2xl border border-white/15 bg-[#101821]/95 p-2 shadow-2xl">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <span className="grid h-6 w-6 place-items-center rounded-full text-[8px] font-bold" style={{ background: `${accent}22`, color: accent }}>
            {(device?.brandName ?? "A").slice(0, 1)}
          </span>
          <div className="text-[8px] text-slate-300">Power menu</div>
          <button type="button" onClick={state.closePowerMenu} className="ml-auto grid h-5 w-5 place-items-center rounded text-slate-400 hover:bg-white/10">
            <X className="h-3 w-3" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5 p-1">
          <button
            type="button"
            onClick={state.powerOff}
            className="flex flex-col items-center gap-1 rounded-xl bg-white/[0.05] py-2.5 text-[7.5px] text-slate-200 hover:bg-white/[0.1]"
          >
            <Power className="h-4 w-4" /> Power off
          </button>
          <button
            type="button"
            onClick={state.restart}
            className="flex flex-col items-center gap-1 rounded-xl bg-white/[0.05] py-2.5 text-[7.5px] text-slate-200 hover:bg-white/[0.1]"
          >
            <RotateCw className="h-4 w-4" /> Restart
          </button>
          <button
            type="button"
            onClick={() => {
              state.closePowerMenu();
              state.pushToast("info", "Emergency information", "Medical ID and emergency contacts are not configured in this lab.");
            }}
            className="flex flex-col items-center gap-1 rounded-xl bg-white/[0.05] py-2.5 text-[7.5px] text-slate-200 hover:bg-white/[0.1]"
          >
            <ShieldAlert className="h-4 w-4" /> Emergency
          </button>
        </div>
        <div className="flex items-center gap-1 px-2 pt-1 pb-1 text-[6px] text-slate-500">
          <LogOut className="h-2.5 w-2.5" /> Lockdown and emergency options are simulated.
        </div>
      </div>
    </div>
  );
}

function RsaPrompt() {
  const state = useSimStore();
  const [always, setAlways] = useState(true);
  const acceptRsa = state.acceptRsa;
  const denyRsa = state.denyRsa;

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 p-3 backdrop-blur-[2px]">
      <div className="w-full rounded-xl border border-white/15 bg-[#f7f8fa] p-3 text-slate-900 shadow-2xl">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-full bg-[#e0f2fe]">
            <Usb className="h-4 w-4 text-[#0369a1]" />
          </span>
          <div className="text-[9px] font-semibold">Allow USB debugging?</div>
        </div>
        <p className="mt-1.5 text-[7px] leading-3.5 text-slate-500">
          The computer's RSA key fingerprint is:
        </p>
        <div className="mt-1 rounded bg-slate-100 px-1.5 py-1 font-mono text-[6px] leading-3 break-all text-slate-600">
          4A:2B:9C:11:DE:70:5F:1C:8A:33:B2:6D:4E:22:90:AF
        </div>
        <label className="mt-1.5 flex items-center gap-1.5 text-[7px] text-slate-600">
          <input type="checkbox" checked={always} onChange={(e) => setAlways(e.target.checked)} className="h-2.5 w-2.5 accent-[#0f766e]" />
          Always allow from this computer
        </label>
        <div className="mt-2 flex justify-end gap-1.5">
          <button type="button" onClick={denyRsa} className="rounded px-2 py-1 text-[7.5px] font-medium text-slate-500 hover:bg-slate-100">
            Cancel
          </button>
          <button type="button" onClick={acceptRsa} className="rounded bg-[#0f766e] px-2.5 py-1 text-[7.5px] font-semibold text-white hover:bg-[#0d9488]">
            Allow
          </button>
        </div>
        <div className="mt-1 flex items-center gap-1 text-[5.5px] text-slate-400">
          <Lock className="h-2 w-2" /> {always ? "Trusted until USB debugging is disabled." : "One-time authorization."}
        </div>
      </div>
    </div>
  );
}
