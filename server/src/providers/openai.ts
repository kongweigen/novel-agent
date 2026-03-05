/**
 * OpenAI Provider 适配器
 */
import OpenAI from 'openai';
import { BaseProvider } from './base.js';
import type { Message, ChatOptions, ChatResponse } from '../types/index.js';

export class OpenAIProvider extends BaseProvider {
  private client: OpenAI;

  constructor(config: { apiKey: string; baseUrl?: string; model?: string }) {
    super({
      type: 'openai',
      apiKey: config.apiKey,
      baseUrl: config.baseUrl,
      model: config.model,
    });

    this.client = new OpenAI({
      apiKey: config.apiKey,
      baseURL: config.baseUrl,
    });
  }

  async chat(messages: Message[], options?: ChatOptions): Promise<ChatResponse> {
    const model = this.getModel(options);

    const response = await this.client.chat.completions.create({
      model,
      messages: messages as any,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens,
      stream: false,
    });

    const choice = response.choices[0];
    return {
      content: choice.message.content || '',
      model: response.model,
      usage: response.usage ? {
        promptTokens: response.usage.prompt_tokens,
        completionTokens: response.usage.completion_tokens,
        totalTokens: response.usage.total_tokens,
      } : undefined,
    };
  }

  async *streamChat(
    messages: Message[],
    options?: ChatOptions
  ): AsyncGenerator<string> {
    const model = this.getModel(options);

    const stream = await this.client.chat.completions.create({
      model,
      messages: messages as any,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        yield content;
      }
    }
  }
}
