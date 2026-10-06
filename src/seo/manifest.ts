/**
 * TOOLS-MANIFEST 构建纯函数（W1.1 Phase 1 / C13）。
 * 构建期产出 dist/tools-manifest.json——工具注册表（registry 单一事实源）
 * 的部署快照：版本、构建时间与逐工具元数据。生态侧（api/Admin 的 Tools
 * 运营面）经固定 URL 拉取本清单派生「工具数量/在册状态/更新日期」，
 * 杜绝多处硬编码漂移（Q3）。
 */

export interface ToolsManifestTool {
  slug: string
  nameZh: string
  nameEn: string
  category: string
}

export interface ToolsManifest {
  /** tools 仓 package.json version */
  version: string
  /** 构建时间（ISO 日期，YYYY-MM-DD） */
  buildTime: string
  /** 工具总数（= registry 长度） */
  count: number
  tools: ToolsManifestTool[]
}

export function buildToolsManifest(
  registry: ReadonlyArray<{
    slug: string
    nameZh: string
    nameEn: string
    category: string
  }>,
  version: string,
  buildTime: string,
): ToolsManifest {
  return {
    version,
    buildTime,
    count: registry.length,
    tools: registry.map((tool) => ({
      slug: tool.slug,
      nameZh: tool.nameZh,
      nameEn: tool.nameEn,
      category: tool.category,
    })),
  }
}
