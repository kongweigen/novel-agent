/**
 * 数据库连接和初始化
 */
import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 数据库文件路径
const DB_PATH = path.resolve(__dirname, '../../data/db.sqlite');

let db: Database | null = null;

/**
 * 获取数据库实例
 */
export function getDb(): Database {
  if (db) return db;

  // 确保目录存在
  mkdirSync(path.dirname(DB_PATH), { recursive: true });

  db = new Database(DB_PATH);

  // Enable WAL mode for better performance
  db.pragma('journal_mode = WAL');

  return db;
}

/**
 * 保存数据库到文件（better-sqlite3 自动持久化）
 */
export function saveDb(): void {
  // better-sqlite3 自动持久化，无需手动保存
}

/**
 * 关闭数据库连接
 */
export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}

export { Database };
