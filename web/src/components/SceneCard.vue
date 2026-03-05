<template>
  <div class="scene-card" @click="$emit('click', scene)">
    <!-- 图片区域 -->
    <div class="card-image">
      <img
        v-if="scene.imageUrl"
        :src="scene.imageUrl"
        :alt="scene.name"
        class="scene-img"
      />
      <div v-else class="scene-placeholder">
        <n-icon :size="32"><ImageOutline /></n-icon>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="card-content">
      <div class="card-title">{{ scene.name || '未命名场景' }}</div>
      <div class="card-desc">{{ scene.description || '暂无描述' }}</div>
    </div>

    <!-- 操作按钮 -->
    <div class="card-actions" @click.stop>
      <button class="action-btn" @click="$emit('edit', scene)" title="编辑">
        <n-icon :size="14"><CreateOutline /></n-icon>
      </button>
      <button class="action-btn delete" @click="$emit('delete', scene)" title="删除">
        <n-icon :size="14"><TrashOutline /></n-icon>
      </button>
    </div>
  </div>
</template>

<script setup>
import { NIcon } from 'naive-ui'
import { ImageOutline, CreateOutline, TrashOutline } from '@vicons/ionicons5'

defineProps({
  scene: {
    type: Object,
    required: true
  }
})

defineEmits(['click', 'edit', 'delete'])
</script>

<style scoped>
.scene-card {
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

.scene-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(212, 175, 55, 0.3);
}

.card-image {
  width: 100%;
  height: 100px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.scene-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.scene-placeholder {
  width: 100%;
  height: 100%;
  background: rgba(212, 175, 55, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(212, 175, 55, 0.6);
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

.scene-card:hover .card-actions {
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
