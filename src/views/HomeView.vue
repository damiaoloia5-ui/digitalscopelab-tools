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
  kicker: { zh: '浏览器本地 · 零上传', en: 'Browser-local · zero upload' },
  title: { zh: '开发者工具箱', en: 'Developer Toolbox' },
  subtitle: {
    zh: '八个常用工具，全部浏览器本地执行，输入不上传。',
    en: 'Eight utilities, all executed locally in your browser.',
  },
  searchPlaceholder: {
    zh: '键入即筛：JSON / JWT / cron…',
    en: 'Type to filter: JSON / JWT / cron…',
  },
  statsTools: { zh: '个工具', en: 'tools' },
  statsUpload: { zh: '次上传', en: 'uploads' },
  noResults: { zh: '没有匹配的工具', en: 'No matching tools' },
  noResultsHint: {
    zh: '换个关键词，或清空筛选查看全部 8 个工具。',
    en: 'Try another keyword, or clear the filter to see all 8 tools.',
  },
  open: { zh: '打开', en: 'Open' },
  privacyFooter: {
    zh: '你在工具中输入的内容仅在浏览器本地处理，不会上传至服务器。',
    en: 'Your input is processed entirely in your browser and never uploaded.',
  },
}
</script>

<!--
  TOOLS-REDESIGN（人工查验 #9）：与 Diagram 落地页（聚光网格 + 悬浮卡片）彻底区分——
  「命令索引」排版：左侧 sticky 品牌栏（竖向节奏 + mono 统计）＋右侧命令条与
  行式索引（编号 mono + 悬停整行亮起 + 箭头滑入），水平基线纹理替代点阵网格。
-->

<template>
  <div class="home">
    <div class="home__board">
      <!-- 左栏：品牌与承诺（桌面 sticky，移动端为普通头部块） -->
      <aside class="home__brand rise-in" :style="{ '--i': 0 }">
        <p class="home__kicker">
          <span class="home__kicker-dot" aria-hidden="true" />
          {{ t.kicker[locale] }}
        </p>
        <h1 class="home__title">
          {{ t.title[locale] }}
        </h1>
        <p class="home__subtitle">
          {{ t.subtitle[locale] }}
        </p>

        <dl class="home__stats">
          <div class="home__stat">
            <dt class="home__stat-label">
              {{ t.statsTools[locale] }}
            </dt>
            <dd class="home__stat-value">08</dd>
          </div>
          <div class="home__stat">
            <dt class="home__stat-label">
              {{ t.statsUpload[locale] }}
            </dt>
            <dd class="home__stat-value">00</dd>
          </div>
        </dl>

        <p class="home__privacy">🔒 {{ t.privacyFooter[locale] }}</p>
      </aside>

      <!-- 右栏：命令条 + 行式索引 -->
      <main class="home__index">
        <div class="home__cmd rise-in" :style="{ '--i': 1 }">
          <span class="home__cmd-prompt" aria-hidden="true">›</span>
          <input
            v-model="query"
            type="search"
            class="home__search"
            :placeholder="t.searchPlaceholder[locale]"
            :aria-label="t.searchPlaceholder[locale]"
            data-testid="tool-search"
          />
          <span class="home__cmd-count" aria-hidden="true">{{ total }}</span>
        </div>

        <p v-if="total === 0" class="home__empty" data-testid="search-empty">
          {{ t.noResults[locale] }}
          <button type="button" class="home__empty-reset" @click="query = ''">
            {{ t.noResultsHint[locale] }}
          </button>
        </p>

        <section v-for="group in grouped" :key="group.category" class="home__group">
          <h2 class="home__group-head">
            <span class="home__group-text">{{ group.category }}</span>
            <span class="home__group-rule" aria-hidden="true" />
          </h2>
          <ol class="home__rows">
            <li v-for="(tool, index) in group.tools" :key="tool.id">
              <RouterLink
                :to="`/tools/${tool.slug}`"
                class="home__row rise-in"
                :data-testid="`tool-card-${tool.id}`"
                :style="{ '--i': index + 1 }"
              >
                <span class="home__row-no" aria-hidden="true">{{
                  String(index + 1).padStart(2, '0')
                }}</span>
                <span class="home__row-main">
                  <span class="home__row-name">{{
                    locale === 'zh' ? tool.nameZh : tool.nameEn
                  }}</span>
                  <span class="home__row-desc">{{
                    locale === 'zh' ? tool.descZh : tool.descEn
                  }}</span>
                </span>
                <span class="home__row-cta">
                  {{ t.open[locale] }}
                  <span class="home__row-arrow" aria-hidden="true">→</span>
                </span>
              </RouterLink>
            </li>
          </ol>
        </section>
      </main>
    </div>
  </div>
