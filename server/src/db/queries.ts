/**
 * 数据库 CRUD 操作封装
 */
import { getDb, saveDb } from './index.js';
import { v4 as uuidv4 } from 'uuid';

// ========== Provider 操作 ==========

export interface DbProvider {
  id: string;
  type: string;
  name: string;
  api_key: string;
  base_url: string | null;
  default_model: string | null;
  is_default: number;
  created_at: number;
  updated_at: number;
}

export interface CreateProviderInput {
  type: string;
  name: string;
  apiKey: string;
  baseUrl?: string;
  defaultModel?: string;
  isDefault?: boolean;
}

export function createProvider(input: CreateProviderInput): DbProvider {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO providers (id, type, name, api_key, base_url, default_model, is_default, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.type,
    input.name,
    input.apiKey,
    input.baseUrl || null,
    input.defaultModel || null,
    input.isDefault ? 1 : 0,
    now,
    now
  );

  saveDb();

  return {
    id,
    type: input.type,
    name: input.name,
    api_key: input.apiKey,
    base_url: input.baseUrl || null,
    default_model: input.defaultModel || null,
    is_default: input.isDefault ? 1 : 0,
    created_at: now,
    updated_at: now,
  };
}

export function getProviders(): DbProvider[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM providers ORDER BY created_at DESC').all() as DbProvider[];
  return rows || [];
}

export function getProviderById(id: string): DbProvider | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM providers WHERE id = ?').get(id) as DbProvider | undefined;
  return row || null;
}

export function getDefaultProvider(): DbProvider | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM providers WHERE is_default = 1').get() as DbProvider | undefined;
  return row || null;
}

export function updateProvider(
  id: string,
  input: Partial<CreateProviderInput>
): DbProvider | null {
  const db = getDb();
  const existing = getProviderById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.apiKey !== undefined) {
    updates.push('api_key = ?');
    values.push(input.apiKey);
  }
  if (input.baseUrl !== undefined) {
    updates.push('base_url = ?');
    values.push(input.baseUrl || null);
  }
  if (input.defaultModel !== undefined) {
    updates.push('default_model = ?');
    values.push(input.defaultModel || null);
  }
  if (input.isDefault !== undefined) {
    updates.push('is_default = ?');
    values.push(input.isDefault ? 1 : 0);
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE providers SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  saveDb();

  return getProviderById(id);
}

export function deleteProvider(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM providers WHERE id = ?').run(id);
  saveDb();
  return true;
}

// ========== Workflow 操作 ==========

export interface DbWorkflow {
  id: string;
  name: string;
  description: string | null;
  nodes: string;
  edges: string;
  variables: string | null;
  created_at: number;
  updated_at: number;
}

export interface CreateWorkflowInput {
  name: string;
  description?: string;
  nodes: any[];
  edges: any[];
  variables?: Record<string, any>;
}

export function createWorkflow(input: CreateWorkflowInput): DbWorkflow {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO workflows (id, name, description, nodes, edges, variables, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.name,
    input.description || null,
    JSON.stringify(input.nodes),
    JSON.stringify(input.edges),
    input.variables ? JSON.stringify(input.variables) : null,
    now,
    now
  );

  saveDb();

  return {
    id,
    name: input.name,
    description: input.description || null,
    nodes: JSON.stringify(input.nodes),
    edges: JSON.stringify(input.edges),
    variables: input.variables ? JSON.stringify(input.variables) : null,
    created_at: now,
    updated_at: now,
  };
}

export function getWorkflows(): DbWorkflow[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM workflows ORDER BY updated_at DESC').all() as DbWorkflow[];
  return rows || [];
}

export function getWorkflowById(id: string): DbWorkflow | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM workflows WHERE id = ?').get(id) as DbWorkflow | undefined;
  return row || null;
}

