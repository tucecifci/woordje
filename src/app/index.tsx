import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

/**
 * Temporary scaffold screen — proves the migration ran and the schema landed.
 * Replaced by the real Today screen in week 3.
 */
export default function TodayScreen() {
  const db = useSQLiteContext();
  const [tables, setTables] = useState<string[]>([]);
  const [version, setVersion] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const rows = await db.getAllAsync<{ name: string }>(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      );
      setTables(rows.map((r) => r.name));

      const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
      setVersion(row?.user_version ?? 0);
    })();
  }, [db]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Woordje</Text>
      <Text style={styles.label}>schema version</Text>
      <Text style={styles.value}>{version ?? '…'}</Text>
      <Text style={styles.label}>tables</Text>
      {tables.map((name) => (
        <Text key={name} style={styles.value}>
          {name}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: '#6b7280',
    marginTop: 12,
  },
  value: {
    fontSize: 16,
  },
});
