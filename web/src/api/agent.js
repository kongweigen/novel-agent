/**
 * Agent API - Agent API 客户端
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
 * Agent API
 */
export const agentApi = {
  /**
   * 流式对话
   * @param {string} message - 用户消息
   * @param {object} options - 选项
   * @param {string} options.adType - 广告类型: 'HIGH_PRECISION' | 'NORMAL'
   */
  async *chat(message, options = {}) {
    const response = await fetch(`${BASE_URL}/api/agent/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        message,
        adType: options.adType || 'NORMAL'
      })
    })

    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      throw new Error(error.message || '请求失败')
    }

    yield* parseSSEStream(response)
  },

  /**
   * 获取当前结果
   */
  async getResult() {
    const response = await fetch(`${BASE_URL}/api/agent/result`)
    if (!response.ok) {
      throw new Error('获取结果失败')
    }
    return response.json()
  },

  /**
   * 获取对话历史
   */
  async getHistory() {
    const response = await fetch(`${BASE_URL}/api/agent/history`)
    if (!response.ok) {
      throw new Error('获取历史失败')
    }
    return response.json()
  }
}

export default agentApi
