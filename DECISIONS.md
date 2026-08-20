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

## Week 1 — plan revision (v2)

- **Language pair is English ↔ Dutch, not Turkish ↔ Dutch.** Matches the
  README/repo/CV language and most available source material (learndutch.org
  etc. is English-first). `words.en` replaces `words.tr`.
- **Added a matching-game practice screen.** 6 EN + 6 NL words, tap-to-match.
  Deliberately writes nothing to `reviews` — matching measures *recognition*,
  the flip card measures *recall*, and mixing the two signals would corrupt
  the SRS scheduling. The screen says so explicitly.
- **Added `words.emoji` (nullable).** Cheap visual anchor for concrete nouns;
  abstract words (`belangrijk`) just leave it null and the card centers the text.
- **No separate stats tab.** Streak + total live as two numbers on the Today
  screen; a dedicated tab was cut for scope.
- **No word-edit screen.** Add and delete only; editing was cut for scope
  (the add form already demonstrates the CRUD/validation story).
- **Timeline corrected: 6 weeks × 6h/week (36h), not 4 weeks × 40h.** The
  original hour budget mistakenly counted the unrelated daily "derinlik
  konusu" hour. Real capacity is Mon–Thu 20:00–21:00 + Sat 2h = 6h/week.
