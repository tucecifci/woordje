/**
 * Single source of truth for the database file name.
 *
 * The app opens the database once, at the root layout, via `SQLiteProvider`.
 * Screens and repositories reach it through `useSQLiteContext()` rather than
 * opening their own connection — one connection keeps `PRAGMA foreign_keys`
 * and WAL mode consistent, and avoids write contention.
 */
export const DATABASE_NAME = 'woordje.db';
