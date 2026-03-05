/**
 * 预设 Agent 库扩展
 */
import type { Agent } from '../types/index.js';

export const PRESET_AGENTS: Agent[] = [
  {
    id: 'preset-character-generator',
    name: '角色生成器',
    description: '根据描述生成角色图像',
    isPreset: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    workflow: {
      name: '角色生成工作流',
      description: '输入角色描述，生成角色参考图',
      nodes: [
        {
          id: 'input',
          type: 'text',
          label: '角色描述输入',
          config: {
            promptTemplate: '{{input}}',
          },
        },
        {
          id: 'llm',
          type: 'llm',
          label: '优化角色描述',
          config: {
            systemPrompt: `你是一个角色设计助手。根据用户输入，优化角色描述，使其更适合图像生成。

请从以下方面优化：
1. 外观特征：发型、服装、配饰
2. 风格：动漫、写实、卡通等
3. 表情和姿态
4. 背景设置

请直接返回优化后的描述，不需要其他解释。`,
            promptTemplate: '角色描述：{{input}}',
          },
          inputs: ['input'],
        },
        {
          id: 'image',
          type: 'image',
          label: '生成角色图',
          config: {
            promptTemplate: '{{llm.output}}',
            model: 'dall-e-3',
            size: '1024x1024',
            quality: 'standard',
          },
          inputs: ['llm'],
        },
      ],
      edges: [
        { source: 'input', target: 'llm' },
        { source: 'llm', target: 'image' },
      ],
    },
  },
  {
    id: 'preset-image-optimizer',
    name: '图像优化器',
    description: '优化提示词，提升图像质量',
    isPreset: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    workflow: {
      name: '图像优化工作流',
      description: '优化图像提示词，添加艺术风格和细节',
      nodes: [
        {
          id: 'input',
          type: 'text',
          label: '原始提示词',
          config: {},
        },
        {
          id: 'llm',
          type: 'llm',
          label: '优化提示词',
          config: {
            systemPrompt: `你是一个图像提示词优化专家。将简单的描述扩展为详细的图像生成提示词。

请添加以下元素：
1. 艺术风格：油画、水彩、像素艺术、赛博朋克等
2. 光影效果：柔光、戏剧性灯光、电影级照明
3. 构图：远景、中景、近景、特写
4. 色彩：色调、饱和度、对比度
5. 细节：材质、纹理、表情

请直接返回优化后的提示词，用英文，不要其他解释。`,
            promptTemplate: '{{input}}',
          },
          inputs: ['input'],
        },
      ],
      edges: [
        { source: 'input', target: 'llm' },
      ],
    },
  },
  {
    id: 'preset-storyboard',
    name: '分镜生成器',
    description: '生成分镜图像',
    isPreset: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    workflow: {
      name: '分镜工作流',
      description: '根据故事描述生成分镜图像',
      nodes: [
        {
          id: 'input',
          type: 'text',
          label: '故事描述',
          config: {},
        },
        {
          id: 'llm',
          type: 'llm',
          label: '生成详细分镜',
          config: {
            systemPrompt: `你是一个分镜脚本作家。将故事分解为多个分镜。

请按以下格式返回 JSON：
{
  "shots": [
    {"title": "分镜标题", "prompt": "图像生成提示词"},
    ...
  ]
}

每个分镜必须是独立的、可生成的图像提示词，包含：
- 场景描述
- 角色动作
- 镜头角度
- 色调和氛围

请直接返回 JSON，不要其他内容。`,
            promptTemplate: '故事：{{input}}',
          },
          inputs: ['input'],
        },
        {
          id: 'image1',
          type: 'image',
          label: '分镜1',
          config: {
            promptTemplate: '{{llm.output.shots.[0].prompt}}',
          },
          inputs: ['llm'],
        },
        {
          id: 'image2',
          type: 'image',
          label: '分镜2',
          config: {
            promptTemplate: '{{llm.output.shots.[1].prompt}}',
          },
          inputs: ['llm'],
        },
        {
          id: 'image3',
          type: 'image',
          label: '分镜3',
          config: {
            promptTemplate: '{{llm.output.shots.[2].prompt}}',
          },
          inputs: ['llm'],
        },
        {
          id: 'image4',
          type: 'image',
          label: '分镜4',
          config: {
            promptTemplate: '{{llm.output.shots.[3].prompt}}',
          },
          inputs: ['llm'],
        },
      ],
      edges: [
        { source: 'input', target: 'llm' },
        { source: 'llm', target: 'image1' },
        { source: 'llm', target: 'image2' },
        { source: 'llm', target: 'image3' },
        { source: 'llm', target: 'image4' },
      ],
    },
  },
  {
    id: 'preset-image-to-video',
    name: '图生视频',
    description: '将图像转换为视频',
    isPreset: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    workflow: {
      name: '图生视频工作流',
      description: '输入图像，生成动态视频',
      nodes: [
        {
          id: 'image_input',
          type: 'image',
          label: '输入图像',
          config: {},
        },
        {
          id: 'prompt',
          type: 'llm',
          label: '生成视频提示词',
          config: {
            systemPrompt: `你是一个视频生成提示词专家。根据输入的图像，描述画面应该如何动起来。

请描述：
1. 镜头运动：推、拉、摇、移、跟拍
2. 主体动作：人物表情、物体运动
3. 氛围变化：光影流转、云彩飘动
4. 时间流逝：日出日落、季节变化

请直接返回描述，不要其他内容。`,
            promptTemplate: '图像内容：{{image_input.url}}',
          },
          inputs: ['image_input'],
        },
        {
          id: 'video',
          type: 'video',
          label: '生成视频',
          config: {
            promptTemplate: '{{prompt.output}}',
            duration: 5,
          },
          inputs: ['prompt'],
        },
      ],
      edges: [
        { source: 'image_input', target: 'prompt' },
        { source: 'prompt', target: 'video' },
      ],
    },
  },
  {
    id: 'preset-image-inpaint',
    name: '图像重绘',
    description: '局部修改图像内容',
    isPreset: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    workflow: {
      name: '图像重绘工作流',
      description: '根据掩码和提示词重绘图像局部',
      nodes: [
        {
          id: 'image',
          type: 'image',
          label: '原始图像',
          config: {},
        },
        {
          id: 'mask',
          type: 'image',
          label: '掩码图像',
          config: {},
        },
        {
          id: 'prompt',
          type: 'text',
          label: '重绘提示词',
          config: {},
        },
        {
          id: 'llm',
          type: 'llm',
          label: '优化提示词',
          config: {
            systemPrompt: '你是一个图像生成提示词优化专家。将用户描述优化为更适合图像生成模型理解的提示词。',
            promptTemplate: '{{prompt}}',
          },
          inputs: ['prompt'],
        },
        {
          id: 'inpaint',
          type: 'image',
          label: '重绘',
          config: {
            promptTemplate: '{{llm.output}}',
            maskPromptTemplate: '{{mask}}',
          },
          inputs: ['image', 'mask', 'llm'],
        },
      ],
      edges: [
        { source: 'prompt', target: 'llm' },
        { source: 'image', target: 'inpaint' },
        { source: 'mask', target: 'inpaint' },
        { source: 'llm', target: 'inpaint' },
      ],
    },
  },
  {
    id: 'preset-multi-pose',
    name: '多姿态生成',
    description: '生成角色多个姿态',
    isPreset: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    workflow: {
      name: '多姿态工作流',
      description: '基于参考图生成角色的多个姿态',
      nodes: [
        {
          id: 'reference',
          type: 'image',
          label: '参考图像',
          config: {},
        },
        {
          id: 'llm',
          type: 'llm',
          label: '生成姿态描述',
          config: {
            systemPrompt: `你是一个角色姿态设计师。基于参考图像的角色特征，生成多个不同姿态的描述。

请生成5个姿态：
1. 站立正面
2. 行走姿态
3. 坐姿
4. 跑步
5. 挥手

请按以下格式返回 JSON：
{
  "poses": [
    {"name": "姿态名称", "prompt": "图像生成提示词"},
    ...
  ]
}

确保提示词中包含角色特征描述，保持一致性。请直接返回 JSON。`,
            promptTemplate: '角色参考图',
          },
          inputs: ['reference'],
        },
        {
          id: 'pose1',
          type: 'image',
          label: '姿态1',
          config: {
            promptTemplate: '{{llm.output.poses.[0].prompt}}',
          },
          inputs: ['llm'],
        },
        {
          id: 'pose2',
          type: 'image',
          label: '姿态2',
          config: {
            promptTemplate: '{{llm.output.poses.[1].prompt}}',
          },
          inputs: ['llm'],
        },
        {
          id: 'pose3',
          type: 'image',
          label: '姿态3',
          config: {
            promptTemplate: '{{llm.output.poses.[2].prompt}}',
          },
          inputs: ['llm'],
        },
        {
          id: 'pose4',
          type: 'image',
          label: '姿态4',
          config: {
            promptTemplate: '{{llm.output.poses.[3].prompt}}',
          },
          inputs: ['llm'],
        },
        {
          id: 'pose5',
          type: 'image',
          label: '姿态5',
          config: {
            promptTemplate: '{{llm.output.poses.[4].prompt}}',
          },
          inputs: ['llm'],
        },
      ],
      edges: [
        { source: 'reference', target: 'llm' },
        { source: 'llm', target: 'pose1' },
        { source: 'llm', target: 'pose2' },
        { source: 'llm', target: 'pose3' },
        { source: 'llm', target: 'pose4' },
        { source: 'llm', target: 'pose5' },
      ],
    },
  },
  {
    id: 'preset-qa-assistant',
    name: '问答助手',
    description: '基于文档的问答系统',
    isPreset: true,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    workflow: {
      name: '问答助手工作流',
      description: '上传文档，回答相关问题',
      nodes: [
        {
          id: 'document',
          type: 'text',
          label: '文档内容',
          config: {},
        },
        {
          id: 'question',
          type: 'text',
          label: '用户问题',
          config: {},
        },
        {
          id: 'context',
          type: 'llm',
          label: '提取相关信息',
          config: {
            systemPrompt: `你是一个文档问答助手。根据用户问题和文档，提取相关信息来回答问题。

请：
1. 从文档中找到与问题相关的部分
2. 总结答案
3. 如果文档中没有相关信息，请说明"文档中没有相关信息"

请直接返回答案，不要其他解释。`,
            promptTemplate: '问题：{{question}}\n\n文档：{{document}}',
          },
          inputs: ['document', 'question'],
        },
      ],
      edges: [
        { source: 'document', target: 'context' },
        { source: 'question', target: 'context' },
      ],
    },
  },
];
