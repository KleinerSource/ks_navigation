<template>
  <div class="admin-container">
    <div class="container">
      <!-- Header -->
      <div class="admin-header">
        <div class="d-flex justify-content-between align-items-center">
          <h2><i class="fas fa-cog me-2"></i>导航站后台管理</h2>
          <div class="d-flex gap-2">
            <ThemeSwitcher />
            <button class="btn btn-outline-secondary" @click="goHome">
              <i class="fas fa-home me-1"></i>返回首页
            </button>
          </div>
        </div>
      </div>

      <!-- 全局配置 -->
      <div class="admin-section">
        <h4 class="mb-4"><i class="fas fa-sliders-h me-2"></i>全局配置</h4>
        <div class="row g-3">
          <div class="col-md-4">
            <label class="form-label">页面标题</label>
            <input v-model="config.pageTitle" class="form-control" />
          </div>
          <div class="col-md-4">
            <label class="form-label">底部文字</label>
            <input v-model="config.footerText" class="form-control" />
          </div>
          <div class="col-md-4">
            <label class="form-label">横排卡片数量</label>
            <select v-model.number="config.cardsPerRow" class="form-select">
              <option :value="2">2</option>
              <option :value="3">3</option>
              <option :value="4">4</option>
              <option :value="6">6</option>
            </select>
          </div>
        </div>
        <div class="mt-3">
          <button class="btn btn-primary me-2" @click="saveConfig">
            <i class="fas fa-save me-1"></i>保存配置
          </button>
          <button class="btn btn-success me-2" @click="exportConfig">
            <i class="fas fa-download me-1"></i>导出配置
          </button>
          <label class="btn btn-info">
            <i class="fas fa-upload me-1"></i>导入配置
            <input type="file" hidden @change="importConfig" accept=".json" />
          </label>
        </div>
      </div>

      <!-- 卡片管理 -->
      <div class="admin-section">
        <div class="d-flex justify-content-between align-items-center mb-4">
          <h4><i class="fas fa-th-large me-2"></i>卡片管理</h4>
          <button class="btn btn-success" @click="addCard">
            <i class="fas fa-plus me-1"></i>添加卡片
          </button>
        </div>

        <!-- 卡片网格展示 -->
        <div class="row g-3">
          <div v-for="card in sortedCards" :key="card.id" class="col-md-6 col-lg-4">
            <div class="admin-card" :class="{ 'card-disabled': card.enabled === false }">
              <span v-if="!card.openInIframe" class="external-badge">
                <i class="fas fa-external-link-alt"></i>
              </span>
              <span v-if="card.enabled === false" class="disabled-badge">已停用</span>
              <div class="admin-card-body">
                <h5 class="admin-card-title">
                  <i :class="[card.icon, card.iconColor]"></i>
                  {{ card.title }}
                </h5>
                <p class="admin-card-text">{{ card.description }}</p>
                <div class="admin-card-url">{{ card.url }}</div>
              </div>
              <div class="admin-card-footer">
                <button class="btn btn-sm btn-outline-primary" @click="editCard(card)">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" @click="openDeleteModal(card.id)">
                  <i class="fas fa-trash"></i>
                </button>
                <button
                  class="btn btn-sm"
                  :class="card.enabled !== false ? 'btn-outline-success' : 'btn-outline-secondary'"
                  @click="openToggleModal(card)"
                  :title="card.enabled !== false ? '停用' : '启用'"
                >
                  <i :class="card.enabled !== false ? 'fas fa-eye' : 'fas fa-eye-slash'"></i>
                </button>
                <div class="btn-group btn-group-sm ms-auto">
                  <button
                    class="btn btn-outline-secondary"
                    @click="moveCard(card, 'up')"
                    :disabled="card.order === 1"
                  >
                    <i class="fas fa-arrow-up"></i>
                  </button>
                  <button
                    class="btn btn-outline-secondary"
                    @click="moveCard(card, 'down')"
                    :disabled="card.order === config.cards.length"
                  >
                    <i class="fas fa-arrow-down"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 通知容器 -->
    <div class="notification-container">
      <transition-group name="notification">
        <div
          v-for="notification in notifications"
          :key="notification.id"
          class="notification"
          :class="`notification-${notification.type}`"
        >
          <i
            class="fas"
            :class="{
              'fa-check-circle': notification.type === 'success',
              'fa-info-circle': notification.type === 'info',
              'fa-exclamation-triangle': notification.type === 'warning',
              'fa-times-circle': notification.type === 'error'
            }"
          ></i>
          <span>{{ notification.message }}</span>
        </div>
      </transition-group>
    </div>

    <!-- 删除确认模态框 -->
    <div v-if="showDeleteModal" class="modal fade show d-block" tabindex="-1" @click.self="closeDeleteModal">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="fas fa-exclamation-triangle text-danger me-2"></i>确认删除
            </h5>
            <button type="button" class="btn-close" @click="closeDeleteModal"></button>
          </div>
          <div class="modal-body">
            <p class="mb-0">确定要删除该卡片吗？此操作不可撤销。</p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeDeleteModal">取消</button>
            <button type="button" class="btn btn-danger" @click="confirmDelete">删除</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 停用/启用确认模态框 -->
    <div v-if="showToggleModal" class="modal fade show d-block" tabindex="-1" @click.self="closeToggleModal">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              <i class="fas fa-info-circle text-primary me-2"></i>确认操作
            </h5>
            <button type="button" class="btn-close" @click="closeToggleModal"></button>
          </div>
          <div class="modal-body">
            <p class="mb-0" v-if="togglingCard">
              {{ togglingCard.enabled !== false ? '确定要停用该卡片吗？停用后该卡片将不会在前端显示。' : '确定要启用该卡片吗？启用后该卡片将在前端显示。' }}
            </p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeToggleModal">取消</button>
            <button
              type="button"
              class="btn"
              :class="togglingCard && togglingCard.enabled !== false ? 'btn-warning' : 'btn-success'"
              @click="confirmToggle"
            >
              {{ togglingCard && togglingCard.enabled !== false ? '停用' : '启用' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 编辑卡片模态框 -->
    <div v-if="showEditModal" class="modal fade show d-block" tabindex="-1" @click.self="closeModal">
      <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title">
              {{ editingCard.id ? '编辑卡片' : '添加卡片' }}
            </h5>
            <button type="button" class="btn-close" @click="closeModal"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label">标题</label>
                <input v-model="editingCard.title" class="form-control" />
              </div>
              <div class="col-md-6">
                <label class="form-label">打开方式</label>
                <select v-model="editingCard.openInIframe" class="form-select">
                  <option :value="true">内部打开 (iframe)</option>
                  <option :value="false">外部打开 (新窗口)</option>
                </select>
              </div>

              <!-- 图标选择 -->
              <div class="col-12">
                <label class="form-label">图标选择</label>
                <div class="icon-selector-container">
                  <div class="input-group mb-2">
                    <input
                      v-model="iconSearch"
                      class="form-control"
                      placeholder="搜索图标或直接输入 Font Awesome 类名..."
                    />
                    <button class="btn btn-outline-secondary" @click="iconSearch = ''">
                      <i class="fas fa-times"></i>
                    </button>
                  </div>

                  <div class="icon-grid">
                    <div
                      v-for="icon in filteredIcons"
                      :key="icon.class"
                      class="icon-option"
                      :class="{ active: editingCard.icon === icon.class }"
                      @click="editingCard.icon = icon.class"
                    >
                      <i :class="icon.class"></i>
                      <span class="icon-name">{{ icon.name }}</span>
                    </div>
                  </div>

                  <div class="mt-2 small text-muted">
                    当前选择: <i :class="editingCard.icon"></i> {{ editingCard.icon }}
                  </div>
                </div>
              </div>

              <!-- 图标颜色样式 -->
              <div class="col-12">
                <label class="form-label">图标颜色样式</label>
                <div class="color-style-grid">
                  <div
                    v-for="style in colorStyles"
                    :key="style.value"
                    class="color-style-option"
                    :class="{ active: editingCard.iconColor === style.value }"
                    @click="editingCard.iconColor = style.value"
                  >
                    <i :class="['fas fa-star', style.value]" style="font-size: 2rem;"></i>
                    <span class="style-name">{{ style.name }}</span>
                  </div>
                </div>
              </div>

              <div class="col-12">
                <label class="form-label">URL 地址</label>
                <input v-model="editingCard.url" class="form-control" placeholder="https://example.com" />
              </div>
              <div class="col-12">
                <label class="form-label">描述</label>
                <textarea v-model="editingCard.description" class="form-control" rows="3"></textarea>
              </div>

              <!-- 预览 -->
              <div class="col-12">
                <label class="form-label">预览效果</label>
                <div class="preview-card">
                  <div class="preview-card-body">
                    <div class="preview-icon">
                      <i :class="[editingCard.icon, editingCard.iconColor]"></i>
                    </div>
                    <h5>{{ editingCard.title || '卡片标题' }}</h5>
                    <p>{{ editingCard.description || '卡片描述' }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="closeModal">取消</button>
            <button type="button" class="btn btn-primary" @click="saveCard">保存</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ThemeSwitcher from '../components/ThemeSwitcher.vue'
import { useTheme } from '../composables/useTheme'

const router = useRouter()
const { initTheme } = useTheme()

const config = ref({
  cardsPerRow: 3,
  pageTitle: '常用站点导航',
  footerText: '© 2025 导航站 by KleinerSource',
  cards: []
})

const showEditModal = ref(false)
const showDeleteModal = ref(false)
const showToggleModal = ref(false)
const editingCard = ref({})
const deletingCardId = ref(null)
const togglingCard = ref(null)
const iconSearch = ref('')

// 通知系统
const notifications = ref([])
let notificationId = 0

const showNotification = (message, type = 'success') => {
  const id = notificationId++
  notifications.value.push({ id, message, type })
  setTimeout(() => {
    notifications.value = notifications.value.filter(n => n.id !== id)
  }, 3000)
}

// 常用图标列表
const iconList = [
  { class: 'fas fa-rocket', name: '火箭' },
  { class: 'fas fa-star', name: '星星' },
  { class: 'fas fa-heart', name: '心形' },
  { class: 'fas fa-home', name: '首页' },
  { class: 'fas fa-user', name: '用户' },
  { class: 'fas fa-cog', name: '设置' },
  { class: 'fas fa-edit', name: '编辑' },
  { class: 'fas fa-trash', name: '删除' },
  { class: 'fas fa-save', name: '保存' },
  { class: 'fas fa-search', name: '搜索' },
  { class: 'fas fa-envelope', name: '邮件' },
  { class: 'fas fa-phone', name: '电话' },
  { class: 'fas fa-camera', name: '相机' },
  { class: 'fas fa-video', name: '视频' },
  { class: 'fas fa-music', name: '音乐' },
  { class: 'fas fa-image', name: '图片' },
  { class: 'fas fa-file', name: '文件' },
  { class: 'fas fa-file-alt', name: '文档' },
  { class: 'fas fa-folder', name: '文件夹' },
  { class: 'fas fa-cloud', name: '云' },
  { class: 'fas fa-download', name: '下载' },
  { class: 'fas fa-upload', name: '上传' },
  { class: 'fas fa-link', name: '链接' },
  { class: 'fas fa-lock', name: '锁' },
  { class: 'fas fa-unlock', name: '解锁' },
  { class: 'fas fa-key', name: '钥匙' },
  { class: 'fas fa-shield-alt', name: '盾牌' },
  { class: 'fas fa-database', name: '数据库' },
  { class: 'fas fa-server', name: '服务器' },
  { class: 'fas fa-code', name: '代码' },
  { class: 'fas fa-terminal', name: '终端' },
  { class: 'fas fa-bug', name: '漏洞' },
  { class: 'fas fa-chart-bar', name: '柱状图' },
  { class: 'fas fa-chart-line', name: '折线图' },
  { class: 'fas fa-chart-pie', name: '饼图' },
  { class: 'fas fa-shopping-cart', name: '购物车' },
  { class: 'fas fa-credit-card', name: '信用卡' },
  { class: 'fas fa-globe', name: '地球' },
  { class: 'fas fa-map-marker-alt', name: '定位' },
  { class: 'fas fa-compass', name: '指南针' },
  { class: 'fas fa-bell', name: '铃铛' },
  { class: 'fas fa-calendar', name: '日历' },
  { class: 'fas fa-clock', name: '时钟' },
  { class: 'fas fa-bookmark', name: '书签' },
  { class: 'fas fa-tag', name: '标签' },
  { class: 'fas fa-tags', name: '标签组' },
  { class: 'fas fa-thumbs-up', name: '点赞' },
  { class: 'fas fa-comment', name: '评论' },
  { class: 'fas fa-share', name: '分享' },
  { class: 'fas fa-lightbulb', name: '灯泡' },
  { class: 'fas fa-gift', name: '礼物' },
  { class: 'fas fa-trophy', name: '奖杯' },
  { class: 'fas fa-robot', name: '机器人' },
  { class: 'fas fa-gamepad', name: '游戏' },
  { class: 'fas fa-pizza-slice', name: '披萨' },
  { class: 'fas fa-coffee', name: '咖啡' },
  { class: 'fas fa-book', name: '书籍' },
  { class: 'fas fa-graduation-cap', name: '学位帽' },
  { class: 'fas fa-briefcase', name: '公文包' },
  { class: 'fas fa-tools', name: '工具' },
  { class: 'fas fa-wrench', name: '扳手' },
  { class: 'fas fa-hammer', name: '锤子' },
  { class: 'fas fa-paint-brush', name: '画笔' },
  { class: 'fas fa-palette', name: '调色板' },
  { class: 'fas fa-blog', name: '博客' },
  { class: 'fas fa-newspaper', name: '新闻' },
  { class: 'fas fa-rss', name: 'RSS' },
  { class: 'fas fa-wifi', name: 'WiFi' },
  { class: 'fas fa-bluetooth', name: '蓝牙' },
  { class: 'fas fa-battery-full', name: '电池' },
  { class: 'fas fa-plug', name: '插头' },
  { class: 'fas fa-print', name: '打印' },
  { class: 'fas fa-desktop', name: '桌面' },
  { class: 'fas fa-laptop', name: '笔记本' },
  { class: 'fas fa-mobile-alt', name: '手机' },
  { class: 'fas fa-tablet-alt', name: '平板' },
  { class: 'fas fa-tv', name: '电视' },
  { class: 'fas fa-keyboard', name: '键盘' },
  { class: 'fas fa-mouse', name: '鼠标' },
  { class: 'fas fa-headphones', name: '耳机' },
  { class: 'fas fa-microphone', name: '麦克风' },
  { class: 'fas fa-volume-up', name: '音量' },
  { class: 'fas fa-play', name: '播放' },
  { class: 'fas fa-pause', name: '暂停' },
  { class: 'fas fa-stop', name: '停止' },
  { class: 'fas fa-forward', name: '快进' },
  { class: 'fas fa-backward', name: '快退' },
  { class: 'fas fa-random', name: '随机' },
  { class: 'fas fa-sync', name: '同步' },
  { class: 'fas fa-redo', name: '重做' },
  { class: 'fas fa-undo', name: '撤销' },
  { class: 'fas fa-expand', name: '展开' },
  { class: 'fas fa-compress', name: '收缩' },
  { class: 'fas fa-plus', name: '加号' },
  { class: 'fas fa-minus', name: '减号' },
  { class: 'fas fa-times', name: '关闭' },
  { class: 'fas fa-check', name: '勾选' },
  { class: 'fas fa-arrow-up', name: '上箭头' },
  { class: 'fas fa-arrow-down', name: '下箭头' },
  { class: 'fas fa-arrow-left', name: '左箭头' },
  { class: 'fas fa-arrow-right', name: '右箭头' },
  { class: 'fas fa-exchange-alt', name: '交换' },
  { class: 'fas fa-external-link-alt', name: '外部链接' }
]

// 颜色样式列表
const colorStyles = [
  { value: 'icon-rocket', name: '红色渐变' },
  { value: 'icon-edit', name: '橙色渐变' },
  { value: 'icon-file-alt', name: '绿色渐变' },
  { value: 'icon-link', name: '蓝色渐变' },
  { value: 'icon-key', name: '紫粉渐变' },
  { value: 'icon-blog', name: '红色渐变2' },
  { value: 'icon-robot', name: '深蓝渐变' }
]

const sortedCards = computed(() => {
  return [...config.value.cards].sort((a, b) => a.order - b.order)
})

const filteredIcons = computed(() => {
  if (!iconSearch.value.trim()) {
    return iconList
  }
  const search = iconSearch.value.toLowerCase()
  return iconList.filter(icon =>
    icon.name.toLowerCase().includes(search) ||
    icon.class.toLowerCase().includes(search)
  )
})

const loadConfig = async () => {
  try {
    const response = await fetch('/config.json')
    const data = await response.json()
    config.value = data
  } catch (error) {
    console.error('加载配置失败:', error)
    showNotification('加载配置失败', 'error')
  }
}

const saveConfig = () => {
  const dataStr = JSON.stringify(config.value, null, 2)
  const blob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'config.json'
  link.click()
  URL.revokeObjectURL(url)
  showNotification('配置已保存为 config.json，请替换 public/config.json 文件', 'info')
}

const exportConfig = () => {
  const dataStr = JSON.stringify(config.value, null, 2)
  const blob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `nav_config_${new Date().getTime()}.json`
  link.click()
  URL.revokeObjectURL(url)
  showNotification('配置已导出', 'success')
}

const importConfig = (event) => {
  const file = event.target.files[0]
  if (!file) return

  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result)
      config.value = data
      showNotification('配置已导入，请点击"保存配置"生成新的 config.json 文件', 'success')
    } catch (error) {
      showNotification('配置文件格式错误', 'error')
    }
  }
  reader.readAsText(file)
  event.target.value = ''
}

