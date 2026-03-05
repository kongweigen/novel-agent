<template>
  <div class="script-content-panel">
    <!-- 剧本信息 -->
    <div class="script-info" v-if="scriptStore.currentScript">
      <div class="info-header">
        <h3 class="script-title">{{ scriptStore.currentScript.title }}</h3>
        <div class="info-actions">
          <button class="action-btn" @click="handleNewScript" title="新建剧本">
            <n-icon :size="16"><AddOutline /></n-icon>
          </button>
        </div>
      </div>
      <div class="script-stats">
        <span class="stat-item">
          <n-icon :size="14"><PersonOutline /></n-icon>
          {{ scriptStore.characterCount }} 角色
        </span>
        <span class="stat-item">
          <n-icon :size="14"><ImageOutline /></n-icon>
          {{ scriptStore.sceneCount }} 场景
        </span>
        <span class="stat-item">
          <n-icon :size="14"><VideocamOutline /></n-icon>
          {{ scriptStore.shotCount }} 分镜
        </span>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-else class="empty-script">
      <div class="empty-icon">
        <n-icon :size="48"><DocumentTextOutline /></n-icon>
      </div>
      <div class="empty-title">暂无剧本</div>
      <div class="empty-desc">创建新剧本开始管理</div>
      <n-button type="primary" @click="handleNewScript">
        <template #icon>
          <n-icon><AddOutline /></n-icon>
        </template>
        创建剧本
      </n-button>
    </div>

    <!-- Tab 切换 -->
    <div class="panel-tabs" v-if="scriptStore.currentScript">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        :class="['tab-btn', { active: scriptStore.activeTab === tab.key }]"
        @click="scriptStore.activeTab = tab.key"
      >
        <n-icon :size="16">{{ tab.icon }}</n-icon>
        {{ tab.label }}
        <span class="tab-count">{{ getTabCount(tab.key) }}</span>
      </button>
    </div>

    <!-- 内容列表 -->
    <div class="panel-content" v-if="scriptStore.currentScript">
      <!-- 角色列表 -->
      <div v-show="scriptStore.activeTab === 'characters'" class="content-list">
        <div v-if="scriptStore.characters.length === 0" class="empty-list">
          <n-icon :size="32"><PersonOutline /></n-icon>
          <span>暂无角色</span>
        </div>
        <div v-else class="card-grid">
          <CharacterCard
            v-for="char in scriptStore.characters"
            :key="char.id"
            :character="char"
            @edit="handleEditCharacter"
            @delete="handleDeleteCharacter"
          />
        </div>
      </div>

      <!-- 场景列表 -->
      <div v-show="scriptStore.activeTab === 'scenes'" class="content-list">
        <div v-if="scriptStore.scenes.length === 0" class="empty-list">
          <n-icon :size="32"><ImageOutline /></n-icon>
          <span>暂无场景</span>
        </div>
        <div v-else class="card-grid">
          <SceneCard
            v-for="scene in scriptStore.scenes"
            :key="scene.id"
            :scene="scene"
            @edit="handleEditScene"
            @delete="handleDeleteScene"
          />
        </div>
      </div>

      <!-- 分镜列表 -->
      <div v-show="scriptStore.activeTab === 'shots'" class="content-list">
        <div v-if="scriptStore.shots.length === 0" class="empty-list">
          <n-icon :size="32"><VideocamOutline /></n-icon>
          <span>暂无分镜</span>
        </div>
        <div v-else class="card-grid">
          <ShotCard
            v-for="shot in scriptStore.shots"
            :key="shot.id"
            :shot="shot"
            @edit="handleEditShot"
            @delete="handleDeleteShot"
          />
        </div>
      </div>
    </div>

    <!-- 新建剧本弹窗 -->
    <n-modal
      v-model:show="showNewScriptModal"
      preset="card"
      title="创建新剧本"
      :style="{ width: '400px' }"
    >
      <n-form ref="scriptFormRef" :model="newScriptForm" :rules="scriptFormRules">
        <n-form-item label="剧本标题" path="title">
          <n-input v-model:value="newScriptForm.title" placeholder="输入剧本标题" />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-button @click="showNewScriptModal = false">取消</n-button>
        <n-button type="primary" @click="handleCreateScript">创建</n-button>
      </template>
    </n-modal>

    <!-- 编辑弹窗 -->
    <n-modal
      v-model:show="showEditModal"
      preset="card"
      :title="`编辑${editModalType}`"
      :style="{ width: '450px' }"
    >
      <n-form ref="editFormRef" :model="editFormData" :rules="editFormRules">
        <n-form-item label="名称" path="name">
          <n-input v-model:value="editFormData.name" placeholder="输入名称" />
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
import { ref, computed, h } from 'vue'
import { NIcon, NButton, NModal, NForm, NFormItem, NInput, useMessage } from 'naive-ui'
import {
  AddOutline,
  PersonOutline,
  ImageOutline,
  VideocamOutline,
  DocumentTextOutline
} from '@vicons/ionicons5'
import { useScriptStore } from '../stores/script'
import CharacterCard from './CharacterCard.vue'
import SceneCard from './SceneCard.vue'
import ShotCard from './ShotCard.vue'

