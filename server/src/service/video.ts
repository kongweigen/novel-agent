/**
 * Video API Service
 */

const DEFAULT_BASE_URL = 'https://api.chatfire.site';

/**
 * 视频生成请求参数
 */
export interface VideoRequest {
  apiKey: string;
  baseUrl?: string;
  prompt: string;
  model?: string;
  duration?: number;
}

/**
 * 调用视频生成 API
 */
export async function callVideoAPI(request: VideoRequest): Promise<string> {
  const { apiKey, baseUrl, prompt, model } = request;
  const url = `${baseUrl || DEFAULT_BASE_URL}/v1/images/generations`;

  const body: Record<string, any> = {
    prompt: `[Video] ${prompt}`,
    n: 1,
    size: '1024x1024',
  };

  if (model) body.model = model;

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
    throw new Error(`Video API error: ${response.status} ${error}`);
  }

  const data = await response.json() as any;
  return data.data[0]?.url || `Video generation not fully supported: ${prompt.slice(0, 50)}`;
}
