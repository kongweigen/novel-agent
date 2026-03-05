/**
 * 数据库表结构迁移
 */
import { getDb, saveDb, Database } from './index.js';

/**
 * 初始化数据库表
 */
export function initMigrations(): void {
  const db = getDb();

  // Provider 配置表
  db.exec(`
    CREATE TABLE IF NOT EXISTS providers (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      name TEXT NOT NULL,
      api_key TEXT NOT NULL,
      base_url TEXT,
      default_model TEXT,
      is_default INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // Workflow 定义表
  db.exec(`
    CREATE TABLE IF NOT EXISTS workflows (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      nodes TEXT NOT NULL,
      edges TEXT NOT NULL,
      variables TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // Agent 定义表
  db.exec(`
    CREATE TABLE IF NOT EXISTS agents (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      workflow_id TEXT,
      provider_id TEXT,
      is_preset INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (workflow_id) REFERENCES workflows(id),
      FOREIGN KEY (provider_id) REFERENCES providers(id)
    )
  `);

  // Workflow 执行历史表
  db.exec(`
    CREATE TABLE IF NOT EXISTS executions (
      id TEXT PRIMARY KEY,
      workflow_id TEXT,
      status TEXT NOT NULL,
      input TEXT NOT NULL,
      result TEXT,
      error TEXT,
      started_at INTEGER NOT NULL,
      completed_at INTEGER,
      logs TEXT,
      FOREIGN KEY (workflow_id) REFERENCES workflows(id)
    )
  `);

  // 剧本表
  db.exec(`
    CREATE TABLE IF NOT EXISTS dramas (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      description TEXT,
      status TEXT DEFAULT 'draft',
      metadata TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    )
  `);

  // 角色表
  db.exec(`
    CREATE TABLE IF NOT EXISTS characters (
      id TEXT PRIMARY KEY,
      drama_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      avatar TEXT,
      attributes TEXT,
      metadata TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (drama_id) REFERENCES dramas(id) ON DELETE CASCADE
    )
  `);

  // 场景表
  db.exec(`
    CREATE TABLE IF NOT EXISTS scenes (
      id TEXT PRIMARY KEY,
      drama_id TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      location TEXT,
      time_of_day TEXT,
      metadata TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (drama_id) REFERENCES dramas(id) ON DELETE CASCADE
    )
  `);

  // 章节表
  db.exec(`
    CREATE TABLE IF NOT EXISTS chapters (
      id TEXT PRIMARY KEY,
      drama_id TEXT NOT NULL,
      chapter_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT,
      summary TEXT,
      metadata TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (drama_id) REFERENCES dramas(id) ON DELETE CASCADE
    )
  `);

  // 分镜表
  db.exec(`
    CREATE TABLE IF NOT EXISTS storyboards (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL,
      shot_number INTEGER NOT NULL,
      scene_id TEXT,
      character_ids TEXT,
      description TEXT,
      visual_prompt TEXT,
      camera_angle TEXT,
      camera_movement TEXT,
      lighting TEXT,
      special_effects TEXT,
      duration INTEGER,
      dialogue TEXT,
      image_url TEXT,
      video_url TEXT,
      status TEXT DEFAULT 'pending',
      metadata TEXT,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE CASCADE,
      FOREIGN KEY (scene_id) REFERENCES scenes(id) ON DELETE SET NULL
    )
  `);

  // 保存到文件
  saveDb();

  console.log('✅ Database migrations completed');
}
