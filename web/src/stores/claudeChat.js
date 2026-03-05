/**
 * Claude Chat Store - 智能问答状态管理
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'

// 角色选项
export const roleOptions = [
  { label: '智能问答', value: null, description: '通用对话' },
  { label: '导演', value: 'director', description: '剧本分析、审核' },
  { label: '服化道', value: 'art-designer', description: '视觉设计' },
  { label: '分镜师', value: 'storyboard-artist', description: '分镜创作' }
]

export const useClaudeChatStore = defineStore('claudeChat', () => {
  // 当前角色
  const currentRole = ref(null)

  // 会话 ID
  const sessionId = ref(null)

  // 对话消息列表
  const messages = ref([])

  // 执行状态
  const isExecuting = ref(false)
  const currentStep = ref('')

  // 设置会话 ID
  const setSessionId = (id) => {
    sessionId.value = id
  }

  // 设置当前角色
  const setCurrentRole = (role) => {
    currentRole.value = role
  }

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
    sessionId.value = null
  }

  // 设置执行状态
  const setExecuting = (executing, step = '') => {
    isExecuting.value = executing
    currentStep.value = step
  }

  // 更新最后一条消息
  const updateLastMessage = (content) => {
    if (messages.value.length > 0) {
      const lastMsg = messages.value[messages.value.length - 1]
      if (lastMsg.role === 'assistant') {
        lastMsg.content = content
      }
    }
  }

  return {
    currentRole,
    roleOptions,
    sessionId,
    messages,
    isExecuting,
    currentStep,
    setSessionId,
    setCurrentRole,
    addMessage,
    clearChat,
    setExecuting,
    updateLastMessage
  }
})
