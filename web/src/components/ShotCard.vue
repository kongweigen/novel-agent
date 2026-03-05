<template>
  <div class="shot-card" @click="$emit('click', shot)">
    <!-- 视频区域 -->
    <div class="card-video">
      <video
        v-if="shot.videoUrl"
        :src="shot.videoUrl"
        class="shot-video"
        muted
        preload="metadata"
      />
      <div v-else class="shot-placeholder">
        <n-icon :size="32"><VideocamOutline /></n-icon>
      </div>
      <!-- 播放按钮 -->
      <div v-if="shot.videoUrl" class="play-overlay">
        <div class="play-btn">
          <n-icon :size="24"><PlayOutline /></n-icon>
        </div>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="card-content">
      <div class="card-header">
        <span class="shot-order">#{{ shot.order + 1 }}</span>
        <div class="card-title">{{ shot.name || '未命名分镜' }}</div>
      </div>
      <div class="card-desc">{{ shot.description || '暂无描述' }}</div>
    </div>

    <!-- 操作按钮 -->
    <div class="card-actions" @click.stop>
      <button class="action-btn" @click="$emit('edit', shot)" title="编辑">
        <n-icon :size="14"><CreateOutline /></n-icon>
      </button>
      <button class="action-btn delete" @click="$emit('delete', shot)" title="删除">
        <n-icon :size="14"><TrashOutline /></n-icon>
      </button>
    </div>
  </div>
</template>

<script setup>
import { NIcon } from 'naive-ui'
import { VideocamOutline, PlayOutline, CreateOutline, TrashOutline } from '@vicons/ionicons5'

defineProps({
  shot: {
    type: Object,
    required: true
  }
})

defineEmits(['click', 'edit', 'delete'])
</script>

<style scoped>
.shot-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.shot-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(212, 175, 55, 0.3);
}

.card-video {
  width: 100%;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
  position: relative;
  background: #000;
}

.shot-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.shot-placeholder {
  width: 100%;
  height: 100%;
  background: rgba(212, 175, 55, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(212, 175, 55, 0.6);
}

.play-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.shot-card:hover .play-overlay {
  opacity: 1;
}

.play-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(212, 175, 55, 0.9);
  color: #0d0d0f;
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-content {
  flex: 1;
  min-width: 0;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.shot-order {
  font-size: 11px;
  font-weight: 600;
  color: #d4af37;
  background: rgba(212, 175, 55, 0.15);
  padding: 2px 6px;
  border-radius: 4px;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--studio-text, #fff);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-desc {
  font-size: 12px;
  color: var(--studio-text-dim, rgba(255, 255, 255, 0.5));
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.shot-card:hover .card-actions {
  opacity: 1;
}

.action-btn {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: none;
  background: rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
}

.action-btn.delete:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}
</style>