const addCard = () => {
  editingCard.value = {
    title: '',
    description: '',
    url: '',
    icon: 'fas fa-star',
    iconColor: 'icon-rocket',
    openInIframe: true,
    enabled: true,
    order: config.value.cards.length + 1
  }
  showEditModal.value = true
}

const editCard = (card) => {
  editingCard.value = { ...card }
  showEditModal.value = true
}

const saveCard = () => {
  if (!editingCard.value.title || !editingCard.value.url) {
    showNotification('请填写标题和 URL', 'warning')
    return
  }

  if (editingCard.value.id) {
    const index = config.value.cards.findIndex(c => c.id === editingCard.value.id)
    if (index !== -1) {
      config.value.cards[index] = editingCard.value
    }
    showNotification('卡片已更新', 'success')
  } else {
    editingCard.value.id = Math.max(...config.value.cards.map(c => c.id), 0) + 1
    config.value.cards.push(editingCard.value)
    showNotification('卡片已添加', 'success')
  }

  closeModal()
}

const openDeleteModal = (id) => {
  deletingCardId.value = id
  showDeleteModal.value = true
}

const confirmDelete = () => {
  config.value.cards = config.value.cards.filter(c => c.id !== deletingCardId.value)
  config.value.cards.forEach((card, index) => {
    card.order = index + 1
  })
  showDeleteModal.value = false
  deletingCardId.value = null
  showNotification('卡片已删除', 'success')
}

