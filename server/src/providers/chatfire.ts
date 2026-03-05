/**
 * ChatFire Provider 适配器
 */
import { BaseProvider } from './base.js';
import type { Message, ChatOptions, ChatResponse, ProviderConfig } from '../types/index.js';

export class ChatFireProvider extends BaseProvider {
  constructor(config: ProviderConfig) {
    super({
      type: 'chatfire',
      apiKey: config.apiKey,
      baseUrl: config.baseUrl || 'https://api.chatfire.site/v1',
      model: config.model,
    });
  }

  async chat(messages: Message[], options?: ChatOptions): Promise<ChatResponse> {
    const model = this.getModel(options);
    const url = `${this.getBaseUrl()}/chat/completions`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model,
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.json() as any;
      throw new Error(error?.error?.message || 'ChatFire request failed');
    }

    const data = await response.json() as any;
    return {
      content: data.choices?.[0]?.message?.content || '',
      model: data.model,
      usage: data.usage,
    };
  }

  async *streamChat(
    messages: Message[],
    options?: ChatOptions
  ): AsyncGenerator<string> {
    const model = this.getModel(options);
    const url = `${this.getBaseUrl()}/chat/completions`;

    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        model,
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json() as any;
      throw new Error(error?.error?.message || 'ChatFire stream failed');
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
        if (data === '[DONE]') return;

        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) yield content;
        } catch {
          // Skip invalid JSON
        }
      }
    }
  }
}
