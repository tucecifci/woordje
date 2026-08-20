import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * Bump this whenever a migration step is added below.
 *
 * The number is stored inside the database file itself (`PRAGMA user_version`),
 * so an already-installed app knows which steps it has run. A user on v1 who
 * installs v3 runs steps 2 and 3 in order and keeps their data.
 */
export const DATABASE_VERSION = 1;

/**
 * Step 1 — initial schema.
 *
 * `words` and `cards` are separate on purpose: one word can have several cards
 * (en→nl, nl→en, listening). v1 only uses `en_nl`, but the split means adding a
 * second direction later is a row insert, not a table migration.
 *
 * `due_date` is a day string ('YYYY-MM-DD'), not a timestamp. "Which cards are
 * due today" is a question about days, not moments — and string comparison on
 * this format sorts correctly in SQLite, indexes fine, and sidesteps timezones.
 *
 * `reviews` is an append-only event log. Streaks and accuracy are derived from
 * it; keeping counters on `cards` instead would throw the history away.
 */
const MIGRATION_001_INIT = `
CREATE TABLE words (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  nl          TEXT    NOT NULL,                    -- 'hond'
  en          TEXT    NOT NULL,                    -- 'dog'
  article     TEXT,                                -- 'de' | 'het' | NULL
  emoji       TEXT,                                -- '🐕' | NULL for abstract words
  example_nl  TEXT,
  example_en  TEXT,
  tags        TEXT,                                -- 'animals,pets' — comma-joined
  source      TEXT    NOT NULL DEFAULT 'seed',     -- 'seed' | 'user'
  created_at  TEXT    NOT NULL
);

CREATE TABLE cards (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  word_id          INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE,
  direction        TEXT    NOT NULL DEFAULT 'en_nl',   -- v2: 'nl_en'
  repetitions      INTEGER NOT NULL DEFAULT 0,
  ease_factor      REAL    NOT NULL DEFAULT 2.5,
  interval_days    INTEGER NOT NULL DEFAULT 0,
  due_date         TEXT    NOT NULL,                   -- 'YYYY-MM-DD'
  last_reviewed_at TEXT,
  is_learning      INTEGER NOT NULL DEFAULT 1,
  UNIQUE(word_id, direction)
);

CREATE INDEX idx_cards_due ON cards(due_date);

CREATE TABLE reviews (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  card_id         INTEGER NOT NULL REFERENCES cards(id) ON DELETE CASCADE,
  grade           TEXT    NOT NULL,                    -- again|hard|good|easy
  reviewed_at     TEXT    NOT NULL,                    -- ISO timestamp
  interval_before INTEGER NOT NULL,
  interval_after  INTEGER NOT NULL
);

CREATE INDEX idx_reviews_at ON reviews(reviewed_at);
`;

export async function migrateDbIfNeeded(db: SQLiteDatabase): Promise<void> {
  // `foreign_keys` is per-connection and defaults to OFF, so it has to be set
  // on every open — without it every ON DELETE CASCADE above silently does
  // nothing. `journal_mode = wal` is persisted in the file, but setting it
  // again is harmless and keeps the intent visible in one place.
  await db.execAsync(`
    PRAGMA journal_mode = 'wal';
    PRAGMA foreign_keys = ON;
  `);

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  if (version >= DATABASE_VERSION) return;

  if (version === 0) {
    await db.execAsync(MIGRATION_001_INIT);
    version = 1;
  }

  // Future steps go here, each guarded by `if (version === N)` and ending in
  // `version = N + 1`, so any starting point walks forward to the latest.

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
