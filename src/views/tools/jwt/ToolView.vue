<script setup lang="ts">
import { computed, ref } from 'vue'

import ToolShell from '@/components/ToolShell.vue'
import { toolBySlug } from '@/registry/tools'
import { decodeJwt, humanizeClaims, type JwtDecodeResult } from '@/tools/jwt/jwt.core'

const tool = toolBySlug('jwt')!
const locale = ref<'zh' | 'en'>(
  typeof navigator !== 'undefined' && navigator.language.toLowerCase().startsWith('zh')
    ? 'zh'
    : 'en',
)
const input = ref('')

const result = computed<JwtDecodeResult>(() =>
  input.value.trim().length === 0 ? { ok: false, reason: 'empty' } : decodeJwt(input.value),
)

const output = computed(() => {
  if (!result.value.ok) return ''
  return `# Header\n${result.value.header}\n\n# Payload\n${result.value.payload}\n\n# Signature (not verified)\n${result.value.signature}`
})

const claims = computed(() => (result.value.ok ? humanizeClaims(result.value.payload) : []))

const errorText = computed(() => {
  if (result.value.ok || input.value.trim().length === 0) return null
  return result.value.reason
})

const t = {
  decodeOnly: {
    zh: '⚠ 仅解码，不验证签名：本工具不校验 JWT 的签名与真实性，解码结果不可作为信任依据。',
    en: '⚠ Decode only — signature is NOT verified: decoded output must not be treated as authentic.',
  },
  error: { zh: '无法解码', en: 'Cannot decode' },
  claim: { zh: '声明', en: 'Claim' },
  value: { zh: '值', en: 'Value' },
  time: { zh: '时间', en: 'Time' },
}

function loadExample(): void {
  // 样例 JWT（HS256，payload 含标准声明）——安全公开示例令牌
  input.value =
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkRpZ2l0YWxTY29wZSBUb29scyIsImlhdCI6MTc1OTA0NjQwMCwiZXhwIjoxNzkwMDQ2NDAwfQ.sample-signature-not-verified'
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
      <button
        type="button"
        class="jwt__example"
        @click="loadExample"
      >
        {{ locale === 'zh' ? '示例令牌' : 'Example token' }}
      </button>
    </template>

    <p
      class="jwt__warning"
      data-testid="jwt-decode-only"
    >
      {{ t.decodeOnly[locale] }}
    </p>

    <p
      v-if="errorText !== null"
      class="jwt__error"
      role="alert"
      data-testid="jwt-error"
    >
      {{ t.error[locale] }}: {{ errorText }}
    </p>

    <table
      v-if="claims.length > 0"
      class="jwt__claims"
      data-testid="jwt-claims"
    >
      <thead>
        <tr>
          <th>{{ t.claim[locale] }}</th>
          <th>{{ t.value[locale] }}</th>
          <th>{{ t.time[locale] }}</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="claim in claims"
          :key="claim.claim"
        >
          <td class="jwt__claim-name">
            {{ claim.claim }}
          </td>
          <td>{{ claim.value }}</td>
          <td class="jwt__claim-time">
            {{ claim.time ?? '—' }}
          </td>
        </tr>
      </tbody>
    </table>
  </ToolShell>
</template>

<style scoped>
.jwt__example {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 6px;
  font-size: 11.5px;
  padding: 3px 10px;
  cursor: pointer;
  color: var(--text-secondary);
  margin-left: auto;
}

.jwt__warning {
  margin-top: 12px;
  border: 1px solid #fde68a;
  background: #fffbeb;
  color: #92400e;
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 12.5px;
  font-weight: 600;
}

.jwt__error {
  margin-top: 12px;
  border: 1px solid #fecdca;
  background: var(--danger-subtle);
  color: var(--danger);
  border-radius: var(--radius);
  padding: 10px 14px;
  font-size: 13px;
}

.jwt__claims {
  margin-top: 14px;
  border-collapse: collapse;
  width: 100%;
  font-size: 12.5px;
}

.jwt__claims th {
  text-align: left;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border);
  padding: 4px 10px 6px 0;
}

.jwt__claims td {
  border-bottom: 1px solid #f1f5f9;
  padding: 6px 10px 6px 0;
}

.jwt__claim-name {
  font-family: var(--font-mono);
  font-weight: 600;
}

.jwt__claim-time {
  font-family: var(--font-mono);
  color: var(--text-secondary);
}
</style>
