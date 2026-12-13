import { useSimStore } from "../../store/useSimStore";
import { AndroidScreen } from "./screens/AndroidScreen";
import { BootloaderScreen } from "./screens/BootloaderScreen";
import { BootloopScreen } from "./screens/BootloopScreen";
import { DeadScreen } from "./screens/DeadScreen";
import { DownloadModeScreen } from "./screens/DownloadModeScreen";
import { EdlScreen } from "./screens/EdlScreen";
import { RecoveryScreen } from "./screens/RecoveryScreen";

function ChargingScreen() {
  const connected = useSimStore((s) => s.phone.connected);
  return (
    <div className="flex h-full flex-col items-center justify-center bg-black">
      <div className="text-[28px] font-light text-white/90">63<span className="text-[12px]">%</span></div>
      <div className="mt-1 text-[7px] tracking-wider text-slate-500 uppercase">{connected ? "charging" : "battery 63%"}</div>
      <div className="mt-4 h-1 w-16 overflow-hidden rounded-full bg-white/10">
        <div className="h-full w-[63%] rounded-full bg-emerald-400" />
      </div>
      <div className="mt-6 text-[6.5px] text-slate-600">Press Power to start</div>
    </div>
  );
}

export function PhoneScreen() {
  const boot = useSimStore((s) => s.phone.boot);
  const screenOn = useSimStore((s) => s.phone.screenOn);

  if (boot === "off") return <ChargingScreen />;
  if (!screenOn && boot !== "dead" && boot !== "edl") {
    return <div className="h-full w-full bg-black" aria-label="Screen off" />;
  }

  switch (boot) {
    case "os":
    case "custom":
      return <AndroidScreen />;
    case "bootloader":
      return <BootloaderScreen />;
    case "download":
      return <DownloadModeScreen />;
    case "recovery":
      return <RecoveryScreen />;
    case "bootloop":
      return <BootloopScreen />;
    case "dead":
      return <DeadScreen />;
    case "edl":
      return <EdlScreen />;
    default:
      return <ChargingScreen />;
  }
}
