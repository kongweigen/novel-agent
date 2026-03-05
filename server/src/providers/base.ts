/**
 * Provider 基础接口
 */
import type { LLMProvider, Message, ChatOptions, ChatResponse, ProviderConfig } from '../types/index.js';

export abstract class BaseProvider implements LLMProvider {
  protected config: ProviderConfig;

  constructor(config: ProviderConfig) {
    this.config = config;
  }

  abstract chat(messages: Message[], options?: ChatOptions): Promise<ChatResponse>;

  abstract streamChat(
    messages: Message[],
    options?: ChatOptions
  ): AsyncGenerator<string>;

  protected getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`,
    };
  }

  protected getModel(options?: ChatOptions): string {
    return options?.model || this.config.model || 'gpt-4';
  }

  protected getBaseUrl(): string {
    return this.config.baseUrl || 'https://api.openai.com/v1';
  }
}
