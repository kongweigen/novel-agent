/**
 * 小说管理 Store
 * 调用后端 API 管理小说、章节、角色、场景、分镜的状态
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as novelApi from '../api/novel'

export const useNovelStore = defineStore('novel', () => {
  // ========== 状态 ==========

  // 当前小说
  const currentNovel = ref(null)

  // 小说列表
  const novels = ref([])

  // 章节列表
  const chapters = ref([])

  // 角色列表
  const characters = ref([])

  // 场景列表
  const scenes = ref([])

  // 分镜列表
  const shots = ref([])

  // 当前激活的 Tab
  const activeTab = ref('chapters')

  // 加载状态
  const loading = ref(false)

  // ========== 剧本操作 ==========

  // 获取剧本列表
  const fetchDramas = async () => {
    loading.value = true
    try {
      const data = await novelApi.getDramas()
      novels.value = data || []
    } catch (error) {
      console.error('Failed to fetch dramas:', error)
      novels.value = []
    } finally {
      loading.value = false
    }
  }

  // 获取单个剧本
  const fetchDrama = async (id) => {
    loading.value = true
    try {
      const data = await novelApi.getDramaById(id)
      currentNovel.value = data
      return data
    } catch (error) {
      console.error('Failed to fetch drama:', error)
      return null
    } finally {
      loading.value = false
    }
  }

  // 创建剧本
  const createNovel = async (title, content = '') => {
    try {
      const data = await novelApi.createDrama({ title, content })
      novels.value.unshift(data)
      currentNovel.value = data
      return data
    } catch (error) {
      console.error('Failed to create drama:', error)
      return null
    }
  }

  // 更新剧本
  const updateNovel = async (id, data) => {
    try {
      const updated = await novelApi.updateDrama(id, data)
      const index = novels.value.findIndex(n => n.id === id)
      if (index !== -1) {
        novels.value[index] = updated
      }
      if (currentNovel.value?.id === id) {
        currentNovel.value = updated
      }
      return updated
    } catch (error) {
      console.error('Failed to update drama:', error)
      return null
    }
  }

  // 删除剧本
  const deleteNovel = async (id) => {
    try {
      await novelApi.deleteDrama(id)
      const index = novels.value.findIndex(n => n.id === id)
      if (index !== -1) {
        novels.value.splice(index, 1)
      }
      if (currentNovel.value?.id === id) {
        currentNovel.value = null
        chapters.value = []
        characters.value = []
        scenes.value = []
        shots.value = []
      }
      return true
    } catch (error) {
      console.error('Failed to delete drama:', error)
      return false
    }
  }

  // ========== 章节操作 ==========

  // 获取章节列表
  const fetchChapters = async (dramaId) => {
    try {
      const data = await novelApi.getChapters(dramaId)
      chapters.value = data || []
      return data
    } catch (error) {
      console.error('Failed to fetch chapters:', error)
      chapters.value = []
      return []
    }
  }

  // 创建章节
  const addChapter = async (dramaId, data) => {
    try {
      const chapter = await novelApi.createChapter(dramaId, data)
      chapters.value.push(chapter)
      return chapter
    } catch (error) {
      console.error('Failed to create chapter:', error)
      return null
    }
  }

  // 更新章节
  const updateChapter = async (id, data) => {
    try {
      const updated = await novelApi.updateChapter(id, data)
      const index = chapters.value.findIndex(c => c.id === id)
      if (index !== -1) {
        chapters.value[index] = updated
      }
      return updated
    } catch (error) {
      console.error('Failed to update chapter:', error)
      return null
    }
  }

  // 删除章节
  const deleteChapter = async (id) => {
    try {
      await novelApi.deleteChapter(id)
      const index = chapters.value.findIndex(c => c.id === id)
      if (index !== -1) {
        chapters.value.splice(index, 1)
      }
      return true
    } catch (error) {
      console.error('Failed to delete chapter:', error)
      return false
    }
  }

  // ========== 角色操作 ==========

  // 获取角色列表
  const fetchCharacters = async (dramaId) => {
    try {
      const data = await novelApi.getCharacters(dramaId)
      characters.value = data || []
      return data
    } catch (error) {
      console.error('Failed to fetch characters:', error)
      characters.value = []
      return []
    }
  }

  // 创建角色
  const addCharacter = async (dramaId, data) => {
    try {
      const character = await novelApi.createCharacter(dramaId, data)
      characters.value.push(character)
      return character
    } catch (error) {
      console.error('Failed to create character:', error)
      return null
    }
  }

  // 更新角色
  const updateCharacter = async (id, data) => {
    try {
      const updated = await novelApi.updateCharacter(id, data)
      const index = characters.value.findIndex(c => c.id === id)
      if (index !== -1) {
        characters.value[index] = updated
      }
      return updated
    } catch (error) {
      console.error('Failed to update character:', error)
      return null
    }
  }

  // 删除角色
  const deleteCharacter = async (id) => {
    try {
      await novelApi.deleteCharacter(id)
      const index = characters.value.findIndex(c => c.id === id)
      if (index !== -1) {
        characters.value.splice(index, 1)
      }
      return true
    } catch (error) {
      console.error('Failed to delete character:', error)
      return false
    }
  }

  // ========== 场景操作 ==========

  // 获取场景列表
  const fetchScenes = async (dramaId) => {
    try {
      const data = await novelApi.getScenes(dramaId)
      scenes.value = data || []
      return data
    } catch (error) {
      console.error('Failed to fetch scenes:', error)
      scenes.value = []
      return []
    }
  }

  // 创建场景
  const addScene = async (dramaId, data) => {
    try {
      const scene = await novelApi.createScene(dramaId, data)
      scenes.value.push(scene)
      return scene
    } catch (error) {
      console.error('Failed to create scene:', error)
      return null
    }
  }

  // 更新场景
  const updateScene = async (id, data) => {
    try {
      const updated = await novelApi.updateScene(id, data)
      const index = scenes.value.findIndex(s => s.id === id)
      if (index !== -1) {
        scenes.value[index] = updated
      }
      return updated
    } catch (error) {
      console.error('Failed to update scene:', error)
      return null
    }
  }

  // 删除场景
  const deleteScene = async (id) => {
    try {
      await novelApi.deleteScene(id)
      const index = scenes.value.findIndex(s => s.id === id)
      if (index !== -1) {
        scenes.value.splice(index, 1)
      }
      return true
    } catch (error) {
      console.error('Failed to delete scene:', error)
      return false
    }
  }

  // ========== 分镜操作 ==========

  // 获取分镜列表
  const fetchShots = async (chapterId) => {
    try {
      const data = await novelApi.getStoryboards(chapterId)
      shots.value = data || []
      return data
    } catch (error) {
      console.error('Failed to fetch storyboards:', error)
      shots.value = []
      return []
    }
  }

  // 创建分镜
  const addShot = async (chapterId, data) => {
    try {
      const shot = await novelApi.createStoryboard(chapterId, data)
      shots.value.push(shot)
      return shot
    } catch (error) {
      console.error('Failed to create storyboard:', error)
      return null
    }
  }

  // 更新分镜
  const updateShot = async (id, data) => {
    try {
      const updated = await novelApi.updateStoryboard(id, data)
      const index = shots.value.findIndex(s => s.id === id)
      if (index !== -1) {
        shots.value[index] = updated
      }
      return updated
    } catch (error) {
      console.error('Failed to update storyboard:', error)
      return null
    }
  }

  // 删除分镜
  const deleteShot = async (id) => {
    try {
      await novelApi.deleteStoryboard(id)
      const index = shots.value.findIndex(s => s.id === id)
      if (index !== -1) {
        shots.value.splice(index, 1)
      }
      return true
    } catch (error) {
      console.error('Failed to delete storyboard:', error)
      return false
    }
  }

  // ========== 计算属性 ==========

  const chapterCount = computed(() => chapters.value.length)
  const characterCount = computed(() => characters.value.length)
  const sceneCount = computed(() => scenes.value.length)
  const shotCount = computed(() => shots.value.length)

  // 加载当前小说的所有数据
  const loadNovelData = async (novelId) => {
    loading.value = true
    try {
      await fetchDrama(novelId)
      await Promise.all([
        fetchChapters(novelId),
        fetchCharacters(novelId),
        fetchScenes(novelId)
      ])
    } finally {
      loading.value = false
    }
  }

  return {
    // 状态
    currentNovel,
    novels,
    chapters,
    characters,
    scenes,
    shots,
    activeTab,
    loading,

    // 计算属性
    chapterCount,
    characterCount,
    sceneCount,
    shotCount,

    // 剧本操作
    fetchDramas,
    fetchDrama,
    createNovel,
    updateNovel,
    deleteNovel,

    // 章节操作
    fetchChapters,
    addChapter,
    updateChapter,
    deleteChapter,

    // 角色操作
    fetchCharacters,
    addCharacter,
    updateCharacter,
    deleteCharacter,

    // 场景操作
    fetchScenes,
    addScene,
    updateScene,
    deleteScene,

    // 分镜操作
    fetchShots,
    addShot,
    updateShot,
    deleteShot,

    // 加载所有数据
    loadNovelData
  }
})
