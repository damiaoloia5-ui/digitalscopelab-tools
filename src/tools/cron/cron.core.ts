/**
 * cron 工具核心：标准 5 段 cron（分 时 日 月 周）解析 + 人类描述 + 未来执行时间。
 *
 * 方言声明（诚实呈现）：仅支持标准 5 字段 cron（Vixie cron 子集）：
 * - 数字 / 范围 a-b / 步进 N / 列表 a,b,c / * 通配
 * - 周字段：0-7（0 与 7 均为周日）
 * - 不支持：@宏（@daily 等）、6+ 段（秒/年）、季度 L/W/# 高级语法（Quartz 专属）——
 *   输入含这些将报"不支持的方言"而非误解析。
 */

export interface CronField {
  /** 字段名（展示） */
  name: string
  /** 原始表达式段 */
  raw: string
  /** 展开的数值集合（排序） */
  values: number[]
}

export interface CronParseSuccess {
  ok: true
  fields: CronField[]
  /** 中文描述 */
  describeZh: string
  /** 英文描述 */
  describeEn: string
}

export interface CronParseFailure {
  ok: false
  /** 出错字段序号（0-4），-1=整体格式 */
  fieldIndex: number
  reason: string
}

export type CronParseResult = CronParseSuccess | CronParseFailure

export interface CronNextRun {
  date: Date
  iso: string
}

const FIELD_DEFS = [
  { name: 'minute', min: 0, max: 59 },
  { name: 'hour', min: 0, max: 23 },
  { name: 'day-of-month', min: 1, max: 31 },
  { name: 'month', min: 1, max: 12 },
  { name: 'day-of-week', min: 0, max: 7 },
] as const

const DOW_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六', '周日']
const MONTH_ZH = [
  '',
  '1 月',
  '2 月',
  '3 月',
  '4 月',
  '5 月',
  '6 月',
  '7 月',
  '8 月',
  '9 月',
  '10 月',
  '11 月',
  '12 月',
]

function parseField(raw: string, min: number, max: number): number[] | null {
  const values = new Set<number>()
  for (const part of raw.split(',')) {
    const trimmed = part.trim()
    if (trimmed.length === 0) return null
    // 步进：x-y/N、*/N、N
    const stepMatch = trimmed.match(/^(\*|\d+-\d+)\/(\d+)$/)
    if (stepMatch !== null) {
      const step = Number(stepMatch[2])
      if (step <= 0) return null
      const range =
        stepMatch[1] === '*' ? { from: min, to: max } : parseRange(stepMatch[1]!, min, max)
      if (range === null) return null
      for (let v = range.from; v <= range.to; v += step) values.add(normalize(v, min, max))
      continue
    }
    const range = parseRange(trimmed, min, max)
    if (range === null) return null
    for (let v = range.from; v <= range.to; v += 1) values.add(normalize(v, min, max))
  }
  return Array.from(values).sort((a, b) => a - b)
}

function parseRange(raw: string, min: number, max: number): { from: number; to: number } | null {
  if (raw === '*') return { from: min, to: max }
  const rangeMatch = raw.match(/^(\d+)-(\d+)$/)
  if (rangeMatch !== null) {
    const from = Number(rangeMatch[1])
    const to = Number(rangeMatch[2])
    if (from < min || to > max || from > to) return null
    return { from, to }
  }
  if (/^\d+$/.test(raw)) {
    const value = Number(raw)
    if (value < min || value > max) return null
    return { from: value, to: value }
  }
  return null
}

/** 周字段 7 归一化为 0（均为周日） */
function normalize(value: number, min: number, max: number): number {
  return value === 7 && max === 7 ? 0 : value
}

