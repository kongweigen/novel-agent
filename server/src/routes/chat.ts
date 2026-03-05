/**
 * Agent Chat API 路由
 * 处理流式对话和广告工作流执行
 */
import { Router } from 'express'
import { getProviders } from '../db/queries.js'

export const chatRouter = Router()

/**
 * 获取默认 Provider
 */
function getDefaultProvider() {
  const providers = getProviders()
  // 优先获取默认 provider，否则返回第一个
  const defaultProvider = providers.find(p => p.is_default === 1) || providers[0]
  return defaultProvider
}


/**
 * GET /api/agent/result
 * 获取当前结果
 */
chatRouter.get('/result', (req, res) => {
  // TODO: 从会话存储获取结果
  res.json({})
})

/**
 * GET /api/agent/history
 * 获取对话历史
 */
chatRouter.get('/history', (req, res) => {
  // TODO: 从会话存储获取历史
  res.json({ messages: [] })
})
