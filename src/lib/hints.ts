import { deviceById } from "../data/devices";
import { buildsForDevice, familyById, romFileById } from "../data/roms";
import type { AppId, SimState } from "../store/types";
import { formatCountdown } from "./util";

export interface Hint {
  step: number;
  total: number;
  title: string;
  body: string;
  app?: AppId;
  action?: string;
  tone?: "info" | "warn" | "danger";
}

const isReady = (s: SimState, romId: string) =>
  s.files.some((f) => f.romFileId === romId && f.status === "ready");

export function getHint(s: SimState): Hint {
  const device = deviceById(s.deviceId);
  const phone = s.phone;
  const now = Date.now() + s.simOffsetMs;
  const base = { total: 6 };

  if (!device) {
    return { ...base, step: 1, title: "Choose a device", body: "Go back to the selection screen and pick a phone." };
  }

  const targetRom =
    s.goal?.familyId && s.goal.familyId !== "stock"
      ? buildsForDevice(device.id).find((b) => b.familyId === s.goal?.familyId)
      : buildsForDevice(device.id).find((b) => b.familyId !== "stock" && isReady(s, b.id)) ??
        buildsForDevice(device.id).find((b) => b.familyId !== "stock");

  if (!s.phone.connected) {
    return {
      ...base,
      step: 1,
      title: "Plug the phone into the lab PC",
      body: "Use the USB cable toggle on the right panel. A phone connected before the drivers are installed shows up as an unknown device — that is expected.",
      tone: "info",
    };
  }

  if (phone.boot === "dead") {
    return {
      ...base,
      step: 6,
      title: "Hard brick: the phone is clinically dead",
      body: "Open the back cover, short both test points with the virtual tweezers, then plug in USB. Device Manager should show Qualcomm HS-USB QDLoader 9008. Then open EDLRescue and load a matching stock package.",
      app: "edl",
      action: "Open EDLRescue",
      tone: "danger",
    };
  }

  if (phone.boot === "edl") {
    return {
      ...base,
      step: 6,
      title: "EDL is waiting for a firmware image",
      body: "Download the official stock package for this exact codename, verify its MD5, then rescue it in EDLRescue. Wrong firmware keeps the phone dead.",
      app: "edl",
      action: "Open EDLRescue",
      tone: "danger",
    };
  }

  if (phone.boot === "bootloop") {
    return {
      ...base,
      step: 6,
      title: "Soft brick: the system cannot boot",
      body: "Force a power-off with a long power press, then use a hardware combo to reach fastboot, Download Mode or recovery. Flash a compatible build again — after formatting data.",
      tone: "warn",
    };
  }

  if (!s.tools.driverpack) {
    return {
      ...base,
      step: 2,
      title: "Install the driver bundle",
      body: "Open DroidForum, download DriverPack Pro, run the .exe, then check Device Manager. Without the composite driver every ADB command fails.",
      app: "browser",
      action: "Open DroidForum",
      tone: "warn",
    };
  }

  if (!s.tools.adbridge || !s.tools.fastbootx) {
    return {
      ...base,
      step: 2,
      title: "Install the command-line tools",
      body: "ADBridge (adb) and FastBootX (fastboot) are separate installers. Download both from the toolkit thread and run them from Downloads.",
      app: "browser",
      action: "Open toolkit thread",
      tone: "warn",
    };
  }

  if (phone.boot === "off") {
    return {
      ...base,
      step: 3,
      title: "Power on the phone",
      body: "Tap Power on the phone, or long-press it to open the power menu once Android is running.",
    };
  }

  if (phone.boot === "os" || phone.boot === "custom") {
    if (!phone.devOptions) {
      return {
        ...base,
        step: 3,
        title: "Enable Developer options",
        body: "Settings → About phone → tap Build number seven times. Then open Developer options in Settings.",
        tone: "info",
      };
    }
    if (!phone.usbDebugging) {
      return {
        ...base,
        step: 3,
        title: "Turn on USB debugging",
        body: "Developer options → USB debugging. Accept the RSA fingerprint prompt that appears on the phone; without it ADB reports `unauthorized`.",
        tone: "info",
      };
    }
    if (!phone.oemUnlockToggle) {
      return {
        ...base,
        step: 3,
        title: "Allow OEM unlocking",
        body: "Developer options → OEM unlocking. This is the switch that makes the bootloader unlock possible at all.",
        tone: "info",
      };
    }
  }

  if (!phone.bootloaderUnlocked) {
    if (device.brand === "samsing") {
      if (phone.boot !== "download") {
        return {
          ...base,
          step: 4,
          title: "Enter Download Mode",
          body: "Power the phone off, then use the “Vol+ & Vol− + USB” combo. Long-press Volume Up on the warning screen to unlock.",
          tone: "warn",
        };
      }
      return {
        ...base,
        step: 4,
        title: phone.downloadHoldProgress > 0 ? "Keep holding Volume Up…" : "Unlock the bootloader",
        body: "Press and hold Volume Up for three seconds on the warning screen. The device wipes and stays in Download Mode.",
        tone: "warn",
      };
    }

    if (device.brand === "xiaomew") {
      if (!phone.mi.boundAt) {
        return {
          ...base,
          step: 4,
          title: "Bind the Mii account",
          body: "Developer options → Mi Account binding. This starts the 168-hour clock — there is no legitimate way around it.",
          app: "miunlock",
          action: "Open MiiUnlock",
          tone: "warn",
        };
      }
      const boundAt = phone.mi.boundAt ?? now;
      const hoursLeft = 168 - (now - boundAt) / 3_600_000;
      if (hoursLeft > 0) {
        return {
          ...base,
          step: 4,
          title: `Waiting out the 168-hour window (${formatCountdown(hoursLeft * 3_600_000)} left)`,
          body: "Open MiiUnlock and fast-forward the lab clock a day at a time. Sign in to the tool once the account is bound.",
          app: "miunlock",
          action: "Open MiiUnlock",
          tone: "warn",
        };
      }
      if (!phone.mi.account) {
        return {
          ...base,
          step: 4,
          title: "Sign in to MiiUnlock",
          body: "The PC tool needs the same account that was bound on the phone. Any lab credentials work.",
          app: "miunlock",
          action: "Open MiiUnlock",
          tone: "warn",
        };
      }
      if (!(phone.mi.quotaGranted && phone.mi.quotaCheckedDay === Math.floor(now / 86_400_000))) {
        return {
          ...base,
          step: 4,
          title: "Check today's unlock quota",
          body: "The community quota is limited and the result is fixed per day. If it is exhausted, advance the lab clock by a day and retry.",
          app: "miunlock",
          action: "Open MiiUnlock",
          tone: "warn",
        };
      }
      if (phone.boot !== "bootloader") {
        return {
          ...base,
          step: 4,
          title: "Boot into fastboot",
          body: "Use the “Vol− + Power” combo. Then run `fastbootx flashing unlock` in Terminal and confirm on the phone.",
          app: "terminal",
          action: "Open Terminal",
          tone: "warn",
        };
      }
      return {
        ...base,
        step: 4,
        title: "Request the unlock",
        body: "Run `fastbootx flashing unlock`. The phone will ask for a volume-key confirmation.",
        app: "terminal",
        action: "Open Terminal",
        tone: "warn",
      };
    }

    // goggle
    if (phone.boot !== "bootloader") {
      return {
        ...base,
        step: 4,
        title: "Boot into the bootloader",
        body: "Use the “Vol− + Power” combo, or `adbridge reboot bootloader` while USB debugging is authorized.",
        tone: "warn",
      };
    }
    return {
      ...base,
      step: 4,
      title: "Unlock with FastBootX",
      body: "Run `fastbootx flashing unlock`, then confirm on the phone. Volume Up selects Cancel; Volume Down selects Unlock.",
      app: "terminal",
      action: "Open Terminal",
      tone: "warn",
    };
  }

  if (!targetRom) {
    return {
      ...base,
      step: 5,
      title: "Find firmware for this codename",
      body: "Open ROMVault and download a build whose codename matches. Check the regional SKU if you are downloading stock firmware.",
      app: "browser",
      action: "Open ROMVault",
      tone: "info",
    };
  }

  if (!isReady(s, targetRom.id)) {
    return {
      ...base,
      step: 5,
      title: `Download the ${familyById(targetRom.familyId)?.name ?? "ROM"} build`,
      body: `${targetRom.fileName} (${targetRom.sizeMB} MB). The download finishes in the browser shelf — watch for the toast.`,
      app: "browser",
      action: "Open ROMVault",
      tone: "info",
    };
  }

  const file = s.files.find((f) => f.romFileId === targetRom.id && f.status === "ready");
  if (file && !file.verified) {
    return {
      ...base,
      step: 5,
      title: "Verify the checksum before flashing",
      body: "Select the file in File Explorer → Verify MD5, or run `checksum <file>` in Terminal. A corrupted boot image is an instant hard brick.",
      app: "files",
      action: "Open Files",
      tone: "warn",
    };
  }

  if (targetRom.method === "odin") {
    if (phone.boot !== "download") {
      return {
        ...base,
        step: 6,
        title: "Switch the phone to Download Mode",
        body: "Power off, then use the “Vol+ & Vol− + USB” combo. Odon can only see a device in Download Mode.",
        tone: "info",
      };
    }
    return {
      ...base,
      step: 6,
      title: "Flash with Odon",
      body: "Open Odon Flasher, load the package into AP (the tool fills the other slots), then press Start and do not unplug.",
      app: "odon",
      action: "Open Odon",
      tone: "info",
    };
  }

  if (targetRom.method === "sideload") {
    if (phone.recoverKind === "stock") {
      return {
        ...base,
        step: 6,
        title: "Install a custom recovery first",
        body: "Extract the package in File Explorer, flash `recovery.img` with `fastbootx flash recovery recovery.img`, then reboot to recovery.",
        app: "files",
        action: "Open Files",
        tone: "warn",
      };
    }
    if (phone.boot !== "recovery") {
      return {
        ...base,
        step: 6,
        title: "Boot into recovery",
        body: "Use the Vol+ & Power combo, or `fastbootx reboot recovery` from the bootloader.",
        tone: "info",
      };
    }
    if (!phone.dataWiped) {
      return {
        ...base,
        step: 6,
        title: "Format Data before sideloading",
        body: "Recovery → Format data / factory reset. Sideloading over encrypted data leaves the ROM unable to mount /data.",
        tone: "warn",
      };
    }
    return {
      ...base,
      step: 6,
      title: "Sideload the ROM",
      body: "Run `adbridge sideload <file>` in Terminal. Keep the cable connected until recovery reports status 0.",
      app: "terminal",
      action: "Open Terminal",
      tone: "info",
    };
  }

  // fastboot update / flash-all
  if (phone.boot !== "bootloader") {
    return {
      ...base,
      step: 6,
      title: "Boot into fastboot",
      body: "Use the Vol− + Power combo, then flash the package with FastBootX.",
      tone: "info",
    };
  }
  if (targetRom.needsDataWipe && !phone.dataWiped) {
    return {
      ...base,
      step: 6,
      title: "Wipe userdata",
      body: "Run `fastbootx -w` before flashing a custom fastboot package. An encrypted /data partition is the usual cause of a loop.",
      tone: "warn",
    };
  }
  return {
    ...base,
    step: 6,
    title: "Flash with FastBootX",
    body:
      targetRom.method === "flash-all"
        ? "Run `fastbootx flash-all <file>` from the bootloader. This is a signed stock package, so it can run on a locked bootloader."
        : "Run `fastbootx update <file>` from the bootloader. Keep the cable connected.",
    app: "terminal",
    action: "Open Terminal",
    tone: "info",
  };
}
