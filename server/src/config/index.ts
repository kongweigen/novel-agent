/**
 * 配置模块
 * 提供 Claude Code 和 Skills 相关的配置
 */

import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 默认配置
const DEFAULT_WORKING_DIR = path.resolve(__dirname, '../../')
const DEFAULT_SKILLS_DIR = path.resolve(__dirname, '../../skills')

// 运行时配置
let config = {
  workingDir: DEFAULT_WORKING_DIR,
  skillsDir: DEFAULT_SKILLS_DIR,
  claudeCodeEnabled: false
}

/**
 * 初始化配置
 */
export function initConfig(options?: {
  workingDir?: string
  skillsDir?: string
  claudeCodeEnabled?: boolean
}): void {
  if (options) {
    if (options.workingDir) {
      config.workingDir = options.workingDir
    }
    if (options.skillsDir) {
      config.skillsDir = options.skillsDir
    }
    if (options.claudeCodeEnabled !== undefined) {
      config.claudeCodeEnabled = options.claudeCodeEnabled
    }
  }
}

/**
 * 获取工作目录
 */
export function getWorkingDir(): string {
  return config.workingDir
}

/**
 * 获取 Skills 目录
 */
export function getSkillsDir(): string {
  return config.skillsDir
}

/**
 * 是否启用 Claude Code
 */
export function isClaudeCodeEnabled(): boolean {
  return config.claudeCodeEnabled
}

/**
 * 设置 Claude Code 启用状态
 */
export function setClaudeCodeEnabled(enabled: boolean): void {
  config.claudeCodeEnabled = enabled
}

export default config
