<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { CATEGORY_LABELS_ZH, TOOL_REGISTRY } from '@/registry/tools'

const route = useRoute()
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)

const privacyLine = computed(() =>
  locale.value === 'zh'
    ? '所有数据处理全程在你的浏览器本地完成，不会上传到任何服务器。'
    : 'All processing happens locally in your browser — nothing is uploaded.',
)

function switchLocale(): void {
  locale.value = locale.value === 'zh' ? 'en' : 'zh'
}

/** SEO：每工具独立 title（SSG 预渲染时由各 ToolView 更新 document.title） */
const pageTitle = computed(() => {
  const toolId = route.meta.toolId
  if (typeof toolId === 'string') {
    const tool = TOOL_REGISTRY.find((t) => t.id === toolId)
    if (tool !== undefined) {
      return locale.value === 'zh' ? tool.seoTitleZh : tool.seoTitleEn
    }
  }
  return locale.value === 'zh'
    ? 'DigitalScope Tools — 开发者在线工具箱'
    : 'DigitalScope Tools — Developer Toolbox'
})
</script>

<template>
  <div class="app">
    <header class="app__header">
      <RouterLink
        to="/"
        class="app__brand"
      >
        DigitalScope <span>Tools</span>
      </RouterLink>
      <nav
        class="app__nav"
        :aria-label="locale === 'zh' ? '工具导航' : 'Tool navigation'"
      >
        <RouterLink
          v-for="tool in TOOL_REGISTRY"
          :key="tool.id"
          :to="`/tools/${tool.slug}`"
          class="app__nav-link"
          :title="locale === 'zh' ? tool.descZh : tool.descEn"
        >
          {{ locale === 'zh' ? tool.nameZh : tool.nameEn }}
        </RouterLink>
      </nav>
      <button
        type="button"
        class="app__locale"
        @click="switchLocale"
      >
        {{ locale === 'zh' ? 'EN' : '中' }}
      </button>
    </header>

    <main class="app__main">
      <RouterView />
    </main>

    <footer class="app__footer">
      <p
        class="app__privacy"
        data-testid="privacy-line"
      >
        🔒 {{ privacyLine }}
      </p>
      <p class="app__meta">
        {{ locale === 'zh' ? CATEGORY_LABELS_ZH.format + ' · 编解码 · 生成 · 测试 · 转换' : '' }}
        DigitalScopeLab 生态 · tools.digitalscopelab.com
      </p>
      <p
        class="app__meta app__meta--title"
        aria-hidden="true"
      >
        {{ pageTitle }}
      </p>
    </footer>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app__header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 12px 24px;
  border-bottom: 1px solid #e2e8f0;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 10;
}

.app__brand {
  font-size: 15px;
  font-weight: 700;
  color: #1f2d3d;
  text-decoration: none;
  white-space: nowrap;
}

.app__brand span {
  color: #3563e9;
}

.app__nav {
  display: flex;
  gap: 2px;
  flex-wrap: wrap;
  flex: 1;
}

.app__nav-link {
  font-size: 12.5px;
  color: #475569;
  text-decoration: none;
  padding: 5px 9px;
  border-radius: 6px;
}

.app__nav-link:hover {
  background: #f0f4ff;
  color: #2456d6;
}

.app__nav-link.router-link-active {
  background: #e8eeff;
  color: #2456d6;
  font-weight: 600;
}

.app__locale {
  border: 1px solid #dfe4ec;
  background: #fafbfd;
  border-radius: 6px;
  font-size: 12px;
  padding: 4px 10px;
  cursor: pointer;
  color: #475569;
}

.app__main {
  flex: 1;
  width: 100%;
  max-width: 1080px;
  margin: 0 auto;
  padding: 24px 24px 48px;
}

.app__footer {
  border-top: 1px solid #e2e8f0;
  padding: 16px 24px;
  background: #fafbfd;
}

.app__privacy {
  font-size: 12.5px;
  color: #1f7a5c;
  font-weight: 600;
  margin: 0 0 4px;
}

.app__meta {
  font-size: 11.5px;
  color: #94a3b8;
  margin: 0;
}

.app__meta--title {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
</style>
