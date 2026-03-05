/**
 * 小说/剧本 API 接口
 */
import { request } from '@/utils'

const API_BASE = '/api'

// ========== 剧本 CRUD ==========

// 获取剧本列表
export function getDramas() {
  return request.get(`${API_BASE}/dramas`)
}

// 获取单个剧本
export function getDramaById(id) {
  return request.get(`${API_BASE}/dramas/${id}`)
}

// 创建剧本
export function createDrama(data) {
  return request.post(`${API_BASE}/dramas`, data)
}

// 更新剧本
export function updateDrama(id, data) {
  return request.put(`${API_BASE}/dramas/${id}`, data)
}

// 删除剧本
export function deleteDrama(id) {
  return request.delete(`${API_BASE}/dramas/${id}`)
}

// ========== 角色 CRUD ==========

// 获取剧本下的角色列表
export function getCharacters(dramaId) {
  return request.get(`${API_BASE}/dramas/${dramaId}/characters`)
}

// 创建角色
export function createCharacter(dramaId, data) {
  return request.post(`${API_BASE}/dramas/${dramaId}/characters`, data)
}

// 更新角色
export function updateCharacter(id, data) {
  return request.put(`${API_BASE}/characters/${id}`, data)
}

// 删除角色
export function deleteCharacter(id) {
  return request.delete(`${API_BASE}/characters/${id}`)
}

// ========== 场景 CRUD ==========

// 获取剧本下的场景列表
export function getScenes(dramaId) {
  return request.get(`${API_BASE}/dramas/${dramaId}/scenes`)
}

// 创建场景
export function createScene(dramaId, data) {
  return request.post(`${API_BASE}/dramas/${dramaId}/scenes`, data)
}

// 更新场景
export function updateScene(id, data) {
  return request.put(`${API_BASE}/scenes/${id}`, data)
}

// 删除场景
export function deleteScene(id) {
  return request.delete(`${API_BASE}/scenes/${id}`)
}

// ========== 章节 CRUD ==========

// 获取剧本下的章节列表
export function getChapters(dramaId) {
  return request.get(`${API_BASE}/dramas/${dramaId}/chapters`)
}

// 创建章节
export function createChapter(dramaId, data) {
  return request.post(`${API_BASE}/dramas/${dramaId}/chapters`, data)
}

// 更新章节
export function updateChapter(id, data) {
  return request.put(`${API_BASE}/chapters/${id}`, data)
}

// 删除章节
export function deleteChapter(id) {
  return request.delete(`${API_BASE}/chapters/${id}`)
}

// ========== 分镜 CRUD ==========

// 获取章节下的分镜列表
export function getStoryboards(chapterId) {
  return request.get(`${API_BASE}/chapters/${chapterId}/storyboards`)
}

// 创建分镜
export function createStoryboard(chapterId, data) {
  return request.post(`${API_BASE}/chapters/${chapterId}/storyboards`, data)
}

// 更新分镜
export function updateStoryboard(id, data) {
  return request.put(`${API_BASE}/storyboards/${id}`, data)
}

// 删除分镜
export function deleteStoryboard(id) {
  return request.delete(`${API_BASE}/storyboards/${id}`)
}

// ========== AI 提取 ==========

// AI 提取角色
export function extractCharacters(dramaId) {
  return request.post(`${API_BASE}/dramas/${dramaId}/extract-characters`)
}

// AI 提取场景
export function extractScenes(dramaId) {
  return request.post(`${API_BASE}/dramas/${dramaId}/extract-scenes`)
}

// AI 拆分章节
export function splitChapters(dramaId) {
  return request.post(`${API_BASE}/dramas/${dramaId}/split-chapters`)
}

// AI 生成分镜
export function generateStoryboards(chapterId) {
  return request.post(`${API_BASE}/chapters/${chapterId}/generate-storyboards`)
}
