<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { generateUuids, type UuidOptions } from '@/tools/uuid/uuid.core'

const tool = toolBySlug('uuid')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')
const count = ref(5)
const version = ref<'v4' | 'v7'>('v4')
const uppercase = ref(false)
const hyphens = ref(true)

const options = computed<UuidOptions>(() => ({
  count: count.value,
  version: version.value,
  uppercase: uppercase.value,
  hyphens: hyphens.value,
}))

const t = {
  count: { zh: '数量', en: 'Count' },
  v7note: {
    zh: 'v7：时间有序（RFC 9562，实验性）',
    en: 'v7: time-ordered (RFC 9562, experimental)',
  },
  uppercase: { zh: '大写', en: 'Uppercase' },
  hyphens: { zh: '连字符', en: 'Hyphens' },
  generate: { zh: '重新生成', en: 'Regenerate' },
}
const regenerateTick = ref(0)
// 重新生成：改变依赖触发重算（output 是 computed，读取即生成新随机值）
const regeneratedOutput = computed(() => {
  void regenerateTick.value
  return generateUuids(options.value).join('\n')
})
function regenerate(): void {
  regenerateTick.value += 1
}
</script>

<template>
  <ToolShell
    v-model:input="input"
    v-model:output="regeneratedOutput"
    :tool="tool"
    :locale="locale"
  >
    <template #params>
      <div class="uuid__controls">
        <label class="uuid__field">
          {{ t.count[locale] }}
          <input
            v-model.number="count"
            type="number"
            min="1"
            max="500"
            class="uuid__count"
          >
        </label>
        <label class="uuid__mode">
          <input
            v-model="version"
            type="radio"
            value="v4"
            name="uuid-version"
          > v4
        </label>
        <label class="uuid__mode">
          <input
            v-model="version"
            type="radio"
            value="v7"
            name="uuid-version"
          >
          v7
          <span
            v-if="version === 'v7'"
            class="uuid__v7note"
          >{{ t.v7note[locale] }}</span>
        </label>
        <label class="uuid__check">
          <input
            v-model="uppercase"
            type="checkbox"
          > {{ t.uppercase[locale] }}
        </label>
        <label class="uuid__check">
          <input
            v-model="hyphens"
            type="checkbox"
          > {{ t.hyphens[locale] }}
        </label>
        <button
          type="button"
          class="uuid__regen"
          @click="regenerate"
        >
          {{ t.generate[locale] }}
        </button>
      </div>
    </template>
  </ToolShell>
</template>

<style scoped>
.uuid__controls {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--text-secondary);
}

.uuid__field {
  display: inline-flex;
  gap: 6px;
  align-items: center;
}

.uuid__count {
  width: 64px;
  border: 1px solid var(--border);
  border-radius: 6px;
  padding: 3px 8px;
  font-size: 12px;
}

.uuid__mode,
.uuid__check {
  display: inline-flex;
  gap: 5px;
  align-items: center;
}

.uuid__v7note {
  font-size: 10.5px;
  color: var(--text-muted);
}

.uuid__regen {
  border: 1px solid var(--accent);
  background: var(--accent);
  color: #fff;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
  padding: 4px 12px;
  cursor: pointer;
  margin-left: auto;
}
</style>
