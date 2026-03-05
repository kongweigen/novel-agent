/**
 * 统一类型定义
 */

// AI Provider 类型
export type ProviderType = 'openai' | 'chatfire' | 'custom' | 'claude-code';

export interface ProviderConfig {
  type: ProviderType;
  apiKey: string;
  baseUrl?: string;
  model?: string;
  timeout?: number;
  // Claude Code 专用配置
  workingDir?: string;
  skillsDir?: string;
}

// Claude Code 配置
export interface ClaudeCodeConfig {
  enabled: boolean;
  skillsDir: string;
  workingDir?: string;
}

// 流式回调
export interface StreamCallback {
  (data: string): void;
}

// Provider 接口
export interface LLMProvider {
  chat(messages: Message[], options?: ChatOptions): Promise<ChatResponse>;
  streamChat(messages: Message[], options?: ChatOptions): AsyncGenerator<string>;
}

export interface ChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface ChatResponse {
  content: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// 工作流节点类型
export type NodeType =
  | 'llm'           // LLM 对话
  | 'image'         // 图像生成
  | 'video'         // 视频生成
  | 'text'          // 文本/输入
  | 'condition'     // 条件分支
  | 'merge'         // 合并节点
  | 'parallel'      // 并行执行
  | 'imageEdit'     // 图像编辑
  | 'imageInpaint'  // 图像重绘
  | 'router'        // 路由节点
  | 'output';       // 输出节点

export interface WorkflowNode {
  id: string;
  type: NodeType;
  label: string;
  config: NodeConfig;
  inputs?: string[];  // 输入节点 ID
  outputs?: string[]; // 输出节点 ID
}

// 节点配置 - 使用 any 简化，实际运行时根据 type 处理
export interface NodeConfig {
  [key: string]: any;
}

export interface LLMNodeConfig {
  systemPrompt?: string;
  promptTemplate?: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface ImageNodeConfig {
  promptTemplate?: string;
  model?: string;
  size?: '256x256' | '512x512' | '1024x1024' | '1792x1024' | '1024x1792';
  quality?: 'standard' | 'hd';
  style?: 'natural' | 'vivid' | 'anime';
}

export interface VideoNodeConfig {
  promptTemplate?: string;
  duration?: number; // 秒
  model?: string;
}

export interface TextNodeConfig {
  promptTemplate?: string;
}

export interface ConditionNodeConfig {
  condition: string; // 条件表达式，如 "{{input.length}} > 10"
  trueNodeId?: string;
  falseNodeId?: string;
}

export interface MergeNodeConfig {
  strategy: 'concat' | 'first' | 'last' | 'custom';
  customTemplate?: string;
}

export interface ParallelNodeConfig {
  nodes: string[]; // 并行执行的节点 ID
}

export interface RouterNodeConfig {
  routes: Array<{
    name: string;
    condition: string;
    nodeId: string;
  }>;
  defaultNodeId?: string;
}

export interface OutputNodeConfig {
  format: 'text' | 'json' | 'image' | 'video';
}

export interface WorkflowEdge {
  source: string;
  target: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface WorkflowDefinition {
  id?: string;
  name: string;
  description?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  variables?: Record<string, any>; // 工作流变量
}

// Agent 定义
export interface Agent {
  id: string;
  name: string;
  description: string;
  workflow: WorkflowDefinition;
  provider?: ProviderConfig;
  isPreset: boolean;
  createdAt: number;
  updatedAt: number;
}

// 工作流执行请求
export interface ExecuteWorkflowRequest {
  workflow: WorkflowDefinition;
  input: Record<string, any>;
  provider?: ProviderConfig;
}

// 工作流执行状态
export type ExecutionStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface WorkflowExecution {
  id: string;
  workflowId?: string;
  status: ExecutionStatus;
  currentNode?: string;
  result?: any;
  error?: string;
  startedAt: number;
  completedAt?: number;
  logs: ExecutionLog[];
}

export interface ExecutionLog {
  timestamp: number;
  nodeId?: string;
  type: 'info' | 'success' | 'error' | 'progress';
  message: string;
  data?: any;
}

// SSE 事件类型
export type SSEEventType = 'result' | 'error' | 'progress' | 'done';

export interface SSEEvent {
  type: SSEEventType;
  data: any;
}