const scriptStore = useScriptStore()
const message = useMessage()

// Tab 配置
const tabs = [
  { key: 'characters', label: '角色', icon: h(PersonOutline) },
  { key: 'scenes', label: '场景', icon: h(ImageOutline) },
  { key: 'shots', label: '分镜', icon: h(VideocamOutline) }
]

// 获取 Tab 数量
const getTabCount = (key) => {
  switch (key) {
    case 'characters': return scriptStore.characterCount
    case 'scenes': return scriptStore.sceneCount
    case 'shots': return scriptStore.shotCount
    default: return 0
  }
}

// 新建剧本
const showNewScriptModal = ref(false)
const newScriptForm = ref({ title: '' })
const scriptFormRules = {
  title: { required: true, message: '请输入剧本标题', trigger: 'blur' }
}

const handleNewScript = () => {
  newScriptForm.value.title = ''
  showNewScriptModal.value = true
}

const handleCreateScript = () => {
  if (!newScriptForm.value.title.trim()) return
  scriptStore.createScript(newScriptForm.value.title.trim())
  showNewScriptModal.value = false
  message.success('剧本创建成功')
}

// 编辑弹窗
const showEditModal = ref(false)
const editModalType = ref('')
const editingId = ref('')
const editFormData = ref({
  name: '',
  description: '',
  imageUrl: '',
  videoUrl: ''
})

const editFormRules = {
  name: { required: true, message: '请输入名称', trigger: 'blur' }
}

// 编辑角色
const handleEditCharacter = (character) => {
  editModalType.value = '角色'
  editingId.value = character.id
  editFormData.value = {
    name: character.name,
    description: character.description,
    imageUrl: character.imageUrl || '',
    videoUrl: ''
  }
  showEditModal.value = true
}

const handleDeleteCharacter = (character) => {
  scriptStore.deleteCharacter(character.id)
  message.success('角色已删除')
}

// 编辑场景
const handleEditScene = (scene) => {
  editModalType.value = '场景'
  editingId.value = scene.id
  editFormData.value = {
    name: scene.name,
    description: scene.description,
    imageUrl: scene.imageUrl || '',
    videoUrl: ''
  }
  showEditModal.value = true
}

const handleDeleteScene = (scene) => {
  scriptStore.deleteScene(scene.id)
  message.success('场景已删除')
}

// 编辑分镜
const handleEditShot = (shot) => {
  editModalType.value = '分镜'
  editingId.value = shot.id
  editFormData.value = {
    name: shot.name,
    description: shot.description,
    imageUrl: '',
    videoUrl: shot.videoUrl || ''
  }
  showEditModal.value = true
}

const handleDeleteShot = (shot) => {
  scriptStore.deleteShot(shot.id)
  message.success('分镜已删除')
}

// 保存编辑
const handleSaveEdit = () => {
  if (!editFormData.value.name.trim()) return

  switch (editModalType.value) {
    case '角色':
      scriptStore.updateCharacter(editingId.value, editFormData.value)
      break
    case '场景':
      scriptStore.updateScene(editingId.value, editFormData.value)
      break
    case '分镜':
      scriptStore.updateShot(editingId.value, editFormData.value)
      break
  }

  showEditModal.value = false
  message.success('保存成功')
}
</script>

<style scoped>
.script-content-panel {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: rgba(13, 13, 15, 0.95);
  border-right: 1px solid rgba(255, 255, 255, 0.06);
}

/* 剧本信息 */
.script-info {
  padding: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.info-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.script-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--studio-text, #fff);
  margin: 0;
}

.info-actions {
  display: flex;
  gap: 8px;
}

.action-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: rgba(212, 175, 55, 0.2);
  color: #d4af37;
}

.script-stats {
  display: flex;
  gap: 16px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: var(--studio-text-dim, rgba(255, 255, 255, 0.5));
}

/* 空状态 */
.empty-script {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
}

.empty-icon {
  color: rgba(212, 175, 55, 0.4);
  margin-bottom: 16px;
}

.empty-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--studio-text, #fff);
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 13px;
  color: var(--studio-text-dim, rgba(255, 255, 255, 0.5));
  margin-bottom: 20px;
}

/* Tab 切换 */
.panel-tabs {
  display: flex;
  padding: 8px;
  gap: 4px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
}

.tab-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--studio-text-dim, rgba(255, 255, 255, 0.5));
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  background: rgba(255, 255, 255, 0.04);
  color: var(--studio-text, #fff);
}

.tab-btn.active {
  background: rgba(212, 175, 55, 0.15);
  color: #d4af37;
}

.tab-count {
  font-size: 11px;
  padding: 2px 6px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 10px;
}

.tab-btn.active .tab-count {
  background: rgba(212, 175, 55, 0.2);
}

/* 内容列表 */
.panel-content {
  flex: 1;
  overflow-y: auto;
  padding: 12px;
}

.content-list {
  height: 100%;
}

.empty-list {
  height: 100%;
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
