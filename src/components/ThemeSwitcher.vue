<template>
  <div class="theme-switcher">
    <button
      v-for="theme in themes"
      :key="theme.value"
      class="theme-btn"
      :class="{ active: currentTheme === theme.value }"
      @click="setTheme(theme.value)"
      :title="theme.name"
    >
      <i :class="theme.icon"></i>
    </button>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useTheme } from '../composables/useTheme'

const { currentTheme, themes, setTheme, initTheme } = useTheme()

onMounted(() => {
  initTheme()
})
</script>

<style scoped>
.theme-switcher {
  display: flex;
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(12px);
  border-radius: 8px;
  padding: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  gap: 2px;
}

.theme-btn {
  border: none;
  background: transparent;
  color: #6c757d;
  padding: 8px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 1rem;
}

.theme-btn:hover {
  background: rgba(0, 0, 0, 0.05);
  color: #495057;
}

.theme-btn.active {
  background: #0d6efd;
  color: #fff;
}

[data-theme="dark"] .theme-switcher {
  background: rgba(42, 42, 62, 0.9);
}

[data-theme="dark"] .theme-btn {
  color: #888;
}

[data-theme="dark"] .theme-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: #b0b0b0;
}

[data-theme="dark"] .theme-btn.active {
  background: #0d6efd;
  color: #fff;
}
</style>
