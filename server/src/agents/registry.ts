/**
 * Agent 注册表 - 管理预设和自定义 Agent
 */
import { v4 as uuidv4 } from 'uuid';
import type { Agent } from '../types/index.js';
import { PRESET_AGENTS } from './presets.js';

// 内存存储（生产环境可替换为数据库）
const customAgents: Map<string, Agent> = new Map();

export class AgentRegistry {
  /**
   * 获取所有 Agent（包括预设和自定义）
   */
  getAll(): Agent[] {
    return [...PRESET_AGENTS, ...customAgents.values()];
  }

  /**
   * 获取预设 Agent
   */
  getPreset(): Agent[] {
    return PRESET_AGENTS;
  }

  /**
   * 获取自定义 Agent
   */
  getCustom(): Agent[] {
    return [...customAgents.values()];
  }

  /**
   * 根据 ID 获取 Agent
   */
  getById(id: string): Agent | undefined {
    const preset = PRESET_AGENTS.find(a => a.id === id);
    if (preset) return preset;
    return customAgents.get(id);
  }

  /**
   * 创建自定义 Agent
   */
  create(agent: Omit<Agent, 'id' | 'isPreset' | 'createdAt' | 'updatedAt'>): Agent {
    const newAgent: Agent = {
      ...agent,
      id: `custom-${uuidv4()}`,
      isPreset: false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    customAgents.set(newAgent.id, newAgent);
    return newAgent;
  }

  /**
   * 更新自定义 Agent
   */
  update(id: string, updates: Partial<Agent>): Agent | undefined {
    const agent = customAgents.get(id);
    if (!agent) return undefined;

    const updated = {
      ...agent,
      ...updates,
      id: agent.id, // 保持 ID 不变
      isPreset: false, // 保持非预设
      createdAt: agent.createdAt,
      updatedAt: Date.now(),
    };
    customAgents.set(id, updated);
    return updated;
  }

  /**
   * 删除自定义 Agent
   */
  delete(id: string): boolean {
    return customAgents.delete(id);
  }
}

export const agentRegistry = new AgentRegistry();
