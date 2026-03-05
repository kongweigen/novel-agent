<template>
  <div class="chapter-card" @click="$emit('click', chapter)">
    <!-- 章节序号 -->
    <div class="chapter-order">
      <span>{{ chapter.order + 1 }}</span>
    </div>

    <!-- 内容区域 -->
    <div class="card-content">
      <div class="card-title">{{ chapter.title || `第 ${chapter.order + 1} 章` }}</div>
      <div class="card-desc">{{ chapter.content || '暂无内容' }}</div>
    </div>

    <!-- 操作按钮 -->
    <div class="card-actions" @click.stop>
      <button class="action-btn" @click="$emit('edit', chapter)" title="编辑">
        <n-icon :size="14"><CreateOutline /></n-icon>
      </button>
      <button class="action-btn delete" @click="$emit('delete', chapter)" title="删除">
        <n-icon :size="14"><TrashOutline /></n-icon>
      </button>
    </div>
  </div>
</template>

<script setup>
import { NIcon } from 'naive-ui'
import { CreateOutline, TrashOutline } from '@vicons/ionicons5'

defineProps({
  chapter: {
    type: Object,
    required: true
  }
})

defineEmits(['click', 'edit', 'delete'])
</script>

<style scoped>
.chapter-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.chapter-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(212, 175, 55, 0.3);
}

.chapter-order {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: rgba(212, 175, 55, 0.15);
  color: #d4af37;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.card-content {
  flex: 1;
  min-width: 0;
}

.card-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--studio-text, #fff);
  margin-bottom: 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-desc {
  font-size: 12px;
  color: var(--studio-text-dim, rgba(255, 255, 255, 0.5));
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-actions {
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.chapter-card:hover .card-actions {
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
