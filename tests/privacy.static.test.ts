import { describe, expect, it } from 'vitest'

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * TOOLS-PRIVACY：隐私承诺 = 架构事实（静态审计部分）。
 * 运行时零外发由 e2e 网络拦截测试补充（浏览器级）；本套件锁定源级零网络 API。
 */

const SRC_FILES = [
  'src/main.ts',
  'src/App.vue',
  'src/router/index.ts',
  'src/registry/tools.ts',
  'src/components/ToolShell.vue',
  'src/views/HomeView.vue',
  'src/views/NotFoundView.vue',
  'src/tools/json/json.core.ts',
  'src/tools/jwt/jwt.core.ts',
  'src/tools/base64/base64.core.ts',
  'src/tools/uuid/uuid.core.ts',
  'src/tools/regex/regex.core.ts',
  'src/tools/markdown/markdown.core.ts',
  'src/tools/timestamp/timestamp.core.ts',
  'src/tools/cron/cron.core.ts',
  'src/tools/yaml/yaml.core.ts',
  'src/tools/url/url.core.ts',
  'src/tools/hash/hash.core.ts',
]

const NETWORK_PATTERNS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bfetch\s*\(/, label: 'fetch()' },
  { pattern: /XMLHttpRequest/, label: 'XMLHttpRequest' },
  { pattern: /new\s+WebSocket/, label: 'WebSocket' },
  { pattern: /navigator\.sendBeacon/, label: 'sendBeacon' },
  { pattern: /EventSource/, label: 'EventSource' },
  { pattern: /\.ajax\s*\(/, label: 'jQuery $.ajax' },
]

describe('TOOLS-PRIVACY：源级零网络 API（架构事实）', () => {
  it.each(SRC_FILES)('%s 无网络 API', (file) => {
    const source = readFileSync(resolve(__dirname, '..', file), 'utf8')
    for (const { pattern, label } of NETWORK_PATTERNS) {
      expect(source, `${file} 不应包含 ${label}`).not.toMatch(pattern)
    }
  })

  it('index.html：CSP connect-src none', () => {
    const html = readFileSync(resolve(__dirname, '..', 'index.html'), 'utf8')
    expect(html).toContain("connect-src 'none'")
  })

  it('零外发承诺在页脚与每个工具页呈现（privacy-line 测试锚点存在）', () => {
    const app = readFileSync(resolve(__dirname, '../src/App.vue'), 'utf8')
    expect(app).toContain('data-testid="privacy-line"')
    const shell = readFileSync(resolve(__dirname, '../src/components/ToolShell.vue'), 'utf8')
    expect(shell).toContain('data-testid="tool-privacy"')
  })
})