export function updateWorkflow(
  id: string,
  input: Partial<CreateWorkflowInput>
): DbWorkflow | null {
  const db = getDb();
  const existing = getWorkflowById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.description !== undefined) {
    updates.push('description = ?');
    values.push(input.description || null);
  }
  if (input.nodes !== undefined) {
    updates.push('nodes = ?');
    values.push(JSON.stringify(input.nodes));
  }
  if (input.edges !== undefined) {
    updates.push('edges = ?');
    values.push(JSON.stringify(input.edges));
  }
  if (input.variables !== undefined) {
    updates.push('variables = ?');
    values.push(JSON.stringify(input.variables));
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE workflows SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  saveDb();

  return getWorkflowById(id);
}

export function deleteWorkflow(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM workflows WHERE id = ?').run(id);
  saveDb();
  return true;
}

// ========== Agent 操作 ==========

export interface DbAgent {
  id: string;
  name: string;
  description: string | null;
  workflow_id: string | null;
  provider_id: string | null;
  is_preset: number;
  created_at: number;
  updated_at: number;
}

export interface CreateAgentInput {
  name: string;
  description?: string;
  workflowId?: string;
  providerId?: string;
  isPreset?: boolean;
}

export function createAgent(input: CreateAgentInput): DbAgent {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO agents (id, name, description, workflow_id, provider_id, is_preset, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.name,
    input.description || null,
    input.workflowId || null,
    input.providerId || null,
    input.isPreset ? 1 : 0,
    now,
    now
  );

  saveDb();

  return {
    id,
    name: input.name,
    description: input.description || null,
    workflow_id: input.workflowId || null,
    provider_id: input.providerId || null,
    is_preset: input.isPreset ? 1 : 0,
    created_at: now,
    updated_at: now,
  };
}

export function getAgents(): DbAgent[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM agents ORDER BY updated_at DESC').all() as DbAgent[];
  return rows || [];
}

export function getAgentById(id: string): DbAgent | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM agents WHERE id = ?').get(id) as DbAgent | undefined;
  return row || null;
}

export function updateAgent(
  id: string,
  input: Partial<CreateAgentInput>
): DbAgent | null {
  const db = getDb();
  const existing = getAgentById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.description !== undefined) {
    updates.push('description = ?');
    values.push(input.description || null);
  }
  if (input.workflowId !== undefined) {
    updates.push('workflow_id = ?');
    values.push(input.workflowId || null);
  }
  if (input.providerId !== undefined) {
    updates.push('provider_id = ?');
    values.push(input.providerId || null);
  }
  if (input.isPreset !== undefined) {
    updates.push('is_preset = ?');
    values.push(input.isPreset ? 1 : 0);
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE agents SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  saveDb();

  return getAgentById(id);
}

export function deleteAgent(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM agents WHERE id = ?').run(id);
  saveDb();
  return true;
}

// ========== Execution 操作 ==========

export interface DbExecution {
  id: string;
  workflow_id: string | null;
  status: string;
  input: string;
  result: string | null;
  error: string | null;
  started_at: number;
  completed_at: number | null;
  logs: string | null;
}

export interface CreateExecutionInput {
  workflowId?: string;
  input: Record<string, any>;
  status?: string;
}

export function createExecution(input: CreateExecutionInput): DbExecution {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO executions (id, workflow_id, status, input, started_at)
     VALUES (?, ?, ?, ?, ?)`
  ).run(
    id,
    input.workflowId || null,
    input.status || 'pending',
    JSON.stringify(input.input),
    now
  );

  saveDb();

  return {
    id,
    workflow_id: input.workflowId || null,
    status: input.status || 'pending',
    input: JSON.stringify(input.input),
    result: null,
    error: null,
    started_at: now,
    completed_at: null,
    logs: null,
  };
}

export function updateExecution(
  id: string,
  input: {
    status?: string;
    result?: any;
    error?: string;
    logs?: any[];
  }
): DbExecution | null {
  const db = getDb();
  const existing = getExecutionById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.status !== undefined) {
    updates.push('status = ?');
    values.push(input.status);
  }
  if (input.result !== undefined) {
    updates.push('result = ?');
    values.push(JSON.stringify(input.result));
  }
  if (input.error !== undefined) {
    updates.push('error = ?');
    values.push(input.error);
  }
  if (input.logs !== undefined) {
    updates.push('logs = ?');
    values.push(JSON.stringify(input.logs));
  }

  if (input.status === 'completed' || input.status === 'failed') {
    updates.push('completed_at = ?');
    values.push(now);
  }

  values.push(id);

  if (updates.length > 0) {
    db.prepare(`UPDATE executions SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    saveDb();
  }

  return getExecutionById(id);
}

