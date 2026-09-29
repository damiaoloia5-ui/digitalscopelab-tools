/**
 * §19 移动导航数据派生：抽屉内的搜索 + 分类分组工具列表。
 * 纯函数（可测）；数据全部来自 TOOL_REGISTRY——无第二份清单。
 */
import {
  CATEGORY_LABELS_EN,
  CATEGORY_LABELS_ZH,
  TOOL_REGISTRY,
  searchTools,
  toolsByCategory,
} from './tools'

export interface MobileNavGroup {
  key: string
  label: string
  tools: typeof TOOL_REGISTRY
}

export function mobileNavGroups(query: string, locale: 'zh' | 'en'): MobileNavGroup[] {
  const filtered = query.trim().length > 0 ? searchTools(query) : TOOL_REGISTRY
  const groups: MobileNavGroup[] = []
  for (const [category, tools] of toolsByCategory()) {
    const matched = tools.filter((tool) => filtered.includes(tool))
    if (matched.length > 0) {
      groups.push({
        key: category,
        label: locale === 'zh' ? CATEGORY_LABELS_ZH[category] : CATEGORY_LABELS_EN[category],
        tools: matched,
      })
    }
  }
  return groups
}
