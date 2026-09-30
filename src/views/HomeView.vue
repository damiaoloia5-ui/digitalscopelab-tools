<script setup lang="ts">
import { computed, ref } from 'vue'

import { usePointerGlow } from '@/composables/use-pointer-glow'
import { vTilt } from '@/composables/use-tilt'
import {
  CATEGORY_LABELS_EN,
  CATEGORY_LABELS_ZH,
  searchTools,
  toolsByCategory,
} from '@/registry/tools'

const query = ref('')
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)

const grouped = computed(() => {
  const filtered = searchTools(query.value)
  const byCategory = toolsByCategory()
  const result: Array<{ category: string; tools: typeof filtered }> = []
  for (const [category, tools] of byCategory) {
    const matched = tools.filter((tool) => filtered.includes(tool))
    if (matched.length > 0) {
      const label =
        locale.value === 'zh' ? CATEGORY_LABELS_ZH[category] : CATEGORY_LABELS_EN[category]
      result.push({ category: label, tools: matched })
    }
  }
  return result
})

const total = computed(() => grouped.value.reduce((sum, g) => sum + g.tools.length, 0))

/** §视觉轮：hero 聚光跟随（仅样式变量；细粒度守卫见 composable） */
const heroEl = ref<HTMLElement | null>(null)
usePointerGlow({ target: heroEl })

const t = {
  kicker: { zh: '浏览器本地 · 零上传', en: 'Browser-local · zero upload' },
  title: { zh: '开发者工具箱', en: 'Developer Toolbox' },
  subtitle: {
    zh: '8 个常用工具 · 全部浏览器本地执行 · 输入不上传',
    en: '8 tools · all local in your browser · your input never uploaded',
  },
  searchPlaceholder: {
    zh: '搜索工具（JSON / JWT / cron…）',
    en: 'Search tools (JSON / JWT / cron…)',
  },
  results: { zh: '个工具', en: 'tool(s)' },
  noResults: { zh: '没有匹配的工具', en: 'No matching tools' },
  noResultsHint: {
    zh: '换个关键词，或清空搜索查看全部 8 个工具。',
    en: 'Try another keyword, or clear the search to see all 8 tools.',
  },
  open: { zh: '打开', en: 'Open' },
  privacyFooter: {
    zh: '你在工具中输入的内容仅在浏览器本地处理，不会上传至 DigitalScopeLab 服务器。',
    en: 'Your tool input is processed entirely in your browser and is never sent to DigitalScopeLab servers.',
  },
}
</script>

<template>
  <div class="home">
    <!-- Hero：聚光跟随区（光标附近网格点亮 + 品牌光晕） -->
    <header ref="heroEl" class="home__hero">
      <p class="home__kicker rise-in" :style="{ '--i': 0 }">
        <span class="home__kicker-dot" aria-hidden="true" />
        {{ t.kicker[locale] }}
      </p>
      <h1 class="home__title rise-in" :style="{ '--i': 1 }">
        <span class="text-gradient">{{ t.title[locale] }}</span>
      </h1>
      <p class="home__subtitle rise-in" :style="{ '--i': 2 }">
        {{ t.subtitle[locale] }} · {{ total }} {{ t.results[locale] }}
      </p>
      <div class="home__search-wrap rise-in" :style="{ '--i': 3 }">
        <span class="home__search-icon" aria-hidden="true">⌕</span>
        <input
          v-model="query"
          type="search"
          class="home__search"
          :placeholder="t.searchPlaceholder[locale]"
          :aria-label="t.searchPlaceholder[locale]"
          data-testid="tool-search"
        />
      </div>
    </header>

    <p v-if="total === 0" class="home__empty" data-testid="search-empty">
      {{ t.noResults[locale] }}
      <button type="button" class="home__empty-reset" @click="query = ''">
        {{ t.noResultsHint[locale] }}
      </button>
    </p>

    <section v-for="group in grouped" :key="group.category" class="home__group">
      <h2 class="home__group-title">
        <span class="home__group-tick" aria-hidden="true" />
        {{ group.category }}
      </h2>
      <div class="home__cards">
        <RouterLink
          v-for="(tool, index) in group.tools"
          :key="tool.id"
          :to="`/tools/${tool.slug}`"
          class="home__card rise-in"
          v-tilt
          :data-testid="`tool-card-${tool.id}`"
          :style="{ '--i': index + 1 }"
        >
          <span class="home__card-shine" aria-hidden="true" />
          <span class="home__card-name">{{ locale === 'zh' ? tool.nameZh : tool.nameEn }}</span>
          <span class="home__card-desc">{{ locale === 'zh' ? tool.descZh : tool.descEn }}</span>
          <span class="home__card-open">
            {{ t.open[locale] }}
            <span class="home__card-arrow" aria-hidden="true">→</span>
          </span>
        </RouterLink>
      </div>
    </section>

    <p class="home__privacy">🔒 {{ t.privacyFooter[locale] }}</p>
  </div>
</template>

<style scoped>
/* ---------------- Hero：光标聚光区 ---------------- */

.home__hero {
  --mx: 50%;
  --my: 30%;
  position: relative;
  margin: 26px 0 30px;
  padding: 30px 30px 34px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--surface-veiled);
  backdrop-filter: blur(6px);
  overflow: hidden;
}

