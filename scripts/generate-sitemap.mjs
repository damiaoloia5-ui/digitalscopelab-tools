/**
 * Post-build sitemap 生成（W1-C1，对齐 main/open 仓「build 后置生成」先例）。
 * 数据源 = src/registry/tools.ts 与 src/seo/sitemap.ts（node ≥22.18 原生
 * TS type-stripping 直接 import，零新增依赖）；产物写入 dist/sitemap.xml，
 * dist 缺失（未 build）时显式失败。
 */
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { TOOL_REGISTRY } from '../src/registry/tools.ts'
import { SITE_URL, buildSitemapXml, sitemapPaths } from '../src/seo/sitemap.ts'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const distDir = path.join(root, 'dist')

const lastmod = new Date().toISOString().slice(0, 10)
const xml = buildSitemapXml(sitemapPaths(TOOL_REGISTRY.map((tool) => tool.slug)), SITE_URL, lastmod)

try {
  await writeFile(path.join(distDir, 'sitemap.xml'), xml)
} catch (error) {
  console.error('✗ 写入失败——dist/ 不存在，请先执行 npm run build（vite build）')
  throw error
}
console.log(`✓ sitemap.xml (${TOOL_REGISTRY.length + 1} urls: / + ${TOOL_REGISTRY.length} 工具页)`)
