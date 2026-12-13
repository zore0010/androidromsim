import type { RomKind, ToolDef } from "../data/types";
import type { TechnicianRank } from "../lib/util";

export type AppId =
  | "devicemanager"
  | "browser"
  | "files"
  | "terminal"
  | "odon"
  | "miunlock"
  | "edl"
  | "installer";

export type BootState =
  | "off"
  | "os"
  | "bootloader"
  | "download"
  | "recovery"
  | "bootloop"
  | "dead"
  | "edl"
  | "custom";

export type SettingsScreen = "root" | "about" | "dev" | "account" | "display";

export interface MiState {
  account: string | null;
  boundAt: number | null;
  quotaDay: number | null;
  quotaGranted: boolean;
  quotaCheckedDay: number | null;
  loginAttempted: boolean;
}

export interface PhoneState {
  connected: boolean;
  boot: BootState;
  screenOn: boolean;
  bootloaderUnlocked: boolean;
  devOptions: boolean;
  buildTaps: number;
  usbDebugging: boolean;
  adbAuthorized: boolean;
  rsaPrompt: boolean;
  oemUnlockToggle: boolean;
  unlockRequested: boolean;
  recoverKind: "stock" | "twrp";
  recoveryIndex: number;
  dataWiped: boolean;
  testPointOpen: boolean;
  testPoints: [boolean, boolean];
  downloadHoldProgress: number;
  installedRomId: string | null;
  installedRomKind: RomKind | null;
  installedBuildId: string | null;
  installedRomName: string | null;
  settingsOpen: boolean;
  settingsScreen: SettingsScreen;
  powerMenuOpen: boolean;
  launcherOpen: boolean;
  mi: MiState;
  softBrickReason: string | null;
  hardBrickReason: string | null;
}

export interface WindowState {
  open: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
  minimized: boolean;
  maximized: boolean;
}

export type DownloadSource = "romvault" | "stockfirm" | "droidforum" | "extracted";

export interface SimFile {
  id: string;
  name: string;
  kind: "zip" | "tar" | "tgz" | "img" | "exe";
  sizeBytes: number;
  listedMd5: string;
  actualMd5: string;
  internalCodename?: string;
  region?: string;
  deviceId?: string;
  romFileId?: string;
  toolId?: ToolDef["id"];
  source: DownloadSource;
  status: "downloading" | "ready";
  verified?: boolean;
  parentFileId?: string;
  note?: string;
}

export interface DownloadJob {
  fileId: string;
  progress: number;
  startedAt: number;
  durationMs: number;
}

export type ToastKind = "info" | "success" | "warn" | "error";

export interface Toast {
  id: string;
  kind: ToastKind;
  title: string;
  message?: string;
}

export interface FlashRisk {
  code: string;
  severity: "soft" | "hard";
  message: string;
}

export type FlashTool = "odin" | "fastbootx" | "sideload" | "flash-all";

export type FlashOutcome = "ok" | "soft" | "hard";

export interface FlashLogLine {
  id: number;
  kind: "info" | "ok" | "warn" | "error" | "muted";
  text: string;
}

export interface FlashJob {
  id: string;
  tool: FlashTool;
  fileId: string;
  romFileId: string;
  fileName: string;
  method: string;
  deviceId: string;
  progress: number;
  status: "running" | "done";
  outcome: FlashOutcome | null;
  risks: FlashRisk[];
  logs: FlashLogLine[];
  speedMBps: number;
  totalMB: number;
  startedAt: number;
  finishedAt?: number;
  logIndex: number;
}

export type TerminalLineKind = "input" | "output" | "error" | "success" | "muted";

export interface TerminalLine {
  id: number;
  kind: TerminalLineKind;
  text: string;
}

export interface MissionResult {
  deviceId: string;
  deviceName: string;
  codename: string;
  romFamilyId: string;
  romName: string;
  romKind: RomKind;
  elapsedMs: number;
  softBricks: number;
  hardBricks: number;
  score: number;
  rank: TechnicianRank;
  goalMet: boolean;
  finishedAt: number;
}

export interface CareerEntry {
  deviceId: string;
  deviceName: string;
  romName: string;
  rank: TechnicianRank;
  date: number;
}

