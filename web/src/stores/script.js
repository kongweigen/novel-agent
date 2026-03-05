/**
 * 剧本管理 Store
 * 管理剧本、角色、场景、分镜的狀態
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

// 生成 UUID
const generateId = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0
    const v = c === 'x' ? r : (r & 0x3 | 0x8)
    return v.toString(16)
  })
}

export const useScriptStore = defineStore('script', () => {
  // ========== 状态 ==========

  // 当前剧本
  const currentScript = ref(null)

  // 剧本列表
  const scripts = ref([])

  // 角色列表
  const characters = ref([])

  // 场景列表
  const scenes = ref([])

  // 分镜列表
  const shots = ref([])

  // 当前激活的 Tab
  const activeTab = ref('characters')

  // ========== 剧本操作 ==========

  // 创建剧本
  const createScript = (title, content = '') => {
    const now = Date.now()
    const script = {
      id: generateId(),
      title,
      content,
      createdAt: now,
      updatedAt: now
    }
    scripts.value.push(script)
    currentScript.value = script
    // 清空相关数据
    characters.value = []
    scenes.value = []
    shots.value = []
    return script
  }

  // 加载剧本
  const loadScript = (scriptId) => {
    const script = scripts.value.find(s => s.id === scriptId)
    if (script) {
      currentScript.value = script
      // 后续可从后端加载角色、场景、分镜
    }
    return script
  }

  // 更新剧本
  const updateScript = (id, data) => {
    const index = scripts.value.findIndex(s => s.id === id)
    if (index !== -1) {
      scripts.value[index] = {
        ...scripts.value[index],
        ...data,
        updatedAt: Date.now()
      }
      if (currentScript.value?.id === id) {
        currentScript.value = scripts.value[index]
      }
    }
  }

  // 删除剧本
  const deleteScript = (id) => {
    const index = scripts.value.findIndex(s => s.id === id)
    if (index !== -1) {
      scripts.value.splice(index, 1)
      if (currentScript.value?.id === id) {
        currentScript.value = null
        characters.value = []
        scenes.value = []
        shots.value = []
      }
    }
  }

  // ========== 角色操作 ==========

  const addCharacter = (data) => {
    if (!currentScript.value) return null
    const character = {
      id: generateId(),
      scriptId: currentScript.value.id,
      name: data.name || '',
      description: data.description || '',
      imageUrl: data.imageUrl || ''
    }
    characters.value.push(character)
    return character
  }

  const updateCharacter = (id, data) => {
    const index = characters.value.findIndex(c => c.id === id)
    if (index !== -1) {
      characters.value[index] = {
        ...characters.value[index],
        ...data
      }
    }
  }

  const deleteCharacter = (id) => {
    const index = characters.value.findIndex(c => c.id === id)
    if (index !== -1) {
      characters.value.splice(index, 1)
    }
  }

  // ========== 场景操作 ==========

  const addScene = (data) => {
    if (!currentScript.value) return null
    const scene = {
      id: generateId(),
      scriptId: currentScript.value.id,
      name: data.name || '',
      description: data.description || '',
      imageUrl: data.imageUrl || ''
    }
    scenes.value.push(scene)
    return scene
  }

  const updateScene = (id, data) => {
    const index = scenes.value.findIndex(s => s.id === id)
    if (index !== -1) {
      scenes.value[index] = {
        ...scenes.value[index],
        ...data
      }
    }
  }

  const deleteScene = (id) => {
    const index = scenes.value.findIndex(s => s.id === id)
    if (index !== -1) {
      scenes.value.splice(index, 1)
    }
  }

  // ========== 分镜操作 ==========

  const addShot = (data) => {
    if (!currentScript.value) return null
    const shot = {
      id: generateId(),
      scriptId: currentScript.value.id,
      sceneId: data.sceneId || null,
      name: data.name || '',
      description: data.description || '',
      videoUrl: data.videoUrl || '',
      order: shots.value.length
    }
    shots.value.push(shot)
    return shot
  }

  const updateShot = (id, data) => {
    const index = shots.value.findIndex(s => s.id === id)
    if (index !== -1) {
      shots.value[index] = {
        ...shots.value[index],
        ...data
      }
    }
  }

  const deleteShot = (id) => {
    const index = shots.value.findIndex(s => s.id === id)
    if (index !== -1) {
      shots.value.splice(index, 1)
    }
  }

  // 批量添加分镜（用于 AI 提取结果）
  const addShots = (shotList) => {
    if (!currentScript.value) return []
    const newShots = shotList.map((data, index) => ({
      id: generateId(),
      scriptId: currentScript.value.id,
      sceneId: data.sceneId || null,
      name: data.name || '',
      description: data.description || '',
      videoUrl: data.videoUrl || '',
      order: shots.value.length + index
    }))
    shots.value.push(...newShots)
    return newShots
  }

  // ========== 计算属性 ==========

  const characterCount = computed(() => characters.value.length)
  const sceneCount = computed(() => scenes.value.length)
  const shotCount = computed(() => shots.value.length)

  return {
    // 状态
    currentScript,
    scripts,
    characters,
    scenes,
    shots,
    activeTab,

    // 计算属性
    characterCount,
    sceneCount,
    shotCount,

    // 剧本操作
    createScript,
    loadScript,
    updateScript,
    deleteScript,

    // 角色操作
    addCharacter,
    updateCharacter,
    deleteCharacter,

    // 场景操作
    addScene,
    updateScene,
    deleteScene,

    // 分镜操作
    addShot,
    updateShot,
    deleteShot,
    addShots
  }
})
