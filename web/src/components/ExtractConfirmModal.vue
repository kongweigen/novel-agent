<template>
  <n-modal
    v-model:show="showModal"
    preset="card"
    title="提取结果确认"
    :style="{ width: '600px' }"
    :mask-closable="false"
    :closable="true"
  >
    <div class="modal-content">
      <!-- 提取类型选择 -->
      <div class="extract-type">
        <span class="type-label">添加到：</span>
        <n-radio-group v-model:value="extractType" name="extractType">
          <n-space>
            <n-radio value="character">角色</n-radio>
            <n-radio value="scene">场景</n-radio>
            <n-radio value="shot">分镜</n-radio>
          </n-space>
        </n-radio-group>
      </div>

      <!-- 内容预览 -->
      <div class="content-preview">
        <div class="preview-header">
          <span class="preview-title">提取内容预览</span>
          <n-button text type="primary" size="small" @click="isEditing = !isEditing">
            {{ isEditing ? '预览' : '编辑' }}
          </n-button>
        </div>

        <!-- 编辑模式 -->
        <div v-if="isEditing" class="edit-form">
          <n-form ref="formRef" :model="editForm" :rules="formRules">
            <n-form-item label="名称" path="name">
              <n-input v-model:value="editForm.name" placeholder="输入名称" />
            </n-form-item>
            <n-form-item label="描述" path="description">
              <n-input
                v-model:value="editForm.description"
                type="textarea"
                placeholder="输入描述"
                :rows="3"
              />
            </n-form-item>
            <n-form-item v-if="extractType === 'character'" label="图片地址">
              <n-input v-model:value="editForm.imageUrl" placeholder="输入图片 URL" />
            </n-form-item>
            <n-form-item v-if="extractType === 'scene'" label="图片地址">
              <n-input v-model:value="editForm.imageUrl" placeholder="输入图片 URL" />
            </n-form-item>
            <n-form-item v-if="extractType === 'shot'" label="视频地址">
              <n-input v-model:value="editForm.videoUrl" placeholder="输入视频 URL" />
            </n-form-item>
          </n-form>
        </div>

        <!-- 预览模式 -->
        <div v-else class="preview-content">
          <div class="preview-item">
            <span class="item-label">名称：</span>
            <span class="item-value">{{ editForm.name || '-' }}</span>
          </div>
          <div class="preview-item">
            <span class="item-label">描述：</span>
            <span class="item-value">{{ editForm.description || '-' }}</span>
          </div>
          <div v-if="extractType === 'character'" class="preview-item">
            <span class="item-label">图片：</span>
            <span class="item-value">{{ editForm.imageUrl || '-' }}</span>
          </div>
          <div v-if="extractType === 'scene'" class="preview-item">
            <span class="item-label">图片：</span>
            <span class="item-value">{{ editForm.imageUrl || '-' }}</span>
          </div>
          <div v-if="extractType === 'shot'" class="preview-item">
            <span class="item-label">视频：</span>
            <span class="item-value">{{ editForm.videoUrl || '-' }}</span>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="modal-footer">
        <n-button @click="handleCancel">取消</n-button>
        <n-button type="primary" @click="handleConfirm" :disabled="!editForm.name">
          确认添加
        </n-button>
      </div>
    </template>
  </n-modal>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { NModal, NRadioGroup, NRadio, NSpace, NButton, NForm, NFormItem, NInput } from 'naive-ui'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  extractData: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['update:show', 'confirm'])

const showModal = computed({
  get: () => props.show,
  set: (val) => emit('update:show', val)
})

const extractType = ref('character')
const isEditing = ref(false)

const editForm = ref({
  name: '',
  description: '',
  imageUrl: '',
  videoUrl: ''
})

const formRules = {
  name: {
    required: true,
    message: '请输入名称',
    trigger: 'blur'
  }
}

// 监听数据变化
watch(() => props.extractData, (newData) => {
  if (newData) {
    editForm.value = {
      name: newData.name || '',
      description: newData.description || '',
      imageUrl: newData.imageUrl || '',
      videoUrl: newData.videoUrl || ''
    }
    // 根据数据类型推断
    if (newData.type === 'scene') {
      extractType.value = 'scene'
    } else if (newData.type === 'shot') {
      extractType.value = 'shot'
    } else {
      extractType.value = 'character'
    }
  }
}, { immediate: true })

// 监听弹窗关闭
watch(showModal, (val) => {
  if (!val) {
    isEditing.value = false
  }
})

const handleCancel = () => {
  showModal.value = false
}

const handleConfirm = () => {
  emit('confirm', {
    type: extractType.value,
    data: { ...editForm.value }
  })
  showModal.value = false
}
</script>

<style scoped>
.modal-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.extract-type {
  display: flex;
  align-items: center;
  gap: 12px;
}

.type-label {
  font-size: 14px;
  color: var(--studio-text-dim, rgba(255, 255, 255, 0.6));
}

.content-preview {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
  padding: 16px;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.preview-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--studio-text, #fff);
}

.preview-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.preview-item {
  display: flex;
  gap: 8px;
  font-size: 13px;
}

.item-label {
  color: var(--studio-text-dim, rgba(255, 255, 255, 0.5));
  flex-shrink: 0;
}

.item-value {
  color: var(--studio-text, #fff);
  word-break: break-all;
}

.edit-form {
  padding-top: 8px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
