import type { ToolDef } from "./types";

export const toolsCatalog: ToolDef[] = [
  {
    id: "driverpack",
    name: "DriverPack Pro",
    fileName: "DriverPack_Pro_4.2.exe",
    sizeMB: 264,
    version: "4.2.1180",
    description:
      "Universal USB, ADB and fastboot driver bundle. Installs the WinSim composite driver so Android devices stop showing up as Unknown Device.",
    downloads: 482310,
  },
  {
    id: "adbridge",
    name: "ADBridge",
    fileName: "ADBridge_Setup_3.1.exe",
    sizeMB: 38,
    version: "3.1.7",
    description:
      "Command-line ADB client with sideload support. Required for `adbridge devices`, reboots and recovery sideloading.",
    downloads: 214905,
  },
  {
    id: "fastbootx",
    name: "FastBootX",
    fileName: "FastBootX_Setup_2.7.exe",
    sizeMB: 26,
    version: "2.7.4",
    description:
      "Command-line fastboot client with slot handling and unlock helpers. Required for `fastbootx devices`, `flash` and `flash-all`.",
    downloads: 198442,
  },
];

export const toolById = (id: ToolDef["id"]) => toolsCatalog.find((t) => t.id === id)!;
