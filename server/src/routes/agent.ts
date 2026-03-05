/**
 * Agent API 路由
 */
import { Router } from 'express';
import { agentRegistry } from '../agents/registry.js';
import type { Agent, WorkflowDefinition } from '../types/index.js';
import {
  getAgents,
  getAgentById,
  createAgent,
  updateAgent,
  deleteAgent,
  getWorkflowById,
  createWorkflow,
  updateWorkflow,
  getProviderById,
  DbAgent,
} from '../db/queries.js';

export const agentRouter = Router();

/**
 * 转换数据库 Agent 到 API 响应格式
 */
function toAgentResponse(dbAgent: DbAgent) {
  let workflow: WorkflowDefinition | undefined;
  let provider: any = undefined;

  if (dbAgent.workflow_id) {
    const dbWorkflow = getWorkflowById(dbAgent.workflow_id);
    if (dbWorkflow) {
      workflow = {
        id: dbWorkflow.id,
        name: dbWorkflow.name,
        description: dbWorkflow.description || undefined,
        nodes: JSON.parse(dbWorkflow.nodes),
        edges: JSON.parse(dbWorkflow.edges),
        variables: dbWorkflow.variables ? JSON.parse(dbWorkflow.variables) : undefined,
      };
    }
  }

  if (dbAgent.provider_id) {
    const dbProvider = getProviderById(dbAgent.provider_id);
    if (dbProvider) {
      provider = {
        type: dbProvider.type,
        apiKey: dbProvider.api_key,
        baseUrl: dbProvider.base_url || undefined,
        model: dbProvider.default_model || undefined,
      };
    }
  }

  return {
    id: dbAgent.id,
    name: dbAgent.name,
    description: dbAgent.description,
    workflow,
    provider,
    isPreset: dbAgent.is_preset === 1,
    createdAt: dbAgent.created_at,
    updatedAt: dbAgent.updated_at,
  };
}

/**
 * GET /api/agents
 * 获取所有 Agent
 */
agentRouter.get('/', (req, res) => {
  const { type } = req.query;

  try {
    // 从数据库获取自定义 Agent
    const dbAgents = getAgents();
    const customAgents = dbAgents.map((a) => toAgentResponse(a));

    // 从 registry 获取预设 Agent
    const presetAgents = agentRegistry.getPreset();

    let agents: Agent[];
    if (type === 'preset') {
      agents = presetAgents;
    } else if (type === 'custom') {
      agents = customAgents as Agent[];
    } else {
      agents = [...presetAgents, ...(customAgents as Agent[])];
    }

    res.json(agents);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch agents' });
  }
});

/**
 * GET /api/agents/:id
 * 获取单个 Agent
 */
agentRouter.get('/:id', (req, res) => {
  const { id } = req.params;

  try {
    // 先从数据库查找
    const dbAgent = getAgentById(id);
    if (dbAgent) {
      const agent = toAgentResponse(dbAgent);
      res.json(agent);
      return;
    }

    // 再从 registry 查找预设
    const preset = agentRegistry.getById(id);
    if (preset) {
      res.json(preset);
      return;
    }

    res.status(404).json({ error: 'Agent not found' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch agent' });
  }
});

/**
 * POST /api/agents
 * 创建自定义 Agent
 */
agentRouter.post('/', (req, res) => {
  const { name, description, workflow, provider } = req.body;

  if (!name) {
    res.status(400).json({ error: 'Missing name' });
    return;
  }

  try {
    let workflowId: string | undefined;

    // 保存 workflow 到数据库
    if (workflow) {
      const dbWorkflow = createWorkflow({
        name: workflow.name || name,
        description: workflow.description,
        nodes: workflow.nodes || [],
        edges: workflow.edges || [],
        variables: workflow.variables,
      });
      workflowId = dbWorkflow.id;
    }

    // 保存 agent 到数据库
    const dbAgent = createAgent({
      name,
      description,
      workflowId,
      providerId: provider?.id,
      isPreset: false,
    });

    // 同时添加到内存 registry
    const agentData = {
      name,
      description: description || '',
      workflow: workflow || { name, nodes: [], edges: [] },
      provider,
    };
    agentRegistry.create(agentData);

    const agent = toAgentResponse(dbAgent);
    res.status(201).json(agent);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create agent' });
  }
});

/**
 * PUT /api/agents/:id
 * 更新 Agent
 */
agentRouter.put('/:id', (req, res) => {
  const { id } = req.params;
  const { name, description, workflow, provider } = req.body;

  try {
    // 检查是否为预设 Agent
    const dbAgent = getAgentById(id);
    if (!dbAgent) {
      const preset = agentRegistry.getById(id);
      if (preset?.isPreset) {
        res.status(403).json({ error: 'Cannot modify preset agent' });
        return;
      }
      res.status(404).json({ error: 'Agent not found' });
      return;
    }

    // 更新 workflow
    if (workflow && dbAgent.workflow_id) {
      updateWorkflow(dbAgent.workflow_id, {
        name: workflow.name || name,
        description: workflow.description,
        nodes: workflow.nodes || [],
        edges: workflow.edges || [],
        variables: workflow.variables,
      });
    }

    // 更新 agent
    const updated = updateAgent(id, {
      name,
      description,
      providerId: provider?.id,
    });

    if (!updated) {
      res.status(404).json({ error: 'Agent not found' });
      return;
    }

    // 更新内存 registry
    const agentData = {
      name,
      description,
      workflow,
      provider,
    };
    agentRegistry.update(id, agentData);

    const agent = toAgentResponse(updated);
    res.json(agent);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update agent' });
  }
});

/**
 * DELETE /api/agents/:id
 * 删除自定义 Agent
 */
agentRouter.delete('/:id', (req, res) => {
  const { id } = req.params;

  try {
    // 检查是否为预设 Agent
    const dbAgent = getAgentById(id);
    if (!dbAgent) {
      const preset = agentRegistry.getById(id);
      if (preset?.isPreset) {
        res.status(403).json({ error: 'Cannot delete preset agent' });
        return;
      }
      res.status(404).json({ error: 'Agent not found' });
      return;
    }

    // 从数据库删除
    deleteAgent(id);

    // 从内存 registry 删除
    agentRegistry.delete(id);

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete agent' });
  }
});