export function getExecutions(limit = 50): DbExecution[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM executions ORDER BY started_at DESC LIMIT ?').all(limit) as DbExecution[];
  return rows || [];
}

export function getExecutionById(id: string): DbExecution | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM executions WHERE id = ?').get(id) as DbExecution | undefined;
  return row || null;
}

// ========== Drama 操作 ==========

export interface DbDrama {
  id: string;
  title: string;
  content: string;
  description: string | null;
  status: string;
  metadata: string | null;
  created_at: number;
  updated_at: number;
}

export interface CreateDramaInput {
  title: string;
  content: string;
  description?: string;
  status?: string;
  metadata?: Record<string, any>;
}

export function createDrama(input: CreateDramaInput): DbDrama {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO dramas (id, title, content, description, status, metadata, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.title,
    input.content,
    input.description || null,
    input.status || 'draft',
    input.metadata ? JSON.stringify(input.metadata) : null,
    now,
    now
  );

  saveDb();

  return {
    id,
    title: input.title,
    content: input.content,
    description: input.description || null,
    status: input.status || 'draft',
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    created_at: now,
    updated_at: now,
  };
}

export function getDramas(): DbDrama[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM dramas ORDER BY updated_at DESC').all() as DbDrama[];
  return rows || [];
}

export function getDramaById(id: string): DbDrama | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM dramas WHERE id = ?').get(id) as DbDrama | undefined;
  return row || null;
}

export function updateDrama(id: string, input: Partial<CreateDramaInput>): DbDrama | null {
  const db = getDb();
  const existing = getDramaById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.title !== undefined) {
    updates.push('title = ?');
    values.push(input.title);
  }
  if (input.content !== undefined) {
    updates.push('content = ?');
    values.push(input.content);
  }
  if (input.description !== undefined) {
    updates.push('description = ?');
    values.push(input.description || null);
  }
  if (input.status !== undefined) {
    updates.push('status = ?');
    values.push(input.status);
  }
  if (input.metadata !== undefined) {
    updates.push('metadata = ?');
    values.push(input.metadata ? JSON.stringify(input.metadata) : null);
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE dramas SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  saveDb();

  return getDramaById(id);
}

export function deleteDrama(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM dramas WHERE id = ?').run(id);
  saveDb();
  return true;
}

// ========== Character 操作 ==========

export interface DbCharacter {
  id: string;
  drama_id: string;
  name: string;
  description: string | null;
  avatar: string | null;
  attributes: string | null;
  metadata: string | null;
  created_at: number;
  updated_at: number;
}

export interface CreateCharacterInput {
  dramaId: string;
  name: string;
  description?: string;
  avatar?: string;
  attributes?: Record<string, any>;
  metadata?: Record<string, any>;
}

export function createCharacter(input: CreateCharacterInput): DbCharacter {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO characters (id, drama_id, name, description, avatar, attributes, metadata, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.dramaId,
    input.name,
    input.description || null,
    input.avatar || null,
    input.attributes ? JSON.stringify(input.attributes) : null,
    input.metadata ? JSON.stringify(input.metadata) : null,
    now,
    now
  );

  saveDb();

  return {
    id,
    drama_id: input.dramaId,
    name: input.name,
    description: input.description || null,
    avatar: input.avatar || null,
    attributes: input.attributes ? JSON.stringify(input.attributes) : null,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    created_at: now,
    updated_at: now,
  };
}

export function getCharactersByDramaId(dramaId: string): DbCharacter[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM characters WHERE drama_id = ? ORDER BY created_at DESC').all(dramaId) as DbCharacter[];
  return rows || [];
}

export function getCharacterById(id: string): DbCharacter | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM characters WHERE id = ?').get(id) as DbCharacter | undefined;
  return row || null;
}

