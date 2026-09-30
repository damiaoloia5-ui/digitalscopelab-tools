<script setup lang="ts">
import { ref } from 'vue'

import { usePointerGlow } from '@/composables/use-pointer-glow'

const locale: 'zh' | 'en' =
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en'
const t = {
  title: { zh: '页面不存在', en: 'Page not found' },
  desc: {
    zh: '这个工具不存在——回到索引页浏览全部 8 个工具。',
    en: 'This tool does not exist — back to the index for all 8 tools.',
  },
  back: { zh: '回到工具索引', en: 'Back to tools index' },
}

const stageEl = ref<HTMLElement | null>(null)
usePointerGlow({ target: stageEl })
</script>

<template>
  <div ref="stageEl" class="nf">
    <p class="nf__code" aria-hidden="true">404</p>
    <h1 class="nf__title">
      {{ t.title[locale] }}
    </h1>
    <p class="nf__desc">
      {{ t.desc[locale] }}
    </p>
    <RouterLink to="/" class="nf__link"> {{ t.back[locale] }} → </RouterLink>
  </div>
</template>

<style scoped>
/* --mx/--my 由 usePointerGlow 写入；聚光在数字背后的亮网格上 */
.nf {
  --mx: 50%;
  --my: 40%;
  position: relative;
  text-align: center;
  padding: 90px 24px;
  margin: 20px 0;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: var(--surface-veiled);
  backdrop-filter: blur(6px);
  overflow: hidden;
}

.nf::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    radial-gradient(360px circle at var(--mx) var(--my), rgb(53 99 233 / 0.07), transparent 70%),
    var(--grid-lit);
  background-size: var(--grid-size) var(--grid-size);
  -webkit-mask-image: radial-gradient(
    300px circle at var(--mx) var(--my),
    #000 0%,
    transparent 100%
  );
  mask-image: radial-gradient(300px circle at var(--mx) var(--my), #000 0%, transparent 100%);
  pointer-events: none;
  opacity: var(--spot-o, 0);
  transition: opacity 0.4s var(--ease-out);
}

.nf > * {
  position: relative;
}

.nf__code {
  font-family: var(--font-mono);
  font-size: 96px;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
  margin: 0 0 14px;
  background: linear-gradient(160deg, var(--text) 10%, var(--accent) 55%, var(--accent-2) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  opacity: 0.92;
}

.nf__title {
  font-size: 19px;
  font-weight: 700;
  margin: 8px 0 6px;
}

.nf__desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 24px;
}

.nf__link {
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  border: 1px solid var(--accent);
  border-radius: 999px;
  padding: 9px 22px;
  display: inline-block;
  transition:
    background-color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out),
    transform var(--dur-base) var(--ease-spring);
}

.nf__link:hover {
  background: var(--accent);
  color: #fff;
  box-shadow: 0 0 0 5px var(--accent-glow);
  transform: translateY(-1px);
}
</style>
