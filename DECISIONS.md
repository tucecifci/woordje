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

## Week 1 — seed data sourcing

- **The deck ships as embedded JSON; no runtime API call.** Considered fetching
  words from a free API instead. Rejected on three grounds: it would break the
  offline-first claim that is this app's whole architectural position; no single
  free source returns the shape a card needs (Dutch word + English gloss +
  de/het article + A1-level example sentence), so several would have to be
  merged and cleaned anyway; and a portfolio repo outlives free API tiers — a
  dead endpoint two years from now means a reviewer clones the repo and sees an
  empty screen, where a JSON file just works.
- **Word selection and ordering derive from the Leipzig Corpora Collection.**
  Its Dutch frequency data is CC-BY, which is clean for a public repo (unlike
  the shared Anki decks and the `© Bart de Pau` list, both of which were
  rejected on licensing). Frequency decides which ~600 words make the cut and
  in what order — the JSON's order *is* the curriculum, easiest first.
- **Leipzig's example sentences are not used.** They are unfiltered news/web
  text — authentic but far above A1 ("De hond van de burgemeester werd
  aangereden op de A12"). Example sentences are authored for the deck instead.
- **The distinction that matters: build time vs. runtime.** External sources
  shape the deck while it is being produced; the app itself never touches the
  network.

## Week 1 — database layer

- **Migrations are versioned with `PRAGMA user_version`.** The version lives
  inside the database file, so no separate bookkeeping table is needed and it
  survives reinstalls of the JS bundle. Each step is guarded by
  `if (version === N)` and walks forward, so a user on v1 installing v3 runs
  steps 2 and 3 in order without losing data.
- **`PRAGMA foreign_keys = ON` is set on every connection open.** SQLite
  defaults it to OFF, and it is per-connection rather than stored in the file —
  so without this every `ON DELETE CASCADE` in the schema is silently a no-op.
  A deleted word would leave its cards and reviews orphaned, and nothing would
  error. Worth knowing that the pragma has to be re-applied, not just declared.
- **One connection, opened once at the root layout** via `SQLiteProvider`, with
  screens reaching it through `useSQLiteContext()`. Repositories that opened
  their own connections would each need the pragmas re-applied and would
  contend on writes.
