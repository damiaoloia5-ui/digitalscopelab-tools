<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { nextRuns, parseCron } from '@/tools/cron/cron.core'

const tool = toolBySlug('cron')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('*/15 9-17 * * 1-5')

const result = computed(() => parseCron(input.value))
const runs = computed(() => (result.value.ok ? nextRuns(result.value.fields, 5) : []))

const output = computed(() => {
  if (!result.value.ok) return ''
  return [
    locale.value === 'zh' ? result.value.describeZh : result.value.describeEn,
    '',
    ...(runs.value.length > 0
      ? [locale.value === 'zh' ? '# 未来 5 次执行：' : '# Next 5 runs:']
      : []),
    ...runs.value.map((run, i) => `#${i + 1}  ${run.iso}`),
  ].join('\n')
})

const errorText = computed(() => {
  if (result.value.ok || input.value.trim().length === 0) return null
  return result.value.reason
})

const t = {
  dialect: {
    zh: '方言：标准 5 段 cron（分 时 日 月 周）——不支持 @宏、6+ 段、Quartz L/W/# 语法。',
    en: 'Dialect: standard 5-field cron (min hour dom month dow) — no @macros, 6+ fields, or Quartz L/W/# syntax.',
  },
}

const EXAMPLES = ['*/15 * * * *', '0 9 * * 1-5', '30 2 1 * *', '0 0 * * 0', '*/30 8-18 * * 1-5']
</script>

<template>
  <ToolShell
    v-model:input="input"
    v-model:output="output"
    :tool="tool"
    :locale="locale"
  >
    <template #params>
      <div class="cron__examples">
        <button
          v-for="example in EXAMPLES"
          :key="example"
          type="button"
          class="cron__chip"
          @click="input = example"
        >
          {{ example }}
        </button>
      </div>
    </template>

    <p class="cron__dialect">
      {{ t.dialect[locale] }}
    </p>

    <p
      v-if="errorText !== null"
      class="cron__error"
      role="alert"
      data-testid="cron-error"
    >
      {{ errorText }}
    </p>
  </ToolShell>
</template>

<style scoped>
.cron__examples {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.cron__chip {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 999px;
  font-size: 11px;
  font-family: var(--font-mono);
  padding: 2px 10px;
  cursor: pointer;
  color: var(--text-secondary);
}

.cron__chip:hover {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.cron__dialect {
  margin-top: 12px;
  font-size: 11.5px;
  color: var(--text-muted);
}

.cron__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 13px;
  font-family: var(--font-mono);
}
</style>
