/**
 * Agent 服务端 API 客户端
 * 用于前端项目调用 Agent 服务端
 */

const DEFAULT_BASE_URL = 'http://localhost:3001';

interface ProviderConfig {
  type: 'openai' | 'chatfire' | 'custom';
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

interface WorkflowNode {
  id: string;
  type: string;
  label: string;
  config: Record<string, any>;
  inputs?: string[];
  outputs?: string[];
}

interface WorkflowEdge {
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

interface WorkflowDefinition {
  id?: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  variables?: Record<string, any>;
}

interface Agent {
  id: string;
  name: string;
  description: string;
  workflow: WorkflowDefinition;
  provider?: ProviderConfig;
  isPreset: boolean;
  createdAt: number;
  updatedAt: number;
}

interface ExecutionLog {
  timestamp: number;
  nodeId?: string;
  type: 'info' | 'success' | 'error' | 'progress';
  message: string;
  data?: any;
}

interface ExecutionResult {
  status: 'completed' | 'failed';
  result?: any;
  error?: string;
}

class AgentServerClient {
  private baseUrl: string;

  constructor(baseUrl: string = DEFAULT_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  /**
   * 获取所有 Agent
   */
  async getAgents(type?: 'preset' | 'custom'): Promise<Agent[]> {
    const url = new URL(`${this.baseUrl}/api/agents`);
    if (type) url.searchParams.set('type', type);
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error('Failed to fetch agents');
    return response.json() as Promise<Agent[]>;
  }

  /**
   * 获取单个 Agent
   */
  async getAgent(id: string): Promise<Agent> {
    const response = await fetch(`${this.baseUrl}/api/agents/${id}`);
    if (!response.ok) throw new Error('Agent not found');
    return response.json() as Promise<Agent>;
  }

  /**
   * 创建自定义 Agent
   */
  async createAgent(data: {
    name: string;
    description?: string;
    workflow: WorkflowDefinition;
    provider?: ProviderConfig;
  }): Promise<Agent> {
    const response = await fetch(`${this.baseUrl}/api/agents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to create agent');
    return response.json() as Promise<Agent>;
  }

  /**
   * 更新 Agent
   */
  async updateAgent(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      workflow: WorkflowDefinition;
      provider: ProviderConfig;
    }>
  ): Promise<Agent> {
    const response = await fetch(`${this.baseUrl}/api/agents/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Failed to update agent');
    return response.json() as Promise<Agent>;
  }

  /**
   * 删除 Agent
   */
  async deleteAgent(id: string): Promise<void> {
    const response = await fetch(`${this.baseUrl}/api/agents/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete agent');
  }

  /**
   * 执行工作流
   * @param workflow 工作流定义
   * @param input 输入数据
   * @param provider 可选的 Provider 配置
   * @returns Promise<ExecutionResult> 执行结果
   */
  async executeWorkflow(
    workflow: WorkflowDefinition,
    input: Record<string, any>,
    provider?: ProviderConfig
  ): Promise<ExecutionResult> {
    const response = await fetch(`${this.baseUrl}/api/workflow/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workflow, input, provider }),
    });

    if (!response.ok) {
      const error = await response.json() as any;
      throw new Error(error.error || 'Execution failed');
    }

    return response.json() as Promise<ExecutionResult>;
  }

  /**
   * 执行工作流 (SSE 流式)
   * @param workflow 工作流定义
   * @param input 输入数据
   * @param provider 可选的 Provider 配置
   * @param onProgress 进度回调
   * @returns Promise<ExecutionResult> 执行结果
   */
  async executeWorkflowStream(
    workflow: WorkflowDefinition,
    input: Record<string, any>,
    provider: ProviderConfig | undefined,
    onProgress: (log: ExecutionLog) => void
  ): Promise<ExecutionResult> {
    return new Promise((resolve, reject) => {
      const eventSource = new EventSource(
        `${this.baseUrl}/api/workflow/execute?workflow=${encodeURIComponent(JSON.stringify(workflow))}&input=${encodeURIComponent(JSON.stringify(input))}`
      );

      let result: ExecutionResult | null = null;

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === 'progress' || data.type === 'result') {
            onProgress(data.data);
          } else if (data.type === 'done') {
            result = data.data;
            eventSource.close();
            resolve(result!);
          }
        } catch (e) {
          reject(e);
        }
      };

      eventSource.onerror = (error) => {
        eventSource.close();
        reject(error);
      };
    });
  }

  /**
   * 使用 fetch 实现 SSE 流式执行
   * 兼容不支持 EventSource 的环境
   */
  async executeWorkflowWithFetch(
    workflow: WorkflowDefinition,
    input: Record<string, any>,
    provider: ProviderConfig | undefined,
    onProgress: (log: ExecutionLog) => void
  ): Promise<ExecutionResult> {
    const response = await fetch(`${this.baseUrl}/api/workflow/execute`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ workflow, input, provider }),
    });

    if (!response.ok) {
      const error = await response.json() as any;
      throw new Error(error.error || 'Execution failed');
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data:')) continue;

        const data = trimmed.slice(5).trim();
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          onProgress(parsed);
        } catch {
          // Skip invalid JSON
        }
      }
    }

    // 返回最终结果（需要服务端在 done 事件中发送）
    return { status: 'completed' };
  }

  /**
   * 获取执行状态
   */
  async getExecutionStatus(id: string): Promise<{
    id: string;
    status: string;
    currentNode?: string;
    result?: any;
    error?: string;
    logs: ExecutionLog[];
  }> {
    const response = await fetch(`${this.baseUrl}/api/workflow/status/${id}`);
    if (!response.ok) throw new Error('Execution not found');
    return response.json() as Promise<{
      id: string;
      status: string;
      currentNode?: string;
      result?: any;
      error?: string;
      logs: ExecutionLog[];
    }>;
  }

  /**
   * 获取支持的 Provider 列表
   */
  async getProviders(): Promise<Array<{
    type: string;
    name: string;
    models: string[];
    defaultBaseUrl: string;
  }>> {
    const response = await fetch(`${this.baseUrl}/api/config/providers`);
    if (!response.ok) throw new Error('Failed to fetch providers');
    return response.json() as Promise<Array<{
      type: string;
      name: string;
      models: string[];
      defaultBaseUrl: string;
    }>>;
  }

  /**
   * 验证 Provider 配置
   */
  async validateProvider(config: {
    type: string;
    apiKey: string;
    baseUrl?: string;
    model?: string;
  }): Promise<{ valid: boolean; message: string }> {
    const response = await fetch(`${this.baseUrl}/api/config/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    return response.json() as Promise<{ valid: boolean; message: string }>;
  }
}

// 导出单例
export const agentClient = new AgentServerClient();

// 导出类
export { AgentServerClient };
export default agentClient;
