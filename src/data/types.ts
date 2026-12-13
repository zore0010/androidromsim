export type BrandId = "xiaomew" | "samsing" | "goggle";
export type RegionCode = "Global" | "CN" | "TW" | "EEA";
export type FlashMethod = "odin" | "fastboot-update" | "sideload" | "flash-all";
export type RomKind = "foss" | "modded" | "stock";

export interface Device {
  id: string;
  brand: BrandId;
  brandName: string;
  name: string;
  codename: string;
  chipset: string;
  vendor: "Qualcomm" | "Exynos" | "Google Tensor";
  ram: string;
  storage: string;
  display: string;
  battery: string;
  year: number;
  shipAndroid: string;
  oemSkin: string;
  region: RegionCode;
  difficulty: 1 | 2 | 3 | 4 | 5;
  accent: string;
  blurb: string;
  stockBuild: string;
}

export interface RomFamily {
  id: string;
  name: string;
  kind: RomKind;
  android: string;
  accent: string;
  supports: BrandId[] | "all";
  tagline: string;
  description: string;
  home: {
    wallpaper: string;
    accent: string;
    label: string;
  };
}

export interface RomExtract {
  name: string;
  sizeMB: number;
}

export interface RomFile {
  id: string;
  familyId: string;
  deviceId: string;
  fileName: string;
  version: string;
  android: string;
  region?: RegionCode;
  sizeMB: number;
  method: FlashMethod;
  needsDataWipe: boolean;
  requiresRecovery?: boolean;
  internalCodename: string;
  corrupt?: boolean;
  extracts?: RomExtract[];
  warnings: string[];
  /** Simulated official checksum shown on the website. */
  listedMd5: string;
  /** Checksum of the downloaded bytes. Differs when the mirror is corrupt. */
  actualMd5: string;
}

export interface ToolDef {
  id: "driverpack" | "adbridge" | "fastbootx";
  name: string;
  fileName: string;
  sizeMB: number;
  version: string;
  description: string;
  downloads: number;
}

export interface GuideSection {
  heading?: string;
  paragraphs?: string[];
  list?: string[];
  warning?: string;
  code?: string[];
}

export interface ForumThread {
  id: string;
  title: string;
  author: string;
  replies: number;
  views: number;
  tag: "Guide" | "PSA" | "Tool" | "Discussion";
  pinned?: boolean;
  updated: string;
  summary: string;
  sections: GuideSection[];
  tools?: ToolDef["id"][];
}