const closeDeleteModal = () => {
  showDeleteModal.value = false
  deletingCardId.value = null
}

const moveCard = (card, direction) => {
  const currentIndex = config.value.cards.findIndex(c => c.id === card.id)
  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1

  if (targetIndex < 0 || targetIndex >= config.value.cards.length) return

  const temp = config.value.cards[currentIndex].order
  config.value.cards[currentIndex].order = config.value.cards[targetIndex].order
  config.value.cards[targetIndex].order = temp
}

const openToggleModal = (card) => {
  togglingCard.value = card
  showToggleModal.value = true
}

const confirmToggle = () => {
  const newState = togglingCard.value.enabled === false
  togglingCard.value.enabled = newState
  showToggleModal.value = false
  togglingCard.value = null
  showNotification(newState ? '卡片已启用' : '卡片已停用', 'success')
}

const closeToggleModal = () => {
  showToggleModal.value = false
  togglingCard.value = null
}

const closeModal = () => {
  showEditModal.value = false
  editingCard.value = {}
  iconSearch.value = ''
}

const goHome = () => {
  router.push('/')
}

onMounted(() => {
  loadConfig()
  initTheme()
})
</script>

<style scoped>
@keyframes modalFadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-50px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.modal.show {
  display: block;
  background: rgba(0, 0, 0, 0.5);
  animation: modalFadeIn 0.2s ease-out;
}

