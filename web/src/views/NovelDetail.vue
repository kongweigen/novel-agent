<template>
  <div class="novel-detail-page h-screen w-screen flex flex-col">
    <!-- Header | 顶部导航 -->
    <header class="page-header">
      <div class="header-left">
        <button @click="goBack" class="back-btn">
          <n-icon :size="18"><ChevronBackOutline /></n-icon>
          <span>返回</span>
        </button>
        <div class="divider"></div>
        <div class="brand">
          <span class="brand-icon">📚</span>
          <h1 class="brand-text">{{ novelStore.currentNovel?.title || '小说详情' }}</h1>
        </div>
      </div>
      <div class="header-right">
        <!-- Tab 切换 -->
        <div class="header-tabs">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="['tab-btn', { active: novelStore.activeTab === tab.key }]"
            @click="novelStore.activeTab = tab.key"
          >
            <!-- <n-icon :size="16">{{ tab.icon }}</n-icon> -->
            {{ tab.label }}
            <span class="tab-count">{{ getTabCount(tab.key) }}</span>
          </button>
        </div>
      </div>
    </header>

    <!-- 主内容区域 -->
    <div class="page-content">
      <!-- 右侧内容面板 -->
      <div class="content-panel">
        <NovelContentPanel />
      </div>

      <!-- 分隔拖拽条 -->
      <div class="panel-divider" @mousedown="startResize"></div>

      <!-- 左侧问答面板 -->
      <div class="chat-panel" :style="{ width: panelWidth + 'px' }">
        <ClaudeChatPanel @extract-result="handleExtractResult" />
      </div>
    </div>

    <!-- 提取结果确认弹窗 -->
    <ExtractConfirmModal
      v-model:show="showExtractModal"
      :extract-data="extractData"
      @confirm="handleConfirmExtract"
    />
  </div>
</template>

<script setup>
import { ref, onUnmounted, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { NIcon } from 'naive-ui'
import { ChevronBackOutline, BookOutline, PersonOutline, ImageOutline, VideocamOutline } from '@vicons/ionicons5'
import ClaudeChatPanel from '../components/ClaudeChatPanel.vue'
import NovelContentPanel from '../components/NovelContentPanel.vue'
import ExtractConfirmModal from '../components/ExtractConfirmModal.vue'
import { useNovelStore } from '../stores/novel'

const router = useRouter()
const route = useRoute()
const novelStore = useNovelStore()

// 面板宽度
const panelWidth = ref(450)
const isResizing = ref(false)

// Tab 配置
const tabs = [
  { key: 'chapters', label: '章节', icon: h(BookOutline) },
  { key: 'characters', label: '角色', icon: h(PersonOutline) },
  { key: 'scenes', label: '场景', icon: h(ImageOutline) },
  { key: 'shots', label: '分镜', icon: h(VideocamOutline) }
]

// 获取 Tab 数量
const getTabCount = (key) => {
  switch (key) {
    case 'chapters': return novelStore.chapterCount
    case 'characters': return novelStore.characterCount
    case 'scenes': return novelStore.sceneCount
    case 'shots': return novelStore.shotCount
    default: return 0
  }
}

// 提取确认弹窗
const showExtractModal = ref(false)
const extractData = ref({})

// 加载小说
const loadNovel = async () => {
  const novelId = route.params.id
  if (novelId) {
    await novelStore.loadNovelData(novelId)
  }
}

// 页面加载时加载小说
loadNovel()

// 面板拖拽
const startResize = (e) => {
  isResizing.value = true
  document.addEventListener('mousemove', doResize)
  document.addEventListener('mouseup', stopResize)
}

const doResize = (e) => {
  if (!isResizing.value) return
  const newWidth = window.innerWidth - e.clientX
  panelWidth.value = Math.max(350, Math.min(window.innerWidth - 400, newWidth))
}

const stopResize = () => {
  isResizing.value = false
  document.removeEventListener('mousemove', doResize)
  document.removeEventListener('mouseup', stopResize)
}

onUnmounted(() => {
  document.removeEventListener('mousemove', doResize)
  document.removeEventListener('mouseup', stopResize)
})

// 处理提取结果
const handleExtractResult = (data) => {
  extractData.value = data
  showExtractModal.value = true
}

// 确认提取
const handleConfirmExtract = ({ type, data }) => {
  switch (type) {
    case 'character':
      novelStore.addCharacter(data)
      break
    case 'scene':
      novelStore.addScene(data)
      break
    case 'shot':
      novelStore.addShot(data)
      break
  }
}

// 返回首页
const goBack = () => {
  router.push('/')
}
</script>

<style scoped>
.novel-detail-page {
  background: linear-gradient(145deg, #0d0d0f 0%, #16161a 50%, #1a1a1f 100%);
  position: relative;
}

/* 顶部导航 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 56px;
  background: linear-gradient(180deg, rgba(30, 30, 35, 0.95) 0%, rgba(22, 22, 26, 0.9) 100%);
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(12px);
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.3);
  position: relative;
  z-index: 10;
}

.page-header::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.3), transparent);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.back-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
  cursor: pointer;
  transition: all 0.25s ease;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  border-color: rgba(255, 255, 255, 0.15);
}

.divider {
  width: 1px;
  height: 24px;
  background: linear-gradient(180deg, transparent, rgba(255, 255, 255, 0.1), transparent);
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-icon {
  font-size: 20px;
  filter: drop-shadow(0 2px 4px rgba(212, 175, 55, 0.3));
}

.brand-text {
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #fff 0%, rgba(255, 255, 255, 0.8) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  letter-spacing: 0.5px;
  margin: 0;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.header-tabs {
  display: flex;
  gap: 4px;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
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

/* 主内容区域 */
.page-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  position: relative;
}

.content-panel {
  flex: 1;
  min-width: 400px;
  background: #0a0a0c;
}

.chat-panel {
  min-width: 350px;
  background: rgba(22, 22, 26, 0.8);
  border-left: 1px solid rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(8px);
}

.panel-divider {
  width: 6px;
  background: transparent;
  cursor: col-resize;
  position: relative;
  transition: all 0.2s ease;
}

.panel-divider::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 4px;
  height: 48px;
  background: linear-gradient(180deg, transparent, rgba(212, 175, 55, 0.4), transparent);
  border-radius: 4px;
  opacity: 0;
  transition: all 0.2s ease;
}

.panel-divider:hover {
  background: rgba(212, 175, 55, 0.05);
}

.panel-divider:hover::before {
  opacity: 1;
  height: 64px;
}
</style>
