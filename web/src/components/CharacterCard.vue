<template>
  <div class="character-card" @click="$emit('click', character)">
    <!-- 头像区域 -->
    <div class="card-image">
      <img
        v-if="character.imageUrl"
        :src="character.imageUrl"
        :alt="character.name"
        class="avatar-img"
      />
      <div v-else class="avatar-placeholder">
        <n-icon :size="32"><PersonOutline /></n-icon>
      </div>
    </div>

    <!-- 内容区域 -->
    <div class="card-content">
      <div class="card-title">{{ character.name || '未命名角色' }}</div>
      <div class="card-desc">{{ character.description || '暂无描述' }}</div>
    </div>

    <!-- 操作按钮 -->
    <div class="card-actions" @click.stop>
      <button class="action-btn" @click="$emit('edit', character)" title="编辑">
        <n-icon :size="14"><CreateOutline /></n-icon>
      </button>
      <button class="action-btn delete" @click="$emit('delete', character)" title="删除">
        <n-icon :size="14"><TrashOutline /></n-icon>
      </button>
    </div>
  </div>
</template>

<script setup>
import { NIcon } from 'naive-ui'
import { PersonOutline, CreateOutline, TrashOutline } from '@vicons/ionicons5'

defineProps({
  character: {
    type: Object,
    required: true
  }
})

defineEmits(['click', 'edit', 'delete'])
</script>

<style scoped>
.character-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  padding: 12px;
  display: flex;
  gap: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.character-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(212, 175, 55, 0.3);
}

.card-image {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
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

.character-card:hover .card-actions {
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
