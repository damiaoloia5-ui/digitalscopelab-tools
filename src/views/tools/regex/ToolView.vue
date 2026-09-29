<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { highlightSegments, testRegex } from '@/tools/regex/regex.core'

const tool = toolBySlug('regex')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref(
  'DigitalScope Tools v8 — JSON, JWT, Base64, UUID, Regex, Markdown, Timestamp, Cron',
)
const pattern = ref('\\b[A-Z][a-z]+\\b')
const flags = ref('g')

const result = computed(() => testRegex(input.value, pattern.value, flags.value))
const segments = computed(() =>
  result.value.ok ? highlightSegments(input.value, result.value.matches) : [],
)
const output = computed(() => {
  if (!result.value.ok) return ''
  if (result.value.matches.length === 0)
    return locale.value === 'zh' ? '（无匹配）' : '(no matches)'
  return result.value.matches
    .map(
      (m, i) =>
        `#${i + 1} @${m.index}: ${m.text}${m.groups.length > 0 ? `  [${m.groups.join(', ')}]` : ''}`,
    )
    .join('\n')
})

const t = {
  pattern: { zh: '正则', en: 'Pattern' },
  flags: { zh: '标志', en: 'Flags' },
  matches: { zh: '个匹配', en: 'match(es)' },
  truncated: { zh: '（已达上限，截断）', en: '(limit reached, truncated)' },
  highlighted: { zh: '高亮预览', en: 'Highlighted preview' },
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
      <div class="rx__controls">
        <label class="rx__field">
          /{{ '' }}
          <input
            v-model="pattern"
            type="text"
            class="rx__pattern"
            :placeholder="t.pattern[locale]"
            spellcheck="false"
          >
          /
        </label>
        <input
          v-model="flags"
          type="text"
          class="rx__flags"
          :placeholder="t.flags[locale]"
          maxlength="6"
          spellcheck="false"
        >
      </div>
    </template>

    <p
      v-if="!result.ok && pattern.length > 0"
      class="rx__error"
      role="alert"
      data-testid="regex-error"
    >
      {{ result.error }}
    </p>

    <div
      v-if="result.ok"
      class="rx__meta"
    >
      <span data-testid="regex-count">{{ result.matches.length }} {{ t.matches[locale] }}</span>
      <span
        v-if="result.truncated"
        class="rx__trunc"
      >{{ t.truncated[locale] }}</span>
    </div>

    <div
      v-if="result.ok && segments.length > 0"
      class="rx__preview"
      data-testid="regex-preview"
    >
      <span
        v-for="(segment, index) in segments"
        :key="index"
        :class="{ rx__hit: segment.hit }"
      >{{
        segment.text
      }}</span>
    </div>
  </ToolShell>
</template>

<style scoped>
.rx__controls {
  display: flex;
  gap: 8px;
  align-items: center;
  font-family: var(--font-mono);
}

.rx__field {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--text-muted);
}

.rx__pattern {
  width: 240px;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 4px 10px;
  font-size: 12.5px;
  font-family: var(--font-mono);
}

.rx__flags {
  width: 56px;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 12.5px;
  font-family: var(--font-mono);
  text-align: center;
}

.rx__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 13px;
  font-family: var(--font-mono);
}

.rx__meta {
  margin-top: 12px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.rx__trunc {
  color: #92400e;
  margin-left: 8px;
}

.rx__preview {
  margin-top: 10px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  padding: 12px 14px;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.7;
  word-break: break-all;
}

.rx__hit {
  background: #fde68a;
  border-radius: 3px;
  padding: 1px 0;
}
</style>
