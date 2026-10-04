/**
 * yaml 工具核心：常用 YAML 子集 ↔ JSON 双向转换。纯函数、零依赖。
 *
 * 支持子集（诚实披露，非完整 YAML 1.2 实现）：
 * - 块映射 / 块序列（任意嵌套，含 `- key: value` 行内续写）
 * - 流式集合 [a, b] / {k: v}
 * - 单/双引号标量（双引号支持 \n \t \" \\ \uXXXX 转义）
 * - 多行块标量 | 与 >（含 - / + 修剪符）
 * - 注释（# 整行与行尾）、~ / null、true / false、十进制 int / float 类型推断
 * 不支持：多文档 ---、锚点 &/*、标签 !!、合并键 <<、YAML 1.1 八进制/十六进制
 */

export interface YamlResult {
  ok: boolean
  output: string
  error?: string
}

export class YamlParseError extends Error {
  constructor(
    message: string,
    readonly line: number,
  ) {
    super(`${message}（第 ${line} 行）`)
    this.name = 'YamlParseError'
  }
}

interface LogicalLine {
  indent: number
  content: string
  lineNo: number
}

/** 去行尾注释：# 须位于行首或空白之后，且不在引号内 */
function stripComment(raw: string): string {
  let inSingle = false
  let inDouble = false
  for (let i = 0; i < raw.length; i += 1) {
    const char = raw[i]!
    if (char === "'" && !inDouble) inSingle = !inSingle
    else if (char === '"' && !inSingle) inDouble = !inDouble
    else if (
      char === '#' &&
      !inSingle &&
      !inDouble &&
      (i === 0 || raw[i - 1] === ' ' || raw[i - 1] === '\t')
    ) {
      return raw.slice(0, i).trimEnd()
    }
  }
  return raw.trimEnd()
}

function toLogicalLines(text: string): LogicalLine[] {
  const lines: LogicalLine[] = []
  const rawLines = text.split(/\r?\n/)
  for (let index = 0; index < rawLines.length; index += 1) {
    const raw = rawLines[index]!
    const leading = raw.length - raw.trimStart().length
    if (raw.slice(0, leading).includes('\t')) {
      throw new YamlParseError('缩进不允许使用 Tab（请用空格）', index + 1)
    }
    const stripped = stripComment(raw)
    if (stripped.trim().length === 0) continue
    const indent = stripped.length - stripped.trimStart().length
    const content = stripped.slice(indent).trimEnd()
    if (content === '---' || content === '...') {
      throw new YamlParseError('不支持多文档分隔符（---/...）', index + 1)
    }
    lines.push({ indent, content, lineNo: index + 1 })
  }
  return lines
}

/* ---------------- 流式集合与标量（字符级） ---------------- */

/** 解析从 start 开始的流式集合/引号/纯标量，返回值与结束位置 */
function parseFlowValue(
  source: string,
  start: number,
  lineNo: number,
): { value: unknown; end: number } {
  let i = skipSpaces(source, start)
  const char = source[i]
  if (char === '[' || char === '{') {
    const isSeq = char === '['
    const close = isSeq ? ']' : '}'
    i += 1
    const items: unknown[] = []
    const map: Record<string, unknown> = {}
    let expectValue = true
    for (;;) {
      i = skipSpaces(source, i)
      if (i >= source.length) throw new YamlParseError(`流式集合缺少闭合 ${close}`, lineNo)
      if (source[i] === close) {
        i += 1
        break
      }
      if (!expectValue) {
        if (source[i] !== ',') throw new YamlParseError(`流式集合期待 , 或 ${close}`, lineNo)
        i = skipSpaces(source, i + 1)
        expectValue = true
        continue
      }
      const parsed = parseFlowValue(source, i, lineNo)
      if (isSeq) {
        items.push(parsed.value)
      } else {
        const afterKey = skipSpaces(source, parsed.end)
        if (source[afterKey] !== ':') throw new YamlParseError('流式映射项缺少 :', lineNo)
        const valueParsed = parseFlowValue(source, afterKey + 1, lineNo)
        map[String(parsed.value)] = valueParsed.value
        i = valueParsed.end
        expectValue = false
        continue
      }
      i = parsed.end
      expectValue = false
    }
    return { value: isSeq ? items : map, end: i }
  }
  if (char === '"' || char === "'") {
    return parseQuoted(source, i, lineNo)
  }
  // 纯标量：到 , ] } : 或行尾为止
  let end = i
  while (
    end < source.length &&
    source[end] !== ',' &&
    source[end] !== ']' &&
    source[end] !== '}' &&
    source[end] !== ':'
  ) {
    end += 1
  }
  const text = source.slice(i, end).trim()
  return { value: inferScalar(text), end }
}