export function updateCharacter(id: string, input: Partial<CreateCharacterInput>): DbCharacter | null {
  const db = getDb();
  const existing = getCharacterById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.description !== undefined) {
    updates.push('description = ?');
    values.push(input.description || null);
  }
  if (input.avatar !== undefined) {
    updates.push('avatar = ?');
    values.push(input.avatar || null);
  }
  if (input.attributes !== undefined) {
    updates.push('attributes = ?');
    values.push(input.attributes ? JSON.stringify(input.attributes) : null);
  }
  if (input.metadata !== undefined) {
    updates.push('metadata = ?');
    values.push(input.metadata ? JSON.stringify(input.metadata) : null);
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE characters SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  saveDb();

  return getCharacterById(id);
}

export function deleteCharacter(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM characters WHERE id = ?').run(id);
  saveDb();
  return true;
}

export function deleteCharactersByDramaId(dramaId: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM characters WHERE drama_id = ?').run(dramaId);
  saveDb();
  return true;
}

// ========== Scene 操作 ==========

export interface DbScene {
  id: string;
  drama_id: string;
  name: string;
  description: string | null;
  location: string | null;
  time_of_day: string | null;
  metadata: string | null;
  created_at: number;
  updated_at: number;
}

export interface CreateSceneInput {
  dramaId: string;
  name: string;
  description?: string;
  location?: string;
  timeOfDay?: string;
  metadata?: Record<string, any>;
}

export function createScene(input: CreateSceneInput): DbScene {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO scenes (id, drama_id, name, description, location, time_of_day, metadata, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.dramaId,
    input.name,
    input.description || null,
    input.location || null,
    input.timeOfDay || null,
    input.metadata ? JSON.stringify(input.metadata) : null,
    now,
    now
  );

  saveDb();

  return {
    id,
    drama_id: input.dramaId,
    name: input.name,
    description: input.description || null,
    location: input.location || null,
    time_of_day: input.timeOfDay || null,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    created_at: now,
    updated_at: now,
  };
}

export function getScenesByDramaId(dramaId: string): DbScene[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM scenes WHERE drama_id = ? ORDER BY created_at DESC').all(dramaId) as DbScene[];
  return rows || [];
}

export function getSceneById(id: string): DbScene | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM scenes WHERE id = ?').get(id) as DbScene | undefined;
  return row || null;
}

export function updateScene(id: string, input: Partial<CreateSceneInput>): DbScene | null {
  const db = getDb();
  const existing = getSceneById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.name !== undefined) {
    updates.push('name = ?');
    values.push(input.name);
  }
  if (input.description !== undefined) {
    updates.push('description = ?');
    values.push(input.description || null);
  }
  if (input.location !== undefined) {
    updates.push('location = ?');
    values.push(input.location || null);
  }
  if (input.timeOfDay !== undefined) {
    updates.push('time_of_day = ?');
    values.push(input.timeOfDay || null);
  }
  if (input.metadata !== undefined) {
    updates.push('metadata = ?');
    values.push(input.metadata ? JSON.stringify(input.metadata) : null);
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE scenes SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  saveDb();

  return getSceneById(id);
}

export function deleteScene(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM scenes WHERE id = ?').run(id);
  saveDb();
  return true;
}

export function deleteScenesByDramaId(dramaId: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM scenes WHERE drama_id = ?').run(dramaId);
  saveDb();
  return true;
}

// ========== Chapter 操作 ==========

export interface DbChapter {
  id: string;
  drama_id: string;
  chapter_number: number;
  title: string;
  content: string | null;
  summary: string | null;
  metadata: string | null;
  created_at: number;
  updated_at: number;
}

export interface CreateChapterInput {
  dramaId: string;
  chapterNumber: number;
  title: string;
  content?: string;
  summary?: string;
  metadata?: Record<string, any>;
}

export function createChapter(input: CreateChapterInput): DbChapter {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO chapters (id, drama_id, chapter_number, title, content, summary, metadata, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.dramaId,
    input.chapterNumber,
    input.title,
    input.content || null,
    input.summary || null,
    input.metadata ? JSON.stringify(input.metadata) : null,
    now,
    now
  );

  saveDb();

  return {
    id,
    drama_id: input.dramaId,
    chapter_number: input.chapterNumber,
    title: input.title,
    content: input.content || null,
    summary: input.summary || null,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    created_at: now,
    updated_at: now,
  };
}

