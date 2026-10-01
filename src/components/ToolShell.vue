<script setup lang="ts">
/**
 * TOOLS-SHELL：共享工具壳（七要素交互契约）。
 * 每个工具页只提供：标题/描述/主工作区 slot + 可选参数面板 slot；
 * 输入/输出/复制/清空/示例/错误/隐私由本壳统一——八个工具不重复 UI 架构。
 */
import { computed, ref } from 'vue'

import type { ToolDefinition } from '@/registry/tools'

const props = defineProps<{
  tool: ToolDefinition
  locale: 'zh' | 'en'
}>()

const emit = defineEmits<{
  /** 输入变化（auto-bake：立即重算） */
  input: [value: string]
  /** 输出回灌输入（CyberChef 模式） */
  useOutputAsInput: []
}>()

const inputValue = defineModel<string>('input', { default: '' })

const copied = ref(false)

const name = computed(() => (props.locale === 'zh' ? props.tool.nameZh : props.tool.nameEn))
const description = computed(() => (props.locale === 'zh' ? props.tool.descZh : props.tool.descEn))
const privacyNote = computed(() =>
  props.locale === 'zh' ? props.tool.privacyNoteZh : props.tool.privacyNoteEn,
)
const inputLabel = computed(() => (props.locale === 'zh' ? '输入' : 'Input'))
const outputLabel = computed(() => (props.locale === 'zh' ? '输出' : 'Output'))
const copyLabel = computed(() =>
  copied.value
    ? props.locale === 'zh'
      ? '已复制 ✓'
      : 'Copied ✓'
    : props.locale === 'zh'
      ? '复制'
      : 'Copy',
)
const clearLabel = computed(() => (props.locale === 'zh' ? '清空' : 'Clear'))
const swapLabel = computed(() => (props.locale === 'zh' ? '输出 → 输入' : 'Output → Input'))

const t = {
  placeholder: { zh: '在此输入或粘贴…', en: 'Type or paste here…' },
}

function onInput(event: Event): void {
  const value = (event.target as HTMLTextAreaElement).value
  inputValue.value = value
  emit('input', value)
}

async function copyOutput(): Promise<void> {
  const output = outputText.value
  if (output.length === 0) return
  try {
    await navigator.clipboard.writeText(output)
    copied.value = true
    window.setTimeout(() => {
      copied.value = false
    }, 1500)
  } catch {
    // 剪贴板权限被拒：不静默（按钮状态不变化即可见）
  }
}

function clearAll(): void {
  inputValue.value = ''
  emit('input', '')
}

const outputText = defineModel<string>('output', { default: '' })

function useOutputAsInput(): void {
  inputValue.value = outputText.value
  emit('useOutputAsInput')
  emit('input', outputText.value)
}
</script>

<template>
  <article class="shell">
    <header class="shell__head">
      <h1 class="shell__title rise-in" :style="{ '--i': 0 }">
        {{ name }}
      </h1>
      <p class="shell__desc rise-in" :style="{ '--i': 1 }">
        {{ description }}
      </p>
      <p class="shell__privacy" data-testid="tool-privacy">🔒 {{ privacyNote }}</p>
    </header>

    <div class="shell__grid rise-in" :style="{ '--i': 2 }">
      <section class="shell__pane">
        <div class="shell__pane-head">
          <label class="shell__label" for="tool-input">{{ inputLabel }}</label>
          <button type="button" class="shell__mini" @click="clearAll">
            {{ clearLabel }}
          </button>
        </div>
        <textarea
          id="tool-input"
          class="shell__textarea"
          :placeholder="t.placeholder[locale]"
          :value="inputValue"
          spellcheck="false"
          @input="onInput"
        />
        <div class="shell__pane-foot">
          <slot name="params" />
        </div>
      </section>

      <section class="shell__pane shell__pane--output">
        <div class="shell__pane-head">
          <label class="shell__label">{{ outputLabel }}</label>
          <div class="shell__actions">
            <button
              type="button"
              class="shell__mini"
              :disabled="outputText.length === 0"
              @click="useOutputAsInput"
            >
              {{ swapLabel }}
            </button>
            <button
              type="button"
              class="shell__copy"
              :class="{ 'shell__copy--done': copied }"
              :disabled="outputText.length === 0"
              @click="copyOutput"
            >
              {{ copyLabel }}
            </button>
          </div>
        </div>
        <output class="shell__output" data-testid="tool-output">{{
          outputText.length > 0 ? outputText : '—'
        }}</output>
      </section>
    </div>

    <slot />
  </article>