.modal-content {
  border: none;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  animation: modalSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* Admin Card Styles */
.admin-card {
  background: #fff;
  border-radius: 10px;
  padding: 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
  position: relative;
}

.admin-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.external-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  padding: 3px 6px;
  border-radius: 4px;
  font-size: 0.7rem;
  z-index: 1;
}

.admin-card-body {
  flex: 1;
  margin-bottom: 12px;
}

.admin-card-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 8px;
  color: #333;
  line-height: 1.3;
  display: flex;
  align-items: center;
  gap: 10px;
}

.admin-card-title i {
  font-size: 1.5rem;
  flex-shrink: 0;
}

.admin-card-text {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 8px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.admin-card-url {
  font-size: 0.75rem;
  color: #999;
  word-break: break-all;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.admin-card-footer {
  display: flex;
  gap: 6px;
  align-items: center;
  border-top: 1px solid #eee;
  padding-top: 12px;
}

/* Icon Selector */
.icon-selector-container {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 15px;
  background: #f8f9fa;
}

.icon-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
  gap: 10px;
  max-height: 300px;
  overflow-y: auto;
  padding: 10px;
  background: #fff;
  border-radius: 6px;
}

.icon-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 8px;
  border: 2px solid transparent;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #f8f9fa;
}

.icon-option:hover {
  background: #e9ecef;
  border-color: #6c757d;
}

