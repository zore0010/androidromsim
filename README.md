# Android ROM Flashing Simulator

A browser game about the part of Android modding nobody streams: drivers, unlock quotas, MD5 checks, and the ten seconds before you press Flash.

You sit at a WinSim 11 desktop with a phone on the bench next to it. Install the tools, unlock the bootloader the way your brand actually makes you unlock it, find the right package for the right codename, and get a custom ROM booting. Every mistake is simulated: soft bricks bootloop, hard bricks go dark and need EDL recovery.

All in-game text, logs, sites and notifications are in English. Brand names are parodies (Xiaomew, Samsing, Goggle Pexel); the procedures are modelled on the real ones.

## Play loop

1. **Pick a device and a goal** on the start screen: flash a custom ROM, restore stock firmware, or go for a full recovery run.
2. **Install DriverPack Pro** so Device Manager stops showing "Unknown device".
3. **Connect the phone** with the USB toggle and turn it on with the power key.
4. **Follow the brand's unlock path**:
   - Xiaomew: 168-hour account wait, daily community quota, then `fastbootx flashing unlock`.
   - Samsing: Download Mode (Vol+ held while plugging in), then the Vol+ long-press confirmation.
   - Goggle: instant `fastbootx flashing unlock` with an on-device confirmation.
5. **Download the right package** from ROMVault or Stock FirmMirror, verify the MD5 in File Explorer or with `checksum`, and flash with the tool that matches the package type: ADBridge sideload after formatting data for Xiaomew custom ROMs, FastBootX for Pexel and Xiaomew stock, Odon Flasher for Samsing tar packages.
6. **Recover from your mistakes.** Soft brick: boot to recovery or reflash. Hard brick: open the back cover, short the test points, get QDLoader 9008, and run EDLRescue with a matching stock package.

Mission Complete scores the run (S / A / B / C) from soft bricks, hard bricks and whether the goal was met, then stores the result in career stats.

## Devices

| Device | Codename | Brand | Region | Difficulty |
| --- | --- | --- | --- | --- |
| Xiaomew 13 Pro | `fuxi` | Xiaomew | Global | 4 |
| Xiaomew Note 12 | `tapas` | Xiaomew | TW | 3 |
| Samsing Galax S23 | `dm1q` | Samsing | EEA | 3 |
| Samsing A54 5G | `a54x` | Samsing | EEA | 2 |
| Pexel 7 | `panther` | Goggle | Global | 1 |

## Packages and traps

- LineageOS, GrapheneOS, crDroid, Evolution X and HypedOS Mod builds, plus stock CN / TW / Global / EEA firmware.
- Packages carry a codename and often a region. The wrong codename is a hard brick; the wrong region is a region-lock bootloop.
- Some builds are seeded with a corrupt payload: the published MD5 and the downloaded bytes differ. Checking is optional, and skipping it is expensive.
- Unplugging the cable mid-flash is a hard brick.
- Flashing a custom ROM on a locked bootloader, or skipping the data format, is a soft brick.

## Run it

```bash
npm install
npm run dev        # Vite dev server
npm run build      # type check + production build
npm run preview    # serve dist/
```

`npm run typecheck` runs `tsc -b` without emitting.

## Where things are

- `src/data/`: devices, ROM families and builds, tool catalogue, forum/ROM/firmware site content.
- `src/lib/flashEngine.ts`: risk assessment, log timelines, brick outcomes. Pure functions, no store access.
- `src/lib/hints.ts`: the Beginner Hint bar, driven entirely from current state.
- `src/store/useSimStore.ts`: every action and the persisted session/career state.
- `src/components/start/`: landing page and device/goal selection.
- `src/components/desktop/`: window chrome, taskbar, start menu, toasts, hint bar, desktop icons.
- `src/components/windows/`: Device Manager, File Explorer, Terminal, Browser (+ DroidForum, ROMVault, Stock FirmMirror), Installer, Odon, MiiUnlock, EDLRescue.
- `src/components/phone/`: the physical phone shell, key handling, USB/back-cover controls and every screen state (Android, bootloader, download mode, recovery, bootloop, dead, EDL, custom ROM home).
- `src/components/FlashDialog.tsx`, `MissionComplete.tsx`: flash progress and end-of-run scoring.

## Smoke test

`smoke.mjs` drives the built app with Playwright: it starts a run, opens and closes all seven apps, powers the phone on, attaches USB, enters fastboot, and fails on any console or page error.

```bash
npx playwright install chromium   # once
npm run build
npx vite preview --port 4173 --strictPort
node smoke.mjs                    # in a second shell
```

Screenshots are written to the repo root during the run and are gitignored.

## Deployment

Planned target is Vercel. The build is a static Vite bundle with no server dependency, so `vercel --prod` on the repo root is enough. `AGENTS.md` and `STATE.md` describe the working rules and current project status.
