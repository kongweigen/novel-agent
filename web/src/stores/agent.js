/**
 * Agent Store - Agent 状态管理
 * 管理对话流、结果和执行状态
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAgentStore = defineStore('agent', () => {
  // 对话消息列表
  const messages = ref([])

  // 结果状态
  const textResult = ref('')
  const imageResults = ref([])
  const videoResult = ref(null)

  // 执行状态
  const isExecuting = ref(false)
  const currentStep = ref('')
  const executionProgress = ref(0)

  // 当前工作流类型
  const currentWorkflowType = ref('NORMAL') // 'NORMAL' | 'HIGH_PRECISION'

  // 添加消息
  const addMessage = (message) => {
    messages.value.push({
      ...message,
      timestamp: Date.now()
    })
  }

  // 清空对话
  const clearChat = () => {
    messages.value = []
    textResult.value = ''
    imageResults.value = []
    videoResult.value = null
    isExecuting.value = false
    currentStep.value = ''
    executionProgress.value = 0
  }

  // 设置文本结果
  const setTextResult = (text) => {
    textResult.value = text
  }

  // 添加图片结果
  const addImageResult = (image) => {
    imageResults.value.push(image)
  }

  // 设置视频结果
  const setVideoResult = (video) => {
    videoResult.value = video
  }

  // 设置执行状态
  const setExecuting = (executing, step = '', progress = 0) => {
    isExecuting.value = executing
    currentStep.value = step
    executionProgress.value = progress
  }

  // 设置工作流类型
  const setWorkflowType = (type) => {
    currentWorkflowType.value = type
  }

  // 获取所有结果
  const allResults = computed(() => {
    return {
      text: textResult.value,
      images: imageResults.value,
      video: videoResult.value
    }
  })

  return {
    messages,
    textResult,
    imageResults,
    videoResult,
    isExecuting,
    currentStep,
    executionProgress,
    currentWorkflowType,
    addMessage,
    clearChat,
    setTextResult,
    addImageResult,
    setVideoResult,
    setExecuting,
    setWorkflowType,
    allResults
  }
})
