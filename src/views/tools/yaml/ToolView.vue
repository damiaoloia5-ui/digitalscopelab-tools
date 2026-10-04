<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { jsonToYaml, yamlToJson } from '@/tools/yaml/yaml.core'

const tool = toolBySlug('yaml')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')
const mode = ref<'yaml-to-json' | 'json-to-yaml'>('yaml-to-json')

const result = computed(() =>
  mode.value === 'yaml-to-json' ? yamlToJson(input.value) : jsonToYaml(input.value),
)
const output = computed(() => result.value.output)
const errorText = computed(() => (result.value.ok ? null : (result.value.error ?? 'failed')))

const t = {
  yamlToJson: { zh: 'YAML → JSON', en: 'YAML → JSON' },
  jsonToYaml: { zh: 'JSON → YAML', en: 'JSON → YAML' },
  subset: {
    zh: '支持常用 YAML 子集（块映射/序列、引号、流式集合、| 与 > 多行、注释）；不支持多文档/锚点/标签。',
    en: 'Common YAML subset (block maps/sequences, quotes, flow collections, | & > blocks, comments); no multi-doc/anchors/tags.',
  },
}
</script>

<template>
  <ToolShell v-model:input="input" v-model:output="output" :tool="tool" :locale="locale">
    <template #params>
      <div class="yaml__controls">
        <label class="yaml__mode">
          <input v-model="mode" type="radio" value="yaml-to-json" name="yaml-mode" />
          {{ t.yamlToJson[locale] }}
        </label>
        <label class="yaml__mode">
          <input v-model="mode" type="radio" value="json-to-yaml" name="yaml-mode" />
          {{ t.jsonToYaml[locale] }}
        </label>
        <span class="yaml__subset">{{ t.subset[locale] }}</span>
      </div>
    </template>
    <p v-if="errorText !== null" class="yaml__error" role="alert" data-testid="yaml-error">
      {{ errorText }}
    </p>
  </ToolShell>
</template>

<style scoped>
.yaml__controls {
  display: flex;
  gap: 14px;
  align-items: center;
  flex-wrap: wrap;
}

.yaml__mode {
  font-size: 13.5px;
  color: var(--text-secondary);
  display: inline-flex;
  gap: 5px;
  align-items: center;
}

.yaml__subset {
  font-size: 12.5px;
  color: var(--text-muted);
}

.yaml__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 14.5px;
  white-space: pre-wrap;
}
</style>
