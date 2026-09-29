<script setup lang="ts">
import { computed, ref } from 'vue'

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

const t = {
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
  open: { zh: '打开', en: 'Open' },
  privacyFooter: {
    zh: '你在工具中输入的内容仅在浏览器本地处理，不会上传至 DigitalScopeLab 服务器。',
    en: 'Your tool input is processed entirely in your browser and is never sent to DigitalScopeLab servers.',
  },
}
</script>

<template>
  <div class="home">
    <header class="home__head">
      <h1 class="home__title">
        {{ t.title[locale] }}
      </h1>
      <p class="home__subtitle">
        {{ t.subtitle[locale] }} · {{ total }} {{ t.results[locale] }}
      </p>
      <input
        v-model="query"
        type="search"
        class="home__search"
        :placeholder="t.searchPlaceholder[locale]"
        :aria-label="t.searchPlaceholder[locale]"
        data-testid="tool-search"
      >
    </header>

    <p
      v-if="total === 0"
      class="home__empty"
      data-testid="search-empty"
    >
      {{ t.noResults[locale] }}
    </p>

    <section
      v-for="group in grouped"
      :key="group.category"
      class="home__group"
    >
      <h2 class="home__group-title">
        {{ group.category }}
      </h2>
      <div class="home__cards">
        <RouterLink
          v-for="tool in group.tools"
          :key="tool.id"
          :to="`/tools/${tool.slug}`"
          class="home__card"
          :data-testid="`tool-card-${tool.id}`"
        >
          <span class="home__card-name">{{ locale === 'zh' ? tool.nameZh : tool.nameEn }}</span>
          <span class="home__card-desc">{{ locale === 'zh' ? tool.descZh : tool.descEn }}</span>
          <span class="home__card-open">{{ t.open[locale] }} →</span>
        </RouterLink>
      </div>
    </section>

    <p class="home__privacy">
      🔒 {{ t.privacyFooter[locale] }}
    </p>
  </div>
</template>

<style scoped>
.home__head {
  margin-bottom: 24px;
}

.home__title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 4px;
}

.home__subtitle {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 14px;
}

.home__search {
  width: 100%;
  max-width: 420px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 9px 14px;
  font-size: 13.5px;
  outline: none;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.home__search:focus {
  border-color: var(--accent);
}

.home__group {
  margin-bottom: 22px;
}

.home__group-title {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin: 0 0 10px;
}

.home__cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 10px;
}

.home__card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
  padding: 14px 16px;
  text-decoration: none;
  transition:
    border-color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

.home__card:hover,
.home__card:focus-visible {
  border-color: var(--accent);
  background: var(--accent-subtle);
}

.home__card-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.home__card-desc {
  font-size: 12px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.home__card-open {
  margin-top: auto;
  font-size: 12px;
  font-weight: 600;
  color: var(--accent);
}

.home__empty {
  text-align: center;
  color: var(--text-muted);
  padding: 40px 0;
}

.home__privacy {
  font-size: 12.5px;
  color: var(--success);
  font-weight: 600;
  margin-top: 28px;
}
</style>
