<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { TOOL_REGISTRY } from '@/registry/tools'
import { mobileNavGroups } from '@/registry/mobile-nav'
import { ecoFooterGroups, ecoFooterHref, ecoFooterLabel } from '@/registry/eco-footer'

const route = useRoute()
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)

const privacyLine = computed(() =>
  locale.value === 'zh'
    ? '你在工具中输入的内容仅在浏览器本地处理，不会上传至 DigitalScopeLab 服务器。'
    : 'Your tool input is processed entirely in your browser and is never sent to DigitalScopeLab servers.',
)

function switchLocale(): void {
  locale.value = locale.value === 'zh' ? 'en' : 'zh'
}

/* ---------------- 壳层状态：顶栏滚动后的玻璃化 + 底缘辉光 ---------------- */

const scrolled = ref(false)

function onScroll(): void {
  scrolled.value = window.scrollY > 8
}

if (typeof window !== 'undefined') {
  window.addEventListener('scroll', onScroll, { passive: true })
}

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') window.removeEventListener('scroll', onScroll)
})

/* ---------------- §19 移动导航：紧凑壳 + 抽屉（搜索/分类/全部工具） ---------------- */

const drawerOpen = ref(false)
const drawerQuery = ref('')
const drawerPanel = ref<HTMLElement | null>(null)
const drawerSearch = ref<HTMLInputElement | null>(null)

const drawerGroups = computed(() => mobileNavGroups(drawerQuery.value, locale.value))

function openDrawer(): void {
  drawerOpen.value = true
  document.body.classList.add('tools-drawer-open')
  void nextTick(() => drawerSearch.value?.focus())
}

function closeDrawer(): void {
  if (!drawerOpen.value) return
  drawerOpen.value = false
  document.body.classList.remove('tools-drawer-open')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') closeDrawer()
}

watch(drawerOpen, (open) => {
  if (open) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)
})

/** 路由变化（含抽屉内点选工具）后收起抽屉 */
watch(
  () => route.fullPath,
  () => closeDrawer(),
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.classList.remove('tools-drawer-open')
})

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

const t = {
  openMenu: { zh: '打开工具菜单', en: 'Open tools menu' },
  closeMenu: { zh: '关闭菜单', en: 'Close menu' },
  drawerSearch: { zh: '搜索工具（JSON / JWT / cron…）', en: 'Search tools (JSON / JWT / cron…)' },
  drawerTitle: { zh: '全部工具', en: 'All tools' },
  noResults: { zh: '没有匹配的工具', en: 'No matching tools' },
}
</script>

