/** timestamp 工具核心：Unix 时间戳 ↔ 日期双向转换。纯函数。 */

export interface TimestampParseResult {
  ok: boolean
  /** 归一化毫秒时间戳（秒自动 ×1000） */
  ms: number | null
  unit: 's' | 'ms' | null
  error?: string
}

export interface TimestampView {
  /** 输入时间戳（毫秒） */
  ms: number
  iso: string
  utc: string
  local: string
  relative: string
}

/** 解析输入：纯数字 → 秒（10 位）/毫秒（13 位）自动识别；支持 ISO 字符串 */
export function parseTimestamp(input: string): TimestampParseResult {
  const trimmed = input.trim()
  if (trimmed.length === 0) return { ok: false, ms: null, unit: null, error: 'empty input' }

  // 纯数字：按位数判单位（10 位≈秒 [2001-2286]，13 位≈毫秒 [2001-2286]）
  if (/^\d{1,16}$/.test(trimmed)) {
    const value = Number(trimmed)
    if (trimmed.length <= 11) {
      return { ok: true, ms: value * 1000, unit: 's' }
    }
    return { ok: true, ms: value, unit: 'ms' }
  }

  // ISO 8601 / 日期字符串
  const parsed = Date.parse(trimmed)
  if (Number.isNaN(parsed)) {
    return { ok: false, ms: null, unit: null, error: 'not a valid timestamp or date string' }
  }
  return { ok: true, ms: parsed, unit: 'ms' }
}

/** 毫秒时间戳 → 三态视图（ISO/UTC/本地）+ 相对时间 */
export function viewTimestamp(ms: number): TimestampView {
  const date = new Date(ms)
  return {
    ms,
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: date.toLocaleString(),
    relative: relativeTime(ms),
  }
}

/** 当前时间戳视图（秒+毫秒双值） */
export function nowTimestamps(): { s: number; ms: number; iso: string } {
  const ms = Date.now()
  return { s: Math.floor(ms / 1000), ms, iso: new Date(ms).toISOString() }
}

function relativeTime(ms: number): string {
  const diff = Date.now() - ms
  const abs = Math.abs(diff)
  const MINUTE = 60_000
  const HOUR = 3_600_000
  const DAY = 86_400_000
  const suffix = diff >= 0 ? 'ago' : 'from now'
  if (abs < MINUTE) return `${Math.round(abs / 1000)}s ${suffix}`
  if (abs < HOUR) return `${Math.round(abs / MINUTE)}m ${suffix}`
  if (abs < DAY) return `${Math.round(abs / HOUR)}h ${suffix}`
  return `${Math.round(abs / DAY)}d ${suffix}`
}
