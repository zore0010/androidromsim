import { pseudoMd5 } from "../lib/util";
import { deviceById } from "./devices";
import type { RegionCode, RomFamily, RomFile, RomKind } from "./types";

export const romFamilies: RomFamily[] = [
  {
    id: "lineage",
    name: "LineageOS 21",
    kind: "foss",
    android: "Android 14",
    accent: "#3ddc84",
    supports: "all",
    tagline: "The community standard",
    description:
      "The ROM every forum thread assumes you already know. Weekly nightlies, a clean AOSP base and support for almost every codename in this lab.",
    home: {
      wallpaper: "linear-gradient(160deg,#0b1a14 0%,#123027 45%,#0a1512 100%)",
      accent: "#3ddc84",
      label: "LineageOS",
    },
  },
  {
    id: "graphene",
    name: "GrapheneOS",
    kind: "foss",
    android: "Android 14",
    accent: "#5b9bff",
    supports: ["goggle"],
    tagline: "Hardened. Pexel only.",
    description:
      "Security-first Android with hardened memory allocator, per-app network toggles and no Play services by default. Installs only on supported Pexel hardware, and only on a bootloader that has been re-locked after flashing.",
    home: {
      wallpaper: "radial-gradient(120% 100% at 50% 0%,#132a4d 0%,#0a1220 55%,#070b12 100%)",
      accent: "#5b9bff",
      label: "GrapheneOS",
    },
  },
  {
    id: "crdroid",
    name: "crDroid 10",
    kind: "foss",
    android: "Android 14",
    accent: "#ef5b7a",
    supports: "all",
    tagline: "Customisation without apology",
    description:
      "A feature-dense Lineage fork with a theming engine, status-bar toys and a very active Telegram community. Builds are unofficial per maintainer.",
    home: {
      wallpaper: "linear-gradient(150deg,#1a0d16 0%,#351026 50%,#120810 100%)",
      accent: "#ef5b7a",
      label: "crDroid",
    },
  },
  {
    id: "evox",
    name: "Evolution X 9",
    kind: "foss",
    android: "Android 14",
    accent: "#8b7cff",
    supports: "all",
    tagline: "Pexel-flavoured evolution",
    description:
      "Pexel UI features on top of Lineage, packaged with a tweaked kernel. Stable builds, but the mirrors are not always as stable as the ROM.",
    home: {
      wallpaper: "radial-gradient(100% 120% at 20% 0%,#221a4d 0%,#0e0b1f 55%,#08060f 100%)",
      accent: "#8b7cff",
      label: "Evolution X",
    },
  },
  {
    id: "hypedmod",
    name: "HypedOS Mod",
    kind: "modded",
    android: "Android 14",
    accent: "#ff7a45",
    supports: ["xiaomew"],
    tagline: "Stock shell, unlocked attitude",
    description:
      "A debloated, region-free HypedOS with an unlock-friendly boot image and extra camera tuning. Xiaomew only. Sideload through a custom recovery.",
    home: {
      wallpaper: "linear-gradient(160deg,#2a1206 0%,#4d2408 45%,#140a04 100%)",
      accent: "#ff7a45",
      label: "HypedOS Mod",
    },
  },
  {
    id: "oneu",
    name: "OneU Mod",
    kind: "modded",
    android: "Android 14",
    accent: "#6ea8fe",
    supports: ["samsing"],
    tagline: "OneU, minus the leash",
    description:
      "A OneU-based tar package with Knox removed from the boot chain and CSC tweaks for cross-region use. Flashes through Odon like any stock firmware.",
    home: {
      wallpaper: "linear-gradient(160deg,#071426 0%,#0f2f52 50%,#050b14 100%)",
      accent: "#6ea8fe",
      label: "OneU Mod",
    },
  },
  {
    id: "stock",
    name: "Stock firmware",
    kind: "stock",
    android: "Varies",
    accent: "#9aa7bd",
    supports: "all",
    tagline: "Official regional images",
    description:
      "Signed factory packages straight from the vendor mirrors. The only thing that reliably revives a hard-bricked phone through EDLRescue.",
    home: {
      wallpaper: "linear-gradient(160deg,#141a24 0%,#1d2735 50%,#0b0f16 100%)",
      accent: "#9aa7bd",
      label: "Stock firmware",
    },
  },
];