<template>
  <div class="app">
    <!-- 视觉轮：环境光斑层（纯装饰，fixed 于内容之下） -->
    <div class="stage-orbs" aria-hidden="true" />
    <header class="app__header" :class="{ 'app__header--scrolled': scrolled }">
      <RouterLink to="/" class="app__brand"> DigitalScope <span>Tools</span> </RouterLink>
      <nav class="app__nav" :aria-label="locale === 'zh' ? '工具导航' : 'Tool navigation'">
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
      <button type="button" class="app__locale" @click="switchLocale">
        {{ locale === 'zh' ? 'EN' : '中' }}
      </button>
      <button
        type="button"
        class="app__menu"
        :aria-expanded="drawerOpen"
        aria-controls="tools-drawer"
        :aria-label="t.openMenu[locale]"
        @click="openDrawer"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path
            d="M2 4.5h14M2 9h14M2 13.5h14"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          />
        </svg>
      </button>
    </header>

    <main class="app__main">
      <RouterView v-slot="{ Component }">
        <Transition name="page" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>

    <footer class="app__footer">
      <p class="app__privacy" data-testid="privacy-line">🔒 {{ privacyLine }}</p>
      <!-- W1.1/Task B：统一生态 Footer（契约镜像四分组；普通 <a> 非 fetch，CSP 不变） -->
      <nav class="app__eco" :aria-label="locale === 'zh' ? '生态' : 'Ecosystem'">
        <span v-for="group in ecoFooterGroups" :key="group.id" class="app__eco-group">
          <span class="app__eco-label">{{ ecoFooterLabel(group, locale) }}</span>
          <a
            v-for="link in group.links"
            :key="link.id"
            :href="ecoFooterHref(link.url)"
            target="_blank"
            rel="noopener noreferrer"
            >{{ ecoFooterLabel(link, locale) }}</a
          >
        </span>
      </nav>
      <p class="app__meta">
        {{ locale === 'zh' ? '格式化 · 编解码 · 生成 · 测试 · 转换 · ' : '' }}
        DigitalScopeLab 生态 · tools.digitalscopelab.com
      </p>
      <p class="app__meta app__meta--title" aria-hidden="true">
        {{ pageTitle }}
      </p>
    </footer>

    <!-- §19 移动导航抽屉：搜索 + 分类 + 全部 8 个工具（顶栏不再常驻罗列） -->
    <div v-if="drawerOpen" class="app__scrim" @click="closeDrawer" />
    <div
      v-if="drawerOpen"
      id="tools-drawer"
      ref="drawerPanel"
      class="app__drawer"
      role="dialog"
      aria-modal="true"
      :aria-label="t.drawerTitle[locale]"
    >
      <div class="app__drawer-head">
        <span class="app__drawer-brand">DigitalScope <span>Tools</span></span>
        <button
          type="button"
          class="app__drawer-close"
          :aria-label="t.closeMenu[locale]"
          @click="closeDrawer"
        >
          ✕
        </button>
      </div>
      <input
        ref="drawerSearch"
        v-model="drawerQuery"
        type="search"
        class="app__drawer-search"
        :placeholder="t.drawerSearch[locale]"
        :aria-label="t.drawerSearch[locale]"
      />
      <nav class="app__drawer-nav" :aria-label="t.drawerTitle[locale]">
        <section v-for="group in drawerGroups" :key="group.key" class="app__drawer-group">
          <p class="app__drawer-group-label">
            {{ group.label }}
          </p>
          <RouterLink
            v-for="tool in group.tools"
            :key="tool.id"
            :to="`/tools/${tool.slug}`"
            class="app__drawer-link"
          >
            {{ locale === 'zh' ? tool.nameZh : tool.nameEn }}
          </RouterLink>
        </section>
        <p v-if="drawerGroups.length === 0" class="app__drawer-empty">
          {{ t.noResults[locale] }}
        </p>
      </nav>
      <button type="button" class="app__locale app__locale--drawer" @click="switchLocale">
        {{ locale === 'zh' ? 'EN' : '中' }}
      </button>
    </div>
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
  border-bottom: 1px solid transparent;
  background: rgb(250 251 253 / 0.72);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  position: sticky;
  top: 0;
  z-index: 10;
  transition:
    border-color var(--dur-base) var(--ease-out),
    background-color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out);
}

/* 滚动后：实线边 + 底缘辉光（渐隐入） */
.app__header--scrolled {
  border-bottom-color: var(--border);
  box-shadow: 0 6px 24px -18px rgb(53 99 233 / 0.35);
}

