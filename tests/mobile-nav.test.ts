import { describe, expect, it } from 'vitest'

import { TOOL_REGISTRY } from '../src/registry/tools'
import { mobileNavGroups } from '../src/registry/mobile-nav'

describe('mobileNavGroups（§19 抽屉数据派生）', () => {
  it('groups all 8 tools by category with localized labels when query is empty', () => {
    const groups = mobileNavGroups('', 'zh')
    const total = groups.reduce((sum, group) => sum + group.tools.length, 0)
    expect(total).toBe(TOOL_REGISTRY.length)
    expect(groups.length).toBeGreaterThan(1)
    for (const group of groups) {
      expect(group.label.length).toBeGreaterThan(0)
    }
  })

  it('filters by search query across zh/en keywords', () => {
    const groups = mobileNavGroups('jwt', 'en')
    const ids = groups.flatMap((group) => group.tools.map((tool) => tool.id))
    expect(ids).toContain('jwt')
    expect(ids).not.toContain('json')
  })

  it('returns empty groups for no match', () => {
    expect(mobileNavGroups('不存在的工具xyz', 'zh')).toEqual([])
  })

  it('en labels differ from zh labels', () => {
    const zh = mobileNavGroups('', 'zh').map((group) => group.label)
    const en = mobileNavGroups('', 'en').map((group) => group.label)
    expect(zh).not.toEqual(en)
  })
})