export const familyById = (id: string) =>
  romFamilies.find((f) => f.id === id) ?? null;

const familyName = (id: string) => familyById(id)?.name ?? id;

interface BuildInput {
  id: string;
  familyId: string;
  deviceId: string;
  fileName: string;
  version: string;
  android: string;
  sizeMB: number;
  method: RomFile["method"];
  region?: RegionCode;
  needsDataWipe?: boolean;
  requiresRecovery?: boolean;
  internalCodename?: string;
  corrupt?: boolean;
  extracts?: RomFile["extracts"];
  warnings?: string[];
}

function build(input: BuildInput): RomFile {
  const device = deviceById(input.deviceId);
  const listedMd5 = pseudoMd5(`official:${input.id}`);
  return {
    id: input.id,
    familyId: input.familyId,
    deviceId: input.deviceId,
    fileName: input.fileName,
    version: input.version,
    android: input.android,
    region: input.region,
    sizeMB: input.sizeMB,
    method: input.method,
    needsDataWipe: input.needsDataWipe ?? input.method !== "flash-all",
    requiresRecovery: input.requiresRecovery,
    internalCodename: input.internalCodename ?? device?.codename ?? "unknown",
    corrupt: input.corrupt,
    extracts: input.extracts,
    warnings: input.warnings ?? [],
    listedMd5,
    actualMd5: input.corrupt ? pseudoMd5(`corrupt:${input.id}`) : listedMd5,
  };
}

const sideloadExtracts = [
  { name: "boot.img", sizeMB: 96 },
  { name: "recovery.img", sizeMB: 64 },
];

