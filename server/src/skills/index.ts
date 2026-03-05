/**
 * Skills Module
 * 提供 Skills 的加载、查询和调用功能
 */

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { getSkillsDir } from '../config/index.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export interface Skill {
  name: string
  description: string
  path: string
}

// 内存中缓存已加载的 skills
let loadedSkills: Skill[] = []
let isLoaded = false

/**
 * 加载内置 Skills
 * 扫描 skills 目录下的所有技能
 */
export async function loadBuiltInSkills(): Promise<void> {
  if (isLoaded) {
    return
  }

  const skillsDir = getSkillsDir()

  if (!fs.existsSync(skillsDir)) {
    console.log('[Skills] Skills directory not found:', skillsDir)
    loadedSkills = []
    isLoaded = true
    return
  }

  // 扫描 skills 目录
  const entries = fs.readdirSync(skillsDir, { withFileTypes: true })

  for (const entry of entries) {
    if (entry.isDirectory()) {
      const skillPath = path.join(skillsDir, entry.name)
      const skillMdPath = path.join(skillPath, 'SKILL.md')

      if (fs.existsSync(skillMdPath)) {
        try {
          const content = fs.readFileSync(skillMdPath, 'utf-8')
          // 从 SKILL.md 中提取描述（第一行或 # 标题后的内容）
          const description = extractSkillDescription(content)

          loadedSkills.push({
            name: entry.name.replace(/-skill$/, ''), // 去掉 -skill 后缀
            description,
            path: skillPath
          })
        } catch (err) {
          console.error(`[Skills] Error loading skill ${entry.name}:`, err)
        }
      }
    }
  }

  isLoaded = true
  console.log(`[Skills] Loaded ${loadedSkills.length} skills:`, loadedSkills.map(s => s.name).join(', '))
}

/**
 * 从 SKILL.md 内容中提取描述
 */
function extractSkillDescription(content: string): string {
  // 尝试获取第一行非空内容
  const lines = content.split('\n').filter(line => line.trim())

  for (const line of lines) {
    // 跳过标题行
    if (line.startsWith('#')) {
      continue
    }
    // 返回第一个非标题行作为描述
    return line.trim().slice(0, 200)
  }

  return 'No description available'
}

/**
 * 获取所有已加载的 Skills
 */
export function getAllSkills(): Skill[] {
  return [...loadedSkills]
}

/**
 * 根据名称获取 Skill
 */
export function getSkill(name: string): Skill | undefined {
  return loadedSkills.find(s => s.name === name)
}

/**
 * 调用 Skill
 * 注意：这里只是返回 skill 信息，实际执行由 Claude Code 处理
 */
export async function callSkill(skillName: string, params: { input: any }): Promise<any> {
  const skill = getSkill(skillName)

  if (!skill) {
    throw new Error(`Skill not found: ${skillName}`)
  }

  // 返回 skill 信息，实际执行由 Claude Code 通过 --skills 参数处理
  return {
    skill: skillName,
    path: skill.path,
    input: params.input,
    message: `Skill "${skillName}" is available. Claude Code will use it automatically.`
  }
}

/**
 * 重新加载 Skills
 */
export async function reloadSkills(): Promise<void> {
  isLoaded = false
  loadedSkills = []
  await loadBuiltInSkills()
}

export default {
  loadBuiltInSkills,
  getAllSkills,
  getSkill,
  callSkill,
  reloadSkills
}
