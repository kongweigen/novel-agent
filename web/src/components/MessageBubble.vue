<template>
  <div :class="['message-bubble', role, { collapsed: isCollapsed }]">
    <div ref="contentRef" class="message-content" :class="{ 'line-clamp': isCollapsed && shouldCollapse }" v-html="renderedContent"></div>
    <div v-if="shouldCollapse" class="expand-btn" @click="toggle">
      {{ isCollapsed ? '展开全文' : '收起' }}
    </div>
    <!-- 添加到画布按钮 -->
    <div v-if="role === 'assistant' && content" class="message-actions">
      <button class="add-to-canvas-btn" @click="handleAddToCanvas">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
          <line x1="12" y1="8" x2="12" y2="16"></line>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
        添加到画布
      </button>
      <button class="extract-btn" @click="handleExtract">
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="7 10 12 15 17 10"></polyline>
          <line x1="12" y1="15" x2="12" y2="3"></line>
        </svg>
        提取内容
      </button>
    </div>
    <div class="message-time">{{ time }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import MarkdownIt from 'markdown-it'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true
})

const props = defineProps({
  content: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    default: 'assistant'
  },
  time: {
    type: String,
    default: ''
  },
  maxLines: {
    type: Number,
    default: 4
  }
})

const emit = defineEmits(['add-to-canvas', 'extract'])

const handleAddToCanvas = () => {
  emit('add-to-canvas', props.content)
}

const handleExtract = () => {
  // 尝试解析内容，提取角色/场景/分镜信息
  const extracted = parseContentForExtraction(props.content)
  emit('extract', extracted)
}

// 简单的内容解析函数
const parseContentForExtraction = (content) => {
  const result = {
    name: '',
    description: '',
    imageUrl: '',
    videoUrl: '',
    type: 'character'
  }

  if (!content) return result

  // 尝试提取名称
  const nameMatch = content.match(/(?:角色|人物|名称|名字)[:：]\s*([^\n]+)/i)
  if (nameMatch) {
    result.name = nameMatch[1].trim()
  } else {
    // 尝试提取第一行作为名称
    const firstLine = content.split('\n')[0].replace(/^[#\-*]\s*/, '').trim()
    if (firstLine && firstLine.length < 50) {
      result.name = firstLine
    }
  }

  // 尝试提取描述
  const descMatch = content.match(/(?:描述|说明|简介)[:：]\s*([^\n]+)/i)
  if (descMatch) {
    result.description = descMatch[1].trim()
  } else {
    // 使用去掉标题后的内容作为描述
    const lines = content.split('\n')
    if (lines.length > 1) {
      result.description = lines.slice(1).join(' ').trim().substring(0, 200)
    }
  }

  // 尝试提取图片URL
  const imageMatch = content.match(/(?:图片|image|图像)[:：]?\s*(https?:\/\/[^\s]+)/i)
  if (imageMatch) {
    result.imageUrl = imageMatch[1].trim()
  }

  // 尝试提取视频URL
  const videoMatch = content.match(/(?:视频|video)[:：]?\s*(https?:\/\/[^\s]+)/i)
  if (videoMatch) {
    result.videoUrl = videoMatch[1].trim()
  }

  // 尝试判断类型
  if (content.includes('场景') || content.includes('地点') || content.includes('环境')) {
    result.type = 'scene'
  } else if (content.includes('分镜') || content.includes('镜头') || content.includes('Shot')) {
    result.type = 'shot'
  }

  return result
}

// Markdown 渲染
const renderMarkdown = (text) => {
  if (!text) return ''
  return md.render(text)
}

const renderedContent = computed(() => renderMarkdown(props.content))

const isCollapsed = ref(true)
const contentRef = ref(null)
const shouldCollapse = ref(false)

const toggle = () => {
  isCollapsed.value = !isCollapsed.value
}

const checkLineCount = () => {
  if (!contentRef.value) return

  nextTick(() => {
    const el = contentRef.value
    const style = window.getComputedStyle(el)
    const lineHeight = parseFloat(style.lineHeight) || 22
    const height = el.clientHeight
    const lines = Math.round(height / lineHeight)

    shouldCollapse.value = lines > props.maxLines
  })
}

onMounted(() => {
  checkLineCount()
})
</script>

<style scoped>
.message-bubble {
  padding: 12px 16px;
  border-radius: 16px;
  max-width: 100%;
  animation: message-in 0.3s ease;
}

@keyframes message-in {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.message-bubble.user {
  background: linear-gradient(135deg, #d4af37 0%, #b8962e 100%);
  color: #0d0d0f;
  margin-left: auto;
  border-bottom-right-radius: 4px;
  box-shadow: 0 4px 16px rgba(212, 175, 55, 0.3);
}

.message-bubble.assistant {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: var(--studio-text);
  margin-right: auto;
  border-bottom-left-radius: 4px;
}

.message-content {
  font-size: 14px;
  line-height: 1.6;
  word-break: break-word;
}

.message-content :deep(pre) {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 12px;
  overflow-x: auto;
  margin: 8px 0;
}

.message-content :deep(code) {
  background: rgba(0, 0, 0, 0.3);
  padding: 2px 6px;
  border-radius: 4px;
  font-family: 'SF Mono', Monaco, monospace;
  font-size: 13px;
}

.message-content :deep(pre code) {
  background: none;
  padding: 0;
}

.message-content :deep(strong) {
  font-weight: 600;
}

.message-content :deep(a) {
  color: var(--studio-accent, #d4af37);
  text-decoration: underline;
}

.message-content :deep(ul),
.message-content :deep(ol) {
  margin: 8px 0;
  padding-left: 20px;
}

.message-content :deep(li) {
  margin: 4px 0;
}

.message-content :deep(h1),
.message-content :deep(h2),
.message-content :deep(h3) {
  margin: 12px 0 8px;
  font-weight: 600;
}

.line-clamp {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.message-bubble.collapsed {
  /* max-height: 100px; */
  overflow: hidden;
  flex-shrink: 0;
}

.message-bubble:not(.collapsed) {
  /* max-height: 600px; */
  /* overflow-y: auto; */
}

.expand-btn {
  font-size: 12px;
  color: var(--studio-accent);
  cursor: pointer;
  padding: 8px 0 4px;
  transition: opacity 0.2s ease;
}

.expand-btn:hover {
  opacity: 0.8;
}

.message-actions {
  display: flex;
  justify-content: flex-start;
  margin-top: 8px;
}

.add-to-canvas-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 12px;
  color: var(--studio-accent, #d4af37);
  background: rgba(212, 175, 55, 0.1);
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.add-to-canvas-btn:hover {
  background: rgba(212, 175, 55, 0.2);
  border-color: rgba(212, 175, 55, 0.5);
}

.extract-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  font-size: 12px;
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.3);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.extract-btn:hover {
  background: rgba(16, 185, 129, 0.2);
  border-color: rgba(16, 185, 129, 0.5);
}

.message-time {
  font-size: 11px;
  opacity: 0.6;
  margin-top: 6px;
}

.message-bubble.user .message-time {
  opacity: 0.7;
}
</style>
