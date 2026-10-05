/**
 * TOOLS-SEO：sitemap 构建纯函数（W1-C1）。
 * URL 清单与路由同源——/ + /tools/<slug>（registry 单一事实源派生，禁止手写第二份）。
 * 供 scripts/generate-sitemap.mjs（构建期）与 tests/sitemap.test.ts（单测）共同消费。
 */

export const SITE_URL = 'https://tools.digitalscopelab.com'

/** registry slugs → sitemap 路径清单（根路径 '/' + 每工具 '/tools/<slug>'） */
export function sitemapPaths(slugs: readonly string[]): string[] {
  return ['/', ...slugs.map((slug) => `/tools/${slug}`)]
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll("'", '&apos;')
    .replaceAll('"', '&quot;')
}

/**
 * 生成 sitemap XML（无 DOCTYPE / ENTITY——仅静态 URL 列表拼接，不解析外部输入）。
 * lastmod 缺省时省略该字段；同输入恒同输出（纯函数）。
 */
export function buildSitemapXml(
  paths: readonly string[],
  siteUrl: string = SITE_URL,
  lastmod?: string,
): string {
  const entries = paths
    .map((path) => {
      const loc = escapeXml(`${siteUrl}${path}`)
      const mod = lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : ''
      return `  <url>\n    <loc>${loc}</loc>${mod}\n  </url>`
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`
}