export function getChaptersByDramaId(dramaId: string): DbChapter[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM chapters WHERE drama_id = ? ORDER BY chapter_number ASC').all(dramaId) as DbChapter[];
  return rows || [];
}

export function getChapterById(id: string): DbChapter | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM chapters WHERE id = ?').get(id) as DbChapter | undefined;
  return row || null;
}

export function updateChapter(id: string, input: Partial<CreateChapterInput>): DbChapter | null {
  const db = getDb();
  const existing = getChapterById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.chapterNumber !== undefined) {
    updates.push('chapter_number = ?');
    values.push(input.chapterNumber);
  }
  if (input.title !== undefined) {
    updates.push('title = ?');
    values.push(input.title);
  }
  if (input.content !== undefined) {
    updates.push('content = ?');
    values.push(input.content || null);
  }
  if (input.summary !== undefined) {
    updates.push('summary = ?');
    values.push(input.summary || null);
  }
  if (input.metadata !== undefined) {
    updates.push('metadata = ?');
    values.push(input.metadata ? JSON.stringify(input.metadata) : null);
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE chapters SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  saveDb();

  return getChapterById(id);
}

export function deleteChapter(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM chapters WHERE id = ?').run(id);
  saveDb();
  return true;
}

export function deleteChaptersByDramaId(dramaId: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM chapters WHERE drama_id = ?').run(dramaId);
  saveDb();
  return true;
}

// ========== Storyboard 操作 ==========

export interface DbStoryboard {
  id: string;
  chapter_id: string;
  shot_number: number;
  scene_id: string | null;
  character_ids: string | null;
  description: string | null;
  visual_prompt: string | null;
  camera_angle: string | null;
  camera_movement: string | null;
  lighting: string | null;
  special_effects: string | null;
  duration: number | null;
  dialogue: string | null;
  image_url: string | null;
  video_url: string | null;
  status: string;
  metadata: string | null;
  created_at: number;
  updated_at: number;
}

export interface CreateStoryboardInput {
  chapterId: string;
  shotNumber: number;
  sceneId?: string;
  characterIds?: string[];
  description?: string;
  visualPrompt?: string;
  cameraAngle?: string;
  cameraMovement?: string;
  lighting?: string;
  specialEffects?: string;
  duration?: number;
  dialogue?: string;
  imageUrl?: string;
  videoUrl?: string;
  status?: string;
  metadata?: Record<string, any>;
}