function parseQuoted(
  source: string,
  start: number,
  lineNo: number,
): { value: string; end: number } {
  const quote = source[start]!
  let i = start + 1
  let out = ''
  while (i < source.length) {
    const char = source[i]!
    if (quote === '"' && char === '\\') {
      const next = source[i + 1]
      if (next === undefined) throw new YamlParseError('双引号标量转义不完整', lineNo)
      if (next === 'u') {
        const hex = source.slice(i + 2, i + 6)
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
          throw new YamlParseError('\\u 转义须为 4 位十六进制', lineNo)
        }
        out += String.fromCharCode(Number.parseInt(hex, 16))
        i += 6
        continue
      }
      const escapeMap: Record<string, string> = {
        n: '\n',
        t: '\t',
        r: '\r',
        '"': '"',
        '\\': '\\',
        0: '\0',
      }
      const mapped = escapeMap[next]
      if (mapped === undefined) throw new YamlParseError(`不支持的转义 \\${next}`, lineNo)
      out += mapped
      i += 2
      continue
    }
    if (char === quote) {
      if (quote === "'" && source[i + 1] === "'") {
        out += "'"
        i += 2
        continue
      }
      return { value: out, end: i + 1 }
    }
    out += char
    i += 1
  }
  throw new YamlParseError('引号标量未闭合', lineNo)
}

function inferScalar(text: string): unknown {
  if (text.length === 0 || text === '~' || text === 'null' || text === 'Null' || text === 'NULL') {
    return null
  }
  if (text === 'true' || text === 'True' || text === 'TRUE') return true
  if (text === 'false' || text === 'False' || text === 'FALSE') return false
  if (/^[+-]?[0-9]+$/.test(text)) return Number.parseInt(text, 10)
  if (/^[+-]?(\d+\.\d*|\.\d+)([eE][+-]?\d+)?$/.test(text) || /^[+-]?\d+[eE][+-]?\d+$/.test(text)) {
    return Number.parseFloat(text)
  }
  return text
}

function skipSpaces(source: string, start: number): number {
  let i = start
  while (i < source.length && (source[i] === ' ' || source[i] === '\t')) i += 1
  return i
}

/** 行内值（映射 value 位置）：引号 / 流式 / 纯标量 */
function parseInlineValue(text: string, lineNo: number): unknown {
  const trimmed = text.trim()
  if (trimmed.length === 0) return null
  if (trimmed.startsWith('"') || trimmed.startsWith("'")) {
    const { value, end } = parseQuoted(trimmed, 0, lineNo)
    const rest = trimmed.slice(end).trim()
    if (rest.length > 0) throw new YamlParseError(`引号标量后有多余内容：「${rest}」`, lineNo)
    return value
  }
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    const { value, end } = parseFlowValue(trimmed, 0, lineNo)
    const rest = trimmed.slice(end).trim()
    if (rest.length > 0) throw new YamlParseError(`流式集合后有多余内容：「${rest}」`, lineNo)
    return value
  }
  return inferScalar(trimmed)
}

/* ---------------- 块级解析（行级，游标推进） ---------------- */

class LineCursor {
  constructor(private readonly lines: LogicalLine[]) {}

  peek(): LogicalLine | undefined {
    return this.lines[0]
  }

  /** 将当前行原地改写为更深层的一条逻辑行（用于 `- 值` 行内续写），不推进游标 */
  rewriteCurrentAsContent(): number {
    const current = this.lines[0]!
    const rest = current.content.slice(1).trimStart()
    const contentIndent = current.indent + 2
    this.lines[0] = { indent: contentIndent, content: rest, lineNo: current.lineNo }
    return contentIndent
  }

  dropCurrent(): void {
    this.lines.shift()
  }
}

