/**
 * 剧本 AI 服务
 * 提供角色提取、场景提取、章节拆分、分镜生成等功能
 */

import { callLLM } from './llm.js';
import { getProviders, getProviderById, getDefaultProvider } from '../db/queries.js';
import { createCharacter, createScene, createChapter, createStoryboard, createCharactersBatch, createScenesBatch, createChaptersBatch, createStoryboardsBatch } from '../db/queries.js';

interface Character {
  name: string;
  description?: string;
  attributes?: Record<string, any>;
}

interface Scene {
  name: string;
  description?: string;
  location?: string;
  timeOfDay?: string;
}

interface Chapter {
  chapterNumber: number;
  title: string;
  content?: string;
  summary?: string;
}

interface Storyboard {
  shotNumber: number;
  description?: string;
  visualPrompt?: string;
  cameraAngle?: string;
  cameraMovement?: string;
  lighting?: string;
  specialEffects?: string;
  duration?: number;
  dialogue?: string;
}

/**
 * 获取默认 Provider 配置
 */
async function getLLMConfig() {
  const defaultProvider = getDefaultProvider();
  if (defaultProvider) {
    return {
      apiKey: defaultProvider.api_key,
      baseUrl: defaultProvider.base_url,
      model: defaultProvider.default_model || 'gpt-4o',
    };
  }
  // 如果没有配置，使用环境变量
  return {
    apiKey: process.env.OPENAI_API_KEY || '',
    baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.OPENAI_MODEL || 'gpt-4o',
  };
}

/**
 * 解析 JSON 响应
 */
function parseJSONResponse<T>(response: string): T[] {
  try {
    // 尝试提取 JSON 数组
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }
    // 尝试解析整个响应
    return JSON.parse(response);
  } catch (error) {
    console.error('Failed to parse JSON response:', error);
    return [];
  }
}

/**
 * AI 提取角色
 */
export async function extractCharacters(content: string): Promise<Character[]> {
  const config = await getLLMConfig();

  const prompt = `请从以下剧本内容中提取所有角色信息，并以 JSON 数组格式返回。

每个角色需要包含以下字段：
- name: 角色名称
- description: 角色描述
- attributes: 角色属性（可选，包含年龄、性别、性格等特点）

请只返回 JSON 数组，不要包含其他文字。

剧本内容：
${content}`;

  const response = await callLLM({
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    model: config.model,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
  });

  const characters = parseJSONResponse<Character>(response);
  return characters;
}

/**
 * AI 提取场景
 */
export async function extractScenes(content: string): Promise<Scene[]> {
  const config = await getLLMConfig();

  const prompt = `请从以下剧本内容中提取所有场景信息，并以 JSON 数组格式返回。

每个场景需要包含以下字段：
- name: 场景名称
- description: 场景描述
- location: 场景地点（室内/室外等）
- timeOfDay: 时间（白天/夜晚/晨昏等）

请只返回 JSON 数组，不要包含其他文字。

剧本内容：
${content}`;

  const response = await callLLM({
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    model: config.model,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
  });

  const scenes = parseJSONResponse<Scene>(response);
  return scenes;
}

/**
 * AI 拆分章节
 */
export async function splitChapters(content: string): Promise<Chapter[]> {
  const config = await getLLMConfig();

  const prompt = `请将以下剧本内容拆分为多个章节，并以 JSON 数组格式返回。

每个章节需要包含以下字段：
- chapterNumber: 章节序号（从1开始）
- title: 章节标题
- content: 章节内容（该章节的原文内容）
- summary: 章节摘要

请只返回 JSON 数组，不要包含其他文字。

剧本内容：
${content}`;

  const response = await callLLM({
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    model: config.model,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.3,
  });

  const chapters = parseJSONResponse<Chapter>(response);
  return chapters;
}

/**
 * AI 生成分镜
 */
export async function generateStoryboards(content: string): Promise<Storyboard[]> {
  const config = await getLLMConfig();

  const prompt = `请根据以下章节内容生成分镜列表，并以 JSON 数组格式返回。

每个分镜需要包含以下字段：
- shotNumber: 分镜序号（从1开始）
- description: 分镜描述
- visualPrompt: 视觉提示词（用于生成图片，描述画面内容）
- cameraAngle: 镜头角度（近景/中景/远景/特写/航拍等）
- cameraMovement: 镜头运动（推/拉/摇/移/跟拍/固定等）
- lighting: 光线描述
- specialEffects: 特效描述
- duration: 预计时长（秒）
- dialogue: 对话/旁白内容

请只返回 JSON 数组，不要包含其他文字。

章节内容：
${content}`;

  const response = await callLLM({
    apiKey: config.apiKey,
    baseUrl: config.baseUrl,
    model: config.model,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.5,
  });

  const storyboards = parseJSONResponse<Storyboard>(response);
  return storyboards;
}

/**
 * 提取角色并保存到数据库
 */
export async function extractAndSaveCharacters(dramaId: string, content: string) {
  const characters = await extractCharacters(content);
  const characterInputs = characters.map(c => ({
    dramaId,
    name: c.name,
    description: c.description,
    attributes: c.attributes,
  }));
  return createCharactersBatch(characterInputs);
}

/**
 * 提取场景并保存到数据库
 */
export async function extractAndSaveScenes(dramaId: string, content: string) {
  const scenes = await extractScenes(content);
  const sceneInputs = scenes.map(s => ({
    dramaId,
    name: s.name,
    description: s.description,
    location: s.location,
    timeOfDay: s.timeOfDay,
  }));
  return createScenesBatch(sceneInputs);
}

/**
 * 拆分章节并保存到数据库
 */
export async function splitAndSaveChapters(dramaId: string, content: string) {
  const chapters = await splitChapters(content);
  const chapterInputs = chapters.map(c => ({
    dramaId,
    chapterNumber: c.chapterNumber,
    title: c.title,
    content: c.content,
    summary: c.summary,
  }));
  return createChaptersBatch(chapterInputs);
}

/**
 * 生成分镜并保存到数据库
 */
export async function generateAndSaveStoryboards(chapterId: string, content: string) {
  const storyboards = await generateStoryboards(content);
  const storyboardInputs = storyboards.map(s => ({
    chapterId,
    shotNumber: s.shotNumber,
    description: s.description,
    visualPrompt: s.visualPrompt,
    cameraAngle: s.cameraAngle,
    cameraMovement: s.cameraMovement,
    lighting: s.lighting,
    specialEffects: s.specialEffects,
    duration: s.duration,
    dialogue: s.dialogue,
  }));
  return createStoryboardsBatch(storyboardInputs);
}