export function createStoryboard(input: CreateStoryboardInput): DbStoryboard {
  const db = getDb();
  const id = uuidv4();
  const now = Date.now();

  db.prepare(
    `INSERT INTO storyboards (id, chapter_id, shot_number, scene_id, character_ids, description, visual_prompt, camera_angle, camera_movement, lighting, special_effects, duration, dialogue, image_url, video_url, status, metadata, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    id,
    input.chapterId,
    input.shotNumber,
    input.sceneId || null,
    input.characterIds ? JSON.stringify(input.characterIds) : null,
    input.description || null,
    input.visualPrompt || null,
    input.cameraAngle || null,
    input.cameraMovement || null,
    input.lighting || null,
    input.specialEffects || null,
    input.duration || null,
    input.dialogue || null,
    input.imageUrl || null,
    input.videoUrl || null,
    input.status || 'pending',
    input.metadata ? JSON.stringify(input.metadata) : null,
    now,
    now
  );

  saveDb();

  return {
    id,
    chapter_id: input.chapterId,
    shot_number: input.shotNumber,
    scene_id: input.sceneId || null,
    character_ids: input.characterIds ? JSON.stringify(input.characterIds) : null,
    description: input.description || null,
    visual_prompt: input.visualPrompt || null,
    camera_angle: input.cameraAngle || null,
    camera_movement: input.cameraMovement || null,
    lighting: input.lighting || null,
    special_effects: input.specialEffects || null,
    duration: input.duration || null,
    dialogue: input.dialogue || null,
    image_url: input.imageUrl || null,
    video_url: input.videoUrl || null,
    status: input.status || 'pending',
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    created_at: now,
    updated_at: now,
  };
}

export function getStoryboardsByChapterId(chapterId: string): DbStoryboard[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM storyboards WHERE chapter_id = ? ORDER BY shot_number ASC').all(chapterId) as DbStoryboard[];
  return rows || [];
}

export function getStoryboardById(id: string): DbStoryboard | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM storyboards WHERE id = ?').get(id) as DbStoryboard | undefined;
  return row || null;
}

export function updateStoryboard(id: string, input: Partial<CreateStoryboardInput>): DbStoryboard | null {
  const db = getDb();
  const existing = getStoryboardById(id);
  if (!existing) return null;

  const now = Date.now();
  const updates: string[] = [];
  const values: any[] = [];

  if (input.shotNumber !== undefined) {
    updates.push('shot_number = ?');
    values.push(input.shotNumber);
  }
  if (input.sceneId !== undefined) {
    updates.push('scene_id = ?');
    values.push(input.sceneId || null);
  }
  if (input.characterIds !== undefined) {
    updates.push('character_ids = ?');
    values.push(input.characterIds ? JSON.stringify(input.characterIds) : null);
  }
  if (input.description !== undefined) {
    updates.push('description = ?');
    values.push(input.description || null);
  }
  if (input.visualPrompt !== undefined) {
    updates.push('visual_prompt = ?');
    values.push(input.visualPrompt || null);
  }
  if (input.cameraAngle !== undefined) {
    updates.push('camera_angle = ?');
    values.push(input.cameraAngle || null);
  }
  if (input.cameraMovement !== undefined) {
    updates.push('camera_movement = ?');
    values.push(input.cameraMovement || null);
  }
  if (input.lighting !== undefined) {
    updates.push('lighting = ?');
    values.push(input.lighting || null);
  }
  if (input.specialEffects !== undefined) {
    updates.push('special_effects = ?');
    values.push(input.specialEffects || null);
  }
  if (input.duration !== undefined) {
    updates.push('duration = ?');
    values.push(input.duration || null);
  }
  if (input.dialogue !== undefined) {
    updates.push('dialogue = ?');
    values.push(input.dialogue || null);
  }
  if (input.imageUrl !== undefined) {
    updates.push('image_url = ?');
    values.push(input.imageUrl || null);
  }
  if (input.videoUrl !== undefined) {
    updates.push('video_url = ?');
    values.push(input.videoUrl || null);
  }
  if (input.status !== undefined) {
    updates.push('status = ?');
    values.push(input.status);
  }
  if (input.metadata !== undefined) {
    updates.push('metadata = ?');
    values.push(input.metadata ? JSON.stringify(input.metadata) : null);
  }

  updates.push('updated_at = ?');
  values.push(now);
  values.push(id);

  db.prepare(`UPDATE storyboards SET ${updates.join(', ')} WHERE id = ?`).run(...values);
  saveDb();

  return getStoryboardById(id);
}

export function deleteStoryboard(id: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM storyboards WHERE id = ?').run(id);
  saveDb();
  return true;
}

export function deleteStoryboardsByChapterId(chapterId: string): boolean {
  const db = getDb();
  db.prepare('DELETE FROM storyboards WHERE chapter_id = ?').run(chapterId);
  saveDb();
  return true;
}

// ========== 批量操作 ==========

export function createChaptersBatch(chapters: CreateChapterInput[]): DbChapter[] {
  return chapters.map(c => createChapter(c));
}

export function createStoryboardsBatch(storyboards: CreateStoryboardInput[]): DbStoryboard[] {
  return storyboards.map(s => createStoryboard(s));
}

export function createCharactersBatch(characters: CreateCharacterInput[]): DbCharacter[] {
  return characters.map(c => createCharacter(c));
}

export function createScenesBatch(scenes: CreateSceneInput[]): DbScene[] {
  return scenes.map(s => createScene(s));
}
