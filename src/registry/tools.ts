/**
 * TOOLS-REGISTRY：工具注册表——单一数据源（P-T1/P-T2）。
 * 索引页卡片 / 搜索 / 导航 / 路由 / SEO 元数据 / 相关工具内链全部由本表派生，
 * 禁止手写第二份清单。
 */

export type ToolCategory = 'format' | 'encode' | 'generate' | 'test' | 'convert'

export interface ToolDefinition {
  id: string
  /** URL slug（/tools/<slug>） */
  slug: string
  /** zh 名称 */
  nameZh: string
  /** en 名称 */
  nameEn: string
  /** zh 一句话描述 */
  descZh: string
  /** en 一句话描述 */
  descEn: string
  category: ToolCategory
  /** 搜索关键词（含别名，zh/en 混合） */
  keywords: string[]
  /** 隐私说明（全工具一致，但按工具定制说明语境） */
  privacyNoteZh: string
  privacyNoteEn: string
  /** 相关工具 id（内链） */
  related: string[]
  /** SEO 独立标题模板 */
  seoTitleZh: string
  seoTitleEn: string
}

/** §18 精确隐私承诺：说「输入内容」，不说「整站零请求」（页面/静态资源分发与
 *  未来服务端聚合访问统计与「输入不上传」不冲突；运行时出站连接仍为 0——
 *  CSP connect-src 'none' 与 egress 测试继续证明 USER INPUT EGRESS = 0）。 */
const COMMON_PRIVACY_ZH =
  '你在工具中输入的内容仅在浏览器本地处理，不会上传至 DigitalScopeLab 服务器。'
const COMMON_PRIVACY_EN =
  'Your tool input is processed entirely in your browser and is never sent to DigitalScopeLab servers.'

