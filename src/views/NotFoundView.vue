<script setup lang="ts">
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
</script>

<template>
  <div class="nf">
    <p class="nf__code">
      404
    </p>
    <h1 class="nf__title">
      {{ t.title[locale] }}
    </h1>
    <p class="nf__desc">
      {{ t.desc[locale] }}
    </p>
    <RouterLink
      to="/"
      class="nf__link"
    >
      {{ t.back[locale] }} →
    </RouterLink>
  </div>
</template>

<style scoped>
.nf {
  text-align: center;
  padding: 80px 24px;
}

.nf__code {
  font-size: 44px;
  font-weight: 800;
  color: var(--border);
  margin: 0;
}

.nf__title {
  font-size: 18px;
  margin: 8px 0 4px;
}

.nf__desc {
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0 0 20px;
}

.nf__link {
  font-size: 13.5px;
  font-weight: 600;
  text-decoration: none;
  border: 1px solid var(--accent);
  border-radius: var(--radius);
  padding: 8px 18px;
  display: inline-block;
}

.nf__link:hover {
  background: var(--accent-subtle);
}
</style>
