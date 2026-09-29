<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { decodeBase64, encodeBase64 } from '@/tools/base64/base64.core'

const tool = toolBySlug('base64')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')
const mode = ref<'encode' | 'decode'>('encode')
const urlSafe = ref(false)

const result = computed(() =>
  mode.value === 'encode' ? encodeBase64(input.value, urlSafe.value) : decodeBase64(input.value),
)
const output = computed(() => result.value.output)
const errorText = computed(() => (result.value.ok ? null : (result.value.error ?? 'failed')))

const t = {
  encode: { zh: '编码 →', en: 'Encode →' },
  decode: { zh: '← 解码', en: '← Decode' },
  urlSafe: { zh: 'URL-safe', en: 'URL-safe' },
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
      <div class="b64__controls">
        <label class="b64__mode">
          <input
            v-model="mode"
            type="radio"
            value="encode"
            name="b64-mode"
          >
          {{ t.encode[locale] }}
        </label>
        <label class="b64__mode">
          <input
            v-model="mode"
            type="radio"
            value="decode"
            name="b64-mode"
          >
          {{ t.decode[locale] }}
        </label>
        <label
          v-if="mode === 'encode'"
          class="b64__safe"
        >
          <input
            v-model="urlSafe"
            type="checkbox"
          > {{ t.urlSafe[locale] }}
        </label>
      </div>
    </template>
    <p
      v-if="errorText !== null"
      class="b64__error"
      role="alert"
      data-testid="base64-error"
    >
      {{ errorText }}
    </p>
  </ToolShell>
</template>

<style scoped>
.b64__controls {
  display: flex;
  gap: 14px;
  align-items: center;
  flex-wrap: wrap;
}

.b64__mode,
.b64__safe {
  font-size: 12px;
  color: var(--text-secondary);
  display: inline-flex;
  gap: 5px;
  align-items: center;
}

.b64__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 13px;
}
</style>
