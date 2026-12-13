import { useEffect } from "react";
import { GameScreen } from "./components/GameScreen";
import { StartScreen } from "./components/start/StartScreen";
import { useSimStore } from "./store/useSimStore";

export default function App() {
  const phase = useSimStore((s) => s.phase);
  const deviceId = useSimStore((s) => s.deviceId);

  useEffect(() => {
    if (phase !== "play") return;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      const state = useSimStore.getState();
      state.tickDownloads(Date.now());
      state.tickFlash(delta);
    }, 120);
    return () => window.clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "play" && !deviceId) {
      useSimStore.getState().backToSelect();
    }
  }, [phase, deviceId]);

  return phase === "play" ? <GameScreen /> : <StartScreen />;
}
