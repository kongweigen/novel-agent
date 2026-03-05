<template>
  <div class="novel-content-panel">
    <!-- 内容列表 -->
    <div class="panel-content">
      <!-- 章节列表 -->
      <div v-show="novelStore.activeTab === 'chapters'" class="content-list">
        <div v-if="novelStore.chapters.length === 0" class="empty-list">
          <n-icon :size="32"><BookOutline /></n-icon>
          <span>暂无章节</span>
        </div>
        <div v-else class="card-grid">
          <ChapterCard
            v-for="chapter in novelStore.chapters"
            :key="chapter.id"
            :chapter="chapter"
            @edit="handleEditChapter"
            @delete="handleDeleteChapter"
          />
        </div>
      </div>

      <!-- 角色列表 -->
      <div v-show="novelStore.activeTab === 'characters'" class="content-list">
        <div v-if="novelStore.characters.length === 0" class="empty-list">
          <n-icon :size="32"><PersonOutline /></n-icon>
          <span>暂无角色</span>
        </div>
        <div v-else class="card-grid">
          <CharacterCard
            v-for="char in novelStore.characters"
            :key="char.id"
            :character="char"
            @edit="handleEditCharacter"
            @delete="handleDeleteCharacter"
          />
        </div>
      </div>

      <!-- 场景列表 -->
      <div v-show="novelStore.activeTab === 'scenes'" class="content-list">
        <div v-if="novelStore.scenes.length === 0" class="empty-list">
          <n-icon :size="32"><ImageOutline /></n-icon>
          <span>暂无场景</span>
        </div>
        <div v-else class="card-grid">
          <SceneCard
            v-for="scene in novelStore.scenes"
            :key="scene.id"
            :scene="scene"
            @edit="handleEditScene"
            @delete="handleDeleteScene"
          />
        </div>
      </div>

      <!-- 分镜列表 -->
      <div v-show="novelStore.activeTab === 'shots'" class="content-list">
        <div v-if="novelStore.shots.length === 0" class="empty-list">
          <n-icon :size="32"><VideocamOutline /></n-icon>
          <span>暂无分镜</span>
        </div>
        <div v-else class="card-grid">
          <ShotCard
            v-for="shot in novelStore.shots"
            :key="shot.id"
            :shot="shot"
            @edit="handleEditShot"
            @delete="handleDeleteShot"
          />
        </div>
      </div>
    </div>

    <!-- 编辑弹窗 -->
    <n-modal
      v-model:show="showEditModal"
      preset="card"
      :title="`编辑${editModalType}`"
      :style="{ width: '450px' }"
    >
      <n-form ref="editFormRef" :model="editFormData" :rules="editFormRules">
        <n-form-item v-if="editModalType !== '章节'" label="名称" path="name">
          <n-input v-model:value="editFormData.name" placeholder="输入名称" />
        </n-form-item>
        <n-form-item v-if="editModalType === '章节'" label="标题" path="title">
          <n-input v-model:value="editFormData.title" placeholder="输入章节标题" />
        </n-form-item>
        <n-form-item label="描述" path="description">
          <n-input
            v-model:value="editFormData.description"
            type="textarea"
            placeholder="输入描述"
            :rows="3"
          />
        </n-form-item>
        <n-form-item v-if="editModalType === '角色'" label="图片地址">
          <n-input v-model:value="editFormData.imageUrl" placeholder="输入图片 URL" />
        </n-form-item>
        <n-form-item v-if="editModalType === '场景'" label="图片地址">
          <n-input v-model:value="editFormData.imageUrl" placeholder="输入图片 URL" />
        </n-form-item>
        <n-form-item v-if="editModalType === '分镜'" label="视频地址">
          <n-input v-model:value="editFormData.videoUrl" placeholder="输入视频 URL" />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-button @click="showEditModal = false">取消</n-button>
        <n-button type="primary" @click="handleSaveEdit">保存</n-button>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { NIcon, NModal, NForm, NFormItem, NInput, NButton, useMessage } from 'naive-ui'
import {
  BookOutline,
  PersonOutline,
  ImageOutline,
  VideocamOutline
} from '@vicons/ionicons5'
import { useNovelStore } from '../stores/novel'
import ChapterCard from './ChapterCard.vue'
import CharacterCard from './CharacterCard.vue'
import SceneCard from './SceneCard.vue'
import ShotCard from './ShotCard.vue'

const novelStore = useNovelStore()
const message = useMessage()

// 编辑弹窗
const showEditModal = ref(false)
const editModalType = ref('')
const editingId = ref('')
const editFormData = ref({
  title: '',
  name: '',
  description: '',
  imageUrl: '',
  videoUrl: ''
})

const editFormRules = {
  name: { required: true, message: '请输入名称', trigger: 'blur' },
  title: { required: true, message: '请输入标题', trigger: 'blur' }
}

// 编辑章节
const handleEditChapter = (chapter) => {
  editModalType.value = '章节'
  editingId.value = chapter.id
  editFormData.value = {
    title: chapter.title,
    name: '',
    description: chapter.content || '',
    imageUrl: '',
    videoUrl: ''
  }
  showEditModal.value = true
}

const handleDeleteChapter = async (chapter) => {
  await novelStore.deleteChapter(chapter.id)
  message.success('章节已删除')
}

// 编辑角色
const handleEditCharacter = (character) => {
  editModalType.value = '角色'
  editingId.value = character.id
  editFormData.value = {
    title: '',
    name: character.name,
    description: character.description,
    imageUrl: character.imageUrl || '',
    videoUrl: ''
  }
  showEditModal.value = true
}

const handleDeleteCharacter = async (character) => {
  await novelStore.deleteCharacter(character.id)
  message.success('角色已删除')
}

// 编辑场景
const handleEditScene = (scene) => {
  editModalType.value = '场景'
  editingId.value = scene.id
  editFormData.value = {
    title: '',
    name: scene.name,
    description: scene.description,
    imageUrl: scene.imageUrl || '',
    videoUrl: ''
  }
  showEditModal.value = true
}

const handleDeleteScene = async (scene) => {
  await novelStore.deleteScene(scene.id)
  message.success('场景已删除')
}

// 编辑分镜
const handleEditShot = (shot) => {
  editModalType.value = '分镜'
  editingId.value = shot.id
  editFormData.value = {
    title: '',
    name: shot.name,
    description: shot.description,
    imageUrl: '',
    videoUrl: shot.videoUrl || ''
  }
  showEditModal.value = true
}

const handleDeleteShot = async (shot) => {
  await novelStore.deleteShot(shot.id)
  message.success('分镜已删除')
}

// 保存编辑
const handleSaveEdit = async () => {
  const title = editFormData.value.title || editFormData.value.name
  if (!title.trim()) {
    message.warning('请输入标题或名称')
    return
  }

  switch (editModalType.value) {
    case '章节':
      await novelStore.updateChapter(editingId.value, {
        title: editFormData.value.title,
        content: editFormData.value.description
      })
      break
    case '角色':
      await novelStore.updateCharacter(editingId.value, editFormData.value)
      break
    case '场景':
      await novelStore.updateScene(editingId.value, editFormData.value)
      break
    case '分镜':
      await novelStore.updateShot(editingId.value, editFormData.value)
      break
  }

  showEditModal.value = false
  message.success('保存成功')
}
</script>

<style scoped>
.novel-content-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: rgba(13, 13, 15, 0.95);
}

/* 内容列表 */
.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.content-list {
  height: 100%;
}

.empty-list {
  height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: var(--studio-text-dim, rgba(255, 255, 255, 0.3));
  gap: 8px;
}

.card-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
