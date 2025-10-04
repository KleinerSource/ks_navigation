import { ref, onMounted } from 'vue'

const currentTheme = ref('auto')

export const useTheme = () => {
  const themes = [
    { value: 'light', name: '明亮模式', icon: 'fas fa-sun' },
    { value: 'dark', name: '黑暗模式', icon: 'fas fa-moon' },
    { value: 'auto', name: '自动模式', icon: 'fas fa-circle-half-stroke' }
  ]

  const setTheme = (theme) => {
    currentTheme.value = theme
    localStorage.setItem('theme', theme)
    applyTheme(theme)
  }

  const applyTheme = (theme) => {
    const html = document.documentElement

    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      html.setAttribute('data-theme', prefersDark ? 'dark' : 'light')
    } else {
      html.setAttribute('data-theme', theme)
    }
  }

  const initTheme = () => {
    const savedTheme = localStorage.getItem('theme') || 'auto'
    currentTheme.value = savedTheme
    applyTheme(savedTheme)

    // 监听系统主题变化
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleChange = () => {
      if (currentTheme.value === 'auto') {
        applyTheme('auto')
      }
    }

    mediaQuery.addEventListener('change', handleChange)

    // 返回清理函数
    return () => mediaQuery.removeEventListener('change', handleChange)
  }

  return {
    currentTheme,
    themes,
    setTheme,
    initTheme
  }
}
