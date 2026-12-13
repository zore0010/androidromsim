# AGENTS.md

Working rules for anyone — human or agent — changing the Android ROM Flashing Simulator.

## What this project is

A single-page React simulation of Android ROM flashing. The player works a WinSim 11 desktop (~70% width) with a physical phone on the right (~30%): power and volume keys, USB toggle, back cover and test points. Progress is real state, not a slideshow: downloads tick, flashes progress, mistakes brick the device.

The point is accuracy of procedure and consequence. If a step exists because real flashing needs it (drivers, unlock wait, codename match, MD5, data wipe, EDL), keep it. If it only adds busywork, cut it.

## Non-negotiables

1. **English only** in the game: UI, logs, terminal output, forum posts, toasts, notifications, aria labels.
2. **Parody brands only**: Xiaomew, Samsing, Goggle Pexel. Tools are DriverPack Pro, ADBridge, FastBootX, Odon Flasher, MiiUnlock, EDLRescue. Never introduce real trademarks, logos or copied assets.
3. **Never block the player silently.** Every failure must have a visible cause in the log, a toast, or the phone screen, and a recoverable path (unless it is a hard brick, which must say so and point to EDL).
4. **Preserve the layout contract**: desktop panel ~70%, phone panel ~30%; the phone stays usable while desktop windows overlap.
5. **Beauty rules split by surface.** The start screen may use design-system flair (tokens in `src/index.css`, gradients, motion). The Windows desktop and Android screens must look like the real thing: restrained chrome, system font stack, no marketing gradients or decorative illustration.
6. **Offline and account-free.** No network calls, no analytics, no external fonts or images. Everything is generated locally.

## Architecture

```
src/
  data/            static content, no React
    types.ts       shared unions: BrandId, RegionCode, RomKind, Device, RomFile...
    devices.ts     5 devices, brand copy, unlock labels
    roms.ts        ROM families + per-device builds + seeded traps
    tools.ts       DriverPack Pro, ADBridge, FastBootX
    websites.ts    DroidForum threads, ROMVault listings, Stock FirmMirror
  lib/
    util.ts        cn, pseudoMd5, seededRandom, formatters, rankFor
    flashEngine.ts pure risk assessment + log milestones + outcome
    hints.ts       state-driven beginner hint
  store/
    types.ts       PhoneState, WindowState, SimFile, SimState, MissionResult...
    useSimStore.ts the only store; all actions and persistence
  components/
    start/         landing + device/goal selection
    desktop/       WindowFrame, Taskbar, StartMenu, DesktopIcons, ToastHub, HintBar
    windows/       apps and site pages
    phone/         PhonePanel (hardware), PhoneScreen (router), screens/*
    FlashDialog.tsx, MissionComplete.tsx, GameScreen.tsx
  App.tsx          phase switch + 120 ms tick loop
```

### State and time

- One Zustand store (`useSimStore`) persisted under `androidromsim.save.v1`, `version: 1`, with an explicit `partialize` allowlist. If you add persisted state, add it to `partialize`, or resume will silently drop it.
- Simulated clock is `Date.now() + simOffsetMs`. `fastForward` moves `simOffsetMs`; day-based mechanics (168 h wait, quota day) derive from `floor(simNow / 86400000)`. Never call `Date.now()` directly for game logic — use `simNow`.
- `App.tsx` runs a 120 ms interval calling `tickDownloads(Date.now())` and `tickFlash(delta)`. Flash progress uses real elapsed milliseconds, so a background tab does not freeze the bar but also does not teleport it.
- Randomness must be reproducible: use `seededRandom(seed + key)` and `pseudoMd5(seed + key)`. Never `Math.random()` in game logic.

### Flash engine contract

`assessRisks()` returns risks with `severity: "soft" | "hard"`. `startLog()` and `milestones()` build the tool-specific log; `toolLabel()` maps tool ids to display names. The store turns risks into outcomes; the engine stays pure so it is easy to test and extend.

Rules currently enforced:

- custom ROM on a locked bootloader → soft
- package codename ≠ device codename → hard
- `actualMd5 !== listedMd5` → hard
- package region ≠ device region → soft
- custom ROM without formatted data (sideload / fastboot update) → soft
- USB unplugged mid-flash → hard
- hard brick → phone `dead`; after test-point short it enumerates as QDLoader 9008 and EDLRescue can restore it with a matching stock package

When you add a trap, add it to `roms.ts` as seeded data **and** make sure the hint/copy path can reveal it (MD5 check, metadata line, or forum warning). A trap nobody can detect is just a coin flip.

## UI conventions

- Windows are managed in the store: `openApp`, `closeApp`, `focusApp`, `minimizeApp`, `toggleMaximize`, `moveWindow`, `resizeWindow`, `zCounter`. New apps go into `components/windows/`, are registered in `components/desktop/apps.ts`, get a window entry in `makeWindows()` and an id in `AppId`.
- Use the shared primitives in `components/ui.tsx` and the `.btn*`, `.field`, `.panel` classes in `index.css` before writing new CSS.
- Tailwind 4: `@apply` cannot reference a custom component class. The `.btn` variants are applied together (`.btn, .btn-primary, .btn-secondary, .btn-ghost, .btn-danger { ... }`). Keep that pattern.
- Icons come from `lucide-react`; sizes 12–18 px inside windows, no emoji as UI icons.
- Phone hardware interactions must keep hold-vs-tap detection (power long-press = power menu, Vol+ hold in Download Mode = unlock confirmation). Do not replace key behaviour with plain buttons.
- Accessibility: every icon-only control needs an `aria-label`; windows are `role="dialog"` with `aria-label` equal to the window title so the smoke test can find them.

## Hazards and known smells

- `src/store/useSimStore.ts` is large (~1.7k lines). Prefer adding helpers in `lib/` and small actions in the store over growing a single action. Do not restructure it in the middle of a feature.
- `downloadHoldTimer` is a module-level `let` declared at the bottom of the store file. It works because persist hydration is synchronous, but it is a refactor hazard: if the store is split or hydration becomes async, move the timer into state or a ref.
- `tsc -b` writes `*.tsbuildinfo`; they are gitignored. If type output looks stale, delete them.
- The phone and desktop both read the same store. Avoid duplicating derived rules in components — put them in `lib/` and call from both.

## Validate before you say done

```bash
npm run typecheck          # tsc -b --noEmit
npm run build              # tsc -b && vite build
npx vite preview --port 4173 --strictPort &
node smoke.mjs             # Playwright: start run, 7 apps, power, USB, fastboot; fails on console/page errors
```

If a change touches flashing, also walk one happy path and one trap manually:

- fuxi + LineageOS: drivers → unlock → sideload → format data → boot to custom home.
- tapas + crDroid `badtag` build: wrong codename → hard brick → test points → EDLRescue with matching stock.

## Git

- Default branch `main`, remote `https://github.com/zore0010/androidromsim` (private).
- Do not commit `node_modules`, `dist`, `*.tsbuildinfo`, `shot-*.png`, or `.vercel`.
- Commit style: imperative subject, one logical change per commit. Update `STATE.md` when the status genuinely changes, not on every edit.
