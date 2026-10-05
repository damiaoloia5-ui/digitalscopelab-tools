import { describe, expect, it } from 'vitest'

import { TOOL_REGISTRY } from '../src/registry/tools'
import { SITE_URL, buildSitemapXml, sitemapPaths } from '../src/seo/sitemap'

describe('sitemap 构建（W1-C1）', () => {
  const slugs = TOOL_REGISTRY.map((tool) => tool.slug)

  it('URL 数量 = 工具数 + 1（首页）', () => {
    expect(sitemapPaths(slugs)).toHaveLength(TOOL_REGISTRY.length + 1)
  })

  it('每个 registry slug 都有对应 /tools/<slug> URL', () => {
    const xml = buildSitemapXml(sitemapPaths(slugs))
    for (const slug of slugs) {
      expect(xml).toContain(`<loc>${SITE_URL}/tools/${slug}</loc>`)
    }
  })

  it('根路径 loc 以 / 结尾规范形式输出', () => {
    const xml = buildSitemapXml(sitemapPaths(slugs))
    expect(xml).toContain(`<loc>${SITE_URL}/</loc>`)
  })

  it('XML 结构：urlset 声明 + 无 DOCTYPE/ENTITY + 闭合完整', () => {
    const xml = buildSitemapXml(sitemapPaths(slugs))
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect(xml).not.toContain('<!DOCTYPE')
    expect(xml).not.toContain('<!ENTITY')
    expect(xml.trim().endsWith('</urlset>')).toBe(true)
  })

  it('URL 计数 = registry 派生计数（防工具增删后 sitemap 漂移）', () => {
    const xml = buildSitemapXml(sitemapPaths(slugs))
    const count = (xml.match(/<loc>/g) ?? []).length
    expect(count).toBe(TOOL_REGISTRY.length + 1)
  })

  it('特殊字符 XML 转义', () => {
    const xml = buildSitemapXml(['/a&b<c>"d"'], 'https://x.test')
    expect(xml).toContain('https://x.test/a&amp;b&lt;c&gt;&quot;d&quot;')
  })

  it('lastmod 缺省省略，提供则逐条输出', () => {
    expect(buildSitemapXml(['/a'])).not.toContain('<lastmod>')
    expect(buildSitemapXml(['/a'], SITE_URL, '2026-10-05')).toContain(
      '<lastmod>2026-10-05</lastmod>',
    )
  })

  it('纯函数：同输入同输出', () => {
    const a = buildSitemapXml(sitemapPaths(slugs), SITE_URL, '2026-10-05')
    const b = buildSitemapXml(sitemapPaths(slugs), SITE_URL, '2026-10-05')
    expect(a).toBe(b)
  })
})
