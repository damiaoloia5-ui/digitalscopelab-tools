/**
 * markdown 工具核心：安全渲染（自写极简解析器）。
 *
 * 安全边界（XSS 专项审计的防线——CSP 仅为纵深防御，非主要净化器）：
 * - 不执行任何脚本：所有实体先经 escapeHtml 全量转义，再注入白名单标签结构；
 * - 只支持：标题/粗体/斜体/行内代码/代码块/链接/列表/引用/分隔线/段落；
 * - 明确不支持：原始 HTML（转义呈现）、img/script/iframe/event-handler；
 * - 链接 URL 仅允许 http(s)/#/相对（javascript:/data: 被拒绝为 '#'）。
 */

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** 链接 URL 白名单：仅 http(s)/#/相对；javascript:/vbscript:/data: 一律拒绝为 '#' */
function safeUrl(url: string): string {
  const trimmed = url.trim().toLowerCase()
  if (trimmed.startsWith('javascript:') || trimmed.startsWith('vbscript:')) return '#'
  if (trimmed.startsWith('data:')) return '#'
  if (/^(https?:\/\/|#|\/|\.\.?\/)/.test(url.trim())) return url.trim()
  return '#'
}

/** 行内格式化：先全量转义，再 `code` → 链接 → **bold** → *italic*（占位还原保序） */
function renderInline(text: string): string {
  let out = escapeHtml(text)

  // 1) 行内代码优先占位（内部不再解析其它格式）
  const codeSlots: string[] = []
  out = out.replace(/`([^`]+)`/g, (_match: string, code: string): string => {
    const token = `\u0000C${codeSlots.length}\u0000`
    codeSlots.push(`<code class="md__code">${code}</code>`)
    return token
  })

  // 2) 链接 [text](url)：url 白名单过滤 + href 属性值转义（防属性逃逸）
  out = out.replace(
    /\[([^\]]+)\]\(([^)\s]+)\)/g,
    (_match: string, label: string, url: string): string => {
      const href = escapeHtml(safeUrl(url))
      return `<a class="md__link" href="${href}" rel="noopener noreferrer">${label}</a>`
    },
  )

  // 3) 粗体 / 斜体
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')

  // 4) 还原代码占位
  for (let i = 0; i < codeSlots.length; i += 1) {
    out = out.replace(`\u0000C${i}\u0000`, codeSlots[i]!)
  }
  return out
}

const HEADING_RE = /^(#{1,4})\s+(.*)$/
const HR_RE = /^(-{3,}|\*{3,})$/
const UL_ITEM_RE = /^[-*]\s+(.*)$/
const OL_ITEM_RE = /^\d+\.\s+(.*)$/

/** Markdown → 安全 HTML 片段（浏览器本地，零依赖，无脚本执行面） */
export function renderMarkdown(source: string): string {
  const lines = source.replaceAll('\r\n', '\n').split('\n')
  const html: string[] = []
  let inCodeBlock = false
  let listType: 'ul' | 'ol' | null = null
  let inQuote = false

  function closeList(): void {
    if (listType !== null) {
      html.push(`</${listType}>`)
      listType = null
    }
  }
  function closeQuote(): void {
    if (inQuote) {
      html.push('</blockquote>')
      inQuote = false
    }
  }

  for (const line of lines) {
    if (line.startsWith('```')) {
      closeList()
      closeQuote()
      if (inCodeBlock) {
        html.push('</code></pre>')
        inCodeBlock = false
      } else {
        html.push('<pre class="md__pre"><code>')
        inCodeBlock = true
      }
      continue
    }
    if (inCodeBlock) {
      html.push(escapeHtml(line) + '\n')
      continue
    }
    if (line.trim().length === 0) {
      closeList()
      closeQuote()
      continue
    }
    if (line.startsWith('> ')) {
      closeList()
      if (!inQuote) {
        html.push('<blockquote class="md__quote">')
        inQuote = true
      }
      html.push(`<p>${renderInline(line.slice(2))}</p>`)
      continue
    }
    closeQuote()

    const heading = line.match(HEADING_RE)
    if (heading !== null) {
      closeList()
      const level = heading[1]!.length
      html.push(`<h${level} class="md__h${level}">${renderInline(heading[2]!)}</h${level}>`)
      continue
    }
    if (HR_RE.test(line.trim())) {
      closeList()
      html.push('<hr class="md__hr" />')
      continue
    }
    const ulItem = line.match(UL_ITEM_RE)
    if (ulItem !== null) {
      if (listType !== 'ul') {
        closeList()
        html.push('<ul class="md__ul">')
        listType = 'ul'
      }
      html.push(`<li>${renderInline(ulItem[1]!)}</li>`)
      continue
    }
    const olItem = line.match(OL_ITEM_RE)
    if (olItem !== null) {
      if (listType !== 'ol') {
        closeList()
        html.push('<ol class="md__ol">')
        listType = 'ol'
      }
      html.push(`<li>${renderInline(olItem[1]!)}</li>`)
      continue
    }
    closeList()
    html.push(`<p class="md__p">${renderInline(line)}</p>`)
  }

  closeList()
  closeQuote()
  if (inCodeBlock) html.push('</code></pre>')
  return html.join('\n')
}
