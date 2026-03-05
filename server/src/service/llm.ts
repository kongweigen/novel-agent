/**
 * LLM API Service
 */

const DEFAULT_BASE_URL = 'https://api.chatfire.site';

/**
 * LLM 请求参数
 */
export interface LLMRequest {
  apiKey: string;
  baseUrl?: string;
  model: string;
  messages: Array<{ role: string; content: string }>;
  temperature?: number;
  maxTokens?: number;
}

/**
 * 调用 LLM API
 */
export async function callLLM(request: LLMRequest): Promise<string> {
  const { apiKey, baseUrl, model, messages, temperature, maxTokens } = request;
  const url = `${baseUrl || DEFAULT_BASE_URL}/v1/chat/completions`;

  const body: Record<string, any> = {
    model,
    messages,
    temperature: temperature ?? 0.7,
  };

  if (maxTokens) {
    body.max_tokens = maxTokens;
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`LLM API error: ${response.status} ${error}`);
  }

  const data = await response.json() as any;
  return data.choices[0]?.message?.content || '';
}