.app__brand {
  font-size: 16px;
  font-weight: 700;
  color: #1f2d3d;
  text-decoration: none;
  white-space: nowrap;
  letter-spacing: -0.01em;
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
  position: relative;
  font-size: 14px;
  color: #475569;
  text-decoration: none;
  padding: 5px 10px;
  border-radius: 999px;
  transition:
    background-color var(--dur-base) var(--ease-out),
    color var(--dur-base) var(--ease-out);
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

/* 激活态滑动微光：底缘 2px 渐变条 */
.app__nav-link.router-link-active::after {
  content: '';
  position: absolute;
  left: 22%;
  right: 22%;
  bottom: -1px;
  height: 2px;
  border-radius: 1px;
  background: linear-gradient(90deg, transparent, #3563e9, transparent);
}

.app__locale {
  border: 1px solid #dfe4ec;
  background: #fafbfd;
  border-radius: 999px;
  font-size: 13.5px;
  padding: 4px 11px;
  cursor: pointer;
  color: #475569;
  flex: none;
  transition:
    border-color var(--dur-base) var(--ease-out),
    color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out);
}

.app__locale:hover {
  border-color: #3563e9;
  color: #2456d6;
  box-shadow: 0 0 0 3px var(--accent-glow, rgb(53 99 233 / 0.14));
}

.app__menu {
  display: none;
  flex: none;
  width: 36px;
  height: 36px;
  align-items: center;
  justify-content: center;
  border: 1px solid #dfe4ec;
  border-radius: 10px;
  background: #fafbfd;
  color: #1f2d3d;
  cursor: pointer;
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
  padding: 18px 24px 22px;
  background:
    radial-gradient(600px 160px at 50% 0%, rgb(53 99 233 / 0.05), transparent 70%), #fafbfd;
}

.app__privacy {
  font-size: 14px;
  color: #1f7a5c;
  font-weight: 600;
  margin: 0 0 4px;
}

/* W1.1/Task B：统一生态 Footer 分组行（行内换行，与生态各站同构） */
.app__eco {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 22px;
  margin: 8px 0 10px;
  font-size: 13px;
}

.app__eco-group {
  display: inline-flex;
  align-items: baseline;
  gap: 8px;
}

.app__eco-label {
  font-size: 12px;
  color: #64748b;
}

.app__eco a {
  color: #475569;
  text-decoration: none;
}

.app__eco a:hover {
  color: #3563e9;
}

.app__meta {
  font-size: 13px;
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

/* 路由切换：轻微上移淡入（reduced-motion 由全局降级） */
.page-enter-active,
.page-leave-active {
  transition:
    opacity 0.18s var(--ease-out),
    transform 0.18s var(--ease-out);
}

.page-enter-from {
  opacity: 0;
  transform: translate3d(0, 6px, 0);
}

.page-leave-to {
  opacity: 0;
}

/* ---------------- §19 移动抽屉 ---------------- */

.app__scrim {
  position: fixed;
  inset: 0;
  background: rgb(15 23 42 / 0.45);
  z-index: 40;
}

.app__drawer {
  position: fixed;
  top: 0;
  bottom: 0;
  right: 0;
  width: min(320px, 88vw);
  display: flex;
  flex-direction: column;
  background: #fff;
  z-index: 41;
  box-shadow: -12px 0 40px rgb(15 23 42 / 0.18);
}

.app__drawer:focus-visible {
  outline: 2px solid #3563e9;
}

.app__drawer-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 14px 16px 10px;
}

.app__drawer-brand {
  font-size: 15px;
  font-weight: 700;
  color: #1f2d3d;
}

.app__drawer-brand span {
  color: #3563e9;
}

.app__drawer-close {
  flex: none;
  width: 34px;
  height: 34px;
  border: 1px solid #dfe4ec;
  border-radius: 6px;
  background: #fafbfd;
  color: #475569;
  font-size: 14.5px;
  cursor: pointer;
}

.app__drawer-search {
  margin: 0 16px 10px;
  padding: 9px 12px;
  border: 1px solid #dfe4ec;
  border-radius: 8px;
  font-size: 14.5px;
}

.app__drawer-search:focus {
  outline: none;
  border-color: #3563e9;
  box-shadow: 0 0 0 3px rgb(53 99 233 / 0.12);
}

.app__drawer-nav {
  flex: 1;
  overflow-y: auto;
  padding: 0 16px 12px;
}

.app__drawer-group {
  margin-bottom: 14px;
}

.app__drawer-group-label {
  margin: 0 0 4px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.05em;
  color: #94a3b8;
  text-transform: uppercase;
}

.app__drawer-link {
  display: block;
  padding: 9px 10px;
  border-radius: 8px;
  font-size: 15px;
  color: #334155;
  text-decoration: none;
}

.app__drawer-link:hover {
  background: #f0f4ff;
  color: #2456d6;
}

.app__drawer-link.router-link-active {
  background: #e8eeff;
  color: #2456d6;
  font-weight: 600;
}

.app__drawer-empty {
  margin: 8px 0;
  font-size: 14.5px;
  color: #94a3b8;
}

.app__locale--drawer {
  margin: 0 16px 14px;
}

/* 抽屉打开时锁定页面滚动 */
:global(body.tools-drawer-open) {
  overflow: hidden;
}

/* ≤820px：顶栏只留品牌 + 语言 + ☰，工具列表进抽屉（§19：不再常驻 8 个名） */
@media (max-width: 820px) {
  .app__header {
    gap: 10px;
    padding: 10px 14px;
  }

  .app__nav {
    display: none;
  }

  .app__menu {
    display: inline-flex;
    order: 3;
  }

  .app__main {
    padding: 18px 14px 40px;
  }
}
</style>
