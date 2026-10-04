<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { parseUrl, transformUrl, type UrlMode } from '@/tools/url/url.core'

const tool = toolBySlug('url')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')
const mode = ref<UrlMode | 'parse'>('encode-component')

const modes: Array<{ value: UrlMode | 'parse'; label: string }> = [
  { value: 'encode-component', label: 'Encode 组件' },
  { value: 'decode-component', label: 'Decode 组件' },
  { value: 'encode-uri', label: 'Encode URI' },
  { value: 'decode-uri', label: 'Decode URI' },
  { value: 'parse', label: locale.value === 'zh' ? '结构解析' : 'Parse' },
]

const transformed = computed(() =>
  mode.value === 'parse'
    ? { ok: true, output: '' }
    : transformUrl(input.value, mode.value as UrlMode),
)

const parsed = computed(() => (mode.value === 'parse' ? parseUrl(input.value) : null))

const output = computed(() => {
  if (mode.value === 'parse') {
    const parts = parsed.value?.parts
    if (parts === undefined || parts.length === 0) return ''
    return parts
      .map((part) => `${locale.value === 'zh' ? part.labelZh : part.labelEn}: ${part.value}`)
      .join('\n')
  }
  return transformed.value.output
})

const errorText = computed(() => {
  if (mode.value === 'parse') {
    return parsed.value !== null && !parsed.value.ok ? (parsed.value.error ?? 'failed') : null
  }
  return transformed.value.ok ? null : (transformed.value.error ?? 'failed')
})

const t = {
  hint: {
    zh: '组件档编码全部保留字符（适合 query 参数值）；URI 档保留 :/?#&=（适合完整地址）。',
    en: 'Component mode encodes all reserved chars (for query values); URI mode keeps :/?#&= (for full URLs).',
  },
}
</script>

<template>
  <ToolShell v-model:input="input" v-model:output="output" :tool="tool" :locale="locale">
    <template #params>
      <div class="url__controls">
        <label v-for="m in modes" :key="m.value" class="url__mode">
          <input v-model="mode" type="radio" :value="m.value" name="url-mode" />
          {{ m.label }}
        </label>
        <span class="url__hint">{{ t.hint[locale] }}</span>
      </div>
    </template>
    <p v-if="errorText !== null" class="url__error" role="alert" data-testid="url-error">
      {{ errorText }}
    </p>
  </ToolShell>
</template>

<style scoped>
.url__controls {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.url__mode {
  font-size: 13.5px;
  color: var(--text-secondary);
  display: inline-flex;
  gap: 5px;
  align-items: center;
}

.url__hint {
  font-size: 12.5px;
  color: var(--text-muted);
}

.url__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 14.5px;
}
</style>