export const TOOL_REGISTRY: ToolDefinition[] = [
  {
    id: 'json',
    slug: 'json',
    nameZh: 'JSON 格式化 / 校验',
    nameEn: 'JSON Formatter / Validator',
    descZh: '格式化、压缩、校验 JSON，错误定位到行列；支持键排序与大输入。',
    descEn:
      'Format, minify and validate JSON with line/column error positions; optional key sorting.',
    category: 'format',
    keywords: ['json', 'format', 'prettify', 'minify', 'validate', '格式化', '校验', '压缩'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['base64', 'yaml', 'timestamp'],
    seoTitleZh: 'JSON 格式化与校验 — DigitalScope Tools',
    seoTitleEn: 'JSON Formatter & Validator — DigitalScope Tools',
  },
  {
    id: 'jwt',
    slug: 'jwt',
    nameZh: 'JWT 解码器',
    nameEn: 'JWT Decoder',
    descZh: '解码 JWT 的 header 与 payload（Base64URL）。仅解码，不验证签名——页面会明确提示。',
    descEn:
      'Decode JWT header and payload (Base64URL). Decode only — signature is NOT verified (clearly disclosed).',
    category: 'encode',
    keywords: ['jwt', 'token', 'decode', 'json web token', '解码', '令牌'],
    privacyNoteZh: COMMON_PRIVACY_ZH + ' 解码不等于验证：本工具不校验签名，令牌真实性未确认。',
    privacyNoteEn:
      COMMON_PRIVACY_EN + ' Decoding is not verification: this tool does NOT verify signatures.',
    related: ['base64', 'json'],
    seoTitleZh: 'JWT 解码器（仅解码，不验签） — DigitalScope Tools',
    seoTitleEn: 'JWT Decoder (decode only, no signature verification) — DigitalScope Tools',
  },
  {
    id: 'base64',
    slug: 'base64',
    nameZh: 'Base64 编解码',
    nameEn: 'Base64 Encode / Decode',
    descZh: 'UTF-8 安全的 Base64 编码与解码（TextEncoder/Decoder，支持中文与 URL-safe 变体）。',
    descEn:
      'UTF-8 safe Base64 encode/decode (TextEncoder/Decoder; supports CJK and URL-safe variant).',
    category: 'encode',
    keywords: ['base64', 'encode', 'decode', '编码', '解码', 'url safe'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['jwt', 'url', 'json'],
    seoTitleZh: 'Base64 编码与解码（UTF-8 安全） — DigitalScope Tools',
    seoTitleEn: 'Base64 Encode & Decode (UTF-8 safe) — DigitalScope Tools',
  },
  {
    id: 'uuid',
    slug: 'uuid',
    nameZh: 'UUID 生成器',
    nameEn: 'UUID Generator',
    descZh: '批量生成 UUID v4（crypto.randomUUID）与 v7（时间有序，实验性）；大小写与连字符可选。',
    descEn:
      'Batch-generate UUID v4 (crypto.randomUUID) and v7 (time-ordered, experimental); case and hyphen options.',
    category: 'generate',
    keywords: ['uuid', 'guid', 'v4', 'v7', '生成', 'random', 'identifier'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['timestamp', 'json'],
    seoTitleZh: 'UUID 生成器（v4 / v7） — DigitalScope Tools',
    seoTitleEn: 'UUID Generator (v4 / v7) — DigitalScope Tools',
  },
  {
    id: 'regex',
    slug: 'regex',
    nameZh: '正则表达式测试器',
    nameEn: 'Regex Tester',
    descZh: '实时高亮匹配、分组捕获表、标志切换；无效模式给出定位提示；大输入自动保护。',
    descEn:
      'Live match highlighting, capture group table, flag toggles; invalid-pattern diagnostics; large-input guard.',
    category: 'test',
    keywords: ['regex', 'regexp', '正则', '匹配', 'match', 'test', 'pattern'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['json', 'base64'],
    seoTitleZh: '正则表达式在线测试器 — DigitalScope Tools',
    seoTitleEn: 'Regex Tester — DigitalScope Tools',
  },
  {
    id: 'markdown',
    slug: 'markdown',
    nameZh: 'Markdown 预览',
    nameEn: 'Markdown Preview',
    descZh: '左侧编辑右侧实时预览；安全渲染（自写解析器，无脚本执行，输出经转义）。',
    descEn:
      'Split-pane live preview; safe rendering (in-house parser, no script execution, escaped output).',
    category: 'convert',
    keywords: ['markdown', 'md', 'preview', '预览', '渲染', 'editor'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['json', 'regex'],
    seoTitleZh: 'Markdown 在线预览 — DigitalScope Tools',
    seoTitleEn: 'Markdown Preview — DigitalScope Tools',
  },
  {
    id: 'timestamp',
    slug: 'timestamp',
    nameZh: 'Unix 时间戳转换',
    nameEn: 'Timestamp Converter',
    descZh: '时间戳与日期双向转换；秒/毫秒自动识别；本地 / UTC / ISO 8601 三态显示。',
    descEn:
      'Bidirectional timestamp ↔ date conversion; auto-detects seconds/milliseconds; local / UTC / ISO 8601 views.',
    category: 'convert',
    keywords: ['timestamp', 'unix', 'epoch', '时间戳', '日期', 'date', 'utc', 'iso'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['uuid', 'cron'],
    seoTitleZh: 'Unix 时间戳转换器 — DigitalScope Tools',
    seoTitleEn: 'Unix Timestamp Converter — DigitalScope Tools',
  },
  {
    id: 'cron',
    slug: 'cron',
    nameZh: 'Cron 表达式生成器',
    nameEn: 'Cron Generator / Inspector',
    descZh: '解析标准 5 段 cron（分 时 日 月 周），生成中文/英文描述与未来执行时间预览。',
    descEn:
      'Parse standard 5-field cron (min hour dom month dow); generate human description and next-run preview.',
    category: 'generate',
    keywords: ['cron', 'crontab', 'schedule', '定时', '表达式', '计划任务'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['timestamp', 'regex'],
    seoTitleZh: 'Cron 表达式生成与解析（标准 5 段） — DigitalScope Tools',
    seoTitleEn: 'Cron Generator & Inspector (standard 5-field) — DigitalScope Tools',
  },
  {
    id: 'yaml',
    slug: 'yaml',
    nameZh: 'YAML ↔ JSON 转换',
    nameEn: 'YAML ↔ JSON Converter',
    descZh:
      '常用 YAML 子集与 JSON 双向转换（块映射/序列、引号、流式集合、多行块、注释）；不支持多文档/锚点/标签。',
    descEn:
      'Bidirectional YAML subset ↔ JSON (block maps/sequences, quotes, flow collections, block scalars, comments); no multi-doc/anchors/tags.',
    category: 'convert',
    keywords: ['yaml', 'yml', 'json', 'config', '配置', '转换', 'convert'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['json', 'base64'],
    seoTitleZh: 'YAML 与 JSON 双向转换（常用子集） — DigitalScope Tools',
    seoTitleEn: 'YAML ↔ JSON Converter (common subset) — DigitalScope Tools',
  },
  {
    id: 'url',
    slug: 'url',
    nameZh: 'URL 编解码与解析',
    nameEn: 'URL Encode / Decode',
    descZh: '组件级与整 URI 两档编解码（百分比编码），并解析协议/主机/路径/查询参数/锚点结构。',
    descEn:
      'Component-level and full-URI percent encoding/decoding, plus URL structure parsing (protocol/host/path/query/hash).',
    category: 'encode',
    keywords: ['url', 'uri', 'encode', 'decode', 'percent', '编码', '解码', 'query', '参数'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['base64', 'json'],
    seoTitleZh: 'URL 编码解码与结构解析 — DigitalScope Tools',
    seoTitleEn: 'URL Encoder / Decoder & Parser — DigitalScope Tools',
  },
  {
    id: 'hash',
    slug: 'hash',
    nameZh: '文本散列（Hash）',
    nameEn: 'Text Hash',
    descZh:
      '一次输入同时输出 SHA-1 / SHA-256 / SHA-384 / SHA-512 与 CRC-32（Web Crypto 本地计算，零网络）。',
    descEn:
      'One input, all digests: SHA-1 / SHA-256 / SHA-384 / SHA-512 and CRC-32 (local Web Crypto, zero network).',
    category: 'encode',
    keywords: ['hash', 'sha256', 'sha512', 'sha1', 'crc32', 'digest', '散列', '摘要', '校验'],
    privacyNoteZh: COMMON_PRIVACY_ZH,
    privacyNoteEn: COMMON_PRIVACY_EN,
    related: ['base64', 'uuid'],
    seoTitleZh: '在线文本散列（SHA-1/256/384/512 + CRC-32） — DigitalScope Tools',
    seoTitleEn: 'Text Hash (SHA-1/256/384/512 + CRC-32) — DigitalScope Tools',
  },
]

export const CATEGORY_LABELS_ZH: Record<ToolCategory, string> = {
  format: '格式化',
  encode: '编解码',
  generate: '生成器',
  test: '测试',
  convert: '转换',
}

export const CATEGORY_LABELS_EN: Record<ToolCategory, string> = {
  format: 'Format',
  encode: 'Encode / Decode',
  generate: 'Generators',
  test: 'Testers',
  convert: 'Converters',
}

export function toolBySlug(slug: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((tool) => tool.slug === slug)
}

export function toolsByCategory(): Map<ToolCategory, ToolDefinition[]> {
  const groups = new Map<ToolCategory, ToolDefinition[]>()
  for (const tool of TOOL_REGISTRY) {
    const list = groups.get(tool.category) ?? []
    list.push(tool)
    groups.set(tool.category, list)
  }
  return groups
}

/** 搜索：名称/关键词/别名（大小写不敏感） */
export function searchTools(query: string): ToolDefinition[] {
  const q = query.trim().toLowerCase()
  if (q.length === 0) return TOOL_REGISTRY
  return TOOL_REGISTRY.filter(
    (tool) =>
      tool.nameZh.toLowerCase().includes(q) ||
      tool.nameEn.toLowerCase().includes(q) ||
      tool.keywords.some((keyword) => keyword.toLowerCase().includes(q)),
  )
}