.icon-option.active {
  background: #e7f3ff;
  border-color: #0d6efd;
}

.icon-option i {
  font-size: 1.8rem;
  margin-bottom: 5px;
  color: #495057;
}

.icon-option.active i {
  color: #0d6efd;
}

.icon-name {
  font-size: 0.7rem;
  text-align: center;
  color: #6c757d;
}

/* Color Style Grid */
.color-style-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 15px;
}

.color-style-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  border: 2px solid transparent;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: #f8f9fa;
}

.color-style-option:hover {
  background: #e9ecef;
  border-color: #6c757d;
}

.color-style-option.active {
  background: #e7f3ff;
  border-color: #0d6efd;
}

.color-style-option i {
  margin-bottom: 8px;
}

.style-name {
  font-size: 0.85rem;
  color: #495057;
  text-align: center;
}

/* Preview Card */
.preview-card {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
  padding: 30px;
  display: flex;
  justify-content: center;
}

.preview-card-body {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-radius: 12px;
  padding: 30px;
  text-align: center;
  min-width: 250px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
}

.preview-icon i {
  font-size: 3rem;
  margin-bottom: 15px;
}

.preview-card-body h5 {
  font-weight: 600;
  margin-bottom: 10px;
  color: #333;
}

.preview-card-body p {
  color: #666;
  font-size: 0.95rem;
  margin-bottom: 0;
}

