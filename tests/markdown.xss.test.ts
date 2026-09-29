import { describe, expect, it } from 'vitest'

import { renderMarkdown } from '../src/tools/markdown/markdown.core'

/**
 * MARKDOWN XSS 专项审计（B7 独立安全门——§11 N-3 误报裁定不证明渲染安全）。
 * 十项攻击面逐项回归；防线 = escapeHtml 全量转义 + 白名单标签 + safeUrl 过滤
 * （CSP 仅为纵深防御，不作为主要净化器）。
 */

describe('Markdown XSS 专项审计（十项攻击面）', () => {
  it('1. 原始 HTML 注入：被转义为文本呈现，不产生活标签', () => {
    const html = renderMarkdown('<div onclick="evil()">text</div>')
    expect(html).not.toMatch(/<div/)
    expect(html).toContain('&lt;div')
    // onclick= 仅作为转义文本出现（&quot; 包裹），不构成活属性
    expect(html).not.toMatch(/<[a-z][^>]*\sonclick/i)
  })

  it('2. <script> 注入：转义为文本，无脚本标签存活', () => {
    const html = renderMarkdown('<script>alert(1)</script>')
    expect(html).not.toMatch(/<script/i)
    expect(html).toContain('&lt;script')
  })

  it('3. 事件处理器属性（onerror/onload）：随原始 HTML 转义，不可执行', () => {
    const html = renderMarkdown('<img src=x onerror=alert(1)>')
    expect(html).not.toMatch(/<img/i)
    expect(html).not.toMatch(/<[a-z][^>]*\sonerror/i) // 无活属性（文本中出现无害）
  })

  it('4. javascript: URL：链接 [text](javascript:…) 被拒绝为 #', () => {
    const html = renderMarkdown('[click](javascript:alert(1))')
    expect(html).not.toMatch(/href="[^"]*javascript:/i)
    expect(html).toContain('href="#"')
  })

  it('4b. 大小写/空白混淆的 javascript: URL：任何输出形态均无 javascript: href', () => {
    // 大小写混淆：捕获为 URL → safeUrl 拒绝
    expect(renderMarkdown('[a](JaVaScRiPt:alert(1))')).not.toMatch(/href="[^"]*javascript:/i)
    // 空白混淆：URL 模式不匹配（[^)\s] 排除空白）→ 整体按原样文本呈现（无 <a> 生成）
    const tab = renderMarkdown('[a](java\tscript:alert(1))')
    expect(tab).not.toMatch(/href="[^"]*javascript:/i)
    expect(tab).not.toMatch(/<a\s/i)
    // 前导空白：safeUrl trim 后仍拒绝
    expect(renderMarkdown('[a]( javascript:alert(1))')).not.toMatch(/href="[^"]*javascript:/i)
  })

  it('5. data: URL：被拒绝（防 data:text/html 执行）', () => {
    const html = renderMarkdown('[x](data:text/html,<script>alert(1)</script>)')
    expect(html).not.toMatch(/data:text\/html/i)
    expect(html).toContain('href="#"')
  })

  it('6. href 属性逃逸（URL 含引号/尖括号）：属性值经转义或整体不渲染为链接', () => {
    const html = renderMarkdown('[x](https://ok.com/" onmouseover="alert(1))')
    // URL 含空白 → 链接语法不匹配 → 整行按转义文本呈现（无 <a> 生成，更安全）；
    // 无论是否生成链接，onmouseover 都不构成活属性
    expect(html).not.toMatch(/<a[^>]*onmouseover/i)
    expect(html).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/i)
    // 附加：URL 不含空格的纯引号逃逸尝试（href 值转义为 &quot;）
    const html2 = renderMarkdown('[y](https://ok.com/?q=">')
    if (html2.includes('href=')) {
      const hrefMatch = html2.match(/href="([^"]*)"/)
      expect(hrefMatch![1]!).not.toContain('"')
    }
  })

  it('7. 图片/资源 URL：img 标签不被渲染（白名单无 img，原始写法转义为文本）', () => {
    const html = renderMarkdown('![logo](https://evil.com/x.png)')
    expect(html).not.toMatch(/<img/i)
    expect(html).not.toMatch(/<source/i)
    // 图片语法原文以段落呈现（感叹号前缀保留）
    expect(html).toContain('logo')
  })

  it('8. HTML 实体绕过（&amp;lt;script&amp;gt; 双重转义）：不产生可执行标签', () => {
    const html = renderMarkdown('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).not.toMatch(/<script/i)
    // 实体被再转义呈现为字面文本
    expect(html).toContain('script')
  })

  it('9. 嵌套 Markdown 边缘（代码块内含 HTML/链接语法）：代码块内容原样转义', () => {
    const md = '```\n<script>alert(1)</script>\n[a](javascript:alert(1))\n```'
    const html = renderMarkdown(md)
    expect(html).toContain('<pre')
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toMatch(/<script>alert/i)
    // 代码块内的链接语法不渲染为 <a>
    expect(html).not.toMatch(/<a[^>]*javascript:/i)
  })

  it('9b. 行内代码内的 HTML：占位机制保证不解析', () => {
    const html = renderMarkdown('use `<b>bold</b>` here')
    expect(html).toContain('<code class="md__code">&lt;b&gt;')
  })

  it('10. v-html sink 行为：渲染输出无活 script 标签 / 活事件属性 / javascript: href', () => {
    const payloads = [
      '<script>alert(1)</script>',
      '![x](javascript:alert(1))',
      '[a](javascript:alert(1))',
      '<img src=x onerror=alert(1)>',
      '<iframe src="javascript:alert(1)"></iframe>',
      '<svg onload=alert(1)>',
      '"><script>alert(1)</script>',
      "'; alert(1); '",
      '<a href="javascript:alert(1)">x</a>',
      '```\n<script>alert(1)</script>\n```',
    ]
    for (const payload of payloads) {
      const html = renderMarkdown(payload)
      // sink 级断言：输出不含活的 script/iframe/svg 标签、活 on* 事件属性（位于标签内）、javascript: href
      expect(html, `payload: ${payload}`).not.toMatch(/<script/i)
      expect(html, `payload: ${payload}`).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/i)
      expect(html, `payload: ${payload}`).not.toMatch(/href="[^"]*javascript:/i)
      expect(html, `payload: ${payload}`).not.toMatch(/<iframe/i)
      expect(html, `payload: ${payload}`).not.toMatch(/<svg/i)
    }
  })
})

