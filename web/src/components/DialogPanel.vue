<template>
  <div class="dialog-panel h-full flex flex-col bg-[var(--bg-secondary)] border-l border-[var(--border-color)]">
    <!-- 标题栏 -->
    <div class="flex items-center justify-between p-4 border-b border-[var(--border-color)]">
      <h2 class="font-medium">对话流</h2>
      <button
        v-if="agentStore.messages.length > 0"
        @click="handleClear"
        class="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        清空对话
      </button>
    </div>

    <!-- 消息列表 -->
    <div ref="messagesContainer" class="flex-1 overflow-auto p-4 space-y-4">
      <!-- 广告类型选择（首次输入时显示） -->
      <div v-if="showAdTypeSelector" class="space-y-3">
        <p class="text-sm text-[var(--text-secondary)]">请选择广告类型：</p>
        <div class="flex gap-2">
          <button
            @click="selectAdType('NORMAL')"
            class="ad-type-card flex-1"
          >
            <div class="ad-type-icon">🎬</div>
            <div class="font-medium text-sm">普通广告</div>
            <div class="text-xs text-[var(--text-secondary)] mt-1">直接生成视频</div>
          </button>
          <button
            @click="selectAdType('HIGH_PRECISION')"
            class="ad-type-card flex-1"
          >
            <div class="ad-type-icon">🎨</div>
            <div class="font-medium text-sm">高精度广告</div>
            <div class="text-xs text-[var(--text-secondary)] mt-1">文本 → 图片 → 视频</div>
          </button>
        </div>
      </div>

      <!-- 消息列表 -->
      <MessageBubble
        v-for="(msg, idx) in agentStore.messages"
        :key="idx"
        :content="msg.content"
        :role="msg.role"
        :time="formatTime(msg.timestamp)"
        :max-lines="4"
      />

      <!-- 加载指示 -->
      <div v-if="agentStore.isExecuting" class="message assistant">
        <div class="flex items-center gap-2">
          <n-spin :size="14" />
          <span class="text-sm text-[var(--text-secondary)]">Agent 工作中...</span>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-area">
      <div class="input-wrapper">
        <input
          v-model="inputMessage"
          :disabled="agentStore.isExecuting"
          @keydown.enter="handleSend"
          placeholder="描述你的广告需求..."
          class="studio-input"
        />
        <button
          @click="handleSend"
          :disabled="agentStore.isExecuting || !inputMessage.trim()"
          class="studio-send-btn"
        >
          <n-icon :size="18"><SendOutline /></n-icon>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, watch } from 'vue'
import { NSpin, NIcon } from 'naive-ui'
import { SendOutline } from '@vicons/ionicons5'
import { useAgentStore } from '../stores/agent'
import MessageBubble from './MessageBubble.vue'

const agentStore = useAgentStore()
const inputMessage = ref('')
const messagesContainer = ref(null)
const pendingMessage = ref('')

// 是否显示广告类型选择
const showAdTypeSelector = ref(true)

// 选择广告类型
const selectAdType = (type) => {
  agentStore.setWorkflowType(type)
  showAdTypeSelector.value = false
  if (pendingMessage.value) {
    handleSend(pendingMessage.value)
    pendingMessage.value = ''
  }
}

// 发送消息
const handleSend = async (msg) => {
  const message = msg || inputMessage.value.trim()
  if (!message || agentStore.isExecuting) return

  // 如果还没有选择广告类型，保存消息并显示选择器
  if (showAdTypeSelector.value) {
    pendingMessage.value = message
    agentStore.addMessage({
      role: 'user',
      content: message
    })
    inputMessage.value = ''
    await scrollToBottom()
    return
  }

  // 添加用户消息
  agentStore.addMessage({
    role: 'user',
    content: message
  })

  inputMessage.value = ''
  await scrollToBottom()

  // 调用 API
  try {
    const { agentApi } = await import('../api/agent')
    const stream = agentApi.chat(message, {
      adType: agentStore.currentWorkflowType
    })

    agentStore.setExecuting(true, '准备中...', 0)

    for await (const event of stream) {
      handleStreamEvent(event)
    }
  } catch (error) {
    agentStore.addMessage({
      role: 'assistant',
      content: `错误: ${error.message}`
    })
  } finally {
    agentStore.setExecuting(false)
  }
}

// 处理流式事件
const handleStreamEvent = (event) => {
  const { type, data } = event

  switch (type) {
    case 'progress':
      agentStore.setExecuting(true, data.message, data.progress || 0)
      break

    case 'message':
      // 累积消息或更新最后一条
      break

    case 'result':
      if (data.text) {
        agentStore.setTextResult(data.text)
      }
      if (data.images) {
        data.images.forEach(img => agentStore.addImageResult(img))
      }
      if (data.video) {
        agentStore.setVideoResult(data.video)
      }
      break

    case 'done':
      agentStore.setExecuting(false)
      agentStore.addMessage({
        role: 'assistant',
        content: '生成完成！'
      })
      break

    case 'error':
      agentStore.addMessage({
        role: 'assistant',
        content: `错误: ${data.message}`
      })
      agentStore.setExecuting(false)
      break
  }
}

// 清空对话
const handleClear = () => {
  agentStore.clearChat()
  showAdTypeSelector.value = true
  pendingMessage.value = ''
}

// 格式化时间
const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
  }
}

// 监听消息变化自动滚动
watch(
  () => agentStore.messages.length,
  () => scrollToBottom()
)
</script>

<style scoped>
.ad-type-card {
  padding: 16px;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  text-align: center;
  transition: all 0.3s ease;
  cursor: pointer;
}

.ad-type-card:hover {
  background: rgba(212, 175, 55, 0.08);
  border-color: rgba(212, 175, 55, 0.3);
  transform: translateY(-2px);
}

.ad-type-icon {
  font-size: 28px;
  margin-bottom: 8px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
}

.input-area {
  padding: 16px 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}

.input-wrapper {
  display: flex;
  gap: 12px;
  align-items: center;
}

.studio-input {
  flex: 1;
  min-width: 0;
  padding: 14px 18px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  color: var(--studio-text);
  font-size: 14px;
  outline: none;
  transition: all 0.25s ease;
}

.studio-input::placeholder {
  color: rgba(255, 255, 255, 0.3);
}

.studio-input:focus {
  background: rgba(0, 0, 0, 0.4);
  border-color: rgba(212, 175, 55, 0.4);
  box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
}

.studio-send-btn {
  padding: 14px 24px;
  background: linear-gradient(135deg, #d4af37 0%, #b8962e 100%);
  border: none;
  border-radius: 12px;
  color: #0d0d0f;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.studio-send-btn:hover:not(:disabled) {
  background: linear-gradient(135deg, #e5c04b 0%, #d4af37 100%);
  box-shadow: 0 4px 20px rgba(212, 175, 55, 0.4);
  transform: translateY(-1px);
}

.studio-send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
