<template>
  <div class="claude-chat-panel h-full flex flex-col">
    <!-- 标题栏 -->
    <div class="panel-header">
      <div class="header-left">
        <h2 class="panel-title">智能问答</h2>
        <!-- 角色选择 -->
        <n-select
          v-model:value="selectedRole"
          :options="claudeChatStore.roleOptions"
          @update:value="handleRoleChange"
          placeholder="选择角色"
          class="role-select"
          size="small"
        />
      </div>
      <div class="header-actions">
        <button
          v-if="claudeChatStore.messages.length > 0"
          @click="handleRestart"
          class="action-text-btn"
        >
          新建会话
        </button>
        <button
          v-if="claudeChatStore.messages.length > 0"
          @click="handleClear"
          class="action-text-btn"
        >
          清空对话
        </button>
      </div>
    </div>

    <!-- 消息列表 -->
    <div ref="messagesContainer" class="messages-container">
      <!-- 空状态提示 -->
      <div v-if="claudeChatStore.messages.length === 0" class="empty-state">
        <div class="empty-icon">💬</div>
        <div class="empty-title">你好！我是 Claude AI 助手</div>
        <div class="empty-desc">可以直接向我提问，我会尽力帮助你</div>
      </div>

      <!-- 消息列表 -->
      <MessageBubble
        v-for="(msg, idx) in claudeChatStore.messages"
        :key="idx"
        :content="msg.content"
        :role="msg.role"
        :time="formatTime(msg.timestamp)"
        :max-lines="4"
        @add-to-canvas="handleAddToCanvas"
        @extract="handleExtract"
      />

      <!-- 加载指示 -->
      <div v-if="claudeChatStore.isExecuting" class="message assistant">
        <div class="flex items-center gap-2">
          <n-spin :size="14" />
          <span class="loading-text">{{ claudeChatStore.currentStep || '处理中...' }}</span>
        </div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="input-area">
      <div class="input-wrapper">
        <textarea
          ref="inputRef"
          v-model="inputMessage"
          :disabled="claudeChatStore.isExecuting"
          @keydown.enter.exact.prevent="handleSend"
          placeholder="输入消息... (Shift+Enter 换行)"
          class="studio-input"
          rows="1"
        ></textarea>
        <button
          @click="handleSend"
          :disabled="claudeChatStore.isExecuting || !inputMessage.trim()"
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
import { NSpin, NIcon, NSelect } from 'naive-ui'
import { SendOutline } from '@vicons/ionicons5'
import { useClaudeChatStore } from '../stores/claudeChat'
import { claudeChatApi } from '../api/claudeChat'
import MessageBubble from './MessageBubble.vue'

const emit = defineEmits(['add-to-canvas', 'extract-result'])

const claudeChatStore = useClaudeChatStore()
const inputMessage = ref('')
const inputRef = ref(null)
const messagesContainer = ref(null)
const selectedRole = ref(null)

// 自动调整 textarea 高度
const adjustTextareaHeight = () => {
  const textarea = inputRef.value
  if (textarea) {
    textarea.style.height = 'auto'
    textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px'
  }
}

// 监听输入变化自动调整高度
watch(inputMessage, () => {
  nextTick(() => adjustTextareaHeight())
})

// 添加到画布
const handleAddToCanvas = (content) => {
  emit('add-to-canvas', content)
}

// 提取内容
const handleExtract = (data) => {
  emit('extract-result', data)
}

// 角色变更处理
const handleRoleChange = (role) => {
  claudeChatStore.setCurrentRole(role)
  claudeChatStore.clearChat()
}

// 发送消息
const handleSend = async () => {
  const message = inputMessage.value.trim()
  if (!message || claudeChatStore.isExecuting) return

  // 添加用户消息
  claudeChatStore.addMessage({
    role: 'user',
    content: message
  })

  inputMessage.value = ''
  await scrollToBottom()

  // 调用 API
  try {
    claudeChatStore.setExecuting(true, '正在思考...')

    const stream = claudeChatApi.chat(message, {
      sessionId: claudeChatStore.sessionId,
      role: selectedRole.value
    })

    let fullContent = ''

    for await (const event of stream) {
      const { type, data } = event

      switch (type) {
        case 'info':
          claudeChatStore.setExecuting(true, data.message)
          break

        case 'chunk':
          fullContent += data.content
          // 更新或添加助手消息
          if (claudeChatStore.messages.length > 0 &&
              claudeChatStore.messages[claudeChatStore.messages.length - 1].role === 'assistant') {
            claudeChatStore.updateLastMessage(fullContent)
          } else {
            claudeChatStore.addMessage({
              role: 'assistant',
              content: fullContent
            })
          }
          break

        case 'result':
          fullContent = data.content
          // 更新或添加助手消息
          if (claudeChatStore.messages.length > 0 &&
              claudeChatStore.messages[claudeChatStore.messages.length - 1].role === 'assistant') {
            claudeChatStore.updateLastMessage(fullContent)
          } else {
            claudeChatStore.addMessage({
              role: 'assistant',
              content: fullContent
            })
          }
          // 更新 sessionId
          if (data.sessionId) {
            claudeChatStore.setSessionId(data.sessionId)
          }
          break

        case 'done':
          // 更新 sessionId
          if (data.sessionId) {
            claudeChatStore.setSessionId(data.sessionId)
          }
          claudeChatStore.setExecuting(false)
          break

        case 'error':
          claudeChatStore.addMessage({
            role: 'assistant',
            content: `错误: ${data.message}`
          })
          claudeChatStore.setExecuting(false)
          break
      }
    }
  } catch (error) {
    claudeChatStore.addMessage({
      role: 'assistant',
      content: `错误: ${error.message}`
    })
  } finally {
    claudeChatStore.setExecuting(false)
    await scrollToBottom()
  }
}

// 清空对话
const handleClear = () => {
  claudeChatStore.clearChat()
}

// 新建会话
const handleRestart = async () => {
  try {
    await claudeChatApi.restart()
  } catch (e) {
    console.error('Restart failed:', e)
  }
  claudeChatStore.clearChat()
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
  () => claudeChatStore.messages.length,
  () => scrollToBottom()
)
</script>

<style scoped>
.claude-chat-panel {
  background: rgba(22, 22, 26, 0.8);
  border-left: 1px solid rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(8px);
  display: flex;
  flex-direction: column;
}

/* 标题栏 */
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.panel-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--studio-text);
}

.role-select {
  width: 140px;
}

.role-select :deep(.n-base-selection) {
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
}

.role-select :deep(.n-base-selection-label) {
  color: var(--studio-text-dim);
}

.header-actions {
  display: flex;
  gap: 12px;
}

.action-text-btn {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.action-text-btn:hover {
  color: var(--studio-text);
  background: rgba(255, 255, 255, 0.06);
}

/* 消息容器 */
.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-title {
  font-size: 16px;
  color: var(--studio-text);
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 13px;
  color: var(--studio-text-dim);
}

.loading-text {
  font-size: 13px;
  color: var(--studio-text-dim);
}

/* 输入区域 */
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
  padding: 16px 20px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 12px;
  color: var(--studio-text);
  font-size: 15px;
  outline: none;
  transition: all 0.25s ease;
  resize: none;
  font-family: inherit;
  line-height: 1.5;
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
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #d4af37 0%, #b8962e 100%);
  border: none;
  border-radius: 12px;
  color: #0d0d0f;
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