export function parseCron(expression: string): CronParseResult {
  const trimmed = expression.trim().replace(/\s+/g, ' ')
  if (trimmed.startsWith('@')) {
    return {
      ok: false,
      fieldIndex: -1,
      reason: '@ macros (@daily etc.) are not supported — use standard 5-field cron',
    }
  }
  const parts = trimmed.split(' ')
  if (parts.length !== 5) {
    return {
      ok: false,
      fieldIndex: -1,
      reason: `expected 5 fields (minute hour dom month dow), got ${parts.length}`,
    }
  }
  const fields: CronField[] = []
  for (let i = 0; i < 5; i += 1) {
    const def = FIELD_DEFS[i]!
    const values = parseField(parts[i]!, def.min, def.max)
    if (values === null) {
      return {
        ok: false,
        fieldIndex: i,
        reason: `field "${def.name}" value "${parts[i]}" is invalid for range ${def.min}-${def.max}`,
      }
    }
    fields.push({ name: def.name, raw: parts[i]!, values })
  }
  return { ok: true, fields, describeZh: describeZh(fields), describeEn: describeEn(fields) }
}

function describeZh(fields: CronField[]): string {
  const [min, hour, dom, month, dow] = fields
  if (
    min!.values.length === 1 &&
    hour!.values.length === 1 &&
    isWildcard(dom!) &&
    isWildcard(month!) &&
    isWildcard(dow!)
  ) {
    return `每天 ${pad(hour!.values[0]!)}:${pad(min!.values[0]!)} 执行`
  }
  if (
    min!.values[0] === 0 &&
    hour!.values.length === 1 &&
    isWildcard(dom!) &&
    isWildcard(month!) &&
    isWildcard(dow!)
  ) {
    return `每天 ${pad(hour!.values[0]!)}:00 执行`
  }
  const segments: string[] = []
  segments.push(`分钟：${listZh(min!)}`)
  segments.push(`小时：${listZh(hour!)}`)
  segments.push(`日：${isWildcard(dom!) ? '每天' : listZh(dom!)}`)
  segments.push(
    `月：${isWildcard(month!) ? '每月' : month!.values.map((m) => MONTH_ZH[m]).join('、')}`,
  )
  segments.push(`周：${isWildcard(dow!) ? '每天' : dow!.values.map((d) => DOW_ZH[d]!).join('、')}`)
  return segments.join('；')
}

function describeEn(fields: CronField[]): string {
  const [min, hour, dom, month, dow] = fields
  if (
    min!.values.length === 1 &&
    hour!.values.length === 1 &&
    isWildcard(dom!) &&
    isWildcard(month!) &&
    isWildcard(dow!)
  ) {
    return `Every day at ${pad(hour!.values[0]!)}:${pad(min!.values[0]!)}`
  }
  const segments: string[] = []
  segments.push(`minute: ${min!.raw}`)
  segments.push(`hour: ${hour!.raw}`)
  segments.push(`day-of-month: ${dom!.raw}`)
  segments.push(`month: ${month!.raw}`)
  segments.push(`day-of-week: ${dow!.raw}`)
  return `At ${segments.join(', ')}`
}

function isWildcard(field: CronField): boolean {
  return field.raw === '*' || field.raw === '*/1'
}

function listZh(field: CronField): string {
  if (isWildcard(field)) return '每'
  return field.values.join('、')
}

function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/** 未来 N 次执行时间（逐分钟扫描，上限 366 天防死循环） */
export function nextRuns(fields: CronField[], count: number, from = new Date()): CronNextRun[] {
  const [min, hour, dom, month, dow] = fields.map((f) => new Set(f.values))
  const results: CronNextRun[] = []
  const cursor = new Date(from.getTime())
  cursor.setSeconds(0, 0)
  cursor.setMinutes(cursor.getMinutes() + 1)

  const limit = cursor.getTime() + 366 * 86_400_000
  while (results.length < count && cursor.getTime() < limit) {
    if (
      min!.has(cursor.getMinutes()) &&
      hour!.has(cursor.getHours()) &&
      dom!.has(cursor.getDate()) &&
      month!.has(cursor.getMonth() + 1) &&
      dow!.has(cursor.getDay())
    ) {
      results.push({ date: new Date(cursor.getTime()), iso: cursor.toISOString() })
    }
    cursor.setMinutes(cursor.getMinutes() + 1)
  }
  return results
}
