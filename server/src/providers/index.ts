/**
 * Provider 工厂函数
 */
import { OpenAIProvider } from './openai.js';
import { ChatFireProvider } from './chatfire.js';
import { ClaudeCodeProvider, createClaudeCodeProvider } from './claude-code.js';
import type { BaseProvider } from './base.js';
import type { ProviderConfig } from '../types/index.js';

export function createProvider(config: ProviderConfig): BaseProvider {
  switch (config.type) {
    case 'openai':
      return new OpenAIProvider({
        apiKey: config.apiKey,
        baseUrl: config.baseUrl,
        model: config.model,
      });
    case 'chatfire':
      return new ChatFireProvider(config);
    case 'claude-code':
      return createClaudeCodeProvider(config.workingDir, config.skillsDir);
    case 'custom':
      // 自定义 provider 可以基于 OpenAI 兼容接口
      return new OpenAIProvider({
        apiKey: config.apiKey,
        baseUrl: config.baseUrl,
        model: config.model,
      });
    default:
      throw new Error(`Unknown provider type: ${config.type}`);
  }
}

export { BaseProvider } from './base.js';
export { OpenAIProvider } from './openai.js';
export { ChatFireProvider } from './chatfire.js';
export { ClaudeCodeProvider, createClaudeCodeProvider } from './claude-code.js';
