import {
  Flame,
  FolderOpen,
  Globe,
  KeyRound,
  LifeBuoy,
  MonitorCog,
  SquareTerminal,
  type LucideIcon,
} from "lucide-react";
import type { AppId } from "../../store/types";

export interface AppMeta {
  id: AppId;
  title: string;
  short: string;
  icon: LucideIcon;
  blurb: string;
}

export const APPS: AppMeta[] = [
  {
    id: "devicemanager",
    title: "Device Manager",
    short: "Devices",
    icon: MonitorCog,
    blurb: "USB devices, drivers, COM ports",
  },
  {
    id: "browser",
    title: "SurfSim Browser",
    short: "SurfSim",
    icon: Globe,
    blurb: "DroidForum · ROMVault · StockFirmMirror",
  },
  {
    id: "files",
    title: "File Explorer",
    short: "Files",
    icon: FolderOpen,
    blurb: "Downloads, hashes and archives",
  },
  {
    id: "terminal",
    title: "Command Terminal",
    short: "Terminal",
    icon: SquareTerminal,
    blurb: "ADBridge and FastBootX",
  },
  {
    id: "odon",
    title: "Odon Flasher",
    short: "Odon",
    icon: Flame,
    blurb: "BL · AP · CP · CSC slots",
  },
  {
    id: "miunlock",
    title: "MiiUnlock",
    short: "MiiUnlock",
    icon: KeyRound,
    blurb: "Xiaomew unlock queue",
  },
  {
    id: "edl",
    title: "EDLRescue",
    short: "EDLRescue",
    icon: LifeBuoy,
    blurb: "Qualcomm 9008 emergency loader",
  },
];

export const appById = (id: AppId) => APPS.find((a) => a.id === id);
