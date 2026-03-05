<template>
  <!-- Home page | 首页 - 小说列表 -->
  <div class="home-page">
    <!-- Header | 顶部导航 -->
    <header class="page-header">
      <div class="header-left">
        <div class="brand">
          <span class="brand-icon">📚</span>
          <h1 class="brand-text">小说管理</h1>
        </div>
      </div>
      <div class="header-right">
        <button @click="showApiSettings = true" class="settings-btn" title="API 设置">
          <n-icon :size="20"><SettingsOutline /></n-icon>
        </button>
      </div>
    </header>

    <!-- Main content | 主要内容 -->
    <main class="page-content">
      <!-- 新建小说卡片 -->
      <div class="create-section">
        <div class="create-card" @click="handleCreateNovel">
          <div class="create-icon">
            <n-icon :size="32"><AddOutline /></n-icon>
          </div>
          <div class="create-text">创建新小说</div>
        </div>
      </div>

      <!-- 小说列表 -->
      <section class="novels-section">
        <h2 class="section-title">我的小说</h2>

        <!-- 空状态 -->
        <div v-if="novelStore.novels.length === 0" class="empty-state">
          <n-icon :size="48"><BookOutline /></n-icon>
          <p>还没有小说，创建一本开始吧</p>
        </div>

        <!-- 小说网格 -->
        <div v-else class="novels-grid">
          <div
            v-for="novel in novelStore.novels"
            :key="novel.id"
            class="novel-card"
            @click="openNovel(novel)"
          >
            <div class="novel-cover">
              <div class="cover-placeholder">
                <n-icon :size="32"><BookOutline /></n-icon>
              </div>
            </div>
            <div class="novel-info">
              <h3 class="novel-title">{{ novel.title }}</h3>
              <p class="novel-date">{{ formatDate(novel.updatedAt) }}</p>
            </div>
            <div class="novel-actions" @click.stop>
              <button class="action-btn" @click="handleEditNovel(novel)" title="编辑">
                <n-icon :size="14"><CreateOutline /></n-icon>
              </button>
              <button class="action-btn delete" @click="handleDeleteNovel(novel)" title="删除">
                <n-icon :size="14"><TrashOutline /></n-icon>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- 新建/编辑小说弹窗 -->
    <n-modal
      v-model:show="showNovelModal"
      preset="card"
      :title="editingNovel ? '编辑小说' : '创建新小说'"
      :style="{ width: '600px' }"
    >
      <n-form ref="novelFormRef" :model="novelForm" :rules="novelFormRules">
        <n-form-item label="小说标题" path="title">
          <n-input v-model:value="novelForm.title" placeholder="输入小说标题" />
        </n-form-item>
        <n-form-item v-if="!editingNovel" label="剧本内容" path="content">
          <n-input
            v-model:value="novelForm.content"
            type="textarea"
            placeholder="粘贴或输入剧本内容..."
            :rows="10"
          />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-button @click="showNovelModal = false">取消</n-button>
        <n-button type="primary" @click="handleSaveNovel">保存</n-button>
      </template>
    </n-modal>

    <!-- API Settings Modal -->
    <ApiSettings v-model:show="showApiSettings" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { NIcon, NModal, NForm, NFormItem, NInput, NButton, useMessage, useDialog } from 'naive-ui'
import {
  AddOutline,
  BookOutline,
  SettingsOutline,
  CreateOutline,
  TrashOutline
} from '@vicons/ionicons5'
import { useNovelStore } from '../stores/novel'
import ApiSettings from '../components/ApiSettings.vue'

const router = useRouter()
const message = useMessage()
const dialog = useDialog()
const novelStore = useNovelStore()

// 页面加载时获取小说列表
onMounted(() => {
  novelStore.fetchDramas()
})

// 状态
const showApiSettings = ref(false)
const showNovelModal = ref(false)
const editingNovel = ref(null)
const novelForm = ref({ title: '', content: '' })
const novelFormRules = {
  title: { required: true, message: '请输入小说标题', trigger: 'blur' }
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getMonth() + 1}/${d.getDate()}`
}

// 创建小说
const handleCreateNovel = () => {
  editingNovel.value = null
  novelForm.value.title = ''
  novelForm.value.content = ''
  showNovelModal.value = true
}

// 编辑小说
const handleEditNovel = (novel) => {
  editingNovel.value = novel
  novelForm.value.title = novel.title
  novelForm.value.content = novel.content || ''
  showNovelModal.value = true
}

// 保存小说
const handleSaveNovel = async () => {
  if (!novelForm.value.title.trim()) return

  if (editingNovel.value) {
    await novelStore.updateNovel(editingNovel.value.id, { title: novelForm.value.title.trim() })
    message.success('小说已更新')
  } else {
    const novel = await novelStore.createNovel(novelForm.value.title.trim(), novelForm.value.content || '')
    if (novel) {
      router.push(`/novel/${novel.id}`)
    }
  }

  showNovelModal.value = false
}

// 删除小说
const handleDeleteNovel = (novel) => {
  dialog.warning({
    title: '删除小说',
    content: `确定要删除小说「${novel.title}」吗？此操作不可恢复。`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await novelStore.deleteNovel(novel.id)
      message.success('小说已删除')
    }
  })
}

// 打开小说
const openNovel = (novel) => {
  router.push(`/novel/${novel.id}`)
}
</script>

<style scoped>
.home-page {
  min-height: 100vh;
  background: linear-gradient(145deg, #0d0d0f 0%, #16161a 50%, #1a1a1f 100%);
}

/* 顶部导航 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 64px;
  background: linear-gradient(180deg, rgba(30, 30, 35, 0.95) 0%, rgba(22, 22, 26, 0.9) 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  position: sticky;
  top: 0;
  z-index: 10;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-icon {
  font-size: 24px;
}

.brand-text {
  font-size: 18px;
  font-weight: 600;
  background: linear-gradient(135deg, #fff 0%, rgba(255, 255, 255, 0.8) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0;
}

.settings-btn {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: none;
  background: rgba(255, 255, 255, 0.04);
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.settings-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

/* 主内容 */
.page-content {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 24px;
}

/* 新建小说 */
.create-section {
  margin-bottom: 40px;
}

.create-card {
  background: rgba(255, 255, 255, 0.03);
  border: 2px dashed rgba(212, 175, 55, 0.3);
  border-radius: 16px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.create-card:hover {
  background: rgba(212, 175, 55, 0.05);
  border-color: rgba(212, 175, 55, 0.5);
}

.create-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: rgba(212, 175, 55, 0.1);
  color: #d4af37;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.create-text {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.6);
}

/* 小说列表 */
.section-title {
  font-size: 16px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.6);
  margin-bottom: 20px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: rgba(255, 255, 255, 0.3);
  gap: 12px;
}

.novels-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.novel-card {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 12px;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s ease;
  position: relative;
}

.novel-card:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(212, 175, 55, 0.3);
}

.novel-cover {
  aspect-ratio: 3/4;
  background: rgba(212, 175, 55, 0.1);
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(212, 175, 55, 0.4);
}

.novel-info {
  padding: 12px 16px;
}

.novel-title {
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  margin: 0 0 4px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.novel-date {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.4);
  margin: 0;
}

.novel-actions {
  position: absolute;
  top: 8px;
  right: 8px;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.novel-card:hover .novel-actions {
  opacity: 1;
}

.action-btn {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: none;
  background: rgba(0, 0, 0, 0.6);
  color: rgba(255, 255, 255, 0.8);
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
  background: rgba(239, 68, 68, 0.8);
  color: #fff;
}
</style>
