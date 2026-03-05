/**
 * Claude Chat API 路由
 * 使用 Claude Code 实例进行对话
 */
import { Router } from 'express'
import { getClaudeAgent, createClaudeAgent, destroyClaudeAgent } from '../agents/claude-agent.js'
import { getAllRoles, getRoleConfig } from '../agents/roles.js'

export const claudeChatRouter = Router()

/**
 * POST /api/claude/chat
 * 使用 Claude Code 进行对话
 * @param {boolean} stream - 是否使用流式返回，默认 false
 */
claudeChatRouter.post('/chat', async (req, res) => {
  const { message, sessionId: clientSessionId, restart = false, role, stream = false } = req.body

  if (!message) {
    res.status(400).json({ error: 'Missing message' })
    return
  }

  // 获取角色配置
  const roleConfig = role ? getRoleConfig(role) : null
  const roleInfo = roleConfig ? { id: roleConfig.id, name: roleConfig.name } : null

  // 设置 SSE 响应头
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  // 发送消息函数
  const sendEvent = (type: string, data: any) => {
    if (res.writableEnded) return
    res.write(`data: ${JSON.stringify({ type, data })}\n\n`)
  }

  try {
    // 如果需要重启，创建新实例（同时清除角色相关的实例）
    if (restart) {
      destroyClaudeAgent(role || undefined)
      sendEvent('info', { message: 'Claude Code 实例已重启' })
    }

    // 获取 Agent 实例（根据 role 创建）
    const agent = getClaudeAgent({ role: role || undefined })

    // 发送角色信息
    if (roleInfo) {
      sendEvent('role', { role: roleInfo })
    }

    // 如果客户端传递了 sessionId，使用它
    if (clientSessionId && !restart) {
      sendEvent('info', { message: `恢复会话: ${clientSessionId}` })
    }

    sendEvent('info', { message: '正在连接 Claude Code...' })

    if (stream) {
      // 流式返回：实时推送内容到客户端
      const provider = (agent as any).provider

      // 监听内容事件
      const contentHandler = (text: string) => {
        sendEvent('content', { text })
      }

      const toolHandler = (tool: any) => {
        sendEvent('tool', tool)
      }

      const toolResultHandler = (result: any) => {
        sendEvent('tool-result', result)
      }

      provider.on('content', contentHandler)
      provider.on('tool', toolHandler)
      provider.on('tool-result', toolResultHandler)

      // 发送消息
      const chatResult = await agent.chat(message, clientSessionId)

      // 移除监听器
      provider.off('content', contentHandler)
      provider.off('tool', toolHandler)
      provider.off('tool-result', toolResultHandler)

      // 发送完成事件
      sendEvent('result', { content: chatResult.content, sessionId: chatResult.sessionId, role: roleInfo })
      sendEvent('done', { success: true, sessionId: chatResult.sessionId, role: roleInfo })
    } else {
      // 非流式：等待完整响应
      const result = await agent.chat(message, clientSessionId)

      // 发送完成事件，包含 sessionId 和角色信息
      sendEvent('result', { content: result.content, sessionId: result.sessionId, role: roleInfo })
      sendEvent('done', { success: true, sessionId: result.sessionId, role: roleInfo })
    }

  } catch (error) {
    console.error('Claude Chat error:', error)
    sendEvent('error', {
      message: error instanceof Error ? error.message : '对话失败'
    })
  } finally {
    res.end()
  }
})

/**
 * GET /api/claude/roles
 * 获取角色列表
 */
claudeChatRouter.get('/roles', async (req, res) => {
  try {
    const roles = getAllRoles()
    res.json({
      roles: roles.map(r => ({
        id: r.id,
        name: r.name,
        description: r.description
      }))
    })
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to get roles'
    })
  }
})

/**
 * GET /api/claude/status
 * 获取 Claude Code 状态
 */
claudeChatRouter.get('/status', async (req, res) => {
  try {
    const agent = getClaudeAgent()

    res.json({
      running: agent.isRunning(),
      historyLength: agent.getHistory().length,
      sessionId: agent.getSessionId()
    })
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to get status'
    })
  }
})

/**
 * POST /api/claude/stop
 * 停止 Claude Code 实例
 */
claudeChatRouter.post('/stop', async (req, res) => {
  try {
    destroyClaudeAgent()
    res.json({ success: true, message: 'Claude Code 已停止' })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to stop'
    })
  }
})

/**
 * POST /api/claude/restart
 * 重启 Claude Code 实例
 */
claudeChatRouter.post('/restart', async (req, res) => {
  try {
    destroyClaudeAgent()

    // 创建新实例并初始化
    const agent = createClaudeAgent()
    await agent.initialize()

    res.json({ success: true, message: 'Claude Code 已重启' })
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to restart'
    })
  }
})