/* Dark Theme - Admin Specific */
[data-theme="dark"] .admin-header,
[data-theme="dark"] .admin-section {
  background: rgba(30, 30, 46, 0.9);
  color: #e0e0e0;
}

[data-theme="dark"] .admin-header h2,
[data-theme="dark"] .admin-section h4 {
  color: #e0e0e0;
}

[data-theme="dark"] .admin-card {
  background: #2a2a3e;
  color: #e0e0e0;
}

[data-theme="dark"] .admin-card-title {
  color: #fff;
}

[data-theme="dark"] .admin-card-text {
  color: #b0b0b0;
}

[data-theme="dark"] .admin-card-url {
  color: #888;
}

[data-theme="dark"] .admin-card-footer {
  border-top-color: #444;
}

[data-theme="dark"] .form-control,
[data-theme="dark"] .form-select {
  background: #2a2a3e;
  border-color: #444;
  color: #e0e0e0;
}

[data-theme="dark"] .form-control:focus,
[data-theme="dark"] .form-select:focus {
  background: #333;
  border-color: #0d6efd;
  color: #e0e0e0;
}

[data-theme="dark"] .form-label {
  color: #b0b0b0;
}

[data-theme="dark"] .icon-selector-container {
  background: #2a2a3e;
  border-color: #444;
}

