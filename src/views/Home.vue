<template>
  <div>
    <!-- 主题切换器 - 固定在右上角 -->
    <div class="theme-switcher-wrapper">
      <ThemeSwitcher />
    </div>

    <div class="container">
      <h1 class="mb-5 text-center display-5 page-title">{{ config.pageTitle }}</h1>
      <div class="row">
        <div
          v-for="card in sortedCards"
          :key="card.id"
          :class="colClass"
          class="mb-4 col-animated"
        >
        <a
          href="#"
          class="card-link-wrapper"
          :class="{ 'iframe-trigger': card.openInIframe }"
          :data-url="card.url"
          :target="card.openInIframe ? undefined : '_blank'"
          @click="handleCardClick($event, card)"
        >
          <div class="card">
            <span v-if="!card.openInIframe" class="card-badge">
              <i class="fas fa-external-link-alt"></i>
            </span>
            <div class="card-body">
              <h5 class="card-title">
                <i :class="[card.icon, card.iconColor]"></i>
                {{ card.title }}
              </h5>
              <p class="card-text">{{ card.description }}</p>
            </div>
          </div>
        </a>
        </div>
      </div>
    </div>

    <footer class="footer">
      <div class="container">
        <span>{{ config.footerText }}</span>
      </div>
    </footer>

    <!-- Iframe Overlay -->
    <div class="iframe-overlay" :class="{ show: showIframe }" @click="handleOverlayClick">
      <button class="iframe-close-btn" @click="closeIframe">
        <i class="fas fa-times"></i>
      </button>
      <div class="iframe-container">
        <iframe :src="iframeSrc" allowfullscreen></iframe>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import ThemeSwitcher from '../components/ThemeSwitcher.vue'
import { useTheme } from '../composables/useTheme'

const { initTheme } = useTheme()

const config = ref({
  cardsPerRow: 3,
  pageTitle: '常用站点导航',
  footerText: '© 2025 导航站 by KleinerSource',
  cards: []
})

const showIframe = ref(false)
const iframeSrc = ref('about:blank')

const sortedCards = computed(() => {
  return [...config.value.cards]
    .filter(card => card.enabled !== false)
    .sort((a, b) => a.order - b.order)
})

const colClass = computed(() => {
  const perRow = config.value.cardsPerRow
  if (perRow === 2) return 'col-lg-6 col-md-6'
  if (perRow === 4) return 'col-lg-3 col-md-6'
  if (perRow === 6) return 'col-lg-2 col-md-4'
  return 'col-lg-4 col-md-6' // 默认 3
})

const loadConfig = async () => {
  try {
    const response = await fetch('/config.json')
    const data = await response.json()
    config.value = data
  } catch (error) {
    console.error('加载配置失败:', error)
  }
}

const handleCardClick = (event, card) => {
  if (card.openInIframe) {
    event.preventDefault()
    iframeSrc.value = card.url
    showIframe.value = true
    document.body.style.overflow = 'hidden'
  }
}

const closeIframe = () => {
  showIframe.value = false
  iframeSrc.value = 'about:blank'
  document.body.style.overflow = ''
}

const handleOverlayClick = (event) => {
  if (event.target.classList.contains('iframe-overlay')) {
    closeIframe()
  }
}

onMounted(() => {
  loadConfig()
  initTheme()
})
</script>

<style scoped>
.theme-switcher-wrapper {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
}
</style>
