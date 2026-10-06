import { describe, expect, it } from 'vitest'

import { TOOL_REGISTRY } from '../src/registry/tools'
import { buildToolsManifest } from '../src/seo/manifest'

describe('tools-manifest 构建（W1.1/C13）', () => {
  it('count 与 registry 长度一致（防加工具后漂移）', () => {
    const manifest = buildToolsManifest(TOOL_REGISTRY, '0.13.0', '2026-10-06')
    expect(manifest.count).toBe(TOOL_REGISTRY.length)
    expect(manifest.tools).toHaveLength(TOOL_REGISTRY.length)
  })

  it('逐工具字段齐全（slug/双语名/category）且 slug 全覆盖', () => {
    const manifest = buildToolsManifest(TOOL_REGISTRY, '0.13.0', '2026-10-06')
    const slugs = manifest.tools.map((tool) => tool.slug)
    for (const tool of TOOL_REGISTRY) {
      const entry = manifest.tools.find((item) => item.slug === tool.slug)
      expect(entry, `缺少 ${tool.slug}`).toBeDefined()
      expect(entry?.nameZh).toBe(tool.nameZh)
      expect(entry?.nameEn).toBe(tool.nameEn)
      expect(entry?.category).toBe(tool.category)
    }
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('version/buildTime 原样携带；JSON 可序列化且往返稳定（api 侧拉取契约）', () => {
    const manifest = buildToolsManifest(TOOL_REGISTRY, '9.9.9', '2026-01-31')
    expect(manifest.version).toBe('9.9.9')
    expect(manifest.buildTime).toBe('2026-01-31')
    const round = JSON.parse(JSON.stringify(manifest))
    expect(round).toEqual(manifest)
  })

  it('纯函数：同输入恒同输出', () => {
    const a = buildToolsManifest(TOOL_REGISTRY, '1.0.0', '2026-10-06')
    const b = buildToolsManifest(TOOL_REGISTRY, '1.0.0', '2026-10-06')
    expect(a).toEqual(b)
  })
})
