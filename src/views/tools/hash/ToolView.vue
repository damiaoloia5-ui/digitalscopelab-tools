<script setup lang="ts">
import { ref, watch } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { computeHashes } from '@/tools/hash/hash.core'

const tool = toolBySlug('hash')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')
const output = ref('')
const errorText = ref<string | null>(null)

// SHA 家族为异步（Web Crypto），auto-bake 用 watch 驱动
watch(
  input,
  async (value) => {
    if (value.trim().length === 0) {
      output.value = ''
      errorText.value = null
      return
    }
    const result = await computeHashes(value)
    output.value = result.output
    errorText.value = result.ok ? null : (result.error ?? 'failed')
  },
  { immediate: true },
)

const t = {
  note: {
    zh: 'UTF-8 文本散列；SHA 家族由浏览器 Web Crypto 本地计算。',
    en: 'UTF-8 text hashing; SHA family computed locally via Web Crypto.',
  },
}
</script>

<template>
  <ToolShell v-model:input="input" v-model:output="output" :tool="tool" :locale="locale">
    <template #params>
      <span class="hash__note">{{ t.note[locale] }}</span>
    </template>
    <p v-if="errorText !== null" class="hash__error" role="alert" data-testid="hash-error">
      {{ errorText }}
    </p>
  </ToolShell>
</template>

<style scoped>
.hash__note {
  font-size: 12.5px;
  color: var(--text-muted);
}

.hash__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 14.5px;
}
</style>
