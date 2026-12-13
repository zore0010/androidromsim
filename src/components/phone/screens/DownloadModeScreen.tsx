import { AlertTriangle, Cable, Lock, Unlock } from "lucide-react";
import { deviceById } from "../../../data/devices";
import { useSimStore } from "../../../store/useSimStore";
import { Progress } from "../../ui";

export function DownloadModeScreen() {
  const phone = useSimStore((s) => s.phone);
  const device = deviceById(useSimStore((s) => s.deviceId));
  const holdDownloadUnlock = useSimStore((s) => s.holdDownloadUnlock);

  const hold = (active: boolean) => holdDownloadUnlock(active);

  return (
    <div className="flex h-full flex-col bg-[linear-gradient(180deg,#062033_0%,#041824_45%,#020b12_100%)] px-4 py-4 text-slate-200">
      <div className="flex items-center justify-between font-mono text-[8px] tracking-[0.2em] text-[#7fc8ff] uppercase">
        <span>download mode</span>
        <span>{device?.codename}</span>
      </div>

      <div className="mt-5 flex flex-col items-center text-center">
        <div className="grid h-14 w-14 place-items-center rounded-full border border-[#ffcf66]/40 bg-[#ffcf66]/10">
          <AlertTriangle className="h-7 w-7 text-[#ffcf66]" />
        </div>
        <div className="mt-3 text-[16px] font-semibold tracking-tight text-white">Downloading…</div>
        <div className="mt-1 text-[10px] text-[#9fd2f5]">Do not turn off target!!</div>
        <div className="mt-0.5 text-[8.5px] text-slate-500">A custom OS can cause critical problems.</div>
      </div>

      <div className="mt-4 rounded border border-white/10 bg-black/30 p-2 font-mono text-[8.5px] leading-4 text-slate-400">
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">PRODUCT</span>
          <span>{device?.name}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">CSC</span>
          <span>{device?.region}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">OEM LOCK</span>
          <span className={phone.bootloaderUnlocked ? "text-[#5ef0c0]" : "text-[#ffcf66]"}>
            {phone.bootloaderUnlocked ? "OFF" : "ON"}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-slate-600">USB</span>
          <span>{phone.connected ? "COM5" : "DISCONNECTED"}</span>
        </div>
      </div>

      {!phone.bootloaderUnlocked ? (
        <div className="mt-3 rounded-md border border-[#ffcf66]/25 bg-[#ffcf66]/[0.06] p-2.5">
          <div className="flex items-center gap-1.5 text-[9.5px] font-medium text-[#ffe1a1]">
            <Lock className="h-3 w-3" /> Bootloader is locked
          </div>
          <p className="mt-1 text-[8.5px] leading-4 text-[#c7dff0]">
            Hold Volume Up for three seconds on the warning screen to unlock. Data will be erased.
          </p>
          <button
            type="button"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              hold(true);
            }}
            onPointerUp={() => hold(false)}
            onPointerLeave={() => hold(false)}
            onPointerCancel={() => hold(false)}
            className="mt-2 w-full rounded bg-[#ffcf66] py-1.5 text-[9px] font-semibold text-[#2a1c02] select-none active:bg-[#ffe1a1]"
          >
            Hold Volume Up to unlock
          </button>
          {phone.downloadHoldProgress > 0 ? (
            <div className="mt-2">
              <Progress value={phone.downloadHoldProgress} tone="warn" className="h-1.5" showShimmer={false} />
              <div className="mt-1 text-center font-mono text-[8px] text-[#ffe1a1]">
                {phone.downloadHoldProgress >= 100 ? "Unlocked" : `${phone.downloadHoldProgress}%`}
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="mt-3 flex items-center gap-2 rounded-md border border-[#5ef0c0]/25 bg-[#5ef0c0]/[0.06] px-2.5 py-2 text-[9px] text-[#9ff5dc]">
          <Unlock className="h-3.5 w-3.5" /> Bootloader unlocked. Odon can flash.
        </div>
      )}

      <div className="mt-auto flex items-center justify-center gap-2 border-t border-white/10 pt-2 text-[8px] text-slate-500">
        <Cable className="h-3 w-3" />
        Keep the USB cable connected during the entire flash.
      </div>
    </div>
  );
}
