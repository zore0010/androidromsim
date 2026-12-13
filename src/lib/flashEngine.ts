import type { Device, RomFile, RomKind } from "../data/types";
import type { FlashLogLine, FlashOutcome, FlashRisk, FlashTool, PhoneState } from "../store/types";

interface RiskArgs {
  phone: PhoneState;
  device: Device;
  rom: RomFile;
  familyKind: RomKind;
  method: string;
}

export function assessRisks({ phone, device, rom, familyKind, method }: RiskArgs): FlashRisk[] {
  const risks: FlashRisk[] = [];

  if (familyKind !== "stock" && !phone.bootloaderUnlocked) {
    risks.push({
      code: "LOCKED",
      severity: "soft",
      message: "The bootloader is still locked. The flash will be rejected and the device will not boot.",
    });
  }

  if (rom.internalCodename !== device.codename) {
    risks.push({
      code: "WRONG_DEVICE",
      severity: "hard",
      message: `Package targets "${rom.internalCodename}", but this device is "${device.codename}".`,
    });
  }

  if (rom.actualMd5 !== rom.listedMd5) {
    risks.push({
      code: "CORRUPT",
      severity: "hard",
      message: "Downloaded bytes do not match the published MD5. A corrupt boot image will not boot.",
    });
  }

  if (rom.region && rom.region !== device.region) {
    risks.push({
      code: "REGION",
      severity: "soft",
      message: `This package is ${rom.region}, but the device SKU is ${device.region}. Expect a region-lock loop.`,
    });
  }

  if (
    familyKind !== "stock" &&
    rom.needsDataWipe &&
    !phone.dataWiped &&
    (method === "sideload" || method === "fastboot-update")
  ) {
    risks.push({
      code: "NO_WIPE",
      severity: "soft",
      message: "Data was not formatted. The encrypted /data partition will stop the device from booting.",
    });
  }

  return risks;
}

const tools: Record<FlashTool, string> = {
  odin: "Odon Flasher",
  fastbootx: "FastBootX",
  sideload: "ADBridge",
  "flash-all": "FastBootX",
};

export const toolLabel = (tool: FlashTool) => tools[tool];

export function startLog(tool: FlashTool, fileName: string): string[] {
  if (tool === "odin") {
    return [
      "<ID:0/005> Added!!",
      "<ID:0/005> Odon engine v3.14.1",
      "<ID:0/005> Initialising USB subsystem...",
      "<ID:0/005> Connected to port COM5",
      `<ID:0/005> File analysis: ${fileName}`,
      "<ID:0/005> SetupConnection..",
    ];
  }
  if (tool === "sideload") {
    return [
      "$ adbridge sideload " + fileName,
      "serving: 'sideload'  ~13.0 MB/s (0%)",
      "adb: sideload connection started",
      "Finding update package...",
      "Opening update package...",
      "Verifying update package...",
    ];
  }
  return [
    `$ fastbootx ${tool === "flash-all" ? "flash-all" : "update"} ${fileName}`,
    "Sending sparse package header...",
    "Resolving slot metadata...",
    "Checking bootloader state...",
    "Sending 'boot' (98304 KB)...",
  ];
}

interface Milestone {
  at: number;
  lines: string[];
  kind?: FlashLogLine["kind"];
}

export function milestones(tool: FlashTool): Milestone[] {
  if (tool === "odin") {
    return [
      { at: 8, lines: ["<ID:0/005> SingleDownload.", "<ID:0/005> boot.img"] },
      { at: 24, lines: ["<ID:0/005> super.img", "<ID:0/005> vbmeta.img"] },
      { at: 44, lines: ["<ID:0/005> system.img"] },
      { at: 62, lines: ["<ID:0/005> vendor.img", "<ID:0/005> product.img"] },
      { at: 80, lines: ["<ID:0/005> userdata.img"] },
      { at: 93, lines: ["<ID:0/005> RQT_CLOSE !!"] },
    ];
  }
  if (tool === "sideload") {
    return [
      { at: 10, lines: ["Installing update...", "Patching system image unconditionally..."] },
      { at: 35, lines: ["Patching vendor image..."] },
      { at: 58, lines: ["Patching product image..."] },
      { at: 76, lines: ["Patching boot image..."] },
      { at: 91, lines: ["script succeeded: result was [0.200000]"] },
    ];
  }
  return [
    { at: 8, lines: ["Writing 'boot'...  OKAY", "Sending 'vbmeta' (8 KB)..."] },
    { at: 26, lines: ["Writing 'vbmeta'...  OKAY", "Sending 'super' (524288 KB)..."] },
    { at: 55, lines: ["Writing 'super'...  OKAY", "Sending 'system'..."] },
    { at: 78, lines: ["Writing 'product'...  OKAY"] },
    { at: 92, lines: ["Releasing slot A...", "Setting slot B as active..."] },
  ];
}

export function outcomeLog(tool: FlashTool, outcome: FlashOutcome, risk?: FlashRisk): string[] {
  if (outcome === "ok") {
    if (tool === "odin") {
      return [
        "<ID:0/005> RES OK !!",
        "<ID:0/005> Removed!!",
        "All threads completed. (succeed 1 / failed 0)",
      ];
    }
    if (tool === "sideload") {
      return ["Install completed with status 0.", "adb: sideload finished."];
    }
    return ["OKAY", "Rebooting into system...", "Finished. Total time: 152.913s"];
  }

  if (outcome === "soft") {
    if (tool === "odin") {
      return [
        "<ID:0/005> FAIL! (Auth)",
        "<ID:0/005> Complete(Write) operation failed.",
        "All threads completed. (succeed 0 / failed 1)",
      ];
    }
    if (tool === "sideload") {
      return [
        "E:Error in /sideload/package.zip (Status 7)",
        "E:Failed to mount /data (Invalid argument)",
        "Install aborted.",
      ];
    }
    return [
      "FAILED (remote: 'Flashing is not allowed in Lock State')",
      "fastbootx: error: Could not flash partition.",
    ];
  }

  if (risk?.code === "CORRUPT") {
    return [
      "Writing 'boot'...",
      "FAILED (remote: 'Failed to load/authenticate boot image')",
      "fastbootx: error: Device did not respond. It may be in EDL mode.",
    ];
  }
  if (risk?.code === "WRONG_DEVICE") {
    return [
      "Writing 'boot' for target 'tapas'...",
      "FAILED (remote: 'Device mismatch')",
      "Device is now in Qualcomm HS-USB QDLoader 9008 mode.",
    ];
  }
  return [
    "FAILED (remote: 'unknown error')",
    "USB device disconnected.",
    "Device is now in Qualcomm HS-USB QDLoader 9008 mode.",
  ];
}

export function resolveOutcome(risks: FlashRisk[]): FlashOutcome {
  if (risks.some((r) => r.severity === "hard")) return "hard";
  if (risks.some((r) => r.severity === "soft")) return "soft";
  return "ok";
}

export const riskSummary: Record<string, string> = {
  LOCKED: "Bootloader locked",
  WRONG_DEVICE: "Wrong device package",
  CORRUPT: "Corrupt download",
  REGION: "Regional mismatch",
  NO_WIPE: "Data not formatted",
};

export const toolForMethod = (method: string): FlashTool => {
  if (method === "odin" || method === "flash-all" || method === "sideload") return method;
  return "fastbootx";
};