function isSequenceItem(content: string): boolean {
  return content === '-' || content.startsWith('- ')
}

const KEY_SEPARATOR = /^([^:]+?):(\s|$)/

/** 在 mapping 行取 key: value 的分隔（引号外的第一个「冒号+空格/行尾」） */
function splitKey(content: string): { key: string; rest: string } | null {
  if (content.startsWith('"') || content.startsWith("'")) {
    try {
      const { value, end } = parseQuoted(content, 0, 0)
      const after = content.slice(end)
      if (!/^:(\s|$)/.test(after)) return null
      return { key: value, rest: after.slice(1).trim() }
    } catch {
      return null
    }
  }
  const match = content.match(KEY_SEPARATOR)
  if (match === null) return null
  return { key: match[1]!.trimEnd(), rest: content.slice(match[0].length).trim() }
}

function parseBlock(cursor: LineCursor, indent: number): unknown {
  const head = cursor.peek()
  if (head === undefined) return null
  if (isSequenceItem(head.content)) return parseSequence(cursor, indent)
  if (splitKey(head.content) !== null) return parseMapping(cursor, indent)
  // 单行标量（块根或序列内联项）
  const value = parseInlineValue(head.content, head.lineNo)
  cursor.dropCurrent()
  return value
}

function parseSequence(cursor: LineCursor, indent: number): unknown[] {
  const items: unknown[] = []
  for (;;) {
    const line = cursor.peek()
    if (line === undefined || line.indent !== indent || !isSequenceItem(line.content)) break
    const rest = line.content.slice(1).trim()
    if (rest.length === 0) {
      cursor.dropCurrent()
      const next = cursor.peek()
      if (next !== undefined && next.indent > indent) {
        items.push(parseBlock(cursor, next.indent))
      } else {
        items.push(null)
      }
      continue
    }
    const childIndent = cursor.rewriteCurrentAsContent()
    items.push(parseBlock(cursor, childIndent))
  }
  return items
}

function parseMapping(cursor: LineCursor, indent: number): Record<string, unknown> {
  const result: Record<string, unknown> = {}
  for (;;) {
    const line = cursor.peek()
    if (line === undefined || line.indent !== indent || isSequenceItem(line.content)) break
    const entry = splitKey(line.content)
    if (entry === null) {
      throw new YamlParseError(`无法解析的行：「${line.content}」（期待 key: value）`, line.lineNo)
    }
    if (entry.key in result) {
      throw new YamlParseError(`重复的键：「${entry.key}」`, line.lineNo)
    }
    const blockScalar = entry.rest.match(/^([|>])([+-]?)$/)
    if (blockScalar !== null) {
      cursor.dropCurrent()
      result[entry.key] = parseBlockScalar(cursor, indent, blockScalar[1]!, blockScalar[2]!)
      continue
    }
    if (entry.rest.length === 0) {
      cursor.dropCurrent()
      const next = cursor.peek()
      if (next !== undefined && next.indent > indent) {
        result[entry.key] = parseBlock(cursor, next.indent)
      } else if (next !== undefined && next.indent === indent && isSequenceItem(next.content)) {
        // 序列与父键同缩进（YAML 常见紧凑写法）
        result[entry.key] = parseSequence(cursor, indent)
      } else {
        result[entry.key] = null
      }
      continue
    }
    result[entry.key] = parseInlineValue(entry.rest, line.lineNo)
    cursor.dropCurrent()
  }
  return result
}

function parseBlockScalar(
  cursor: LineCursor,
  parentIndent: number,
  style: string,
  chomp: string,
): string {
  const raw: string[] = []
  let blockIndent = -1
  for (;;) {
    const line = cursor.peek()
    if (line === undefined || line.indent <= parentIndent) break
    if (blockIndent === -1) blockIndent = line.indent
    if (line.indent !== blockIndent) break
    raw.push(line.content)
    cursor.dropCurrent()
  }
  let text: string
  if (style === '|') {
    text = raw.join('\n')
  } else {
    text = raw.map((lineText) => lineText.trim()).join(' ')
  }
  if (chomp === '-') return text
  if (chomp === '+') return `${text}\n\n`
  return raw.length > 0 ? `${text}\n` : ''
}

