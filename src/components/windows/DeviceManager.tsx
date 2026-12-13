import {
  AlertTriangle,
  CheckCircle2,
  Download,
  HardDrive,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  TerminalSquare,
  Usb,
} from "lucide-react";
import { useState } from "react";
import { deviceById } from "../../data/devices";
import { cn } from "../../lib/util";
import { useSimStore } from "../../store/useSimStore";
import { Button } from "../ui";

interface Entry {
  id: string;
  group: string;
  name: string;
  status: "ok" | "warn" | "error";
  detail: string;
  props: Record<string, string>;
}

export function DeviceManager() {
  const state = useSimStore();
  const device = deviceById(state.deviceId);
  const phone = state.phone;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const entries: Entry[] = [];
  if (phone.connected) {
    if (!state.tools.driverpack) {
      entries.push({
        id: "unknown",
        group: "Universal Serial Bus controllers",
        name: "Unknown Android Device",
        status: "warn",
        detail: "The drivers for this device are not installed. (Code 28)",
        props: {
          "Device status": "Error",
          "Problem code": "28 (drivers not installed)",
          "Hardware IDs": "USB\\VID_18D1&PID_4EE7",
          "Driver provider": "None",
          "Device instance path": "USB\\VID_18D1&PID_4EE7\\SIM4A22091",
        },
      });
    } else if (phone.boot === "edl") {
      entries.push({
        id: "qdloader",
        group: "Ports (COM & LPT)",
        name: "Qualcomm HS-USB QDLoader 9008 (COM7)",
        status: "ok",
        detail: "Emergency download mode. Ready for EDLRescue.",
        props: {
          "Device status": "Working correctly",
          Port: "COM7",
          "Driver provider": "Qualcomm",
          "Driver version": "2.1.2.6",
          "Device instance path": "USB\\VID_05C6&PID_9008\\SIM4A22091",
        },
      });
    } else if (phone.boot === "dead") {
      entries.push({
        id: "dead",
        group: "Universal Serial Bus controllers",
        name: "Unknown USB Device (Device Descriptor Request Failed)",
        status: "error",
        detail: "The device does not enumerate. No boot chain responded.",
        props: {
          "Device status": "Error",
          "Problem code": "43 (device descriptor request failed)",
          "Driver provider": "Microsoft",
          "Device instance path": "USB\\VID_0000&PID_0000",
        },
      });
    } else if (phone.boot === "bootloader") {
      entries.push({
        id: "fastboot",
        group: "Universal Serial Bus controllers",
        name: `FastBootX Bootloader (${device?.codename ?? "unknown"})`,
        status: "ok",
        detail: "Fastboot interface active. Flashing is permitted only when unlocked.",
        props: {
          "Device status": "Working correctly",
          "Bootloader state": phone.bootloaderUnlocked ? "Unlocked" : "Locked",
          "Driver provider": "FastBootX composite",
          "Driver version": "2.7.4",
          "Device instance path": `USB\\VID_18D1&PID_4EE0\\${device?.codename ?? "unknown"}`,
        },
      });
    } else if (phone.boot === "download") {
      entries.push(
        {
          id: "modem",
          group: "Ports (COM & LPT)",
          name: "Samsing Modem (COM4)",
          status: "ok",
          detail: "Modem diagnostic port is available.",
          props: {
            "Device status": "Working correctly",
            Port: "COM4",
            "Driver provider": "Samsing Electronics",
            "Driver version": "1.18.0.0",
          },
        },
        {
          id: "odin",
          group: "Universal Serial Bus controllers",
          name: "Odon Download Interface (COM5)",
          status: "ok",
          detail: "Download Mode is active. Odon Flasher can flash signed packages.",
          props: {
            "Device status": "Working correctly",
            "Bootloader state": phone.bootloaderUnlocked ? "Unlocked" : "Locked",
            "Driver provider": "Samsing Electronics",
            "Device instance path": "USB\\VID_04E8&PID_685D\\SIM4A22091",
          },
        },
      );
    } else if (phone.boot === "recovery") {
      entries.push({
        id: "recovery",
        group: "Universal Serial Bus controllers",
        name: phone.recoverKind === "twrp" ? "TWRP Recovery Sideload Interface" : "Stock Recovery (ADB Sideload)",
        status: phone.recoverKind === "twrp" ? "ok" : "warn",
        detail:
          phone.recoverKind === "twrp"
            ? "Custom recovery is ready for `adbridge sideload`."
            : "Stock recovery only accepts signed update packages.",
        props: {
          "Device status": "Working correctly",
          "Recovery type": phone.recoverKind === "twrp" ? "TWRP-style (custom)" : "Stock",
          "Driver provider": "ADBridge composite",
        },
      });
    } else if (phone.boot === "bootloop") {
      entries.push({
        id: "bootloop",
        group: "Universal Serial Bus controllers",
        name: "Android Device (bootloop)",
        status: "warn",
        detail: "The device resets before Android finishes booting. No ADB interface.",
        props: {
          "Device status": "Not responding",
          "Driver provider": "WinSim generic",
          "Device instance path": "USB\\VID_18D1&PID_4EE7\\SIM4A22091",
        },
      });
    } else if (phone.boot === "os" || phone.boot === "custom") {
      if (phone.usbDebugging) {
        entries.push({
          id: "adb",
          group: "Universal Serial Bus controllers",
          name: "ADBridge Interface",
          status: phone.adbAuthorized ? "ok" : "warn",
          detail: phone.adbAuthorized
            ? "Authorized. `adbridge devices` should list this phone."
            : "Unauthorized. Accept the RSA fingerprint prompt on the phone.",
          props: {
            "Device status": phone.adbAuthorized ? "Working correctly" : "Unauthorized",
            "USB debugging": "Enabled",
            "ADB authorization": phone.adbAuthorized ? "Trusted" : "Pending",
            "Driver provider": "DriverPack Pro",
            "Driver version": "4.2.1180",
          },
        });
      } else {
        entries.push({
          id: "mtp",
          group: "Portable Devices",
          name: `${device?.name ?? "Android device"} (MTP)`,
          status: "ok",
          detail: "Media transfer only. Enable USB debugging to expose the ADB interface.",
          props: {
            "Device status": "Working correctly",
            "USB debugging": "Disabled",
            "Driver provider": "DriverPack Pro",
            "Driver version": "4.2.1180",
          },
        });
      }
    }
  }

  const selected = entries.find((e) => e.id === selectedId) ?? entries[0] ?? null;
  const driverFile = state.files.find((f) => f.toolId === "driverpack");

  const updateDriver = () => {
    if (!state.tools.driverpack && driverFile?.status === "ready") {
      state.openInstaller(driverFile.id);
      return;
    }
    if (!state.tools.driverpack) {
      state.pushToast("warn", "No driver package", "Download DriverPack Pro from DroidForum first.");
      state.openApp("browser");
      return;
    }
    state.pushToast("success", "Drivers are up to date", "DriverPack Pro 4.2.1180 is already installed.");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-white/[0.07] bg-white/[0.02] px-3 py-2">
        <Usb className="h-4 w-4 text-accent" />
        <span className="font-mono text-[11px] tracking-wide text-slate-400">
          {device?.name ?? "No device"} · {phone.connected ? "USB attached" : "no USB connection"}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              state.pushToast("info", "Scan complete", `${entries.length} device${entries.length === 1 ? "" : "s"} found.`)
            }
            icon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Scan
          </Button>
          <Button size="sm" variant="secondary" onClick={updateDriver} icon={<Download className="h-3.5 w-3.5" />}>
            Update driver
          </Button>
        </div>
      </div>

      {!state.tools.driverpack && phone.connected ? (
        <div className="flex items-start gap-2 border-b border-warn/20 bg-warn/[0.06] px-3 py-2 text-[11px] text-warn">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Device is not recognized. Install <span className="font-medium">DriverPack Pro</span> before any ADB command will work.
          </span>
        </div>
      ) : null}

      <div className="grid min-h-0 flex-1 grid-cols-1 sm:grid-cols-[1.1fr_0.9fr]">
        <div className="min-h-0 overflow-y-auto border-white/[0.07] p-2 sm:border-r">
          {entries.length === 0 ? (
            <div className="grid h-full place-items-center p-6 text-center">
              <div>
                <Smartphone className="mx-auto h-8 w-8 text-slate-600" />
                <p className="mt-3 text-[12px] text-slate-400">No devices detected.</p>
                <p className="mt-1 text-[11px] text-slate-500">Connect the phone with the USB cable toggle.</p>
              </div>
            </div>
          ) : (
            entries.map((entry) => (
              <div key={entry.id}>
                <div className="px-2 pt-2 pb-1 font-mono text-[9px] tracking-[0.18em] text-slate-500 uppercase">
                  {entry.group}
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedId(entry.id)}
                  className={cn(
                    "flex w-full items-start gap-2 rounded-md px-2 py-1.5 text-left transition-colors",
                    selected?.id === entry.id ? "bg-accent/10 ring-1 ring-accent/25" : "hover:bg-white/[0.05]",
                  )}
                >
                  <span className="mt-0.5">
                    {entry.status === "ok" ? (
                      <CheckCircle2 className="h-4 w-4 text-accent" />
                    ) : entry.status === "warn" ? (
                      <AlertTriangle className="h-4 w-4 text-warn" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-danger" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] text-slate-200">{entry.name}</span>
                    <span className="mt-0.5 block truncate text-[10px] text-slate-500">{entry.detail}</span>
                  </span>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="min-h-0 overflow-y-auto bg-black/20 p-3">
          {selected ? (
            <>
              <div className="flex items-start gap-2">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/[0.04]">
                  <HardDrive className="h-4 w-4 text-slate-300" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium text-slate-100">{selected.name}</div>
                  <div
                    className={cn(
                      "mt-0.5 inline-flex items-center gap-1 text-[10px]",
                      selected.status === "ok" ? "text-accent" : selected.status === "warn" ? "text-warn" : "text-danger",
                    )}
                  >
                    {selected.status === "ok" ? <CheckCircle2 className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
                    {selected.status === "ok" ? "This device is working properly" : selected.detail}
                  </div>
                </div>
              </div>

              <dl className="mt-4 space-y-2">
                {Object.entries(selected.props).map(([key, value]) => (
                  <div key={key} className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2.5 py-1.5">
                    <dt className="font-mono text-[9px] tracking-wider text-slate-500 uppercase">{key}</dt>
                    <dd className="mt-0.5 truncate text-[11px] text-slate-200" title={value}>
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <Button size="sm" variant="ghost" onClick={() => state.openApp("terminal")} icon={<TerminalSquare className="h-3.5 w-3.5" />}>
                  Test with Terminal
                </Button>
              </div>
            </>
          ) : (
            <p className="text-[11px] text-slate-500">Select a device to inspect its properties.</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/[0.07] px-3 py-1.5 text-[10px] text-slate-500">
        <span>{entries.length} device node{entries.length === 1 ? "" : "s"}</span>
        <span className="font-mono">DriverPack Pro {state.tools.driverpack ? "installed" : "missing"}</span>
      </div>
    </div>
  );
}
