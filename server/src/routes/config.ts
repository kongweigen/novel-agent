/**
 * 配置 API 路由
 */
import { Router } from 'express';
import {
  getProviders,
  getProviderById,
  createProvider,
  updateProvider,
  deleteProvider,
  CreateProviderInput,
} from '../db/queries.js';

export const configRouter = Router();

// 内置 Provider 类型定义
const PROVIDER_TYPES = [
  {
    type: 'openai',
    name: 'OpenAI',
    models: ['gpt-4', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    defaultBaseUrl: 'https://api.openai.com/v1',
  },
  {
    type: 'chatfire',
    name: 'ChatFire',
    models: ['gpt-4', 'gpt-3.5-turbo'],
    defaultBaseUrl: 'https://api.chatfire.site/v1',
  },
  {
    type: 'custom',
    name: '自定义 (OpenAI 兼容)',
    models: [],
    defaultBaseUrl: '',
  },
];

/**
 * GET /api/config/providers
 * 获取支持的 Provider 类型列表
 */
configRouter.get('/providers', (req, res) => {
  res.json(PROVIDER_TYPES);
});

/**
 * GET /api/config/providers/saved
 * 获取已保存的 Provider 配置列表
 */
configRouter.get('/providers/saved', (req, res) => {
  try {
    const providers = getProviders();
    // 不返回 api_key
    const safeProviders = providers.map((p) => ({
      id: p.id,
      type: p.type,
      name: p.name,
      base_url: p.base_url,
      default_model: p.default_model,
      is_default: p.is_default === 1,
      created_at: p.created_at,
      updated_at: p.updated_at,
    }));
    res.json(safeProviders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch providers' });
  }
});

/**
 * GET /api/config/providers/saved/:id
 * 获取单个 Provider 配置
 */
configRouter.get('/providers/saved/:id', (req, res) => {
  const { id } = req.params;
  const provider = getProviderById(id);

  if (!provider) {
    res.status(404).json({ error: 'Provider not found' });
    return;
  }

  // 不返回 api_key
  res.json({
    id: provider.id,
    type: provider.type,
    name: provider.name,
    base_url: provider.base_url,
    default_model: provider.default_model,
    is_default: provider.is_default === 1,
    created_at: provider.created_at,
    updated_at: provider.updated_at,
  });
});

/**
 * POST /api/config/providers/saved
 * 保存 Provider 配置
 */
configRouter.post('/providers/saved', (req, res) => {
  const { name, type, apiKey, baseUrl, defaultModel, isDefault } = req.body;

  if (!name || !type || !apiKey) {
    res.status(400).json({ error: 'Missing name, type, or apiKey' });
    return;
  }

  try {
    const input: CreateProviderInput = {
      name,
      type,
      apiKey,
      baseUrl,
      defaultModel,
      isDefault: isDefault || false,
    };

    const provider = createProvider(input);

    res.json({
      id: provider.id,
      type: provider.type,
      name: provider.name,
      base_url: provider.base_url,
      default_model: provider.default_model,
      is_default: provider.is_default === 1,
      created_at: provider.created_at,
      updated_at: provider.updated_at,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create provider' });
  }
});

/**
 * PUT /api/config/providers/saved/:id
 * 更新 Provider 配置
 */
configRouter.put('/providers/saved/:id', (req, res) => {
  const { id } = req.params;
  const { name, apiKey, baseUrl, defaultModel, isDefault } = req.body;

  try {
    const input: Partial<CreateProviderInput> = {};
    if (name) input.name = name;
    if (apiKey) input.apiKey = apiKey;
    if (baseUrl !== undefined) input.baseUrl = baseUrl;
    if (defaultModel !== undefined) input.defaultModel = defaultModel;
    if (isDefault !== undefined) input.isDefault = isDefault;

    const provider = updateProvider(id, input);

    if (!provider) {
      res.status(404).json({ error: 'Provider not found' });
      return;
    }

    res.json({
      id: provider.id,
      type: provider.type,
      name: provider.name,
      base_url: provider.base_url,
      default_model: provider.default_model,
      is_default: provider.is_default === 1,
      updated_at: provider.updated_at,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update provider' });
  }
});

/**
 * DELETE /api/config/providers/saved/:id
 * 删除 Provider 配置
 */
configRouter.delete('/providers/saved/:id', (req, res) => {
  const { id } = req.params;

  try {
    deleteProvider(id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete provider' });
  }
});

/**
 * POST /api/config/validate
 * 验证 Provider 配置
 */
configRouter.post('/validate', async (req, res) => {
  const { type, apiKey, baseUrl, model } = req.body;

  if (!apiKey) {
    res.status(400).json({ error: 'Missing apiKey' });
    return;
  }

  try {
    // 动态导入避免循环依赖
    const { createProvider } = await import('../providers/index.js');
    const provider = createProvider({
      type: type || 'openai',
      apiKey,
      baseUrl,
      model: model || 'gpt-4',
    });

    // 测试连接
    await provider.chat([{ role: 'user', content: 'Hello' }]);

    res.json({ valid: true, message: 'Connection successful' });
  } catch (error) {
    res.json({
      valid: false,
      message: error instanceof Error ? error.message : 'Connection failed',
    });
  }
});
