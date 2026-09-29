/**
 * regex 工具核心：安全执行正则匹配（分组捕获 + 位置）。
 * 防失控：输入超长自动截断匹配数上限；构造失败返回定位信息。
 * 实现注：使用 String.prototype.matchAll 迭代（现代 API，天然迭代器语义），
 * 零宽匹配防护由迭代层处理。
 */

export interface RegexMatch {
  index: number
  text: string
  groups: Array<string | undefined>
  /** 命名分组（具名捕获组） */
  namedGroups: Record<string, string | undefined>
}

export interface RegexTestResult {
  ok: boolean
  matches: RegexMatch[]
  error?: string
  /** 截断标记（达到上限） */
  truncated: boolean
}

const MAX_MATCHES = 500
const MAX_INPUT_CHARS = 200_000

/** 清洗标志集（只保留合法标志字符，去重） */
function sanitizeFlags(flags: string): string {
  return Array.from(new Set(flags.replace(/[^gimsuy]/g, ''))).join('')
}

function buildPattern(pattern: string, flags: string): RegExp | null {
  if (pattern.length === 0) return null
  try {
    return new RegExp(pattern, flags)
  } catch {
    return null
  }
}

function toMatch(match: RegExpMatchArray): RegexMatch {
  return {
    index: match.index ?? 0,
    text: match[0],
    groups: match.slice(1),
    namedGroups: { ...match.groups },
  }
}

export function testRegex(source: string, pattern: string, flags: string): RegexTestResult {
  if (pattern.length === 0) {
    return { ok: false, matches: [], error: 'empty pattern', truncated: false }
  }
  const safeFlags = sanitizeFlags(flags)
  const regex = buildPattern(pattern, safeFlags)
  if (regex === null) {
    return {
      ok: false,
      matches: [],
      error: `invalid pattern or flags (/${pattern}/${safeFlags})`,
      truncated: false,
    }
  }
  const boundedSource = source.length > MAX_INPUT_CHARS ? source.slice(0, MAX_INPUT_CHARS) : source

  // 全局模式：matchAll 迭代（要求 g 标志；无 g 时单匹配路径）
  if (safeFlags.includes('g')) {
    const matches: RegexMatch[] = []
    try {
      for (const match of boundedSource.matchAll(regex)) {
        matches.push(toMatch(match))
        if (matches.length >= MAX_MATCHES) return { ok: true, matches, truncated: true }
      }
    } catch (err) {
      return {
        ok: false,
        matches: [],
        error: err instanceof Error ? err.message : 'match failed',
        truncated: false,
      }
    }
    return { ok: true, matches, truncated: false }
  }

  // 非全局：单次匹配
  const single = boundedSource.match(new RegExp(pattern, safeFlags))
  return {
    ok: true,
    matches: single === null ? [] : [toMatch(single as RegExpMatchArray)],
    truncated: false,
  }
}

/** 匹配文本 → 高亮片段切分（供渲染层使用；纯文本切分，无 HTML 构造） */
export function highlightSegments(
  source: string,
  matches: RegexMatch[],
): Array<{ text: string; hit: boolean }> {
  if (matches.length === 0) return [{ text: source, hit: false }]
  const segments: Array<{ text: string; hit: boolean }> = []
  let cursor = 0
  for (const match of matches) {
    if (match.index > cursor) segments.push({ text: source.slice(cursor, match.index), hit: false })
    segments.push({ text: match.text, hit: true })
    cursor = match.index + match.text.length
    if (segments.length > 2000) break // 渲染保护
  }
  if (cursor < source.length) segments.push({ text: source.slice(cursor), hit: false })
  return segments
}