export const romFiles: RomFile[] = [
  // ---------------- LineageOS ----------------
  build({
    id: "lineage-fuxi",
    familyId: "lineage",
    deviceId: "fuxi",
    fileName: "lineage-21.0-20260112-nightly-fuxi-signed.zip",
    version: "21.0 nightly",
    android: "Android 14",
    sizeMB: 1780,
    method: "sideload",
    requiresRecovery: true,
    extracts: sideloadExtracts,
    warnings: [
      "Sideload through a custom recovery, not stock recovery.",
      "Format Data before the first sideload or the device will not decrypt.",
    ],
  }),
  build({
    id: "lineage-tapas",
    familyId: "lineage",
    deviceId: "tapas",
    fileName: "lineage-21.0-20260111-nightly-tapas-signed.zip",
    version: "21.0 nightly",
    android: "Android 14",
    sizeMB: 1690,
    method: "sideload",
    requiresRecovery: true,
    extracts: sideloadExtracts,
    warnings: ["Format Data before sideloading."],
  }),
  build({
    id: "lineage-dm1q",
    familyId: "lineage",
    deviceId: "dm1q",
    fileName: "lineage-21.0-20260108-UNOFFICIAL-dm1q.tar",
    version: "21.0 unofficial",
    android: "Android 14",
    sizeMB: 4120,
    method: "odin",
    warnings: ["Odin package: AP only. Keep the stock CSC slot to avoid a region mismatch."],
  }),
  build({
    id: "lineage-a54x",
    familyId: "lineage",
    deviceId: "a54x",
    fileName: "lineage-21.0-20260107-UNOFFICIAL-a54x.tar",
    version: "21.0 unofficial",
    android: "Android 14",
    sizeMB: 3980,
    method: "odin",
    warnings: ["Trips the Knox fuse permanently."],
  }),
  build({
    id: "lineage-panther",
    familyId: "lineage",
    deviceId: "panther",
    fileName: "lineage-21.0-20260109-nightly-panther-signed.zip",
    version: "21.0 nightly",
    android: "Android 14",
    sizeMB: 1920,
    method: "fastboot-update",
    warnings: ["Requires an unlocked bootloader. Wipes the device."],
  }),

  // ---------------- crDroid ----------------
  build({
    id: "crdroid-fuxi",
    familyId: "crdroid",
    deviceId: "fuxi",
    fileName: "crDroidAndroid-14.0-20260110-fuxi-v10.2.zip",
    version: "v10.2",
    android: "Android 14",
    sizeMB: 1840,
    method: "sideload",
    requiresRecovery: true,
    extracts: sideloadExtracts,
    warnings: ["Format Data before sideloading."],
  }),
  build({
    id: "crdroid-fuxi-badtag",
    familyId: "crdroid",
    deviceId: "fuxi",
    fileName: "crDroidAndroid-14.0-20260109-fuxi-v10.2-unofficial.zip",
    version: "v10.2 unofficial",
    android: "Android 14",
    sizeMB: 1832,
    method: "sideload",
    requiresRecovery: true,
    internalCodename: "tapas",
    extracts: sideloadExtracts,
    warnings: ["Uploaded by a new maintainer. Package metadata does not match the file name."],
  }),
  build({
    id: "crdroid-tapas",
    familyId: "crdroid",
    deviceId: "tapas",
    fileName: "crDroidAndroid-14.0-20260109-tapas-v10.2.zip",
    version: "v10.2",
    android: "Android 14",
    sizeMB: 1740,
    method: "sideload",
    requiresRecovery: true,
    extracts: sideloadExtracts,
  }),
  build({
    id: "crdroid-dm1q",
    familyId: "crdroid",
    deviceId: "dm1q",
    fileName: "crDroidAndroid-14.0-20260106-dm1q-v10.2.tar",
    version: "v10.2",
    android: "Android 14",
    sizeMB: 4230,
    method: "odin",
  }),
  build({
    id: "crdroid-a54x",
    familyId: "crdroid",
    deviceId: "a54x",
    fileName: "crDroidAndroid-14.0-20260105-a54x-v10.2.tar",
    version: "v10.2",
    android: "Android 14",
    sizeMB: 4050,
    method: "odin",
  }),
  build({
    id: "crdroid-panther",
    familyId: "crdroid",
    deviceId: "panther",
    fileName: "crDroidAndroid-14.0-20260104-panther-v10.2.zip",
    version: "v10.2",
    android: "Android 14",
    sizeMB: 2010,
    method: "fastboot-update",
  }),

  // ---------------- Evolution X ----------------
  build({
    id: "evox-fuxi",
    familyId: "evox",
    deviceId: "fuxi",
    fileName: "EvolutionX-14.0-20260108-fuxi-v9.2.zip",
    version: "v9.2",
    android: "Android 14",
    sizeMB: 1900,
    method: "sideload",
    requiresRecovery: true,
    extracts: sideloadExtracts,
  }),
  build({
    id: "evox-tapas-corrupt",
    familyId: "evox",
    deviceId: "tapas",
    fileName: "EvolutionX-14.0-20260107-tapas-v9.2.zip",
    version: "v9.2",
    android: "Android 14",
    sizeMB: 1710,
    method: "sideload",
    requiresRecovery: true,
    extracts: sideloadExtracts,
    corrupt: true,
    warnings: [
      "Mirror 3 has been reported corrupted. Verify the MD5 before flashing.",
    ],
  }),
  build({
    id: "evox-dm1q",
    familyId: "evox",
    deviceId: "dm1q",
    fileName: "EvolutionX-14.0-20260105-dm1q-v9.2.tar",
    version: "v9.2",
    android: "Android 14",
    sizeMB: 4310,
    method: "odin",
  }),
  build({
    id: "evox-a54x",
    familyId: "evox",
    deviceId: "a54x",
    fileName: "EvolutionX-14.0-20260104-a54x-v9.2.tar",
    version: "v9.2",
    android: "Android 14",
    sizeMB: 4020,
    method: "odin",
  }),
  build({
    id: "evox-panther",
    familyId: "evox",
    deviceId: "panther",
    fileName: "EvolutionX-14.0-20260103-panther-v9.2.zip",
    version: "v9.2",
    android: "Android 14",
    sizeMB: 1960,
    method: "fastboot-update",
  }),

  // ---------------- GrapheneOS ----------------
  build({
    id: "graphene-panther",
    familyId: "graphene",
    deviceId: "panther",
    fileName: "grapheneos-panther-ota-20260105.zip",
    version: "20260105",
    android: "Android 14",
    sizeMB: 1360,
    method: "fastboot-update",
    warnings: [
      "Pexel only. Re-lock the bootloader after installation for the full security model.",
    ],
  }),

  // ---------------- HypedOS Mod ----------------
  build({
    id: "hypedmod-fuxi",
    familyId: "hypedmod",
    deviceId: "fuxi",
    fileName: "HypedOS_Mod_14_fuxi_v3.1.zip",
    version: "v3.1",
    android: "Android 14",
    sizeMB: 2010,
    method: "sideload",
    requiresRecovery: true,
    extracts: sideloadExtracts,
    warnings: ["Disables Widevine L1. Banking apps may complain."],
  }),
  build({
    id: "hypedmod-tapas",
    familyId: "hypedmod",
    deviceId: "tapas",
    fileName: "HypedOS_Mod_14_tapas_v2.8.zip",
    version: "v2.8",
    android: "Android 14",
    sizeMB: 1880,
    method: "sideload",
    requiresRecovery: true,
    extracts: sideloadExtracts,
  }),

  // ---------------- OneU Mod ----------------
  build({
    id: "oneu-dm1q",
    familyId: "oneu",
    deviceId: "dm1q",
    fileName: "OneU_Mod_6.1_dm1q_20260103.tar",
    version: "v6.1",
    android: "Android 14",
    sizeMB: 4870,
    method: "odin",
    warnings: ["Knox fuse trips on first boot. Warranty void."],
  }),
  build({
    id: "oneu-a54x",
    familyId: "oneu",
    deviceId: "a54x",
    fileName: "OneU_Mod_6.1_a54x_20251228.tar",
    version: "v6.1",
    android: "Android 14",
    sizeMB: 4680,
    method: "odin",
    warnings: ["Knox fuse trips on first boot. Warranty void."],
  }),

  // ---------------- Stock: Xiaomew ----------------
  build({
    id: "stock-fuxi-global",
    familyId: "stock",
    deviceId: "fuxi",
    fileName: "fuxi_global_images_V14.0.6.0.TMCMIXM_20251218.tgz",
    version: "V14.0.6.0.TMCMIXM",
    android: "Android 13",
    sizeMB: 6180,
    method: "flash-all",
    needsDataWipe: true,
    region: "Global",
    warnings: ["Wipes data. Do not unplug during the flash-all sequence."],
  }),
  build({
    id: "stock-fuxi-cn",
    familyId: "stock",
    deviceId: "fuxi",
    fileName: "fuxi_images_V14.0.9.0.TKBCNXM_20251201.tgz",
    version: "V14.0.9.0.TKBCNXM",
    android: "Android 13",
    sizeMB: 6020,
    method: "flash-all",
    needsDataWipe: true,
    region: "CN",
    warnings: ["China SKU package. Region lock expected on a Global device."],
  }),
  build({
    id: "stock-fuxi-tw",
    familyId: "stock",
    deviceId: "fuxi",
    fileName: "fuxi_tw_global_images_V14.0.4.0.TMCTWXM_20251102.tgz",
    version: "V14.0.4.0.TMCTWXM",
    android: "Android 13",
    sizeMB: 6110,
    method: "flash-all",
    needsDataWipe: true,
    region: "TW",
    warnings: ["Taiwan SKU package. Region lock expected on a Global device."],
  }),
  build({
    id: "stock-tapas-tw",
    familyId: "stock",
    deviceId: "tapas",
    fileName: "tapas_tw_global_images_V14.0.3.0.TMSTWXM_20251120.tgz",
    version: "V14.0.3.0.TMSTWXM",
    android: "Android 13",
    sizeMB: 4420,
    method: "flash-all",
    needsDataWipe: true,
    region: "TW",
  }),
  build({
    id: "stock-tapas-global",
    familyId: "stock",
    deviceId: "tapas",
    fileName: "tapas_global_images_V14.0.2.0.TMSMIXM_20251018.tgz",
    version: "V14.0.2.0.TMSMIXM",
    android: "Android 13",
    sizeMB: 4400,
    method: "flash-all",
    needsDataWipe: true,
    region: "Global",
    warnings: ["Global SKU package on a Taiwan unit. Expect region lock."],
  }),
  build({
    id: "stock-tapas-cn",
    familyId: "stock",
    deviceId: "tapas",
    fileName: "tapas_images_V14.0.5.0.TMSCNXM_20251125.tgz",
    version: "V14.0.5.0.TMSCNXM",
    android: "Android 13",
    sizeMB: 4310,
    method: "flash-all",
    needsDataWipe: true,
    region: "CN",
    warnings: ["China SKU package. Region lock expected."],
  }),

  // ---------------- Stock: Samsing ----------------
  build({
    id: "stock-dm1q-eea",
    familyId: "stock",
    deviceId: "dm1q",
    fileName: "S911BXXU3AWF1_S911BOXM3AWF1_EEA.tar",
    version: "S911BXXU3AWF1",
    android: "Android 13",
    sizeMB: 7240,
    method: "odin",
    region: "EEA",
  }),
  build({
    id: "stock-dm1q-cn",
    familyId: "stock",
    deviceId: "dm1q",
    fileName: "S9110ZHU3AWF1_S9110OZS3AWF1_CHC.tar",
    version: "S9110ZHU3AWF1",
    android: "Android 13",
    sizeMB: 7180,
    method: "odin",
    region: "CN",
    warnings: ["China model package on an EEA unit: CSC mismatch, modem may not initialise."],
  }),
  build({
    id: "stock-dm1q-tw",
    familyId: "stock",
    deviceId: "dm1q",
    fileName: "S911BXXU3AWF1_S911BOXM3AWF1_TW.tar",
    version: "S911BXXU3AWF1",
    android: "Android 13",
    sizeMB: 7210,
    method: "odin",
    region: "TW",
    warnings: ["Taiwan CSC on an EEA unit: OTA updates will be wrong."],
  }),
  build({
    id: "stock-a54x-eea",
    familyId: "stock",
    deviceId: "a54x",
    fileName: "A546BXXU5BWL1_A546BOXM5BWL1_EEA.tar",
    version: "A546BXXU5BWL1",
    android: "Android 13",
    sizeMB: 6950,
    method: "odin",
    region: "EEA",
  }),
  build({
    id: "stock-a54x-global",
    familyId: "stock",
    deviceId: "a54x",
    fileName: "A546EXXU5BWL1_A546EOXM5BWL1_GLB.tar",
    version: "A546EXXU5BWL1",
    android: "Android 13",
    sizeMB: 6910,
    method: "odin",
    region: "Global",
    warnings: ["Global CSC on an EEA unit: region lock screen on first boot."],
  }),
  build({
    id: "stock-a54x-cn",
    familyId: "stock",
    deviceId: "a54x",
    fileName: "A5460ZHU5BWL1_A5460OZS5BWL1_CHC.tar",
    version: "A5460ZHU5BWL1",
    android: "Android 13",
    sizeMB: 6870,
    method: "odin",
    region: "CN",
    warnings: ["China model package on an EEA unit."],
  }),

  // ---------------- Stock: Goggle ----------------
  build({
    id: "stock-panther-global",
    familyId: "stock",
    deviceId: "panther",
    fileName: "panther-factory-2025121800.zip",
    version: "TQ3A.230805.001",
    android: "Android 14",
    sizeMB: 2410,
    method: "fastboot-update",
    needsDataWipe: true,
    region: "Global",
  }),
  build({
    id: "stock-panther-eea",
    familyId: "stock",
    deviceId: "panther",
    fileName: "panther-factory-eea-2025121800.zip",
    version: "TQ3A.230805.001",
    android: "Android 14",
    sizeMB: 2400,
    method: "fastboot-update",
    needsDataWipe: true,
    region: "EEA",
    warnings: ["EEA image on a Global unit. Carrier settings will not match."],
  }),
  build({
    id: "stock-panther-tw",
    familyId: "stock",
    deviceId: "panther",
    fileName: "panther-factory-tw-2025121500.zip",
    version: "TQ3A.230805.001",
    android: "Android 14",
    sizeMB: 2405,
    method: "fastboot-update",
    needsDataWipe: true,
    region: "TW",
    warnings: ["Taiwan image on a Global unit."],
  }),
];

export const romFileById = (id: string | null | undefined) =>
  romFiles.find((f) => f.id === id) ?? null;

export const buildsForDevice = (deviceId: string) =>
  romFiles.filter((f) => f.deviceId === deviceId);

export const buildsForFamily = (familyId: string) =>
  romFiles.filter((f) => f.familyId === familyId);

export const familiesForBrand = (brand: string) =>
  romFamilies.filter(
    (f) =>
      (f.supports === "all" || f.supports.includes(brand as never)) &&
      f.kind !== "stock",
  );

export const romDisplayName = (file: RomFile) =>
  `${familyName(file.familyId)} · ${file.version}`;
