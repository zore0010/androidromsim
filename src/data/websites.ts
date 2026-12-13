import type { ForumThread } from "./types";

export const forumThreads: ForumThread[] = [
  {
    id: "master-list",
    title: "READ FIRST · Bootloader unlock master list (2026 edition)",
    author: "droid_mason",
    replies: 412,
    views: 184203,
    tag: "Guide",
    pinned: true,
    updated: "2 hours ago",
    summary:
      "Every brand in one place: what the unlock actually does, what it wipes, and which tool you need on the PC side.",
    sections: [
      {
        paragraphs: [
          "Unlocking the bootloader is the one irreversible step in this hobby. It wipes userdata, voids warranties and, on Samsing, permanently trips the Knox fuse. Read the section for your brand before you touch anything.",
        ],
      },
      {
        heading: "Xiaomew — 168 hours and a quota",
        list: [
          "Enable Developer options (tap Build number 7 times).",
          "Bind the device to your Mii account in Developer options.",
          "Sign in to MiiUnlock on the PC. The tool starts a 168-hour countdown.",
          "Each day, the community quota opens a limited number of unlock slots. Check it daily.",
          "After the wait AND a granted quota, run `fastbootx flashing unlock` and confirm on the phone.",
        ],
        warning:
          "The countdown is per-account, not per-device. Removing the SIM or factory resetting does not skip it.",
      },
      {
        heading: "Samsing — Download Mode",
        list: [
          "Enable OEM unlocking in Developer options.",
          "Power off completely.",
          "Hold Volume Up + Volume Down, then plug in USB. Download Mode opens.",
          "Long-press Volume Up for 3 seconds to unlock. The phone wipes and reboots.",
          "Custom firmware flashes through Odon afterwards.",
        ],
      },
      {
        heading: "Goggle Pexel — the clean path",
        list: [
          "Enable OEM unlocking.",
          "Reboot to the bootloader (`adbridge reboot bootloader` or Volume Down + Power).",
          "Run `fastbootx flashing unlock`, then confirm on the phone with Volume keys + Power.",
          "Flash with `fastbootx update` or flash individual images.",
        ],
      },
      {
        warning:
          "Never flash a package whose internal codename does not match your phone. That is the number one cause of dead devices in this forum.",
      },
    ],
  },
  {
    id: "xiaomew-wait",
    title: "[Guide] Surviving the Xiaomew 168-hour wait & daily quota",
    author: "fuxi_fanatic",
    replies: 236,
    views: 92310,
    tag: "Guide",
    updated: "yesterday",
    summary:
      "What MiiUnlock actually checks, what the quota screen means, and why your timer shows zero days left but the unlock still fails.",
    sections: [
      {
        paragraphs: [
          "MiiUnlock is less mysterious than the forum makes it sound. It has three gates: the account must be bound on the phone, 168 hours must have elapsed, and the daily community quota must have a free slot for your region.",
        ],
      },
      {
        heading: "1. Bind the account",
        paragraphs: [
          "Developer options → Mi Account binding. Do this first, because the timer starts the moment the phone confirms the bind, not when you open MiiUnlock.",
        ],
      },
      {
        heading: "2. Wait it out",
        paragraphs: [
          "The tool shows a countdown. The lab clock can be advanced a day at a time if you are practising; on a real device, set a reminder for next week.",
        ],
      },
      {
        heading: "3. Roll the quota",
        paragraphs: [
          "Quota resets at 00:00 server time. If the tool says the quota is exhausted, it means exactly that — try again after the reset. The result for a given day is fixed, so spamming the button does nothing.",
        ],
        warning: "Do not pay anyone for a 'quota bypass'. The only thing that changes is your bank balance.",
      },
      {
        heading: "4. Unlock",
        code: ["fastbootx flashing unlock", "Then press Volume Up on the phone to confirm"],
      },
    ],
    tools: ["driverpack", "adbridge", "fastbootx"],
  },
  {
    id: "samsing-download",
    title: "[Guide] Samsing Download Mode, RMM and Odon without panic",
    author: "odin_oracle",
    replies: 178,
    views: 71144,
    tag: "Guide",
    updated: "3 days ago",
    summary:
      "The button dance, the difference between BL/AP/CP/CSC, and why 90% of 'Odon stuck at setup connection' threads end in a working phone.",
    sections: [
      {
        heading: "Getting into Download Mode",
        list: [
          "OEM unlocking must be enabled and the phone must be fully powered off.",
          "Hold Volume Up + Volume Down together, then connect USB.",
          "Release when the warning screen appears. Long-press Volume Up to unlock if needed.",
        ],
      },
      {
        heading: "The four slots",
        list: [
          "BL — bootloader. Never leave this out of a full stock restore.",
          "AP — the main system image. This is what custom ROMs replace.",
          "CP — modem. Flashing the wrong one gives you a phone that cannot make calls.",
          "CSC — region and carrier configuration. HOME_CSC keeps data; CSC wipes. Use plain CSC after a brick.",
        ],
        warning:
          "Do not check Repartition unless the package includes a PIT file. That is how you turn a bad evening into a bad week.",
      },
      {
        heading: "Stuck at SetupConnection?",
        paragraphs: [
          "It is almost always the cable, the port or a stale driver. Try a rear USB port, then reinstall the driver bundle, then try again.",
        ],
      },
    ],
    tools: ["driverpack", "adbridge", "fastbootx"],
  },
  {
    id: "pexel-graphene",
    title: "[Guide] Pexel unlock and a clean GrapheneOS install",
    author: "panther_pete",
    replies: 96,
    views: 45120,
    tag: "Guide",
    updated: "4 days ago",
    summary:
      "The only device in this lab that behaves like the documentation says it should. Unlock, verify, flash, re-lock.",
    sections: [
      {
        paragraphs: [
          "Pexel unlock is a single command and one on-device confirmation. There is no wait, no quota and no fuse. It still wipes everything, so back up first.",
        ],
      },
      {
        heading: "Install order",
        list: [
          "Download the correct build for the codename — panther for the Pexel 7.",
          "Verify the MD5. Pexel factory mirrors occasionally serve truncated files.",
          "Boot to the bootloader and run `fastbootx flashing unlock`.",
          "Flash with `fastbootx update <package>`.",
          "Wipe with `fastbootx -w` if the ROM requires a clean install.",
        ],
      },
      {
        warning:
          "GrapheneOS builds exist only for goggle devices. A 'Graphene' zip for another brand is a repack, not GrapheneOS.",
      },
    ],
  },
  {
    id: "corrupt-mirror",
    title: "PSA: ROMVault mirror 3 is serving corrupt zips again",
    author: "checksum_charlie",
    replies: 64,
    views: 28930,
    tag: "PSA",
    updated: "8 hours ago",
    summary:
      "Two Evolution X builds and a handful of stock packages do not match their published hashes. Verify before you flash.",
    sections: [
      {
        paragraphs: [
          "I pulled the same file three times from mirror 3 and got three different digests. The build itself is fine; the mirror is not. The other mirrors look clean.",
        ],
        warning:
          "A corrupted boot image is an instant hard brick. It is not worth the five seconds you save by skipping verification.",
      },
      {
        heading: "How to check",
        list: [
          "Open File Explorer, select the package and press 'Verify MD5'.",
          "Or in Terminal: `checksum <file name>`.",
          "Compare against the hash shown on the download page. They must match exactly.",
        ],
      },
    ],
    tools: ["fastbootx"],
  },
  {
    id: "codename-trap",
    title: "PSA: If the internal codename differs, STOP",
    author: "brickwatch",
    replies: 143,
    views: 61002,
    tag: "PSA",
    updated: "1 day ago",
    summary:
      "Renamed zips are circulating. The file name says fuxi, the package metadata says tapas, and your phone ends up in EDL.",
    sections: [
      {
        paragraphs: [
          "A ROM package contains a metadata file with the target device codename. Renaming the zip does not change that. Some 'unofficial' builds in the wild have the assert removed, so recovery happily flashes a boot image for the wrong board.",
        ],
      },
      {
        heading: "Where to check",
        list: [
          "File Explorer → select package → Device codename in the properties panel.",
          "Terminal: `checksum <file>` prints the package metadata as well as the hash.",
          "ROMVault listing should show the same codename as your About Phone screen.",
        ],
        warning:
          "Recovery asserts are a safety belt, not a suggestion. If the codename does not match, delete the file.",
      },
    ],
  },
  {
    id: "toolkit-downloads",
    title: "[Tool] DriverPack Pro, ADBridge and FastBootX — current builds",
    author: "lab_admin",
    replies: 21,
    views: 99871,
    tag: "Tool",
    pinned: true,
    updated: "6 hours ago",
    summary:
      "The three PC-side downloads you need for any device in the lab. Install the driver bundle first.",
    sections: [
      {
        paragraphs: [
          "Terminal commands only work once the matching client is installed. If you see \"is not recognized as an internal or external command\", you skipped an installer.",
        ],
      },
      {
        heading: "Order of installation",
        list: [
          "DriverPack Pro — installs the composite ADB/fastboot driver. Without it Device Manager shows Unknown Android Device (Code 28).",
          "ADBridge — ADB client: devices, reboot, sideload.",
          "FastBootX — fastboot client: devices, flashing unlock, flash, update, flash-all.",
        ],
      },
      {
        heading: "Downloads",
        paragraphs: ["Use the links below, then run each .exe from Downloads."],
      },
    ],
    tools: ["driverpack", "adbridge", "fastbootx"],
  },
  {
    id: "edl-recovery",
    title: "Bricked? EDL, test points and the last-resort rescue",
    author: "edl_whisperer",
    replies: 301,
    views: 132400,
    tag: "Guide",
    updated: "5 days ago",
    summary:
      "No display, no vibration, no enumeration. Before you mourn the phone, short the test points and talk to the 9008 loader.",
    sections: [
      {
        paragraphs: [
          "A hard brick means the boot chain itself is broken. The phone will not enter fastboot, recovery or Download Mode. Qualcomm-based devices expose an emergency download path over USB instead.",
        ],
      },
      {
        heading: "Procedure",
        list: [
          "Remove the back cover and locate the two gold test points next to the shield can.",
          "Short both pins with tweezers and keep them shorted.",
          "Plug in USB. Device Manager should show Qualcomm HS-USB QDLoader 9008.",
          "Release the tweezers. The loader stays active until power is removed.",
          "Open EDLRescue, load the matching stock package and start the rescue.",
        ],
        warning:
          "EDLRescue can only revive the device with the correct codename's stock firmware. Wrong package, wrong result.",
      },
      {
        heading: "Before you open the cover",
        list: [
          "Try a 10-second power hold, then Vol− + Power.",
          "Try Vol+ + Vol− + USB for Download Mode.",
          "Try charging for 20 minutes on a known-good cable.",
        ],
      },
    ],
    tools: ["driverpack"],
  },
];

export const threadById = (id: string) => forumThreads.find((t) => t.id === id) ?? null;

export type SiteId = "droidforum" | "romvault" | "stockfirm" | "start";

export const bookmarks: { id: SiteId; label: string; url: string }[] = [
  { id: "start", label: "Start", url: "surfsim://start" },
  { id: "droidforum", label: "DroidForum", url: "surfsim://droidforum" },
  { id: "romvault", label: "ROMVault", url: "surfsim://romvault" },
  { id: "stockfirm", label: "StockFirmMirror", url: "surfsim://stockfirm" },
];

export function parseUrl(raw: string): string {
  const cleaned = raw.trim().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  if (cleaned.startsWith("surfsim://")) return cleaned;
  if (cleaned === "droidforum" || cleaned.startsWith("droidforum/")) return `surfsim://${cleaned}`;
  if (cleaned === "romvault" || cleaned.startsWith("romvault/")) return `surfsim://${cleaned}`;
  if (cleaned === "stockfirm" || cleaned.startsWith("stockfirm/")) return `surfsim://${cleaned}`;
  return "surfsim://start";
}
