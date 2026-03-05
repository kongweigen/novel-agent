/**
 * Image API Service
 */

const DEFAULT_BASE_URL = 'https://api.chatfire.site';

/**
 * 图像生成请求参数
 */
export interface ImageRequest {
  apiKey: string;
  baseUrl?: string;
  prompt: string;
  model?: string;
  size?: string;
  quality?: string;
  style?: string;
  n?: number;
}

/**
 * 调用图像生成 API
 */
export async function callImageAPI(request: ImageRequest): Promise<string> {
  const { apiKey, baseUrl, prompt, model, size, quality, style, n } = request;
  const url = `${baseUrl || DEFAULT_BASE_URL}/v1/images/generations`;

  const body: Record<string, any> = {
    prompt,
    n: n || 1,
    size: size || '2048x2048',
  };

  if (quality) body.quality = quality;
  if (style) body.style = style;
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
    throw new Error(`Image API error: ${response.status} ${error}`);
  }

  const data = await response.json() as any;
  return data.data[0]?.url || '';
}
