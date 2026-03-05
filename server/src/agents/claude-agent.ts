/**
 * Claude Agent
 * 管理 Claude Code 实例的生命周期和对话
 */

import { ClaudeCodeProvider, ChatResult } from '../providers/claude-code.js'
import { getRoleConfig, type RoleConfig } from './roles.js'

// 单例实例
let claudeAgentInstance: ClaudeAgent | null = null

// 角色特定的 Agent 实例映射
const roleAgents: Map<string, ClaudeAgent> = new Map()

export interface ClaudeAgentOptions {
  role?: string
  systemPrompt?: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface ClaudeAgentResponse {
  content: string
  sessionId: string
}

export class ClaudeAgent {
  private provider: ClaudeCodeProvider
  private isInitialized: boolean = false
  private messageHistory: ChatMessage[] = []
  private role: string | null = null
  private systemPrompt: string = ''

  constructor(options: ClaudeAgentOptions = {}) {
    this.provider = new ClaudeCodeProvider()

    // 如果指定了 role，获取对应的 system prompt
    if (options.role) {
      const roleConfig = getRoleConfig(options.role)
      if (roleConfig) {
        this.role = options.role
        this.systemPrompt = roleConfig.systemPrompt
        console.log(`[ClaudeAgent] 使用角色: ${roleConfig.name}, systemPrompt: ${this.systemPrompt.substring(0, 50)}...`)
      }
    }

    // 如果直接指定了 system prompt
    if (options.systemPrompt) {
      this.systemPrompt = options.systemPrompt
    }
  }

  /**
   * 初始化 Agent
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return
    }

    // 启动 Claude Code 进程
    await this.provider.start()
    this.isInitialized = true
    console.log('[ClaudeAgent] Initialized successfully')
  }

  /**
   * 发送消息
   */
  async chat(message: string, sessionId?: string): Promise<ClaudeAgentResponse> {
    if (!this.isInitialized) {
      await this.initialize()
    }

    // 如果有 system prompt，附加到消息前面
    let fullMessage = message
    if (this.systemPrompt) {
      fullMessage = `[System]\n${this.systemPrompt}\n\n[User]\n${message}`
    }

    // 添加到历史记录
    this.messageHistory.push({ role: 'user', content: message })

    try {
      const result: ChatResult = await this.provider.chat(fullMessage, sessionId)
      this.messageHistory.push({ role: 'assistant', content: result.response })
      return { content: result.response, sessionId: result.sessionId }
    } catch (error) {
      console.error('[ClaudeAgent] Chat error:', error)
      throw error
    }
  }

  /**
   * 流式发送消息
   */
  async *chatStream(message: string, sessionId?: string): AsyncGenerator<string> {
    if (!this.isInitialized) {
      await this.initialize()
    }

    this.messageHistory.push({ role: 'user', content: message })

    const result = await this.provider.chat(message, sessionId)
    this.messageHistory.push({ role: 'assistant', content: result.response })
    yield result.response
  }

  /**
   * 停止 Agent
   */
  stop(): void {
    this.provider.stop()
    this.isInitialized = false
    this.messageHistory = []
    console.log('[ClaudeAgent] Stopped')
  }

  /**
   * 获取消息历史
   */
  getHistory(): ChatMessage[] {
    return [...this.messageHistory]
  }

  /**
   * 检查是否正在运行
   */
  isRunning(): boolean {
    return this.provider.getIsRunning()
  }

  /**
   * 获取当前 sessionId
   */
  getSessionId(): string {
    return this.provider.getSessionId() || ''
  }
}

/**
 * 获取 Claude Agent 单例
 */
export function getClaudeAgent(options?: ClaudeAgentOptions): ClaudeAgent {
  const role = options?.role

  // 如果指定了 role，使用角色特定的实例
  if (role) {
    const existingAgent = roleAgents.get(role)
    if (existingAgent) {
      return existingAgent
    }
    const newAgent = new ClaudeAgent({ role })
    roleAgents.set(role, newAgent)
    return newAgent
  }

  // 否则使用全局单例
  if (!claudeAgentInstance) {
    claudeAgentInstance = new ClaudeAgent()
  }
  return claudeAgentInstance
}

/**
 * 创建新的 Claude Agent 实例
 */
export function createClaudeAgent(options?: ClaudeAgentOptions): ClaudeAgent {
  return new ClaudeAgent(options)
}

/**
 * 停止并销毁单例
 */
export function destroyClaudeAgent(role?: string): void {
  // 如果指定了 role，销毁角色特定的实例
  if (role) {
    const agent = roleAgents.get(role)
    if (agent) {
      agent.stop()
      roleAgents.delete(role)
    }
    return
  }

  // 否则销毁全局单例和所有角色实例
  if (claudeAgentInstance) {
    claudeAgentInstance.stop()
    claudeAgentInstance = null
  }
  // 销毁所有角色实例
  for (const agent of roleAgents.values()) {
    agent.stop()
  }
  roleAgents.clear()
}

export default {
  ClaudeAgent,
  getClaudeAgent,
  createClaudeAgent,
  destroyClaudeAgent
}
