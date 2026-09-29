<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { formatJson, minifyJson, type JsonFormatResult } from '@/tools/json/json.core'

const tool = toolBySlug('json')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')
const sortKeys = ref(false)
const mode = ref<'format' | 'minify'>('format')

const result = computed<JsonFormatResult>(() =>
  mode.value === 'format'
    ? formatJson(input.value, { sortKeys: sortKeys.value })
    : minifyJson(input.value, { sortKeys: sortKeys.value }),
)

const output = computed(() => (result.value.ok ? result.value.output : ''))

const errorText = computed(() => {
  if (result.value.ok || input.value.trim().length === 0) return null
  const issue = result.value.issue
  if (issue === null) return null
  return locale.value === 'zh'
    ? `第 ${issue.line} 行第 ${issue.column} 列：${issue.message}`
    : `Line ${issue.line}, column ${issue.column}: ${issue.message}`
})

const t = {
  format: { zh: '格式化', en: 'Format' },
  minify: { zh: '压缩', en: 'Minify' },
  sortKeys: { zh: '键排序', en: 'Sort keys' },
  valid: { zh: '✓ 有效 JSON', en: '✓ Valid JSON' },
}

function loadExample(): void {
  input.value = JSON.stringify(
    {
      name: 'DigitalScope Tools',
      version: 8,
      features: ['format', 'validate'],
      nested: { ok: true },
    },
    null,
    0,
  )
}
</script>

<template>
  <ToolShell
    v-model:input="input"
    v-model:output="output"
    :tool="tool"
    :locale="locale"
  >
    <template #params>
      <div class="json__controls">
        <label class="json__mode">
          <input
            v-model="mode"
            type="radio"
            value="format"
            name="json-mode"
          >
          {{ t.format[locale] }}
        </label>
        <label class="json__mode">
          <input
            v-model="mode"
            type="radio"
            value="minify"
            name="json-mode"
          >
          {{ t.minify[locale] }}
        </label>
        <label class="json__sort">
          <input
            v-model="sortKeys"
            type="checkbox"
          > {{ t.sortKeys[locale] }}
        </label>
        <button
          type="button"
          class="json__example"
          @click="loadExample"
        >
          {{ locale === 'zh' ? '示例' : 'Example' }}
        </button>
      </div>
    </template>
    <p
      v-if="errorText !== null"
      class="json__error"
      role="alert"
      data-testid="json-error"
    >
      {{ errorText }}
    </p>
    <p
      v-else-if="result.ok && input.trim().length > 0"
      class="json__valid"
      data-testid="json-valid"
    >
      {{ t.valid[locale] }}
    </p>
  </ToolShell>
</template>

<style scoped>
.json__controls {
  display: flex;
  gap: 14px;
  align-items: center;
  flex-wrap: wrap;
}

.json__mode,
.json__sort {
  font-size: 12px;
  color: var(--text-secondary);
  display: inline-flex;
  gap: 5px;
  align-items: center;
}

.json__example {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 6px;
  font-size: 11.5px;
  padding: 3px 10px;
  cursor: pointer;
  color: var(--text-secondary);
  margin-left: auto;
}

.json__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 13px;
  font-family: var(--font-mono);
}

.json__valid {
  margin-top: 12px;
  color: var(--success);
  font-size: 13px;
  font-weight: 600;
}
</style>
