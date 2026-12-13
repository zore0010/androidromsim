import { create } from "zustand";
import { persist } from "zustand/middleware";
import { deviceById } from "../data/devices";
import { familyById, romFileById } from "../data/roms";
import { toolById } from "../data/tools";
import type { RomFile, ToolDef } from "../data/types";
import { parseUrl } from "../data/websites";
import {
  assessRisks,
  milestones,
  outcomeLog,
  resolveOutcome,
  startLog,
  toolForMethod,
} from "../lib/flashEngine";
import { clamp, pseudoMd5, rankFor, seededRandom, uid } from "../lib/util";
import type {
  AppId,
  BootState,
  Career,
  FlashJob,
  FlashLogLine,
  MissionResult,
  PhoneState,
  SettingsScreen,
  SimFile,
  SimState,
  TerminalLineKind,
  ToastKind,
  WindowState,
} from "./types";

const SAVE_KEY = "androidromsim.save.v1";

const WINDOW_TEMPLATES: Record<AppId, { x: number; y: number; w: number; h: number }> = {
  devicemanager: { x: 40, y: 28, w: 820, h: 520 },
  browser: { x: 60, y: 40, w: 880, h: 560 },
  files: { x: 110, y: 64, w: 760, h: 500 },
  terminal: { x: 130, y: 120, w: 720, h: 380 },
  odon: { x: 90, y: 52, w: 760, h: 540 },
  miunlock: { x: 160, y: 60, w: 580, h: 540 },
  edl: { x: 140, y: 70, w: 640, h: 480 },
  installer: { x: 200, y: 90, w: 520, h: 380 },
};

const makeWindows = (): Record<AppId, WindowState> => {
  const out = {} as Record<AppId, WindowState>;
  (Object.keys(WINDOW_TEMPLATES) as AppId[]).forEach((id, index) => {
    const t = WINDOW_TEMPLATES[id];
    out[id] = {
      open: false,
      x: t.x,
      y: t.y,
      w: t.w,
      h: t.h,
      z: index + 1,
      minimized: false,
      maximized: false,
    };
  });
  return out;
};

const makePhone = (): PhoneState => ({
  connected: false,
  boot: "off",
  screenOn: true,
  bootloaderUnlocked: false,
  devOptions: false,
  buildTaps: 0,
  usbDebugging: false,
  adbAuthorized: false,
  rsaPrompt: false,
  oemUnlockToggle: false,
  unlockRequested: false,
  recoverKind: "stock",
  recoveryIndex: 0,
  dataWiped: false,
  testPointOpen: false,
  testPoints: [false, false],
  downloadHoldProgress: 0,
  installedRomId: null,
  installedRomKind: null,
  installedBuildId: null,
  installedRomName: null,
  settingsOpen: false,
  settingsScreen: "root",
  powerMenuOpen: false,
  launcherOpen: true,
  mi: {
    account: null,
    boundAt: null,
    quotaDay: null,
    quotaGranted: false,
    quotaCheckedDay: null,
    loginAttempted: false,
  },
  softBrickReason: null,
  hardBrickReason: null,
});

const makeCareer = (): Career => ({
  runs: 0,
  completed: 0,
  softBricks: 0,
  hardBricks: 0,
  bestRank: null,
  entries: [],
});

const terminalId = { value: 0 };
const flashLogId = { value: 0 };
const serial = "SIM4A22091";
const todayQuota = 4000;

function simNow(s: { simOffsetMs: number }) {
  return Date.now() + s.simOffsetMs;
}

function makeTerminalLine(kind: TerminalLineKind, text: string) {
  terminalId.value += 1;
  return { id: terminalId.value, kind, text };
}

function makeLogLine(kind: FlashLogLine["kind"], text: string) {
  flashLogId.value += 1;
  return { id: flashLogId.value, kind, text };
}

function fileKindForRom(rom: RomFile): SimFile["kind"] {
  if (rom.method === "odin") return "tar";
  if (rom.method === "flash-all") return "tgz";
  return "zip";
}

const downloadDuration = (sizeMB: number) => 2200 + sizeMB * 0.85;

function buildRomFile(rom: RomFile): SimFile {
  return {
    id: uid("file"),
    name: rom.fileName,
    kind: fileKindForRom(rom),
    sizeBytes: Math.round(rom.sizeMB * 1024 * 1024),
    listedMd5: rom.listedMd5,
    actualMd5: rom.actualMd5,
    internalCodename: rom.internalCodename,
    region: rom.region,
    deviceId: rom.deviceId,
    romFileId: rom.id,
    source: rom.familyId === "stock" ? "stockfirm" : "romvault",
    status: "downloading",
    verified: undefined,
  };
}

type SetFn = (partial: Partial<SimState> | ((s: SimState) => Partial<SimState>)) => void;

const pushTerminal = (set: SetFn, kind: TerminalLineKind, lines: string[]) => {
  set((s) => ({
    terminalLog: [...s.terminalLog, ...lines.map((l) => makeTerminalLine(kind, l))].slice(-260),
  }));
};

