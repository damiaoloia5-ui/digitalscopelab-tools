<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { nowTimestamps, parseTimestamp, viewTimestamp } from '@/tools/timestamp/timestamp.core'

const tool = toolBySlug('timestamp')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')

const parsed = computed(() => parseTimestamp(input.value))
const view = computed(() =>
  parsed.value.ok && parsed.value.ms !== null ? viewTimestamp(parsed.value.ms) : null,
)
const now = computed(() => nowTimestamps())

const output = computed(() => {
  if (view.value === null) return ''
  return [
    `ISO 8601:  ${view.value.iso}`,
    `UTC:       ${view.value.utc}`,
    `Local:     ${view.value.local}`,
    `Relative:  ${view.value.relative}`,
  ].join('\n')
})

const errorText = computed(() =>
  parsed.value.ok || input.value.trim().length === 0 ? null : (parsed.value.error ?? 'invalid'),
)

const t = {
  nowTitle: { zh: '当前时间', en: 'Current time' },
  seconds: { zh: '秒', en: 'seconds' },
  milliseconds: { zh: '毫秒', en: 'milliseconds' },
  use: { zh: '填入', en: 'Use' },
  inputHint: {
    zh: '输入时间戳（秒/毫秒自动识别）或 ISO 日期字符串',
    en: 'Enter a timestamp (s/ms auto-detected) or ISO date string',
  },
}

function useNow(unit: 's' | 'ms'): void {
  input.value = String(unit === 's' ? now.value.s : now.value.ms)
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
      <div class="ts__now">
        <span class="ts__now-title">{{ t.nowTitle[locale] }}:</span>
        <button
          type="button"
          class="ts__now-btn"
          :title="String(now.s)"
          @click="useNow('s')"
        >
          {{ now.s }} <small>({{ t.seconds[locale] }})</small>
        </button>
        <button
          type="button"
          class="ts__now-btn"
          :title="String(now.ms)"
          @click="useNow('ms')"
        >
          {{ now.ms }} <small>({{ t.milliseconds[locale] }})</small>
        </button>
      </div>
    </template>

    <p
      v-if="errorText !== null"
      class="ts__error"
      role="alert"
      data-testid="timestamp-error"
    >
      {{ errorText }}
    </p>
    <p
      v-if="parsed.ok && parsed.unit !== null"
      class="ts__unit"
    >
      {{ locale === 'zh' ? '识别为' : 'Detected' }}:
      {{ parsed.unit === 's' ? t.seconds[locale] : t.milliseconds[locale] }}
    </p>
  </ToolShell>
</template>

<style scoped>
.ts__now {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
  font-size: 12px;
}

.ts__now-title {
  color: var(--text-muted);
}

.ts__now-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 6px;
  font-size: 11.5px;
  font-family: var(--font-mono);
  padding: 3px 10px;
  cursor: pointer;
  color: var(--text-secondary);
}

.ts__now-btn:hover {
  border-color: var(--accent);
  color: var(--accent-strong);
}

.ts__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 13px;
}

.ts__unit {
  margin-top: 10px;
  font-size: 12px;
  color: var(--text-secondary);
}
</style>
