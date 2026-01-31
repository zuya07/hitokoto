import * as SQLite from 'expo-sqlite';
import { Memo } from '@/types';

const DATABASE_NAME = 'hitokoto.db';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync(DATABASE_NAME);
  await initDatabase(db);
  return db;
}

async function initDatabase(database: SQLite.SQLiteDatabase): Promise<void> {
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS memos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT UNIQUE NOT NULL,
      content TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_memos_date ON memos(date);
  `);
}

export async function getMemoByDate(date: string): Promise<Memo | null> {
  const database = await getDatabase();
  const result = await database.getFirstAsync<Memo>(
    'SELECT * FROM memos WHERE date = ?',
    [date]
  );
  return result || null;
}

export async function saveMemo(date: string, content: string): Promise<Memo> {
  const database = await getDatabase();
  const now = new Date().toISOString();

  const existing = await getMemoByDate(date);

  if (existing) {
    await database.runAsync(
      'UPDATE memos SET content = ?, updatedAt = ? WHERE date = ?',
      [content, now, date]
    );
    return { ...existing, content, updatedAt: now };
  } else {
    const result = await database.runAsync(
      'INSERT INTO memos (date, content, createdAt, updatedAt) VALUES (?, ?, ?, ?)',
      [date, content, now, now]
    );
    return {
      id: result.lastInsertRowId,
      date,
      content,
      createdAt: now,
      updatedAt: now,
    };
  }
}

export async function deleteMemo(date: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM memos WHERE date = ?', [date]);
}

export async function getMemosByMonth(year: number, month: number): Promise<Memo[]> {
  const database = await getDatabase();
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const endDate = `${year}-${String(month).padStart(2, '0')}-31`;

  const results = await database.getAllAsync<Memo>(
    'SELECT * FROM memos WHERE date >= ? AND date <= ? ORDER BY date',
    [startDate, endDate]
  );
  return results;
}

export async function getDatesWithMemos(year: number, month: number): Promise<Set<string>> {
  const memos = await getMemosByMonth(year, month);
  return new Set(memos.map(m => m.date));
}
