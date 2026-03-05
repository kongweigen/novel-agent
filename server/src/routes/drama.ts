/**
 * 剧本管理 API 路由
 */
import { Router } from 'express';
import {
  getDramas,
  getDramaById,
  createDrama,
  updateDrama,
  deleteDrama,
  getCharactersByDramaId,
  getCharacterById,
  createCharacter,
  updateCharacter,
  deleteCharacter,
  getScenesByDramaId,
  getSceneById,
  createScene,
  updateScene,
  deleteScene,
  getChaptersByDramaId,
  getChapterById,
  createChapter,
  updateChapter,
  deleteChapter,
  getStoryboardsByChapterId,
  getStoryboardById,
  createStoryboard,
  updateStoryboard,
  deleteStoryboard,
  DbDrama,
  DbCharacter,
  DbScene,
  DbChapter,
  DbStoryboard,
} from '../db/queries.js';
import { extractCharacters, extractScenes, splitChapters, generateStoryboards } from '../service/drama.js';

export const dramaRouter = Router();

// ========== 辅助函数 ==========

function toDramaResponse(db: DbDrama) {
  return {
    id: db.id,
    title: db.title,
    content: db.content,
    description: db.description,
    status: db.status,
    metadata: db.metadata ? JSON.parse(db.metadata) : null,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

function toCharacterResponse(db: DbCharacter) {
  return {
    id: db.id,
    dramaId: db.drama_id,
    name: db.name,
    description: db.description,
    avatar: db.avatar,
    attributes: db.attributes ? JSON.parse(db.attributes) : null,
    metadata: db.metadata ? JSON.parse(db.metadata) : null,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

function toSceneResponse(db: DbScene) {
  return {
    id: db.id,
    dramaId: db.drama_id,
    name: db.name,
    description: db.description,
    location: db.location,
    timeOfDay: db.time_of_day,
    metadata: db.metadata ? JSON.parse(db.metadata) : null,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

function toChapterResponse(db: DbChapter) {
  return {
    id: db.id,
    dramaId: db.drama_id,
    chapterNumber: db.chapter_number,
    title: db.title,
    content: db.content,
    summary: db.summary,
    metadata: db.metadata ? JSON.parse(db.metadata) : null,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

function toStoryboardResponse(db: DbStoryboard) {
  return {
    id: db.id,
    chapterId: db.chapter_id,
    shotNumber: db.shot_number,
    sceneId: db.scene_id,
    characterIds: db.character_ids ? JSON.parse(db.character_ids) : null,
    description: db.description,
    visualPrompt: db.visual_prompt,
    cameraAngle: db.camera_angle,
    cameraMovement: db.camera_movement,
    lighting: db.lighting,
    specialEffects: db.special_effects,
    duration: db.duration,
    dialogue: db.dialogue,
    imageUrl: db.image_url,
    videoUrl: db.video_url,
    status: db.status,
    metadata: db.metadata ? JSON.parse(db.metadata) : null,
    createdAt: db.created_at,
    updatedAt: db.updated_at,
  };
}

// ========== 剧本 CRUD ==========

/**
 * GET /api/dramas
 * 获取剧本列表
 */
dramaRouter.get('/', (req, res) => {
  try {
    const dbDramas = getDramas();
    const dramas = dbDramas.map(d => toDramaResponse(d));
    res.json(dramas);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dramas' });
  }
});

/**
 * GET /api/dramas/:id
 * 获取单个剧本
 */
dramaRouter.get('/:id', (req, res) => {
  const { id } = req.params;

  try {
    const dbDrama = getDramaById(id);
    if (!dbDrama) {
      res.status(404).json({ error: 'Drama not found' });
      return;
    }
    res.json(toDramaResponse(dbDrama));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch drama' });
  }
});

/**
 * POST /api/dramas
 * 创建剧本
 */
dramaRouter.post('/', (req, res) => {
  const { title, content, description, status, metadata } = req.body;

  if (!title || !content) {
    res.status(400).json({ error: 'Missing title or content' });
    return;
  }

  try {
    const dbDrama = createDrama({ title, content, description, status, metadata });
    res.status(201).json(toDramaResponse(dbDrama));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create drama' });
  }
});

/**
 * PUT /api/dramas/:id
 * 更新剧本
 */
dramaRouter.put('/:id', (req, res) => {
  const { id } = req.params;
  const { title, content, description, status, metadata } = req.body;

  try {
    const updated = updateDrama(id, { title, content, description, status, metadata });
    if (!updated) {
      res.status(404).json({ error: 'Drama not found' });
      return;
    }
    res.json(toDramaResponse(updated));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update drama' });
  }
});

/**
 * DELETE /api/dramas/:id
 * 删除剧本
 */
dramaRouter.delete('/:id', (req, res) => {
  const { id } = req.params;

  try {
    const deleted = deleteDrama(id);
    if (!deleted) {
      res.status(404).json({ error: 'Drama not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete drama' });
  }
});

// ========== 角色 CRUD ==========

/**
 * GET /api/dramas/:dramaId/characters
 * 获取剧本下的角色列表
 */
dramaRouter.get('/:dramaId/characters', (req, res) => {
  const { dramaId } = req.params;

  try {
    const dbCharacters = getCharactersByDramaId(dramaId);
    const characters = dbCharacters.map(c => toCharacterResponse(c));
    res.json(characters);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch characters' });
  }
});

/**
 * GET /api/characters/:id
 * 获取单个角色
 */
dramaRouter.get('/characters/:id', (req, res) => {
  const { id } = req.params;

  try {
    const dbCharacter = getCharacterById(id);
    if (!dbCharacter) {
      res.status(404).json({ error: 'Character not found' });
      return;
    }
    res.json(toCharacterResponse(dbCharacter));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch character' });
  }
});

/**
 * POST /api/dramas/:dramaId/characters
 * 创建角色
 */
dramaRouter.post('/:dramaId/characters', (req, res) => {
  const { dramaId } = req.params;
  const { name, description, avatar, attributes, metadata } = req.body;

  if (!name) {
    res.status(400).json({ error: 'Missing name' });
    return;
  }

  try {
    const dbCharacter = createCharacter({ dramaId, name, description, avatar, attributes, metadata });
    res.status(201).json(toCharacterResponse(dbCharacter));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create character' });
  }
});

/**
 * PUT /api/characters/:id
 * 更新角色
 */
dramaRouter.put('/characters/:id', (req, res) => {
  const { id } = req.params;
  const { name, description, avatar, attributes, metadata } = req.body;

  try {
    const updated = updateCharacter(id, { name, description, avatar, attributes, metadata });
    if (!updated) {
      res.status(404).json({ error: 'Character not found' });
      return;
    }
    res.json(toCharacterResponse(updated));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update character' });
  }
});

/**
 * DELETE /api/characters/:id
 * 删除角色
 */
dramaRouter.delete('/characters/:id', (req, res) => {
  const { id } = req.params;

  try {
    const deleted = deleteCharacter(id);
    if (!deleted) {
      res.status(404).json({ error: 'Character not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete character' });
  }
});

// ========== 场景 CRUD ==========

/**
 * GET /api/dramas/:dramaId/scenes
 * 获取剧本下的场景列表
 */
dramaRouter.get('/:dramaId/scenes', (req, res) => {
  const { dramaId } = req.params;

  try {
    const dbScenes = getScenesByDramaId(dramaId);
    const scenes = dbScenes.map(s => toSceneResponse(s));
    res.json(scenes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scenes' });
  }
});

/**
 * GET /api/scenes/:id
 * 获取单个场景
 */
dramaRouter.get('/scenes/:id', (req, res) => {
  const { id } = req.params;

  try {
    const dbScene = getSceneById(id);
    if (!dbScene) {
      res.status(404).json({ error: 'Scene not found' });
      return;
    }
    res.json(toSceneResponse(dbScene));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch scene' });
  }
});

/**
 * POST /api/dramas/:dramaId/scenes
 * 创建场景
 */
dramaRouter.post('/:dramaId/scenes', (req, res) => {
  const { dramaId } = req.params;
  const { name, description, location, timeOfDay, metadata } = req.body;

  if (!name) {
    res.status(400).json({ error: 'Missing name' });
    return;
  }

  try {
    const dbScene = createScene({ dramaId, name, description, location, timeOfDay, metadata });
    res.status(201).json(toSceneResponse(dbScene));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create scene' });
  }
});

/**
 * PUT /api/scenes/:id
 * 更新场景
 */
dramaRouter.put('/scenes/:id', (req, res) => {
  const { id } = req.params;
  const { name, description, location, timeOfDay, metadata } = req.body;

  try {
    const updated = updateScene(id, { name, description, location, timeOfDay, metadata });
    if (!updated) {
      res.status(404).json({ error: 'Scene not found' });
      return;
    }
    res.json(toSceneResponse(updated));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update scene' });
  }
});

/**
 * DELETE /api/scenes/:id
 * 删除场景
 */
dramaRouter.delete('/scenes/:id', (req, res) => {
  const { id } = req.params;

  try {
    const deleted = deleteScene(id);
    if (!deleted) {
      res.status(404).json({ error: 'Scene not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete scene' });
  }
});

// ========== 章节 CRUD ==========

/**
 * GET /api/dramas/:dramaId/chapters
 * 获取剧本下的章节列表
 */
dramaRouter.get('/:dramaId/chapters', (req, res) => {
  const { dramaId } = req.params;

  try {
    const dbChapters = getChaptersByDramaId(dramaId);
    const chapters = dbChapters.map(c => toChapterResponse(c));
    res.json(chapters);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chapters' });
  }
});

/**
 * GET /api/chapters/:id
 * 获取单个章节
 */
dramaRouter.get('/chapters/:id', (req, res) => {
  const { id } = req.params;

  try {
    const dbChapter = getChapterById(id);
    if (!dbChapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }
    res.json(toChapterResponse(dbChapter));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch chapter' });
  }
});

/**
 * POST /api/dramas/:dramaId/chapters
 * 创建章节
 */
dramaRouter.post('/:dramaId/chapters', (req, res) => {
  const { dramaId } = req.params;
  const { chapterNumber, title, content, summary, metadata } = req.body;

  if (!chapterNumber || !title) {
    res.status(400).json({ error: 'Missing chapterNumber or title' });
    return;
  }

  try {
    const dbChapter = createChapter({ dramaId, chapterNumber, title, content, summary, metadata });
    res.status(201).json(toChapterResponse(dbChapter));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create chapter' });
  }
});

/**
 * PUT /api/chapters/:id
 * 更新章节
 */
dramaRouter.put('/chapters/:id', (req, res) => {
  const { id } = req.params;
  const { chapterNumber, title, content, summary, metadata } = req.body;

  try {
    const updated = updateChapter(id, { chapterNumber, title, content, summary, metadata });
    if (!updated) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }
    res.json(toChapterResponse(updated));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update chapter' });
  }
});

/**
 * DELETE /api/chapters/:id
 * 删除章节
 */
dramaRouter.delete('/chapters/:id', (req, res) => {
  const { id } = req.params;

  try {
    const deleted = deleteChapter(id);
    if (!deleted) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete chapter' });
  }
});

// ========== 分镜 CRUD ==========

/**
 * GET /api/chapters/:chapterId/storyboards
 * 获取章节下的分镜列表
 */
dramaRouter.get('/chapters/:chapterId/storyboards', (req, res) => {
  const { chapterId } = req.params;

  try {
    const dbStoryboards = getStoryboardsByChapterId(chapterId);
    const storyboards = dbStoryboards.map(s => toStoryboardResponse(s));
    res.json(storyboards);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch storyboards' });
  }
});

/**
 * GET /api/storyboards/:id
 * 获取单个分镜
 */
dramaRouter.get('/storyboards/:id', (req, res) => {
  const { id } = req.params;

  try {
    const dbStoryboard = getStoryboardById(id);
    if (!dbStoryboard) {
      res.status(404).json({ error: 'Storyboard not found' });
      return;
    }
    res.json(toStoryboardResponse(dbStoryboard));
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch storyboard' });
  }
});

/**
 * POST /api/chapters/:chapterId/storyboards
 * 创建分镜
 */
dramaRouter.post('/chapters/:chapterId/storyboards', (req, res) => {
  const { chapterId } = req.params;
  const {
    shotNumber,
    sceneId,
    characterIds,
    description,
    visualPrompt,
    cameraAngle,
    cameraMovement,
    lighting,
    specialEffects,
    duration,
    dialogue,
    imageUrl,
    videoUrl,
    status,
    metadata,
  } = req.body;

  if (!shotNumber) {
    res.status(400).json({ error: 'Missing shotNumber' });
    return;
  }

  try {
    const dbStoryboard = createStoryboard({
      chapterId,
      shotNumber,
      sceneId,
      characterIds,
      description,
      visualPrompt,
      cameraAngle,
      cameraMovement,
      lighting,
      specialEffects,
      duration,
      dialogue,
      imageUrl,
      videoUrl,
      status,
      metadata,
    });
    res.status(201).json(toStoryboardResponse(dbStoryboard));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create storyboard' });
  }
});

/**
 * PUT /api/storyboards/:id
 * 更新分镜
 */
dramaRouter.put('/storyboards/:id', (req, res) => {
  const { id } = req.params;
  const {
    shotNumber,
    sceneId,
    characterIds,
    description,
    visualPrompt,
    cameraAngle,
    cameraMovement,
    lighting,
    specialEffects,
    duration,
    dialogue,
    imageUrl,
    videoUrl,
    status,
    metadata,
  } = req.body;

  try {
    const updated = updateStoryboard(id, {
      shotNumber,
      sceneId,
      characterIds,
      description,
      visualPrompt,
      cameraAngle,
      cameraMovement,
      lighting,
      specialEffects,
      duration,
      dialogue,
      imageUrl,
      videoUrl,
      status,
      metadata,
    });
    if (!updated) {
      res.status(404).json({ error: 'Storyboard not found' });
      return;
    }
    res.json(toStoryboardResponse(updated));
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update storyboard' });
  }
});

/**
 * DELETE /api/storyboards/:id
 * 删除分镜
 */
dramaRouter.delete('/storyboards/:id', (req, res) => {
  const { id } = req.params;

  try {
    const deleted = deleteStoryboard(id);
    if (!deleted) {
      res.status(404).json({ error: 'Storyboard not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete storyboard' });
  }
});

// ========== AI 提取接口 ==========

/**
 * POST /api/dramas/:id/extract-characters
 * AI 提取剧本中的角色
 */
dramaRouter.post('/:id/extract-characters', async (req, res) => {
  const { id } = req.params;

  try {
    const dbDrama = getDramaById(id);
    if (!dbDrama) {
      res.status(404).json({ error: 'Drama not found' });
      return;
    }

    const characters = await extractCharacters(dbDrama.content);
    res.json({ success: true, count: characters.length, characters });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to extract characters' });
  }
});

/**
 * POST /api/dramas/:id/extract-scenes
 * AI 提取剧本中的场景
 */
dramaRouter.post('/:id/extract-scenes', async (req, res) => {
  const { id } = req.params;

  try {
    const dbDrama = getDramaById(id);
    if (!dbDrama) {
      res.status(404).json({ error: 'Drama not found' });
      return;
    }

    const scenes = await extractScenes(dbDrama.content);
    res.json({ success: true, count: scenes.length, scenes });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to extract scenes' });
  }
});

/**
 * POST /api/dramas/:id/split-chapters
 * AI 将剧本拆分为章节
 */
dramaRouter.post('/:id/split-chapters', async (req, res) => {
  const { id } = req.params;

  try {
    const dbDrama = getDramaById(id);
    if (!dbDrama) {
      res.status(404).json({ error: 'Drama not found' });
      return;
    }

    const chapters = await splitChapters(dbDrama.content);
    res.json({ success: true, count: chapters.length, chapters });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to split chapters' });
  }
});

/**
 * POST /api/chapters/:id/generate-storyboards
 * AI 生成分镜
 */
dramaRouter.post('/chapters/:id/generate-storyboards', async (req, res) => {
  const { id } = req.params;

  try {
    const dbChapter = getChapterById(id);
    if (!dbChapter) {
      res.status(404).json({ error: 'Chapter not found' });
      return;
    }

    const storyboards = await generateStoryboards(dbChapter.content);
    res.json({ success: true, count: storyboards.length, storyboards });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to generate storyboards' });
  }
});