</template>

<style scoped>
/* ---------------- 双栏命令索引板（水平基线纹理，非点阵网格） ---------------- */

.home__board {
  display: grid;
  grid-template-columns: 1fr;
  gap: 26px;
  max-width: 1060px;
  margin: 0 auto;
  padding: 30px 22px 60px;
  background-image: repeating-linear-gradient(
    to bottom,
    transparent 0,
    transparent 55px,
    var(--border) 55px,
    var(--border) 56px
  );
}

@media (min-width: 900px) {
  .home__board {
    grid-template-columns: 300px minmax(0, 1fr);
    gap: 44px;
    padding-top: 48px;
  }
}

/* ---------------- 左栏：品牌（桌面 sticky，底部对齐隐私脚注） ---------------- */

.home__brand {
  display: flex;
  flex-direction: column;
  align-self: start;
  position: sticky;
  top: 24px;
  border-left: 3px solid var(--accent);
  padding-left: 18px;
  min-height: 320px;
}

.home__kicker {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 14px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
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
  font-size: clamp(28px, 4vw, 38px);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.12;
  margin: 0 0 10px;
}

.home__subtitle {
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--text-secondary);
  margin: 0 0 22px;
  max-width: 26em;
}

/* mono 统计行（数字大写衬线感，呼应"本地执行 0 上传"承诺） */
.home__stats {
  display: flex;
  gap: 28px;
  margin: 0 0 26px;
}

.home__stat-label {
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.home__stat-value {
  margin: 2px 0 0;
  font-family: var(--font-mono);
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
  color: var(--accent);
}

.home__privacy {
  margin-top: auto;
  padding-top: 18px;
  border-top: 1px dashed var(--border);
  font-size: 11.5px;
  line-height: 1.7;
  color: var(--text-muted);
}

/* ---------------- 右栏：命令条 + 行式索引 ---------------- */

.home__cmd {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  padding: 10px 14px;
  box-shadow: 0 2px 10px rgb(15 23 42 / 0.04);
}

.home__cmd:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgb(53 99 233 / 0.12);
}

.home__cmd-prompt {
  font-family: var(--font-mono);
  font-size: 16px;
  font-weight: 700;
  color: var(--accent);
}

.home__search {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  font-family: var(--font-mono);
  font-size: 13px;
  color: inherit;
}

.home__search::placeholder {
  color: var(--text-muted);
}

.home__cmd-count {
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-muted);
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 2px 7px;
  min-width: 20px;
  text-align: center;
}

.home__empty {
  margin: 26px 0 0;
  padding: 26px 4px;
  font-size: 13px;
  color: var(--text-secondary);
}

.home__empty-reset {
  display: block;
  margin-top: 8px;
  border: none;
  background: none;
  padding: 0;
  font-size: 12px;
  color: var(--accent);
  cursor: pointer;
}

.home__empty-reset:hover {
  text-decoration: underline;
}

/* 分组头：文字 + 伸展规线（目录页气质） */
.home__group {
  margin-top: 26px;
}

.home__group-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 4px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.home__group-rule {
  flex: 1;
  height: 1px;
  background: linear-gradient(to right, var(--border), transparent);
}

/* 行式索引：整行可点，悬停底色横扫 + 箭头滑入 */
.home__rows {
  list-style: none;
  margin: 0;
  padding: 0;
}

.home__row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 13px 10px 13px 4px;
  border-bottom: 1px solid var(--border);
  text-decoration: none;
  color: inherit;
  overflow: hidden;
}

.home__row::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, rgb(53 99 233 / 0.07), transparent 70%);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.28s var(--ease-out);
  pointer-events: none;
}

.home__row:hover::before,
.home__row:focus-visible::before {
  transform: scaleX(1);
}

.home__row:hover .home__row-arrow,
.home__row:focus-visible .home__row-arrow {
  transform: translateX(4px);
  color: var(--accent);
}

.home__row-no {
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  width: 22px;
  flex-shrink: 0;
}

.home__row-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 12px;
}

.home__row-name {
  font-size: 14.5px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.home__row-desc {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 34em;
}

.home__row-cta {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex-shrink: 0;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--text-muted);
  transition: color 0.2s var(--ease-out);
}

.home__row-arrow {
  display: inline-block;
  transition:
    transform 0.22s var(--ease-out),
    color 0.2s var(--ease-out);
}
</style>