[data-theme="dark"] .icon-grid {
  background: #1e1e2e;
}

[data-theme="dark"] .icon-option {
  background: #2a2a3e;
  border-color: transparent;
}

[data-theme="dark"] .icon-option:hover {
  background: #333;
  border-color: #555;
}

[data-theme="dark"] .icon-option.active {
  background: #1a3a5f;
  border-color: #0d6efd;
}

[data-theme="dark"] .icon-option i {
  color: #b0b0b0;
}

[data-theme="dark"] .icon-option.active i {
  color: #5ba3ff;
}

[data-theme="dark"] .icon-name {
  color: #888;
}

[data-theme="dark"] .color-style-option {
  background: #2a2a3e;
}

[data-theme="dark"] .color-style-option:hover {
  background: #333;
  border-color: #555;
}

[data-theme="dark"] .color-style-option.active {
  background: #1a3a5f;
  border-color: #0d6efd;
}

[data-theme="dark"] .style-name {
  color: #b0b0b0;
}

[data-theme="dark"] .preview-card {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

[data-theme="dark"] .preview-card-body {
  background: rgba(30, 30, 46, 0.9);
}

[data-theme="dark"] .preview-card-body h5 {
  color: #fff;
}

[data-theme="dark"] .preview-card-body p {
  color: #b0b0b0;
}

[data-theme="dark"] .modal-content {
  background: #1e1e2e;
  color: #e0e0e0;
}

[data-theme="dark"] .modal-header {
  border-bottom-color: #444;
}

[data-theme="dark"] .modal-footer {
  border-top-color: #444;
}

[data-theme="dark"] .btn-close {
  filter: invert(1);
}

/* Disabled Card Styles */
.card-disabled {
  opacity: 0.6;
  position: relative;
}

.card-disabled .admin-card-body {
  filter: grayscale(50%);
}

.disabled-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  background: rgba(108, 117, 125, 0.9);
  color: #fff;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 600;
  z-index: 2;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

[data-theme="dark"] .disabled-badge {
  background: rgba(150, 150, 150, 0.9);
  color: #1e1e2e;
}

/* Button Animations */
.btn {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  transform: translate(-50%, -50%);
  transition: width 0.6s, height 0.6s;
}

.btn:active::before {
  width: 300px;
  height: 300px;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn:active {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-sm:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
}

.btn-sm:active {
  transform: translateY(0);
}

/* Modal Button Specific Animations */
.modal-footer .btn {
  min-width: 80px;
}

.modal-footer .btn-danger:hover {
  background-color: #dc3545;
  border-color: #dc3545;
  box-shadow: 0 4px 12px rgba(220, 53, 69, 0.4);
}

.modal-footer .btn-success:hover {
  background-color: #198754;
  border-color: #198754;
  box-shadow: 0 4px 12px rgba(25, 135, 84, 0.4);
}

.modal-footer .btn-warning:hover {
  background-color: #ffc107;
  border-color: #ffc107;
  box-shadow: 0 4px 12px rgba(255, 193, 7, 0.4);
}

.modal-footer .btn-primary:hover {
  background-color: #0d6efd;
  border-color: #0d6efd;
  box-shadow: 0 4px 12px rgba(13, 110, 253, 0.4);
}

.modal-footer .btn-secondary:hover {
  background-color: #6c757d;
  border-color: #6c757d;
  box-shadow: 0 4px 12px rgba(108, 117, 125, 0.4);
}

/* Close Button Animation */
.btn-close {
  transition: all 0.3s ease;
}

.btn-close:hover {
  transform: rotate(90deg) scale(1.1);
  opacity: 1;
}

/* Modal Header/Footer Animations */
.modal-header {
  transition: background-color 0.3s ease;
}

.modal-footer {
  transition: background-color 0.3s ease;
}

/* Icon Animations */
.modal-title i {
  animation: iconPulse 2s ease-in-out infinite;
}

@keyframes iconPulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

/* Notification Styles */
.notification-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 400px;
}

.notification {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  font-size: 0.95rem;
  font-weight: 500;
  min-width: 300px;
  animation: notificationSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes notificationSlideIn {
  from {
    opacity: 0;
    transform: translateX(100%);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.notification i {
  font-size: 1.2rem;
  flex-shrink: 0;
}

.notification-success {
  background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
  border-left: 4px solid #28a745;
  color: #155724;
}

.notification-success i {
  color: #28a745;
}

.notification-info {
  background: linear-gradient(135deg, #d1ecf1 0%, #bee5eb 100%);
  border-left: 4px solid #17a2b8;
  color: #0c5460;
}

.notification-info i {
  color: #17a2b8;
}

.notification-warning {
  background: linear-gradient(135deg, #fff3cd 0%, #ffeeba 100%);
  border-left: 4px solid #ffc107;
  color: #856404;
}

.notification-warning i {
  color: #ffc107;
}

.notification-error {
  background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%);
  border-left: 4px solid #dc3545;
  color: #721c24;
}

.notification-error i {
  color: #dc3545;
}

/* Notification Transition */
.notification-enter-active,
.notification-leave-active {
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.notification-enter-from {
  opacity: 0;
  transform: translateX(100%);
}

.notification-leave-to {
  opacity: 0;
  transform: translateX(100%) scale(0.8);
}

.notification-move {
  transition: transform 0.3s ease;
}

/* Dark Theme Notifications */
[data-theme="dark"] .notification-success {
  background: linear-gradient(135deg, rgba(40, 167, 69, 0.2) 0%, rgba(40, 167, 69, 0.15) 100%);
  color: #6dd390;
}

[data-theme="dark"] .notification-info {
  background: linear-gradient(135deg, rgba(23, 162, 184, 0.2) 0%, rgba(23, 162, 184, 0.15) 100%);
  color: #6dc8db;
}

[data-theme="dark"] .notification-warning {
  background: linear-gradient(135deg, rgba(255, 193, 7, 0.2) 0%, rgba(255, 193, 7, 0.15) 100%);
  color: #ffd966;
}

[data-theme="dark"] .notification-error {
  background: linear-gradient(135deg, rgba(220, 53, 69, 0.2) 0%, rgba(220, 53, 69, 0.15) 100%);
  color: #ff6b7a;
}
</style>