export interface Career {
  runs: number;
  completed: number;
  softBricks: number;
  hardBricks: number;
  bestRank: TechnicianRank | null;
  entries: CareerEntry[];
}

export interface Goal {
  familyId: string;
  region?: string;
}

export interface SimStore {
  phase: "select" | "play";
  deviceId: string | null;
  goal: Goal | null;
  runStartedAt: number | null;
  simOffsetMs: number;
  seed: number;
  hints: boolean;
  compactTab: "desktop" | "phone";
  selectedFileId: string | null;
  phone: PhoneState;
  windows: Record<AppId, WindowState>;
  zCounter: number;
  focused: AppId | null;
  startMenuOpen: boolean;
  files: SimFile[];
  downloads: DownloadJob[];
  tools: Record<ToolDef["id"], boolean>;
  installerFileId: string | null;
  browserUrl: string;
  browserHistory: string[];
  browserIndex: number;
  terminalLog: TerminalLine[];
  flash: FlashJob | null;
  toasts: Toast[];
  softBricks: number;
  hardBricks: number;
  mission: MissionResult | null;
  career: Career;
  pendingMission: boolean;
}

export type SimState = SimStore & {
  selectDevice: (deviceId: string) => void;
  setGoal: (goal: Goal | null) => void;
  startRun: () => void;
  resumeRun: () => void;
  backToSelect: () => void;
  toggleHints: () => void;
  setCompactTab: (tab: "desktop" | "phone") => void;
  fastForward: (hours: number) => void;

  openApp: (app: AppId) => void;
  closeApp: (app: AppId) => void;
  focusApp: (app: AppId) => void;
  minimizeApp: (app: AppId) => void;
  toggleMaximize: (app: AppId) => void;
  moveWindow: (app: AppId, x: number, y: number) => void;
  resizeWindow: (app: AppId, w: number, h: number) => void;
  toggleStartMenu: () => void;

  pushToast: (kind: ToastKind, title: string, message?: string) => void;
  dismissToast: (id: string) => void;

  plugCable: () => void;
  unplugCable: () => void;
  powerTap: () => void;
  powerLongPress: () => void;
  volumeTap: (dir: "up" | "down") => void;
  comboBootloader: () => void;
  comboRecovery: () => void;
  comboDownload: () => void;
  toggleBackCover: () => void;
  toggleTestPoint: (index: 0 | 1) => void;
  holdDownloadUnlock: (active: boolean) => void;

  openSettings: () => void;
  closeSettings: () => void;
  setSettingsScreen: (screen: SettingsScreen) => void;
  closePowerMenu: () => void;
  powerOff: () => void;
  restart: () => void;
  tapBuildNumber: () => void;
  toggleUsbDebugging: () => void;
  toggleOemUnlock: () => void;
  bindAccount: () => void;
  acceptRsa: () => void;
  denyRsa: () => void;
  selectRecoveryItem: (index: number) => void;
  recoveryAction: (index: number) => void;
  confirmUnlock: () => void;
  cancelUnlock: () => void;
  setLauncherOpen: (open: boolean) => void;

  navigate: (url: string) => void;
  browserBack: () => void;
  browserForward: () => void;
  openAddress: (input: string) => void;

  startRomDownload: (romFileId: string, source: DownloadSource) => void;
  startToolDownload: (toolId: ToolDef["id"]) => void;
  tickDownloads: (now: number) => void;
  selectFile: (id: string | null) => void;
  deleteFile: (id: string) => void;
  verifyFile: (id: string) => void;
  extractFile: (id: string) => void;
  openInstaller: (fileId: string) => void;
  installTool: (fileId: string) => void;

  exec: (raw: string) => void;
  clearTerminal: () => void;

  startFlash: (args: {
    tool: FlashTool;
    fileId: string;
    romFileId: string;
    method: string;
  }) => boolean;
  tickFlash: (deltaMs: number) => void;
  acknowledgeFlash: () => void;

  miLogin: (account: string) => void;
  checkQuota: () => void;
  requestXiaomewUnlock: () => void;

  completeEdlRescue: (fileId: string) => void;

  finishMission: () => void;
  clearMission: () => void;
  newRun: () => void;

  resetAll: () => void;
};
