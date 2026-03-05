<template>
  <div class="result-canvas h-full overflow-auto bg-[var(--bg-primary)]">
    <!-- 空状态 -->
    <div v-if="!hasResults" class="h-full flex items-center justify-center">
      <div class="text-center">
        <div class="empty-state-icon">
          <n-icon :size="48">
            <ImageOutline />
          </n-icon>
        </div>
        <p class="empty-state-text">在右侧输入内容开始生成广告</p>
      </div>
    </div>

    <!-- 结果展示区域 -->
    <div v-else class="p-4 space-y-4">
      <!-- 文本结果 -->
      <div v-if="agentStore.textResult" class="result-card">
        <h3 class="text-sm font-medium text-[var(--text-secondary)] mb-2">文案</h3>
        <p class="text-[var(--text-primary)] whitespace-pre-wrap">{{ agentStore.textResult }}</p>
      </div>

      <!-- 图片网格 -->
      <div v-if="agentStore.imageResults.length" class="space-y-2">
        <h3 class="text-sm font-medium text-[var(--text-secondary)]">图片</h3>
        <div class="grid grid-cols-2 gap-3">
          <div
            v-for="(img, idx) in agentStore.imageResults"
            :key="idx"
            class="image-grid-item"
          >
            <img
              :src="img.url"
              :alt="img.prompt || '生成图片'"
              class="w-full aspect-video object-cover"
            />
            <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <a :href="img.url" download class="p-2 bg-white/20 rounded-lg hover:bg-white/30">
                <n-icon :size="20" color="white"><DownloadOutline /></n-icon>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- 视频播放器 -->
      <div v-if="agentStore.videoResult" class="space-y-2">
        <h3 class="text-sm font-medium text-[var(--text-secondary)]">视频</h3>
        <div class="rounded-xl overflow-hidden bg-[var(--bg-secondary)] border border-[var(--border-color)]">
          <video
            :src="agentStore.videoResult.url"
            controls
            class="w-full"
          />
        </div>
      </div>
    </div>

    <!-- 执行进度指示 -->
    <div
      v-if="agentStore.isExecuting"
      class="progress-card"
    >
      <div class="flex items-center gap-3 mb-2">
        <n-spin :size="16" />
        <span class="text-sm font-medium text-[var(--accent-color)]">{{ agentStore.currentStep }}</span>
      </div>
      <n-progress
        type="line"
        :percentage="agentStore.executionProgress"
        :show-indicator="false"
        :status="agentStore.executionProgress >= 100 ? 'success' : 'active'"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { NIcon, NSpin, NProgress } from 'naive-ui'
import { ImageOutline, DownloadOutline } from '@vicons/ionicons5'
import { useAgentStore } from '../stores/agent'

const agentStore = useAgentStore()

const hasResults = computed(() => {
  return agentStore.textResult || agentStore.imageResults.length > 0 || agentStore.videoResult
})
</script>

<style scoped>
.empty-state-icon {
  width: 120px;
  height: 120px;
  margin: 0 auto 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.02);
  border: 1px dashed rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  color: rgba(255, 255, 255, 0.2);
  animation: pulse-glow 3s ease-in-out infinite;
}

@keyframes pulse-glow {
  0%, 100% {
    box-shadow: 0 0 20px rgba(212, 175, 55, 0);
  }
  50% {
    box-shadow: 0 0 30px rgba(212, 175, 55, 0.15);
  }
}

.empty-state-text {
  color: rgba(255, 255, 255, 0.4);
  font-size: 14px;
}

.result-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  padding: 20px;
  transition: all 0.3s ease;
}

.result-card:hover {
  background: rgba(255, 255, 255, 0.03);
  border-color: rgba(212, 175, 55, 0.2);
}

.image-grid-item {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.06);
  transition: all 0.3s ease;
}

.image-grid-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
  border-color: rgba(212, 175, 55, 0.3);
}

.progress-card {
  background: rgba(30, 30, 35, 0.9);
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: 16px;
  padding: 16px 20px;
  backdrop-filter: blur(12px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4), 0 0 60px rgba(212, 175, 55, 0.1);
  animation: slide-up 0.3s ease;
  position: absolute;
  bottom: 16px;
  left: 16px;
  right: 16px;
}

@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
