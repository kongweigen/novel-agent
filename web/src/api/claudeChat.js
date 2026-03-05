/**
 * Claude Chat API - 智能问答 API 客户端
 * 处理与后端的流式对话通信
 */
const BASE_URL = '' // 使用相对路径

/**
 * 解析 SSE 流
 */
async function* parseSSEStream(response) {
  const reader = response.body.getReader()
  const decoder = new TextDecoder()

  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })

    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6)
        if (data === '[DONE]') {
          return
        }
        try {
          yield JSON.parse(data)
        } catch (e) {
          console.warn('Failed to parse SSE data:', data)
        }
      }
    }
  }
}

/**
 * Claude Chat API
 */
export const claudeChatApi = {
  /**
   * 流式对话
   * @param {string} message - 用户消息
   * @param {object} options - 选项
   * @param {string} options.sessionId - 会话 ID（用于多轮对话）
   * @param {boolean} options.restart - 是否重启实例
   * @param {string} options.role - 角色 ID
   */
  async *chat(message, options = {}) {
    const response = await fetch(`${BASE_URL}/api/claude/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message,
        sessionId: options.sessionId || null,
        restart: options.restart || false,
        role: options.role || null
      })
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.message || '请求失败')
    }

    yield* parseSSEStream(response)
  },

  /**
   * 停止对话
   */
  async stop() {
    const response = await fetch(`${BASE_URL}/api/claude/stop`, {
      method: 'POST'
    })
    if (!response.ok) {
      throw new Error('停止失败')
    }
    return response.json()
  },

  /**
   * 获取状态
   */
  async getStatus() {
    const response = await fetch(`${BASE_URL}/api/claude/status`)
    if (!response.ok) {
      throw new Error('获取状态失败')
    }
    return response.json()
  },

  /**
   * 重启实例
   */
  async restart() {
    const response = await fetch(`${BASE_URL}/api/claude/restart`, {
      method: 'POST'
    })
    if (!response.ok) {
      throw new Error('重启失败')
    }
    return response.json()
  }
}

export default claudeChatApi
