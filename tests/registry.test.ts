import { describe, expect, it } from 'vitest'

import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { searchTools, TOOL_REGISTRY, toolBySlug, toolsByCategory } from '../src/registry/tools'

/**
 * TOOLS-REGISTRY 单源契约（P-T2）：索引/路由/SEO 全派生，无第二清单。
 */

describe('registry 单源', () => {
  it('11 个工具全部注册（D8 精确集 + V2 三件）', () => {
    expect(TOOL_REGISTRY).toHaveLength(11)
    expect(TOOL_REGISTRY.map((t) => t.id)).toEqual([
      'json',
      'jwt',
      'base64',
      'uuid',
      'regex',
      'markdown',
      'timestamp',
      'cron',
      'yaml',
      'url',
      'hash',
    ])
  })

  it('slug 唯一（路由无冲突）', () => {
    const slugs = TOOL_REGISTRY.map((t) => t.slug)
    expect(new Set(slugs).size).toBe(11)
  })

  it('每个工具：双语名称/描述/SEO 标题/隐私注记/关键词齐全', () => {
    for (const tool of TOOL_REGISTRY) {
      expect(tool.nameZh.length).toBeGreaterThan(0)
      expect(tool.nameEn.length).toBeGreaterThan(0)
      expect(tool.descZh.length).toBeGreaterThan(4)
      expect(tool.descEn.length).toBeGreaterThan(4)
      expect(tool.seoTitleZh).toContain('DigitalScope Tools')
      expect(tool.seoTitleEn).toContain('DigitalScope Tools')
      expect(tool.privacyNoteZh.length).toBeGreaterThan(4)
      expect(tool.privacyNoteEn.length).toBeGreaterThan(4)
      expect(tool.keywords.length).toBeGreaterThanOrEqual(3)
    }
  })

  it('JWT：隐私注记显式声明不验签', () => {
    const jwt = toolBySlug('jwt')!
    expect(jwt.privacyNoteZh).toContain('不校验签名')
    expect(jwt.privacyNoteEn).toContain('NOT verify')
    expect(jwt.seoTitleZh).toContain('不验签')
  })

  it('搜索：关键词/别名命中（json prettify ≈ format）', () => {
    expect(searchTools('prettify').map((t) => t.id)).toContain('json')
    expect(searchTools('令牌').map((t) => t.id)).toContain('jwt')
    expect(searchTools('时间戳').map((t) => t.id)).toContain('timestamp')
    expect(searchTools('cron').map((t) => t.id)).toContain('cron')
    expect(searchTools('yaml').map((t) => t.id)).toContain('yaml')
    expect(searchTools('散列').map((t) => t.id)).toContain('hash')
  })

  it('搜索：空查询返回全部', () => {
    expect(searchTools('')).toHaveLength(11)
  })

  it('分类分组：5 类全覆盖', () => {
    const groups = toolsByCategory()
    expect(groups.size).toBe(5)
    let total = 0
    for (const tools of groups.values()) total += tools.length
    expect(total).toBe(11)
  })

  it('相关工具引用有效（无死链 id）', () => {
    const ids = new Set(TOOL_REGISTRY.map((t) => t.id))
    for (const tool of TOOL_REGISTRY) {
      for (const related of tool.related) {
        expect(ids.has(related), `${tool.id} → ${related}`).toBe(true)
      }
    }
  })

  it('路由文件由 registry 派生（router import registry，无手写第二清单）', () => {
    const routerSource = readFileSync(resolve(__dirname, '../src/router/index.ts'), 'utf8')
    expect(routerSource).toContain('TOOL_REGISTRY')
    expect(routerSource).not.toMatch(/slug:\s*'(json|jwt|base64)'/) // 无手写 slug 列表
  })

  it('隐私承诺全工具一致（本地处理 + 不上传）', () => {
    for (const tool of TOOL_REGISTRY) {
      expect(tool.privacyNoteZh).toContain('浏览器本地')
      expect(tool.privacyNoteEn).toContain('browser')
    }
  })
})