describe('Markdown 正常渲染', () => {
  it('标题/粗体/斜体/行内代码/链接/列表/引用/代码块/分隔线', () => {
    const html = renderMarkdown(
      [
        '# Title',
        'plain **bold** *italic* `code`',
        '- item a',
        '- item b',
        '1. first',
        '2. second',
        '> quoted',
        '---',
        '[link](https://example.com)',
        '```js',
        'const x = 1',
        '```',
      ].join('\n'),
    )
    expect(html).toContain('<h1')
    expect(html).toContain('<strong>')
    expect(html).toContain('<em>')
    expect(html).toContain('<code class="md__code">')
    expect(html).toContain('<ul')
    expect(html).toContain('<ol')
    expect(html).toContain('<blockquote')
    expect(html).toContain('<hr')
    expect(html).toContain('href="https://example.com"')
    expect(html).toContain('<pre')
  })

  it('合法 http/https/相对链接正常通过', () => {
    expect(renderMarkdown('[a](https://ok.com)')).toContain('https://ok.com')
    expect(renderMarkdown('[b](http://ok.com)')).toContain('http://ok.com')
    expect(renderMarkdown('[c](/relative/path)')).toContain('/relative/path')
    expect(renderMarkdown('[d](#anchor)')).toContain('#anchor')
  })

  it('空输入 → 空输出', () => {
    expect(renderMarkdown('')).toBe('')
  })
})
