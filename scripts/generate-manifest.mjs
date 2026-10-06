/**
 * Post-build tools-manifest 生成（W1.1 Phase 1 / C13）。
 * 数据源 = src/registry/tools.ts（node ≥22.18 原生 TS type-stripping，
 * 零新增依赖）；version 取本仓 package.json；产物写入 dist/tools-manifest.json。
 * api 侧 Admin Tools 运营面经固定 URL 拉取本清单（见 api manifest service）。
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { TOOL_REGISTRY } from '../src/registry/tools.ts'
import { buildToolsManifest } from '../src/seo/manifest.ts'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const distDir = path.join(root, 'dist')

const pkg = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'))
const buildTime = new Date().toISOString().slice(0, 10)
const manifest = buildToolsManifest(TOOL_REGISTRY, pkg.version, buildTime)

try {
  await writeFile(
    path.join(distDir, 'tools-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  )
} catch (error) {
  console.error('✗ 写入失败——dist/ 不存在，请先执行 npm run build（vite build）')
  throw error
}
console.log(
  `✓ tools-manifest.json (v${manifest.version}, ${manifest.count} tools, built ${manifest.buildTime})`,
)