/* ---------------- 对外入口 ---------------- */

export function yamlToJson(yaml: string): YamlResult {
  const trimmed = yaml.trim()
  if (trimmed.length === 0) return { ok: true, output: '' }
  try {
    const lines = toLogicalLines(yaml)
    if (lines.length === 0) return { ok: true, output: '' }
    const cursor = new LineCursor(lines)
    const value = parseBlock(cursor, lines[0]!.indent)
    const leftover = cursor.peek()
    if (leftover !== undefined) {
      throw new YamlParseError(
        `存在无法归属的内容：「${leftover.content}」（缩进层级不匹配）`,
        leftover.lineNo,
      )
    }
    return { ok: true, output: JSON.stringify(value, null, 2) }
  } catch (error) {
    if (error instanceof YamlParseError) return { ok: false, output: '', error: error.message }
    return {
      ok: false,
      output: '',
      error: error instanceof Error ? error.message : 'YAML 解析失败',
    }
  }
}

/* ---------------- JSON → YAML 序列化 ---------------- */

const PLAIN_SAFE = /^[A-Za-z0-9_][A-Za-z0-9_ ./@()^~<>=]*$/

function looksLikeSpecial(text: string): boolean {
  return (
    /^(true|false|null|yes|no|on|off|~)$/i.test(text) ||
    /^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(text)
  )
}

function yamlScalar(text: string): string {
  if (text.length === 0) return '""'
  const plainSafe =
    PLAIN_SAFE.test(text) &&
    !looksLikeSpecial(text) &&
    !text.includes(' #') &&
    !text.endsWith(' ') &&
    !text.startsWith('- ')
  if (plainSafe) return text
  const escaped = text
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
    .replaceAll('\n', '\\n')
    .replaceAll('\t', '\\t')
  return `"${escaped}"`
}

function jsonToYamlLines(value: unknown, indentLevel: number, lines: string[]): void {
  const indent = '  '.repeat(indentLevel)
  if (value === null || typeof value === 'boolean' || typeof value === 'number') {
    lines.push(indent + String(value))
    return
  }
  if (typeof value === 'string') {
    lines.push(indent + yamlScalar(value))
    return
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      lines.push(`${indent}[]`)
      return
    }
    for (const item of value) {
      if (item === null || typeof item !== 'object') {
        lines.push(`${indent}- ${inlineScalar(item)}`)
      } else {
        const nested: string[] = []
        jsonToYamlLines(item, indentLevel + 1, nested)
        // 首行去掉一级缩进，接到 "- " 之后
        lines.push(`${indent}- ${nested[0]!.trimStart()}`)
        lines.push(...nested.slice(1))
      }
    }
    return
  }
  const entries = Object.entries(value as Record<string, unknown>)
  if (entries.length === 0) {
    lines.push(`${indent}{}`)
    return
  }
  for (const [key, item] of entries) {
    if (item === null || typeof item !== 'object') {
      lines.push(`${indent}${yamlScalar(key)}: ${inlineScalar(item)}`)
    } else if (Array.isArray(item) && item.length > 0) {
      // 非空序列与父键同缩进（YAML 惯例，输出更紧凑）
      lines.push(`${indent}${yamlScalar(key)}:`)
      jsonToYamlLines(item, indentLevel, lines)
    } else {
      lines.push(`${indent}${yamlScalar(key)}:`)
      jsonToYamlLines(item, indentLevel + 1, lines)
    }
  }
}

function inlineScalar(value: unknown): string {
  if (value === null) return 'null'
  if (typeof value === 'boolean' || typeof value === 'number') return String(value)
  if (typeof value === 'string') return yamlScalar(value)
  return ''
}

export function jsonToYaml(json: string): YamlResult {
  const trimmed = json.trim()
  if (trimmed.length === 0) return { ok: true, output: '' }
  try {
    const value = JSON.parse(trimmed) as unknown
    const lines: string[] = []
    jsonToYamlLines(value, 0, lines)
    return { ok: true, output: lines.join('\n') }
  } catch (error) {
    return {
      ok: false,
      output: '',
      error: error instanceof Error ? `JSON 解析失败：${error.message}` : 'JSON 解析失败',
    }
  }
}
