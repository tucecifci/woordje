# Decisions

Short notes on choices made along the way, and why. Written as they happen,
not reconstructed later.

## Week 1 — Day 1 (setup)

- **Node pinned to 22 via `.nvmrc`.** React Native 0.86 requires Node ≥20.19.4;
  the system default was 20.16.0. Pinning avoids silent breakage in CI vs local.
- **`legacy-peer-deps=true` in the project's `.npmrc`.** Expo Router's web
  tooling (`@radix-ui/react-tabs` → `react-dom@19.2.8`) conflicts with the
  `react@19.2.3` Expo SDK 57 ships. This is an upstream peer-dependency
  mismatch in Expo's own tree, not something to work around per-install.
- **`expo-router/entry` as the app entry, routes under `src/app/`.** Keeps
  `core/`, `features/`, `lib/` alongside routes under `src/`, matching the
  planned folder structure — router auto-detects `src/app` with no extra config.
- **No ORM.** Raw SQL via `expo-sqlite`. See the project plan for the full
  rationale (SQLite over MMKV/AsyncStorage, `words`/`cards` split, etc.) —
  those decisions get repeated here in short form as each part is built.
