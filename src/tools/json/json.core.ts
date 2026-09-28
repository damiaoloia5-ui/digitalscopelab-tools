/** json 工具核心：格式化 / 压缩 / 校验（错误定位行列）。纯函数，零依赖。 */

export interface JsonParseIssue {
  message: string
  line: number
  column: number
}

export interface JsonFormatResult {
  ok: boolean
  output: string
  /** 校验/解析错误（含行列定位）；ok=true 时为 null */
  issue: JsonParseIssue | null
}

/** 计算偏移量所在行列（1 基） */
export function lineColumnOf(source: string, position: number): { line: number; column: number } {
  let line = 1
  let lastNewline = -1
  const limit = Math.min(Math.max(0, position), source.length)
  for (let i = 0; i < limit; i += 1) {
    if (source[i] === '\n') {
      line += 1
      lastNewline = i
    }
  }
  return { line, column: position - lastNewline }
}

const POSITION_MARKER = 'position '

function issueFromError(err: unknown, source: string): JsonParseIssue {
  const message = err instanceof Error ? err.message : String(err)
  // V8 的 JSON 错误信息形如 "… in JSON at position 12"——字符串扫描定位（无正则/无命令）
  const markerIndex = message.indexOf(POSITION_MARKER)
  if (markerIndex >= 0) {
    const digits = Number.parseInt(message.slice(markerIndex + POSITION_MARKER.length), 10)
    if (Number.isInteger(digits) && digits >= 0) {
      const { line, column } = lineColumnOf(source, digits)
      const cleaned = message.slice(0, markerIndex).trim() || 'invalid JSON'
      return { message: cleaned, line, column }
    }
  }
  return { message, line: 1, column: 1 }
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => sortKeysDeep(item))
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a.localeCompare(b),
    )
    const result: Record<string, unknown> = {}
    for (const [key, val] of entries) result[key] = sortKeysDeep(val)
    return result
  }
  return value
}

export function formatJson(source: string, options?: { sortKeys?: boolean }): JsonFormatResult {
  try {
    const parsed: unknown = JSON.parse(source)
    const value = options?.sortKeys === true ? sortKeysDeep(parsed) : parsed
    return { ok: true, output: JSON.stringify(value, null, 2), issue: null }
  } catch (err) {
    return { ok: false, output: '', issue: issueFromError(err, source) }
  }
}

export function minifyJson(source: string, options?: { sortKeys?: boolean }): JsonFormatResult {
  try {
    const parsed: unknown = JSON.parse(source)
    const value = options?.sortKeys === true ? sortKeysDeep(parsed) : parsed
    return { ok: true, output: JSON.stringify(value), issue: null }
  } catch (err) {
    return { ok: false, output: '', issue: issueFromError(err, source) }
  }
}

export function validateJson(source: string): JsonFormatResult {
  return formatJson(source)
}
