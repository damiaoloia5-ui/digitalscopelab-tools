// @ts-check
import eslint from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'

/**
 * DigitalScope Tools ESLint。
 * TOOLS-PRIVACY 构建期铁律：网络 API 全禁（fetch/XHR/WebSocket/beacon）——
 * 违规即构建失败（隐私承诺=架构事实，非话术）。
 */
export default defineConfigWithVueTs(
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'docs/**'] },
  eslint.configs.recommended,
  pluginVue.configs['flat/recommended'],
  vueTsConfigs.recommended,
  {
    files: ['**/*.ts', '**/*.vue'],
    rules: {
      // ===== TOOLS-PRIVACY：网络 API 全禁（error 级） =====
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message: 'TOOLS-PRIVACY: fetch is forbidden — all processing must be browser-local.',
        },
        {
          name: 'XMLHttpRequest',
          message:
            'TOOLS-PRIVACY: XMLHttpRequest is forbidden — all processing must be browser-local.',
        },
        {
          name: 'WebSocket',
          message: 'TOOLS-PRIVACY: WebSocket is forbidden — all processing must be browser-local.',
        },
        {
          name: 'EventSource',
          message: 'TOOLS-PRIVACY: EventSource is forbidden — all processing must be browser-local.',
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "MemberExpression[Property.name='sendBeacon']",
          message: 'TOOLS-PRIVACY: navigator.sendBeacon is forbidden.',
        },
      ],
      // ===== 通用质量 =====
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'vue/multi-word-component-names': 'off',
    },
  },
)