</template>

<style scoped>
.shell__head {
  margin-bottom: 18px;
}

.shell__title {
  font-size: 22px;
  font-weight: 750;
  letter-spacing: -0.015em;
  margin: 0 0 5px;
}

.shell__desc {
  font-size: 14.5px;
  color: var(--text-secondary);
  margin: 0 0 8px;
}

.shell__privacy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  color: var(--success);
  font-weight: 600;
  margin: 0;
  padding: 4px 11px;
  border: 1px solid rgb(31 122 92 / 0.2);
  border-radius: 999px;
  background: rgb(31 122 92 / 0.05);
}

.shell__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

@media (max-width: 760px) {
  .shell__grid {
    grid-template-columns: 1fr;
  }
}

.shell__pane {
  position: relative;
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  min-height: 320px;
  box-shadow: var(--shadow-card);
  transition:
    border-color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out);
}

/* 焦点所在面板：边框点亮 + 品牌辉光（输入流向感知） */
.shell__pane:focus-within {
  border-color: rgb(53 99 233 / 0.45);
  box-shadow:
    0 0 0 4px var(--accent-glow),
    var(--shadow-card);
}

.shell__pane--output:focus-within {
  border-color: rgb(53 99 233 / 0.45);
}

.shell__pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-bottom: 1px solid var(--border);
}

.shell__label {
  font-size: 13px;
  font-weight: 650;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  text-transform: uppercase;
}

.shell__actions {
  display: flex;
  gap: 6px;
}

.shell__mini {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 999px;
  font-size: 13px;
  color: var(--text-secondary);
  padding: 3px 11px;
  cursor: pointer;
  transition:
    border-color var(--dur-base) var(--ease-out),
    color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out);
}

.shell__mini:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent-strong);
  box-shadow: 0 0 0 3px var(--accent-glow);
}

.shell__mini:disabled,
.shell__copy:disabled {
  opacity: 0.4;
  cursor: default;
}

.shell__copy {
  border: 1px solid var(--accent);
  background: var(--accent);
  color: #fff;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  padding: 3px 13px;
  cursor: pointer;
  transition:
    background-color var(--dur-base) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out),
    transform var(--dur-base) var(--ease-spring);
}

.shell__copy:hover:not(:disabled) {
  background: var(--accent-strong);
  box-shadow: 0 0 0 4px var(--accent-glow);
}

.shell__copy:active:not(:disabled) {
  transform: scale(0.96);
}

/* 复制成功：绿色确认脉冲 */
.shell__copy--done {
  border-color: var(--success);
  background: var(--success);
  animation: copy-pop 0.3s var(--ease-spring);
}

@keyframes copy-pop {
  0% {
    transform: scale(1);
  }
  45% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}

.shell__textarea {
  flex: 1;
  border: none;
  outline: none;
  resize: vertical;
  padding: 12px;
  font-size: 14.5px;
  line-height: 1.6;
  min-height: 240px;
  background: transparent;
  color: var(--text);
}

.shell__output {
  flex: 1;
  display: block;
  padding: 12px;
  font-family: var(--font-mono);
  font-size: 14.5px;
  line-height: 1.6;
  overflow: auto;
  white-space: pre-wrap;
  word-break: break-all;
  min-height: 240px;
  color: var(--text);
}

.shell__pane-foot {
  border-top: 1px solid var(--border);
  padding: 8px 12px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
  font-size: 13.5px;
}
</style>
