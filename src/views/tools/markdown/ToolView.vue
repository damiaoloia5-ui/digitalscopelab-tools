<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { renderMarkdown } from '@/tools/markdown/markdown.core'

const tool = toolBySlug('markdown')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')

/** 输出为渲染 HTML——v-html 消费点（XSS 专项审计的核心 sink，见 markdown.xss.test.ts） */
const renderedHtml = computed(() => renderMarkdown(input.value))
/** 工具壳的纯文本输出显示源码（可复制） */
const output = computed(() => (input.value.trim().length === 0 ? '' : renderedHtml.value))

const t = {
  preview: { zh: '渲染预览', en: 'Rendered preview' },
  note: {
    zh: '安全渲染：原始 HTML 被转义显示，不执行脚本；链接仅允许 http(s)。',
    en: 'Safe rendering: raw HTML is escaped (shown as text), no script execution; only http(s) links.',
  },
}

function loadExample(): void {
  input.value = [
    '# DigitalScope Tools',
    '',
    'A **browser-local** toolbox with `8 tools`.',
    '',
    '- JSON Formatter',
    '- JWT Decoder',
    '- Markdown Preview',
    '',
    '> All processing happens locally — nothing uploaded.',
    '',
    '[Learn more](https://digitalscopelab.com)',
  ].join('\n')
}
</script>

<template>
  <ToolShell v-model:input="input" v-model:output="output" :tool="tool" :locale="locale">
    <template #params>
      <button type="button" class="md__example" @click="loadExample">
        {{ locale === 'zh' ? '示例文档' : 'Example document' }}
      </button>
    </template>

    <section v-if="input.trim().length > 0" class="md-preview" data-testid="markdown-preview">
      <p class="md-preview__label">
        {{ t.preview[locale] }}
      </p>
      <!-- v-html 消费点：内容来自 renderMarkdown（全量转义 + 白名单标签 + URL 过滤）；
           XSS 回归套件（markdown.xss.test.ts 十项攻击面）为此 sink 的守卫 -->
      <!-- eslint-disable vue/no-v-html -- 安全论证见上一注释 -->
      <div class="md-preview__body" v-html="renderedHtml" />
      <!-- eslint-enable vue/no-v-html -->
      <p class="md-preview__note">
        {{ t.note[locale] }}
      </p>
    </section>
  </ToolShell>
</template>

<style scoped>
.md__example {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 6px;
  font-size: 11.5px;
  padding: 3px 10px;
  cursor: pointer;
  color: var(--text-secondary);
  margin-left: auto;
}

.md-preview {
  margin-top: 14px;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
  padding: 16px 20px;
}

.md-preview__label {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin: 0 0 10px;
}

.md-preview__note {
  margin: 14px 0 0;
  font-size: 11.5px;
  color: var(--success);
}

.md-preview__body :deep(.md__h1) {
  font-size: 22px;
  font-weight: 700;
  margin: 0.6em 0 0.3em;
}

.md-preview__body :deep(.md__h2) {
  font-size: 18px;
  font-weight: 700;
  margin: 0.6em 0 0.3em;
}

.md-preview__body :deep(.md__h3),
.md-preview__body :deep(.md__h4) {
  font-size: 15px;
  font-weight: 600;
  margin: 0.6em 0 0.3em;
}

.md-preview__body :deep(.md__p) {
  font-size: 14px;
  line-height: 1.7;
  margin: 0.4em 0;
}

.md-preview__body :deep(.md__ul),
.md-preview__body :deep(.md__ol) {
  padding-left: 22px;
  margin: 0.4em 0;
  font-size: 14px;
  line-height: 1.7;
}

.md-preview__body :deep(.md__code) {
  font-family: var(--font-mono);
  font-size: 12.5px;
  background: #f1f5f9;
  border-radius: 4px;
  padding: 1px 5px;
}

.md-preview__body :deep(.md__pre) {
  background: #1e293b;
  color: #e2e8f0;
  border-radius: var(--radius);
  padding: 12px 14px;
  overflow-x: auto;
  font-size: 12.5px;
  line-height: 1.6;
}

.md-preview__body :deep(.md__pre code) {
  font-family: var(--font-mono);
}

.md-preview__body :deep(.md__link) {
  color: var(--accent);
}

.md-preview__body :deep(.md__quote) {
  border-left: 3px solid var(--border);
  margin: 0.5em 0;
  padding: 4px 14px;
  color: var(--text-secondary);
}

.md-preview__body :deep(.md__hr) {
  border: none;
  border-top: 1px solid var(--border);
  margin: 1em 0;
}
</style>
