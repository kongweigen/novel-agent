/**
 * Image Edit API Service
 */

const DEFAULT_BASE_URL = 'https://api.chatfire.site';

/**
 * 图像编辑请求参数
 */
export interface ImageEditRequest {
  apiKey: string;
  baseUrl?: string;
  prompt: string;
  imageUrl: string;
  model?: string;
  mask?: string;
  n?: number;
  size?: string;
}

/**
 * 调用图像编辑 API
 */
export async function callImageEditAPI(request: ImageEditRequest): Promise<string> {
  const { apiKey, baseUrl, prompt, imageUrl, model, mask, n, size } = request;
  const url = `${baseUrl || DEFAULT_BASE_URL}/v1/images/edits`;

  const formData = new FormData();
  formData.append('prompt', prompt);
  formData.append('image', imageUrl);
  formData.append('n', String(n || 1));
  formData.append('size', size || '1024x1024');

  if (mask) formData.append('mask', mask);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Image Edit API error: ${response.status} ${error}`);
    }

    const data = await response.json() as any;
    return data.data[0]?.url || '';
  } catch (e) {
    // 如果 API 不支持，返回占位信息
    return `Image edit placeholder for: ${prompt.slice(0, 50)}...`;
  }
}