export const useSimStore = create<SimState>()(
  persist(
    (set, get) => ({
      phase: "select",
      deviceId: null,
      goal: null,
      runStartedAt: null,
      simOffsetMs: 0,
      seed: Math.floor(Math.random() * 1_000_000),
      hints: true,
      compactTab: "desktop",
      selectedFileId: null,
      phone: makePhone(),
      windows: makeWindows(),
      zCounter: 10,
      focused: null,
      startMenuOpen: false,
      files: [],
      downloads: [],
      tools: { driverpack: false, adbridge: false, fastbootx: false },
      installerFileId: null,
      browserUrl: "surfsim://start",
      browserHistory: ["surfsim://start"],
      browserIndex: 0,
      terminalLog: [
        makeTerminalLine("muted", "WinSim 11 [Version 11.0.22631.4169]"),
        makeTerminalLine("muted", '(c) WinSim Corporation. All rights reserved.'),
        makeTerminalLine("muted", ""),
        makeTerminalLine("muted", "Type `help` to list the lab commands."),
      ],
      flash: null,
      toasts: [],
      softBricks: 0,
      hardBricks: 0,
      mission: null,
      career: makeCareer(),
      pendingMission: false,

      selectDevice: (deviceId) => set({ deviceId }),
      setGoal: (goal) => set({ goal }),

      startRun: () => {
        const s = get();
        if (!s.deviceId) return;
        const windows = makeWindows();
        windows.devicemanager = {
          ...windows.devicemanager,
          open: true,
          z: 20,
        };
        windows.browser = { ...windows.browser, open: true, z: 19 };
        set({
          phase: "play",
          runStartedAt: Date.now(),
          simOffsetMs: 0,
          seed: Math.floor(Math.random() * 1_000_000),
          phone: makePhone(),
          windows,
          zCounter: 21,
          focused: "devicemanager",
          files: [],
          downloads: [],
          tools: { driverpack: false, adbridge: false, fastbootx: false },
          installerFileId: null,
          browserUrl: "surfsim://droidforum",
          browserHistory: ["surfsim://droidforum"],
          browserIndex: 0,
          terminalLog: [
            makeTerminalLine("muted", "WinSim 11 [Version 11.0.22631.4169]"),
            makeTerminalLine("muted", "Lab session started. Type `help` for commands."),
          ],
          flash: null,
          toasts: [],
          softBricks: 0,
          hardBricks: 0,
          mission: null,
          pendingMission: false,
          startMenuOpen: false,
          selectedFileId: null,
          hints: true,
          career: {
            ...s.career,
            runs: s.career.runs + 1,
          },
        });
        get().pushToast("info", "Lab session ready", "Install the drivers before you trust anything Device Manager says.");
      },

      backToSelect: () => set({ phase: "select", mission: null, startMenuOpen: false }),
      resumeRun: () => set({ phase: "play", startMenuOpen: false }),

      toggleHints: () => set((s) => ({ hints: !s.hints })),
      setCompactTab: (compactTab) => set({ compactTab }),

      fastForward: (hours) => {
        const added = hours * 3600 * 1000;
        set((s) => ({ simOffsetMs: s.simOffsetMs + added }));
        get().pushToast("info", "Lab clock advanced", `${hours} simulated hour${hours === 1 ? "" : "s"} later.`);
      },

      openApp: (app) =>
        set((s) => {
          const z = s.zCounter + 1;
          return {
            zCounter: z,
            focused: app,
            startMenuOpen: false,
            windows: {
              ...s.windows,
              [app]: { ...s.windows[app], open: true, minimized: false, z },
            },
          };
        }),
      closeApp: (app) =>
        set((s) => ({
          windows: { ...s.windows, [app]: { ...s.windows[app], open: false, maximized: false } },
          focused: s.focused === app ? null : s.focused,
        })),
      focusApp: (app) =>
        set((s) => {
          const z = s.zCounter + 1;
          return {
            zCounter: z,
            focused: app,
            windows: {
              ...s.windows,
              [app]: { ...s.windows[app], minimized: false, z },
            },
          };
        }),
      minimizeApp: (app) =>
        set((s) => ({
          windows: { ...s.windows, [app]: { ...s.windows[app], minimized: true } },
          focused: s.focused === app ? null : s.focused,
        })),
      toggleMaximize: (app) =>
        set((s) => ({
          windows: { ...s.windows, [app]: { ...s.windows[app], maximized: !s.windows[app].maximized } },
        })),
      moveWindow: (app, x, y) =>
        set((s) => ({
          windows: { ...s.windows, [app]: { ...s.windows[app], x: Math.max(0, x), y: Math.max(0, y) } },
        })),
      resizeWindow: (app, w, h) =>
        set((s) => ({
          windows: {
            ...s.windows,
            [app]: { ...s.windows[app], w: Math.max(360, w), h: Math.max(240, h) },
          },
        })),
      toggleStartMenu: () => set((s) => ({ startMenuOpen: !s.startMenuOpen })),

      pushToast: (kind, title, message) => {
        const id = uid("toast");
        set((s) => ({ toasts: [...s.toasts, { id, kind, title, message }].slice(-4) }));
        setTimeout(() => {
          set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
        }, 4600);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      // ---------------------------------------------------------------- phone
      plugCable: () => {
        const s = get();
        if (s.phone.connected) return;
        const device = deviceById(s.deviceId);
        set((st) => ({ phone: { ...st.phone, connected: true } }));

        if (s.phone.boot === "dead") {
          if (s.phone.testPointOpen && s.phone.testPoints[0] && s.phone.testPoints[1]) {
            set((st) => ({ phone: { ...st.phone, boot: "edl" } }));
            get().pushToast(
              "warn",
              "Qualcomm HS-USB QDLoader 9008 (COM7)",
              "Emergency download mode detected. Open EDLRescue.",
            );
          } else {
            get().pushToast(
              "error",
              "Unknown USB Device (Device Descriptor Request Failed)",
              "The phone is completely unresponsive. Try the back cover test points.",
            );
          }
          return;
        }

        if (s.phone.boot === "off" && device?.brand === "samsing" && s.phone.oemUnlockToggle) {
          get().pushToast("info", "Charging", "Samsing device connected. Hold Vol+ and Vol− together, then plug in for Download Mode.");
        } else {
          get().pushToast("info", "USB connected", device ? `${device.name} enumerated on port COM5.` : "Device connected.");
        }
      },

      unplugCable: () => {
        const s = get();
        if (!s.phone.connected) return;
        if (s.flash && s.flash.status === "running") {
          const logs = [
            ...s.flash.logs,
            makeLogLine("error", "USB device disconnected."),
            makeLogLine("error", "FATAL: I/O error during write. Boot chain is incomplete."),
          ];
          set({
            flash: {
              ...s.flash,
              status: "done",
              outcome: "hard",
              finishedAt: Date.now(),
              progress: Math.max(s.flash.progress, 5),
              logs,
            },
            hardBricks: s.hardBricks + 1,
            phone: {
              ...s.phone,
              connected: false,
              hardBrickReason: "USB cable was unplugged during a flash.",
            },
          });
          get().pushToast("error", "Flash interrupted", "You unplugged the cable mid-flash. The device is now dead.");
          return;
        }
        set((st) => ({
          phone: {
            ...st.phone,
            connected: false,
            boot: st.phone.boot === "edl" ? "dead" : st.phone.boot === "download" ? "off" : st.phone.boot,
            downloadHoldProgress: 0,
          },
        }));
        get().pushToast("info", "USB disconnected");
      },

      powerTap: () => {
        const s = get();
        const p = s.phone;
        if (p.boot === "off") {
          set((st) => ({ phone: { ...st.phone, boot: "os", screenOn: true, launcherOpen: true } }));
          get().pushToast("success", "Device booting", `Android is starting on ${deviceById(s.deviceId)?.name ?? "the phone"}.`);
          return;
        }
        if (p.boot === "os" || p.boot === "custom") {
          set((st) => ({ phone: { ...st.phone, screenOn: !st.phone.screenOn } }));
          return;
        }
        if (p.boot === "recovery") {
          get().recoveryAction(p.recoveryIndex);
          return;
        }
        if (p.boot === "download") {
          get().pushToast("info", "Download Mode", "Hold Volume Up for 3 seconds to unlock. Odon can flash locked stock images.");
          return;
        }
        if (p.boot === "bootloader") {
          get().pushToast("info", "Bootloader", "Use `fastbootx` commands over USB.");
          return;
        }
        if (p.boot === "bootloop") {
          get().pushToast("warn", "Still bootlooping", "Force a reboot with a 10-second power hold, then use a hardware combo.");
          return;
        }
        if (p.boot === "dead") {
          get().pushToast("error", "No response", "The phone does not power on. Check the USB cable and the test points.");
          return;
        }
        if (p.boot === "edl") {
          get().pushToast("warn", "EDL mode", "The device is waiting for EDLRescue on the PC.");
        }
      },

      powerLongPress: () => {
        const s = get();
        const p = s.phone;
        if (p.boot === "os" || p.boot === "custom") {
          set((st) => ({ phone: { ...st.phone, powerMenuOpen: true } }));
          return;
        }
        if (p.boot === "bootloop") {
          set((st) => ({ phone: { ...st.phone, boot: "off" } }));
          get().pushToast("info", "Force reboot", "Power held for 10 seconds. The phone restarted.");
          setTimeout(() => {
            const st = get();
            if (st.phone.boot === "off") {
              set({ phone: { ...st.phone, boot: "bootloop" } });
            }
          }, 900);
          return;
        }
        if (p.boot === "recovery" || p.boot === "bootloader" || p.boot === "download") {
          set((st) => ({ phone: { ...st.phone, boot: "off" } }));
          get().pushToast("info", "Force reboot", "The device powered off.");
          return;
        }
        get().pushToast("info", "Power", "Nothing happened.");
      },

      volumeTap: (dir) => {
        const s = get();
        const p = s.phone;
        if (p.boot === "bootloader" && p.unlockRequested) {
          if (dir === "up") get().confirmUnlock();
          else get().cancelUnlock();
          return;
        }
        if (p.boot === "recovery") {
          const next = clamp(p.recoveryIndex + (dir === "down" ? 1 : -1), 0, 3);
          set({ phone: { ...p, recoveryIndex: next } });
          return;
        }
        if (p.boot === "download") {
          if (dir === "up") {
            get().pushToast("info", "Hold to unlock", "Keep Volume Up pressed for 3 seconds to confirm the unlock.");
          } else {
            set({ phone: { ...p, downloadHoldProgress: 0 } });
            get().pushToast("info", "Unlock cancelled");
          }
          return;
        }
        if (p.boot === "os" || p.boot === "custom") {
          get().pushToast("info", "Volume", dir === "up" ? "Media volume 80%" : "Media volume 60%");
        }
      },

      comboBootloader: () => {
        const s = get();
        const device = deviceById(s.deviceId);
        if (!device) return;
        if (s.phone.boot === "dead" || s.phone.boot === "edl") {
          get().pushToast("error", "No response", "A dead device cannot enter fastboot. Use the test points.");
          return;
        }
        set((st) => ({ phone: { ...st.phone, boot: "bootloader", unlockRequested: false, settingsOpen: false } }));
        get().pushToast("info", "FASTBOOT MODE", `${device.name} · ${device.codename}`);
      },

      comboRecovery: () => {
        const s = get();
        if (s.phone.boot === "dead" || s.phone.boot === "edl") {
          get().pushToast("error", "No response", "A dead device cannot enter recovery.");
          return;
        }
        set((st) => ({ phone: { ...st.phone, boot: "recovery", recoveryIndex: 0, settingsOpen: false } }));
        get().pushToast("info", "Recovery", s.phone.recoverKind === "twrp" ? "TWRP-style custom recovery." : "Stock recovery.");
      },

      comboDownload: () => {
        const s = get();
        const device = deviceById(s.deviceId);
        if (!device) return;
        if (device.brand !== "samsing") {
          get().pushToast("error", "Unsupported", "Download Mode is a Samsing-only mode.");
          return;
        }
        if (s.phone.boot === "dead" || s.phone.boot === "edl") {
          get().pushToast("error", "No response", "Download Mode cannot start on a dead device.");
          return;
        }
        set((st) => ({
          phone: {
            ...st.phone,
            connected: true,
            boot: "download",
            downloadHoldProgress: 0,
            settingsOpen: false,
          },
        }));
        get().pushToast("info", "Download Mode", "Odon can now talk to the device on COM5.");
      },

      toggleBackCover: () => {
        const s = get();
        if (s.phone.boot !== "dead") {
          get().pushToast("info", "Back cover", "You only open the cover when the phone is completely dead.");
          return;
        }
        set((st) => ({ phone: { ...st.phone, testPointOpen: !st.phone.testPointOpen } }));
      },

      toggleTestPoint: (index) => {
        const s = get();
        if (!s.phone.testPointOpen) {
          get().pushToast("info", "Back cover closed", "Remove the back cover first.");
          return;
        }
        if (s.phone.boot !== "dead") return;
        const points: [boolean, boolean] = [s.phone.testPoints[0], s.phone.testPoints[1]];
        points[index] = !points[index];
        const both = points[0] && points[1];
        set({ phone: { ...s.phone, testPoints: points, boot: both && s.phone.connected ? "edl" : s.phone.boot } });
        if (both && s.phone.connected) {
          get().pushToast("warn", "Qualcomm HS-USB QDLoader 9008 (COM7)", "Test points shorted. EDL is available in Device Manager.");
        } else if (both) {
          get().pushToast("info", "Both pins shorted", "Now plug in the USB cable to enter EDL.");
        }
      },

      holdDownloadUnlock: (active) => {
        if (downloadHoldTimer) {
          clearInterval(downloadHoldTimer);
          downloadHoldTimer = null;
        }
        const s = get();
        if (s.phone.boot !== "download") return;
        if (!active) {
          set({ phone: { ...s.phone, downloadHoldProgress: 0 } });
          return;
        }
        if (!s.phone.oemUnlockToggle) {
          get().pushToast("error", "OEM unlocking is off", "Enable OEM unlocking in Developer options before entering Download Mode.");
          return;
        }
        set({ phone: { ...s.phone, downloadHoldProgress: 4 } });
        downloadHoldTimer = setInterval(() => {
          const st = get();
          if (st.phone.boot !== "download") {
            if (downloadHoldTimer) clearInterval(downloadHoldTimer);
            downloadHoldTimer = null;
            return;
          }
          const next = Math.min(100, st.phone.downloadHoldProgress + 5);
          if (next >= 100) {
            if (downloadHoldTimer) clearInterval(downloadHoldTimer);
            downloadHoldTimer = null;
            set({
              phone: {
                ...st.phone,
                downloadHoldProgress: 100,
                bootloaderUnlocked: true,
                dataWiped: true,
                devOptions: false,
                usbDebugging: false,
                adbAuthorized: false,
                buildTaps: 0,
              },
            });
            get().pushToast("success", "Bootloader unlocked", "Data wiped. The device stays in Download Mode — Odon is ready.");
          } else {
            set({ phone: { ...st.phone, downloadHoldProgress: next } });
          }
        }, 110);
      },

      // ------------------------------------------------------------- android os
      openSettings: () => {
        const s = get();
        if (s.phone.boot !== "os" && s.phone.boot !== "custom") return;
        set({ phone: { ...s.phone, settingsOpen: true, settingsScreen: "root", launcherOpen: false } });
      },
      closeSettings: () => {
        const s = get();
        set({ phone: { ...s.phone, settingsOpen: false, launcherOpen: true } });
      },
      setSettingsScreen: (screen: SettingsScreen) => {
        const s = get();
        set({ phone: { ...s.phone, settingsScreen: screen } });
      },
      closePowerMenu: () => set((s) => ({ phone: { ...s.phone, powerMenuOpen: false } })),
      powerOff: () => {
        const s = get();
        set({
          phone: {
            ...s.phone,
            boot: "off",
            screenOn: false,
            powerMenuOpen: false,
            settingsOpen: false,
            launcherOpen: false,
            downloadHoldProgress: 0,
          },
        });
        get().pushToast("info", "Powered off", "Hold Power to start the phone again.");
      },
      restart: () => {
        const s = get();
        const custom = s.phone.installedRomKind && s.phone.installedRomKind !== "stock";
        set({
          phone: {
            ...s.phone,
            boot: custom ? "custom" : "os",
            screenOn: true,
            powerMenuOpen: false,
            settingsOpen: false,
            launcherOpen: true,
            downloadHoldProgress: 0,
          },
        });
        get().pushToast("info", "Restarting…", "The device is rebooting into the system.");
      },

      tapBuildNumber: () => {
        const s = get();
        if (s.phone.buildTaps >= 7) {
          get().pushToast("info", "No need", "You are already a developer.");
          return;
        }
        const next = s.phone.buildTaps + 1;
        set({ phone: { ...s.phone, buildTaps: next, devOptions: next >= 7 ? true : s.phone.devOptions } });
        if (next >= 7) {
          get().pushToast("success", "You are now a developer!", "Developer options unlocked in Settings.");
        } else if (next >= 4) {
          get().pushToast("info", "Nice", `${7 - next} more tap${7 - next === 1 ? "" : "s"} to become a developer.`);
        }
      },

      toggleUsbDebugging: () => {
        const s = get();
        if (!s.phone.devOptions) return;
        const on = !s.phone.usbDebugging;
        set({
          phone: {
            ...s.phone,
            usbDebugging: on,
            adbAuthorized: false,
            rsaPrompt: on,
          },
        });
        if (on) {
          get().pushToast("info", "USB debugging enabled", "Accept the RSA fingerprint prompt on the phone.");
        }
      },

      toggleOemUnlock: () => {
        const s = get();
        if (!s.phone.devOptions) return;
        set({ phone: { ...s.phone, oemUnlockToggle: !s.phone.oemUnlockToggle } });
        get().pushToast("info", "OEM unlocking", s.phone.oemUnlockToggle ? "Disabled." : "Enabled.");
      },

      bindAccount: () => {
        const s = get();
        if (!s.phone.devOptions) return;
        const now = simNow(s);
        set({
          phone: {
            ...s.phone,
            mi: { ...s.phone.mi, boundAt: s.phone.mi.boundAt ?? now, account: s.phone.mi.account ?? "lab.tech@mii.example" },
          },
        });
        get().pushToast(
          "success",
          "Mii account bound",
          "The 168-hour unlock countdown has started. Fast-forward the lab clock to skip the week.",
        );
      },

      acceptRsa: () => {
        const s = get();
        if (!s.phone.rsaPrompt) return;
        set({ phone: { ...s.phone, rsaPrompt: false, adbAuthorized: true } });
        get().pushToast("success", "USB debugging authorized", "The computer's RSA key is now trusted.");
      },
      denyRsa: () => {
        const s = get();
        set({ phone: { ...s.phone, rsaPrompt: false, adbAuthorized: false } });
        get().pushToast("warn", "Authorization denied", "`adbridge devices` will report the device as unauthorized.");
      },

      selectRecoveryItem: (index) => set((s) => ({ phone: { ...s.phone, recoveryIndex: clamp(index, 0, 3) } })),

      recoveryAction: (index) => {
        const s = get();
        if (s.phone.boot !== "recovery") return;
        if (index === 0) {
          set({ phone: { ...s.phone, boot: "os", launcherOpen: true } });
          get().pushToast("info", "Rebooting system…");
        }
        if (index === 1) {
          get().pushToast("info", "Sideload ready", "Run `adbridge sideload <file>` from Terminal.");
        }
        if (index === 2) {
          set({ phone: { ...s.phone, dataWiped: true } });
          get().pushToast("success", "Data formatted", "/data and /cache were wiped.");
        }
        if (index === 3) {
          if (s.phone.recoverKind === "twrp") {
            set({ phone: { ...s.phone, recoveryIndex: 3 } });
          }
          get().pushToast("info", "Recovery log", "No errors in the current session.");
        }
      },

      confirmUnlock: () => {
        const s = get();
        if (!s.phone.unlockRequested) return;
        set({
          phone: {
            ...s.phone,
            bootloaderUnlocked: true,
            unlockRequested: false,
            dataWiped: true,
            devOptions: false,
            usbDebugging: false,
            adbAuthorized: false,
            buildTaps: 0,
            boot: deviceById(s.deviceId)?.brand === "samsing" ? "download" : "bootloader",
          },
        });
        get().pushToast("success", "Bootloader unlocked", "Userdata was wiped. Flashing is now permitted.");
      },
      cancelUnlock: () => {
        const s = get();
        set({ phone: { ...s.phone, unlockRequested: false } });
        get().pushToast("info", "Unlock cancelled");
      },
      setLauncherOpen: (open) => set((s) => ({ phone: { ...s.phone, launcherOpen: open, settingsOpen: false } })),

      // ---------------------------------------------------------------- browser
      navigate: (url) =>
        set((s) => {
          if (url === s.browserUrl) return {};
          const history = s.browserHistory.slice(0, s.browserIndex + 1);
          return {
            browserUrl: url,
            browserHistory: [...history, url],
            browserIndex: history.length,
          };
        }),
      browserBack: () =>
        set((s) => {
          if (s.browserIndex <= 0) return {};
          const index = s.browserIndex - 1;
          return { browserIndex: index, browserUrl: s.browserHistory[index] };
        }),
      browserForward: () =>
        set((s) => {
          if (s.browserIndex >= s.browserHistory.length - 1) return {};
          const index = s.browserIndex + 1;
          return { browserIndex: index, browserUrl: s.browserHistory[index] };
        }),
      openAddress: (input) => get().navigate(parseUrl(input)),

      // -------------------------------------------------------------- downloads
      startRomDownload: (romFileId, source) => {
        const s = get();
        const rom = romFileById(romFileId);
        if (!rom) return;
        if (!s.deviceId) return;
        const existing = s.files.find((f) => f.romFileId === romFileId);
        if (existing) {
          get().pushToast(
            existing.status === "downloading" ? "info" : "warn",
            existing.status === "downloading" ? "Already downloading" : "Already in Downloads",
            rom.fileName,
          );
          return;
        }
        const file = buildRomFile(rom);
        file.source = source;
        set({
          files: [file, ...s.files],
          downloads: [
            ...s.downloads,
            {
              fileId: file.id,
              progress: 0,
              startedAt: Date.now(),
              durationMs: downloadDuration(rom.sizeMB),
            },
          ],
          selectedFileId: file.id,
        });
        get().pushToast("info", "Download started", `${rom.fileName} · ${rom.sizeMB} MB`);
      },

      startToolDownload: (toolId) => {
        const s = get();
        const tool = toolById(toolId);
        if (s.tools[toolId]) {
          get().pushToast("info", `${tool.name} is installed`, "Nothing else to download.");
          return;
        }
        const existing = s.files.find((f) => f.toolId === toolId);
        if (existing) {
          get().pushToast("info", existing.status === "downloading" ? "Already downloading" : "Already in Downloads", tool.fileName);
          return;
        }
        const file: SimFile = {
          id: uid("file"),
          name: tool.fileName,
          kind: "exe",
          sizeBytes: Math.round(tool.sizeMB * 1024 * 1024),
          listedMd5: pseudoMd5(`tool:${toolId}`),
          actualMd5: pseudoMd5(`tool:${toolId}`),
          toolId,
          source: "droidforum",
          status: "downloading",
        };
        set({
          files: [file, ...s.files],
          downloads: [
            ...s.downloads,
            {
              fileId: file.id,
              progress: 0,
              startedAt: Date.now(),
              durationMs: downloadDuration(tool.sizeMB),
            },
          ],
        });
        get().pushToast("info", "Download started", `${tool.fileName} · ${tool.sizeMB} MB`);
      },

      tickDownloads: (now) => {
        const s = get();
        if (!s.downloads.length) return;
        const finished: SimFile[] = [];
        const remaining = s.downloads
          .map((job) => {
            const progress = clamp((now - job.startedAt) / job.durationMs, 0, 1);
            if (progress >= 1) {
              const file = s.files.find((f) => f.id === job.fileId);
              if (file) finished.push({ ...file, status: "ready" });
            }
            return { ...job, progress };
          })
          .filter((job) => job.progress < 1);

        if (!finished.length) {
          set({ downloads: remaining });
          return;
        }
        const finishedIds = new Set(finished.map((f) => f.id));
        set({
          downloads: remaining,
          files: s.files.map((f) => (finishedIds.has(f.id) ? { ...f, status: "ready" } : f)),
        });
        finished.forEach((f) => {
          get().pushToast("success", "Download complete", f.name);
        });
      },

      selectFile: (id) => set({ selectedFileId: id }),

      deleteFile: (id) => {
        const s = get();
        const file = s.files.find((f) => f.id === id);
        set({
          files: s.files.filter((f) => f.id !== id && f.parentFileId !== id),
          selectedFileId: s.selectedFileId === id ? null : s.selectedFileId,
          installerFileId: s.installerFileId === id ? null : s.installerFileId,
        });
        if (file) get().pushToast("info", "Deleted", file.name);
      },

      verifyFile: (id) => {
        const s = get();
        const file = s.files.find((f) => f.id === id);
        if (!file) return;
        const ok = file.actualMd5 === file.listedMd5;
        set({ files: s.files.map((f) => (f.id === id ? { ...f, verified: true } : f)) });
        if (ok) {
          get().pushToast("success", "MD5 verified", `${file.name} matches the published checksum.`);
        } else {
          get().pushToast("error", "MD5 mismatch", "This download is corrupt. Delete it and download again.");
        }
      },

      extractFile: (id) => {
        const s = get();
        const file = s.files.find((f) => f.id === id);
        if (!file?.romFileId) return;
        const rom = romFileById(file.romFileId);
        if (!rom?.extracts?.length) {
          get().pushToast("warn", "Nothing to extract", "This package is flashed as-is.");
          return;
        }
        const existing = new Set(s.files.filter((f) => f.parentFileId === id).map((f) => f.name));
        const created: SimFile[] = rom.extracts
          .filter((e) => !existing.has(e.name))
          .map((e) => ({
            id: uid("file"),
            name: e.name,
            kind: "img",
            sizeBytes: Math.round(e.sizeMB * 1024 * 1024),
            listedMd5: pseudoMd5(`img:${rom.id}:${e.name}`),
            actualMd5: pseudoMd5(`img:${rom.id}:${e.name}`),
            internalCodename: rom.internalCodename,
            deviceId: rom.deviceId,
            source: "extracted",
            status: "ready",
            parentFileId: id,
            note: `Extracted from ${file.name}`,
          }));
        if (!created.length) {
          get().pushToast("info", "Already extracted");
          return;
        }
        set({ files: [...created, ...s.files] });
        get().pushToast("success", "Extracted", created.map((c) => c.name).join(", "));
      },

      openInstaller: (fileId) => {
        const s = get();
        const file = s.files.find((f) => f.id === fileId);
        if (!file || file.kind !== "exe") return;
        set({
          installerFileId: fileId,
          windows: {
            ...s.windows,
            installer: { ...s.windows.installer, open: true, z: s.zCounter + 1 },
          },
          zCounter: s.zCounter + 1,
          focused: "installer",
        });
      },

      installTool: (fileId) => {
        const s = get();
        const file = s.files.find((f) => f.id === fileId);
        if (!file?.toolId) return;
        set({
          tools: { ...s.tools, [file.toolId]: true },
          installerFileId: null,
          windows: { ...s.windows, installer: { ...s.windows.installer, open: false } },
        });
        const names: Record<ToolDef["id"], string> = {
          driverpack: "DriverPack Pro",
          adbridge: "ADBridge",
          fastbootx: "FastBootX",
        };
        get().pushToast("success", `${names[file.toolId]} installed`, "Device Manager will refresh automatically.");
      },

      // --------------------------------------------------------------- terminal
      exec: (raw) => {
        const input = raw.trim();
        pushTerminal(set as unknown as SetFn, "input", [`C:\\Users\\lab> ${input}`]);
        if (!input) return;
        if (input.toLowerCase() === "cls" || input.toLowerCase() === "clear") {
          set({ terminalLog: [] });
          return;
        }
        const [cmd, ...rest] = input.split(/\s+/);
        const args = rest;
        const s = get();
        const device = deviceById(s.deviceId);
        const phone = s.phone;

        const fail = (text: string) => pushTerminal(set as unknown as SetFn, "error", [text]);

        if (cmd.toLowerCase() === "help") {
          pushTerminal(set as unknown as SetFn, "output", [
            "Lab commands",
            "  adbridge devices                     List connected Android devices",
            "  adbridge reboot <bootloader|recovery|download|system>",
            "  adbridge sideload <file>             Flash a zip from recovery",
            "  fastbootx devices                    List fastboot devices",
            "  fastbootx flashing unlock            Request a bootloader unlock",
            "  fastbootx flash <partition> <file>   Flash boot, recovery or vbmeta",
            "  fastbootx -w                         Wipe userdata",
            "  fastbootx update <file>              Flash a fastboot package",
            "  fastbootx flash-all <file>           Flash a stock fastboot package",
            "  fastbootx reboot <bootloader|recovery|system>",
            "  checksum <file>                      Verify MD5 and package metadata",
            "  cls                                   Clear the terminal",
          ]);
          return;
        }

        if (cmd.toLowerCase() === "checksum") {
          const name = args.join(" ");
          const file = s.files.find((f) => f.name === name) ?? s.files.find((f) => f.name.toLowerCase().includes(name.toLowerCase()));
          if (!file) {
            fail(`checksum: ${name || "<file>"}: no such file in Downloads`);
            return;
          }
          set({ files: s.files.map((f) => (f.id === file.id ? { ...f, verified: true } : f)) });
          pushTerminal(set as unknown as SetFn, "output", [
            `MD5 (${file.name}) = ${file.actualMd5}`,
            file.internalCodename ? `Package metadata: device=${file.internalCodename}${file.region ? `, region=${file.region}` : ""}` : "Package metadata: not available",
            file.region ? `Published checksum: ${file.listedMd5}` : "",
          ]);
          if (file.actualMd5 === file.listedMd5) {
            pushTerminal(set as unknown as SetFn, "success", ["Checksum OK."]);
          } else {
            pushTerminal(set as unknown as SetFn, "error", ["Checksum MISMATCH. Do not flash this file."]);
          }
          return;
        }

        if (cmd.toLowerCase() === "hint") {
          get().pushToast("info", "Hint bar", "The hint bar at the top of the desktop always shows the next step.");
          return;
        }

        if (cmd.toLowerCase() === "adbridge") {
          if (!s.tools.adbridge) {
            fail("'adbridge' is not recognized as an internal or external command.");
            fail("Install ADBridge from DroidForum first.");
            return;
          }
          const sub = (args[0] ?? "").toLowerCase();

          if (sub === "devices") {
            pushTerminal(set as unknown as SetFn, "output", ["List of devices attached"]);
            if (!phone.connected) {
              pushTerminal(set as unknown as SetFn, "muted", ["(no devices) Check the USB cable."]);
            } else if (!s.tools.driverpack) {
              pushTerminal(set as unknown as SetFn, "muted", ["(no devices) Unknown Android Device — the driver is not installed."]);
            } else if (phone.boot !== "os" && phone.boot !== "custom") {
              pushTerminal(set as unknown as SetFn, "muted", ["(no devices) The phone is not in Android. FastBootX handles bootloader/download/recovery modes."]);
            } else if (!phone.usbDebugging) {
              pushTerminal(set as unknown as SetFn, "muted", ["(no devices) USB debugging is off."]);
            } else if (!phone.adbAuthorized) {
              pushTerminal(set as unknown as SetFn, "output", [`${serial}\tunauthorized`]);
              pushTerminal(set as unknown as SetFn, "muted", ["Accept the RSA prompt on the phone."]);
            } else {
              pushTerminal(set as unknown as SetFn, "output", [`${serial}\tdevice`]);
            }
            return;
          }

          if (sub === "reboot") {
            const target = (args[1] ?? "system").toLowerCase();
            if (!phone.connected || !phone.usbDebugging || !phone.adbAuthorized || (phone.boot !== "os" && phone.boot !== "custom")) {
              fail("error: no devices/emulators found");
              return;
            }
            if (target === "download" && device?.brand !== "samsing") {
              fail("error: download target is only supported on Samsing devices");
              return;
            }
            const map: Record<string, BootState> = {
              bootloader: "bootloader",
              recovery: "recovery",
              download: "download",
              system: "os",
            };
            if (!map[target]) {
              fail(`error: unknown reboot target "${target}"`);
              return;
            }
            set({ phone: { ...phone, boot: map[target], settingsOpen: false, unlockRequested: false } });
            pushTerminal(set as unknown as SetFn, "success", [`Rebooting into ${target}…`]);
            return;
          }

          if (sub === "sideload") {
            const name = args.slice(1).join(" ");
            const file = s.files.find((f) => f.name === name) ?? s.files.find((f) => f.name.toLowerCase().includes(name.toLowerCase()));
            if (phone.boot !== "recovery") {
              fail("error: sideload requires the device to be in recovery mode");
              return;
            }
            if (!file || file.status !== "ready" || file.kind !== "zip") {
              fail(`error: cannot read ${name || "<file>"}`);
              return;
            }
            if (phone.recoverKind === "stock") {
              fail("E: footer is wrong");
              fail("E: signature verification failed");
              fail("Stock recovery refuses unsigned packages. Flash the custom recovery image first.");
              return;
            }
            const ok = get().startFlash({
              tool: "sideload",
              fileId: file.id,
              romFileId: file.romFileId ?? "",
              method: "sideload",
            });
            if (ok) pushTerminal(set as unknown as SetFn, "muted", ["Starting sideload…"]);
            return;
          }

          fail(`adbridge: unknown command "${sub || "?"}". Try \`help\`.`);
          return;
        }

        if (cmd.toLowerCase() === "fastbootx") {
          if (!s.tools.fastbootx) {
            fail("'fastbootx' is not recognized as an internal or external command.");
            fail("Install FastBootX from DroidForum first.");
            return;
          }
          const sub = (args[0] ?? "").toLowerCase();

          if (sub === "devices") {
            pushTerminal(set as unknown as SetFn, "output", ["List of devices attached"]);
            if (phone.connected && phone.boot === "bootloader") {
              pushTerminal(set as unknown as SetFn, "output", [`${serial}\tfastboot`]);
            } else {
              pushTerminal(set as unknown as SetFn, "muted", ["(no devices) Enter the bootloader first."]);
            }
            return;
          }

          if (sub === "flashing" && (args[1] ?? "").toLowerCase() === "unlock") {
            if (!phone.connected || phone.boot !== "bootloader") {
              fail("error: no fastboot device found");
              return;
            }
            if (device?.brand === "samsing") {
              fail("error: Samsing devices unlock through Download Mode, not fastboot.");
              return;
            }
            if (phone.bootloaderUnlocked) {
              pushTerminal(set as unknown as SetFn, "muted", ["Bootloader is already unlocked."]);
              return;
            }
            if (device?.brand === "xiaomew") {
              const now = simNow(s);
              const boundAt = phone.mi.boundAt;
              const hoursLeft = boundAt ? 168 - (now - boundAt) / 3_600_000 : 168;
              const day = Math.floor(now / 86_400_000);
              if (!phone.mi.account) {
                fail("error: MiiUnlock has no signed-in account. Bind and sign in first.");
                return;
              }
              if (!boundAt || hoursLeft > 0) {
                fail(`error: unlock window not open. ${Math.ceil(Math.max(0, hoursLeft))} h remaining on the 168-hour wait.`);
                return;
              }
              if (!(phone.mi.quotaGranted && phone.mi.quotaCheckedDay === day)) {
                fail("error: community quota not granted today. Open MiiUnlock and check the quota.");
                return;
              }
            }
            set({ phone: { ...phone, unlockRequested: true } });
            pushTerminal(set as unknown as SetFn, "error", ["(bootloader) ----------------------------------------"]);
            pushTerminal(set as unknown as SetFn, "error", ["(bootloader) Confirm the unlock on your phone."]);
            pushTerminal(set as unknown as SetFn, "error", ["(bootloader) ----------------------------------------"]);
            return;
          }

          if (sub === "flash") {
            const partition = (args[1] ?? "").toLowerCase();
            const name = args.slice(2).join(" ");
            const file = s.files.find((f) => f.name === name) ?? s.files.find((f) => f.name.toLowerCase().includes(name.toLowerCase()));
            if (phone.boot !== "bootloader") {
              fail("error: no fastboot device found");
              return;
            }
            if (device?.brand === "samsing") {
              fail("error: Samsing does not accept fastboot flashing. Use Odon.");
              return;
            }
            if (!["boot", "recovery", "vbmeta", "system"].includes(partition)) {
              fail(`error: unknown partition "${partition}"`);
              return;
            }
            if (!file || file.status !== "ready" || file.kind !== "img") {
              fail(`error: cannot load ${name || "<image>"}`);
              return;
            }
            if (!phone.bootloaderUnlocked) {
              fail("FAILED (remote: 'Flashing is not allowed in Lock State')");
              return;
            }
            if (partition === "recovery" && device?.brand === "goggle") {
              fail("error: this device uses A/B slots and has no recovery partition. Flash the boot image instead.");
              return;
            }
            pushTerminal(set as unknown as SetFn, "output", [
              `Sending '${partition}' (${Math.round(file.sizeBytes / 1024)} KB)...`,
              `Writing '${partition}'...  OKAY`,
            ]);
            if (partition === "recovery" || partition === "boot") {
              set({ phone: { ...phone, recoverKind: "twrp" } });
              pushTerminal(set as unknown as SetFn, "muted", ["Custom recovery is now the boot image for recovery mode."]);
            } else {
              set({ phone: { ...phone } });
            }
            return;
          }

          if (sub === "-w") {
            if (phone.boot !== "bootloader") {
              fail("error: no fastboot device found");
              return;
            }
            set({ phone: { ...phone, dataWiped: true } });
            pushTerminal(set as unknown as SetFn, "output", ["erasing 'userdata'...  OKAY"]);
            pushTerminal(set as unknown as SetFn, "success", ["Data wiped."]);
            return;
          }

          if (sub === "update" || sub === "flash-all") {
            const name = args.slice(1).join(" ");
            const file = s.files.find((f) => f.name === name) ?? s.files.find((f) => f.name.toLowerCase().includes(name.toLowerCase()));
            if (phone.boot !== "bootloader") {
              fail("error: no fastboot device found");
              return;
            }
            if (!file || file.status !== "ready") {
              fail(`error: cannot load ${name || "<package>"}`);
              return;
            }
            if (sub === "update" && file.kind !== "zip") {
              fail("error: update expects a .zip package");
              return;
            }
            if (sub === "flash-all" && file.kind !== "tgz") {
              fail("error: flash-all expects a .tgz fastboot package");
              return;
            }
            const rom = romFileById(file.romFileId);
            if (!rom) {
              fail("error: package is not a known firmware image");
              return;
            }
            get().startFlash({
              tool: sub === "flash-all" ? "flash-all" : "fastbootx",
              fileId: file.id,
              romFileId: rom.id,
              method: sub === "flash-all" ? "flash-all" : "fastboot-update",
            });
            return;
          }

          if (sub === "reboot") {
            const target = (args[1] ?? "system").toLowerCase();
            if (phone.boot !== "bootloader") {
              fail("error: no fastboot device found");
              return;
            }
            const map: Record<string, BootState> = {
              system: "os",
              bootloader: "bootloader",
              recovery: "recovery",
            };
            if (!map[target] || target === "download") {
              fail(`error: unknown reboot target "${target}"`);
              return;
            }
            set({ phone: { ...phone, boot: map[target] } });
            pushTerminal(set as unknown as SetFn, "success", [`Rebooting into ${target}…`]);
            return;
          }

          fail(`fastbootx: unknown command "${sub || "?"}". Try \`help\`.`);
          return;
        }

        fail(`'${cmd}' is not recognized as an internal or external command.`);
      },
      clearTerminal: () => set({ terminalLog: [] }),

      // ------------------------------------------------------------------ flash
      startFlash: ({ tool, fileId, romFileId, method }) => {
        const s = get();
        const device = deviceById(s.deviceId);
        const rom = romFileById(romFileId);
        const file = s.files.find((f) => f.id === fileId);
        if (!device || !rom || !file || file.status !== "ready") {
          get().pushToast("error", "Cannot flash", "The package is missing or still downloading.");
          return false;
        }
        if (!s.phone.connected) {
          get().pushToast("error", "No device", "Connect the USB cable first.");
          return false;
        }
        if (tool === "odin" && s.phone.boot !== "download") {
          get().pushToast("error", "Odon cannot see the device", "Put the phone into Download Mode first.");
          return false;
        }
        if (tool === "sideload" && s.phone.boot !== "recovery") {
          get().pushToast("error", "Recovery required", "Boot into recovery before sideloading.");
          return false;
        }
        if ((tool === "fastbootx" || tool === "flash-all") && s.phone.boot !== "bootloader") {
          get().pushToast("error", "Fastboot required", "Boot the phone into the bootloader first.");
          return false;
        }
        if (tool === "sideload" && s.phone.recoverKind === "stock") {
          get().pushToast("error", "Stock recovery", "Stock recovery rejects unsigned packages. Flash the custom recovery image first.");
          return false;
        }
        const family = familyById(rom.familyId);
        if (!family) return false;

        const risks = assessRisks({
          phone: s.phone,
          device,
          rom,
          familyKind: family.kind,
          method,
        });
        const durationSec = 4.2 + rom.sizeMB / 1500;
        const job: FlashJob = {
          id: uid("flash"),
          tool: toolForMethod(method) === "flash-all" ? "flash-all" : tool,
          fileId,
          romFileId,
          fileName: rom.fileName,
          method,
          deviceId: device.id,
          progress: 0,
          status: "running",
          outcome: null,
          risks,
          logs: startLog(tool, rom.fileName).map((l) => makeLogLine("muted", l)),
          speedMBps: rom.sizeMB / durationSec,
          totalMB: rom.sizeMB,
          startedAt: Date.now(),
          logIndex: 0,
        };
        set({ flash: job, selectedFileId: file.id });
        return true;
      },

      tickFlash: (deltaMs) => {
        const s = get();
        const job = s.flash;
        if (!job || job.status !== "running") return;
        const pctPerSec = (job.speedMBps / Math.max(1, job.totalMB)) * 100;
        const progress = Math.min(100, job.progress + (deltaMs / 1000) * pctPerSec);
        const marks = milestones(job.tool);
        let logIndex = job.logIndex;
        const logs = [...job.logs];
        while (logIndex < marks.length && marks[logIndex].at <= progress) {
          logs.push(...marks[logIndex].lines.map((l) => makeLogLine("muted", l)));
          logIndex += 1;
        }

        if (progress < 100) {
          set({ flash: { ...job, progress, logs, logIndex } });
          return;
        }

        const outcome = resolveOutcome(job.risks);
        const worst = job.risks.find((r) => r.severity === (outcome === "hard" ? "hard" : "soft"));
        logs.push(...outcomeLog(job.tool, outcome, worst).map((l) => makeLogLine(outcome === "ok" ? "ok" : "error", l)));
        set({
          flash: {
            ...job,
            progress: 100,
            logs,
            logIndex,
            status: "done",
            outcome,
            finishedAt: Date.now(),
          },
          softBricks: s.softBricks + (outcome === "soft" ? 1 : 0),
          hardBricks: s.hardBricks + (outcome === "hard" ? 1 : 0),
        });
      },

      acknowledgeFlash: () => {
        const s = get();
        const job = s.flash;
        if (!job || job.status !== "done" || !job.outcome) return;
        const device = deviceById(job.deviceId);
        const rom = romFileById(job.romFileId);
        const family = rom ? familyById(rom.familyId) : null;
        if (!device || !rom || !family) return;

        if (job.outcome === "hard") {
          set({
            flash: null,
            phone: {
              ...s.phone,
              boot: "dead",
              screenOn: false,
              hardBrickReason: job.risks[0]?.message ?? "The boot chain is broken.",
              testPointOpen: false,
              testPoints: [false, false],
            },
          });
          get().pushToast("error", "Hard brick", "Black screen, no fastboot. Only EDL can save this phone.");
          return;
        }

        if (job.outcome === "soft") {
          const reason = job.risks.find((r) => r.severity === "soft")?.message ?? "The system failed to boot.";
          set({
            flash: null,
            phone: {
              ...s.phone,
              boot: "bootloop",
              screenOn: true,
              softBrickReason: reason,
            },
          });
          get().pushToast("warn", "Bootloop", reason);
          return;
        }

        // success
        const isStock = family.kind === "stock";
        const goal = s.goal;
        const goalMet = goal
          ? goal.familyId === "stock"
            ? isStock && rom.region === device.region
            : family.id === goal.familyId
          : !isStock;

        const now = simNow(s);
        const elapsedMs = now - (s.runStartedAt ?? now);
        const score = clamp(100 - s.softBricks * 14 - s.hardBricks * 30 - (goalMet ? 0 : 8), 0, 100);
        const rank = rankFor(score);

        const mission: MissionResult | null = goalMet
          ? {
              deviceId: device.id,
              deviceName: device.name,
              codename: device.codename,
              romFamilyId: family.id,
              romName: family.name,
              romKind: family.kind,
              elapsedMs,
              softBricks: s.softBricks,
              hardBricks: s.hardBricks,
              score,
              rank,
              goalMet,
              finishedAt: now,
            }
          : null;

        const career: Career = mission
          ? {
              ...s.career,
              completed: s.career.completed + 1,
              softBricks: s.career.softBricks + s.softBricks,
              hardBricks: s.career.hardBricks + s.hardBricks,
              bestRank: bestOf(s.career.bestRank, rank),
              entries: [
                {
                  deviceId: device.id,
                  deviceName: device.name,
                  romName: family.name,
                  rank,
                  date: now,
                },
                ...s.career.entries,
              ].slice(0, 8),
            }
          : s.career;

        set({
          flash: null,
          mission,
          career,
          phone: {
            ...s.phone,
            boot: isStock ? "os" : "custom",
            screenOn: true,
            installedRomId: family.id,
            installedRomKind: family.kind,
            installedBuildId: rom.id,
            installedRomName: family.name,
            settingsOpen: false,
            launcherOpen: true,
            dataWiped: true,
            softBrickReason: null,
            hardBrickReason: null,
          },
        });

        if (mission) {
          get().pushToast("success", "Mission complete", `${family.name} booted on ${device.name}.`);
        } else {
          get().pushToast(
            "success",
            isStock ? "Stock firmware booted" : "ROM booted",
            isStock
              ? "The phone is alive. Continue towards your target ROM."
              : "That works, but it is not the ROM you selected as a goal.",
          );
        }
      },

      // -------------------------------------------------------------- mi unlock
      miLogin: (account) => {
        const s = get();
        if (!s.phone.mi.boundAt) {
          get().pushToast("error", "Account not bound", "Bind your Mii account in Developer options first.");
          return;
        }
        set({
          phone: {
            ...s.phone,
            mi: { ...s.phone.mi, account, loginAttempted: true },
          },
        });
        get().pushToast("success", "MiiUnlock signed in", `Account ${account} is eligible for the unlock queue.`);
      },

      checkQuota: () => {
        const s = get();
        if (!s.phone.mi.boundAt) {
          get().pushToast("error", "Sign in first", "MiiUnlock needs a bound account.");
          return;
        }
        const now = simNow(s);
        const day = Math.floor(now / 86_400_000);
        if (s.phone.mi.quotaCheckedDay === day) {
          get().pushToast(
            s.phone.mi.quotaGranted ? "success" : "warn",
            s.phone.mi.quotaGranted ? "Quota already granted" : "Quota exhausted",
            s.phone.mi.quotaGranted
              ? "You can request the unlock."
              : `All ${todayQuota.toLocaleString()} slots for today are taken. Advance the lab clock and retry.`,
          );
          return;
        }
        const rng = seededRandom(`${s.seed}:quota:${s.deviceId}:${day}`);
        const granted = rng() < 0.55;
        set({
          phone: {
            ...s.phone,
            mi: { ...s.phone.mi, quotaCheckedDay: day, quotaDay: day, quotaGranted: granted },
          },
        });
        get().pushToast(
          granted ? "success" : "warn",
          granted ? "Unlock quota granted" : "Quota exhausted",
          granted
            ? `Slot ${Math.floor(rng() * 4000) + 1} of ${todayQuota.toLocaleString()} reserved for your account.`
            : `${todayQuota.toLocaleString()} / ${todayQuota.toLocaleString()} slots used. Try again after the daily reset.`,
        );
      },

      requestXiaomewUnlock: () => {
        const s = get();
        const device = deviceById(s.deviceId);
        if (device?.brand !== "xiaomew") {
          get().pushToast("error", "Not supported", "MiiUnlock only works with Xiaomew devices.");
          return;
        }
        const now = simNow(s);
        const boundAt = s.phone.mi.boundAt;
        if (!boundAt) {
          get().pushToast("error", "Account not bound", "Developer options → Mi Account binding.");
          return;
        }
        const hoursLeft = 168 - (now - boundAt) / 3_600_000;
        if (hoursLeft > 0) {
          get().pushToast("warn", "Wait not finished", `${Math.ceil(hoursLeft)} hours remaining. Fast-forward the lab clock.`);
          return;
        }
        const day = Math.floor(now / 86_400_000);
        if (!(s.phone.mi.quotaGranted && s.phone.mi.quotaCheckedDay === day)) {
          get().pushToast("warn", "No quota today", "Check the daily quota and try again.");
          return;
        }
        if (!s.phone.oemUnlockToggle) {
          get().pushToast("error", "OEM unlocking is off", "Enable OEM unlocking in Developer options.");
          return;
        }
        if (!s.phone.connected) {
          get().pushToast("error", "No device", "Connect the USB cable.");
          return;
        }
        set({
          phone: {
            ...s.phone,
            boot: "bootloader",
            unlockRequested: true,
            settingsOpen: false,
          },
        });
        get().pushToast("success", "Unlock approved", "Confirm on the phone: Volume Up to unlock.");
      },

      // --------------------------------------------------------------- edl rescue
      completeEdlRescue: (fileId) => {
        const s = get();
        const device = deviceById(s.deviceId);
        const file = s.files.find((f) => f.id === fileId);
        const rom = file ? romFileById(file.romFileId) : null;
        if (!device || !file || !rom) {
          get().pushToast("error", "No package", "Select a downloaded stock package first.");
          return;
        }
        if (s.phone.boot !== "edl") {
          get().pushToast("error", "EDL not active", "Short the test points and connect USB first.");
          return;
        }
        if (rom.familyId !== "stock" || rom.internalCodename !== device.codename) {
          get().pushToast("error", "Wrong package", `EDLRescue needs official ${device.codename} stock firmware.`);
          return;
        }
        if (file.actualMd5 !== file.listedMd5) {
          get().pushToast("error", "Corrupt package", "The image checksum does not match. Download it again.");
          return;
        }
        if (!file.verified) {
          get().pushToast("warn", "Unverified image", "EDLRescue flashed the package without a checksum. Verify next time.");
        }
        const now = simNow(s);
        const goalMet = s.goal ? s.goal.familyId === "stock" && rom.region === device.region : false;
        set({
          phone: {
            ...s.phone,
            boot: "os",
            screenOn: true,
            testPointOpen: false,
            testPoints: [false, false],
            hardBrickReason: null,
            installedRomId: "stock",
            installedRomKind: "stock",
            installedBuildId: rom.id,
            installedRomName: "Stock firmware",
            dataWiped: true,
            launcherOpen: true,
          },
          mission:
            goalMet && s.goal
              ? {
                  deviceId: device.id,
                  deviceName: device.name,
                  codename: device.codename,
                  romFamilyId: "stock",
                  romName: `Stock firmware (${rom.region})`,
                  romKind: "stock",
                  elapsedMs: now - (s.runStartedAt ?? now),
                  softBricks: s.softBricks,
                  hardBricks: s.hardBricks,
                  score: clamp(100 - s.softBricks * 14 - s.hardBricks * 30, 0, 100),
                  rank: rankFor(clamp(100 - s.softBricks * 14 - s.hardBricks * 30, 0, 100)),
                  goalMet: true,
                  finishedAt: now,
                }
              : null,
        });
        get().pushToast("success", "Device revived", "EDLRescue restored the stock boot chain. The phone is alive.");
      },

      // ------------------------------------------------------------------ mission
      finishMission: () => set((s) => ({ mission: s.mission })),
      clearMission: () => set({ mission: null }),
      newRun: () =>
        set({
          phase: "select",
          deviceId: null,
          goal: null,
          mission: null,
          pendingMission: false,
          flash: null,
          startMenuOpen: false,
        }),

      resetAll: () => {
        try {
          window.localStorage.removeItem(SAVE_KEY);
        } catch {
          // ignore
        }
        set({
          phase: "select",
          deviceId: null,
          goal: null,
          runStartedAt: null,
          simOffsetMs: 0,
          seed: Math.floor(Math.random() * 1_000_000),
          phone: makePhone(),
          windows: makeWindows(),
          files: [],
          downloads: [],
          tools: { driverpack: false, adbridge: false, fastbootx: false },
          installerFileId: null,
          browserUrl: "surfsim://start",
          browserHistory: ["surfsim://start"],
          browserIndex: 0,
          terminalLog: [],
          flash: null,
          toasts: [],
          softBricks: 0,
          hardBricks: 0,
          mission: null,
          career: makeCareer(),
          pendingMission: false,
          selectedFileId: null,
          startMenuOpen: false,
        });
      },
    }),
    {
      name: SAVE_KEY,
      version: 1,
      partialize: (s) => ({
        phase: s.phase,
        deviceId: s.deviceId,
        goal: s.goal,
        runStartedAt: s.runStartedAt,
        simOffsetMs: s.simOffsetMs,
        seed: s.seed,
        hints: s.hints,
        phone: s.phone,
        windows: s.windows,
        zCounter: s.zCounter,
        focused: s.focused,
        files: s.files,
        downloads: s.downloads,
        tools: s.tools,
        installerFileId: s.installerFileId,
        browserUrl: s.browserUrl,
        browserHistory: s.browserHistory,
        browserIndex: s.browserIndex,
        terminalLog: s.terminalLog,
        flash: s.flash,
        softBricks: s.softBricks,
        hardBricks: s.hardBricks,
        mission: s.mission,
        career: s.career,
        pendingMission: s.pendingMission,
        selectedFileId: s.selectedFileId,
      }),
    },
  ),
);

let downloadHoldTimer: ReturnType<typeof setInterval> | null = null;

function bestOf(a: "S" | "A" | "B" | "C" | null, b: "S" | "A" | "B" | "C") {
  const order = ["S", "A", "B", "C"];
  if (!a) return b;
  return order.indexOf(a) <= order.indexOf(b) ? a : b;
}
