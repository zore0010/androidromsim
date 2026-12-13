# STATE.md

Snapshot of where the project actually is. Update when status changes, not per commit.

Last updated: 2026-12-13 (late night handoff).

## Status

Playable end to end. A run can go from device selection through drivers, unlock, download, MD5 verification, flash, brick, EDL rescue and Mission Complete. Build is green, smoke test is green. Not yet deployed to Vercel.

## Verified working

- `npx tsc -b` clean, `npm run build` clean (only Vite's chunk-size warning; bundle ~526 kB JS, ~86 kB CSS).
- `smoke.mjs` against `vite preview`: start screen renders, session starts, all seven apps open and close, phone powers on, USB attaches, fastboot combo reached, zero console/page errors.
- Screenshots reviewed for start, desktop, Device Manager, browser, file explorer, terminal, Odon, MiiUnlock, EDLRescue, phone on, USB attached, fastboot screen.
- Persistence survives reload and restores a run in progress (`androidromsim.save.v1`).
- All flows implemented:
  - drivers: Unknown device → DriverPack Pro install → composite driver
  - Xiaomew: 168 h countdown, daily quota, fast-forward, on-device unlock confirmation
  - Samsing: Download Mode via Vol+ hold, long-press unlock confirmation
  - Goggle: instant fastboot unlock with on-device confirm
  - package hunting across DroidForum, ROMVault, Stock FirmMirror; MD5 verify in File Explorer and `checksum`
  - sideload / fastboot update / flash-all / Odon tar paths
  - soft brick bootloop, hard brick dead screen, test-point short, QDLoader 9008, EDLRescue restore
  - custom-ROM home screen, mission scoring (S/A/B/C), career stats, play again

## Not done / rough edges

- **Deploy**: no Vercel project yet. Static build, so `vercel --prod` from the repo root should be enough once authenticated.
- **Balance pass**: trap frequency and brick cost are set but not tuned against a full playthrough of each of the five devices.
- **Tests**: no unit tests for `flashEngine` or scoring. The smoke test covers mounting and navigation only.
- **Responsive**: designed for a desktop viewport (~1440×900 and up). Narrow windows and touch are untested; the 70/30 split will need a fallback.
- **Copy**: forum threads and ROM descriptions are written but not proofread for consistency of tone.
- **Samsing nuance**: Knox fuse is described in copy but has no separate state/penalty yet.
- **Hints**: six-step hint chain covers the main path; brick-specific hints are thinner than the happy path.
- **`downloadHoldTimer`** is a module-level variable in the store file; works, but flagged in `AGENTS.md` as a refactor hazard.
- Local-only artifacts: `shot-*.png` and `*.tsbuildinfo` (gitignored). `smoke.mjs` is committed and needs `playwright` plus a one-time `npx playwright install chromium`.

## Next steps, in order

1. Deploy to Vercel production and check the deployed URL in a fresh browser profile (localStorage empty → start screen).
2. Play one full run per device; log every dead end, unclear hint and unfair brick. Fix copy and gating first, balance second.
3. Add unit tests for `assessRisks`, `milestones` outcome mapping and `rankFor` thresholds.
4. Decide mobile behaviour: either a minimum-width notice or a stacked layout with the phone below the desktop.
5. Add the Knox penalty if it earns its complexity; otherwise remove the promise from the copy.
6. Proofread all in-game copy in one pass, including DroidForum threads and Mission Complete text.

## Resume checklist

```bash
cd C:\Users\HoangNam\androidromsim
npm install            # only if node_modules is missing
npm run dev            # or: npm run build && npm run preview
```

- Saved run key: `androidromsim.save.v1`. To force the start screen, clear localStorage for the site.
- Private repo: `https://github.com/zore0010/androidromsim`, branch `main`.
- Read `AGENTS.md` before restructuring; the state, time and trap rules there are load-bearing.