/* 聚光揭示的亮网格层（mask 限定在光标周围） */
.home__hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(420px circle at var(--mx) var(--my), rgb(53 99 233 / 0.08), transparent 70%),
    var(--grid-lit);
  background-size: var(--grid-size) var(--grid-size);
  -webkit-mask-image: radial-gradient(
    240px circle at var(--mx) var(--my),
    #000 0%,
    transparent 100%
  );
  mask-image: radial-gradient(240px circle at var(--mx) var(--my), #000 0%, transparent 100%);
  pointer-events: none;
  /* 指针进入亮起、离开淡出（--spot-o 由 use-pointer-glow 驱动；缺省 0） */
  opacity: var(--spot-o, 0);
  transition: opacity 0.4s var(--ease-out);
}

.home__hero > * {
  position: relative;
}

.home__kicker {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 12px;
  padding: 4px 11px;
  border: 1px solid var(--border);
  border-radius: 999px;
  background: var(--surface);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
}

.home__kicker-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--success);
  box-shadow: 0 0 0 3px rgb(31 122 92 / 0.15);
  animation: kicker-pulse 2.6s ease-in-out infinite;
}

@keyframes kicker-pulse {
  0%,
  100% {
    box-shadow: 0 0 0 3px rgb(31 122 92 / 0.15);
  }
  50% {
    box-shadow: 0 0 0 6px rgb(31 122 92 / 0.05);
  }
}

.home__title {
  font-size: clamp(30px, 5vw, 42px);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.1;
  margin: 0 0 10px;
}

.home__subtitle {
  font-size: 13.5px;
  color: var(--text-secondary);
  margin: 0 0 18px;
}

.home__search-wrap {
  position: relative;
  max-width: 460px;
}

.home__search-icon {
  position: absolute;
  left: 13px;
  top: 50%;
  translate: 0 -50%;
  font-size: 15px;
  color: var(--text-muted);
  pointer-events: none;
}

.home__search {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 11px 16px 11px 36px;
  font-size: 13.5px;
  outline: none;
  background: var(--surface);
  box-shadow: var(--shadow-card);
  transition:
    border-color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out);
}

.home__search:focus {
  border-color: var(--accent);
  box-shadow:
    0 0 0 4px var(--accent-glow),
    var(--shadow-card);
}

/* ---------------- 分组 ---------------- */

.home__group {
  margin-bottom: 26px;
}

.home__group-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  font-weight: 650;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin: 0 0 12px;
}

.home__group-tick {
  width: 14px;
  height: 2px;
  border-radius: 1px;
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
}

/* ---------------- 卡片：入场 stagger + 悬停发光 + 指针倾斜 ---------------- */

.home__cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(232px, 1fr));
  gap: 12px;
}

.home__card {
  --tx: 0deg;
  --ty: 0deg;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 5px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
  padding: 15px 17px;
  text-decoration: none;
  box-shadow: var(--shadow-card);
  transform: perspective(720px) rotateX(var(--tx)) rotateY(var(--ty));
  transform-style: preserve-3d;
  overflow: hidden;
  transition:
    border-color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out),
    transform var(--dur-slow) var(--ease-spring);
}

.home__card:hover,
.home__card:focus-visible {
  border-color: rgb(53 99 233 / 0.45);
  box-shadow: var(--shadow-card-hover);
}

/* 悬停时掠过的对角高光 */
.home__card-shine {
  position: absolute;
  inset: -40%;
  background: linear-gradient(
    115deg,
    transparent 42%,
    rgb(255 255 255 / 0.65) 50%,
    transparent 58%
  );
  transform: translateX(-110%);
  transition: transform 0.7s var(--ease-out);
  pointer-events: none;
}

.home__card:hover .home__card-shine,
.home__card:focus-visible .home__card-shine {
  transform: translateX(110%);
}

.home__card-name {
  font-size: 14.5px;
  font-weight: 650;
  color: var(--text);
}

.home__card-desc {
  font-size: 12px;
  line-height: 1.6;
  color: var(--text-secondary);
}

.home__card-open {
  margin-top: auto;
  padding-top: 6px;
  font-size: 12px;
  font-weight: 650;
  color: var(--accent);
}

.home__card-arrow {
  display: inline-block;
  transition: translate var(--dur-base) var(--ease-spring);
}

.home__card:hover .home__card-arrow,
.home__card:focus-visible .home__card-arrow {
  translate: 4px 0;
}

/* ---------------- 空态 / 隐私行 ---------------- */

.home__empty {
  text-align: center;
  color: var(--text-muted);
  padding: 48px 0 12px;
}

.home__empty-reset {
  display: block;
  margin: 10px auto 0;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 999px;
  padding: 6px 16px;
  font-size: 12.5px;
  color: var(--text-secondary);
  cursor: pointer;
}

.home__empty-reset:hover {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.home__privacy {
  font-size: 12.5px;
  color: var(--success);
  font-weight: 600;
  margin-top: 32px;
  padding-top: 18px;
  border-top: 1px dashed var(--border);
}

/* 窄屏：hero 内边距收窄，保持与页面 14px 栏边协调 */
@media (max-width: 640px) {
  .home__hero {
    margin: 14px 0 24px;
    padding: 20px 18px 24px;
    border-radius: 14px;
  }

  .home__title {
    font-size: 28px;
  }
}
</style>
