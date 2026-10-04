/**
 * url 工具核心：URL/URI 编解码 + URL 结构解析。纯函数、零依赖。
 * component 档编码全部不安全字符（query 值等）；URI 档保留 :/?#&= 等结构符。
 */

export interface UrlResult {
  ok: boolean
  output: string
  error?: string
}

export type UrlMode = 'encode-component' | 'decode-component' | 'encode-uri' | 'decode-uri'

export function transformUrl(input: string, mode: UrlMode): UrlResult {
  const trimmed = input.trim()
  if (trimmed.length === 0) return { ok: true, output: '' }
  try {
    switch (mode) {
      case 'encode-component':
        return { ok: true, output: encodeURIComponent(trimmed) }
      case 'decode-component':
        return { ok: true, output: decodeURIComponent(trimmed) }
      case 'encode-uri':
        return { ok: true, output: encodeURI(trimmed) }
      case 'decode-uri':
        return { ok: true, output: decodeURI(trimmed) }
    }
  } catch {
    return {
      ok: false,
      output: '',
      error: '解码失败：不是合法的百分号编码（检查 % 后是否为两位十六进制）',
    }
  }
}

export interface UrlPart {
  labelZh: string
  labelEn: string
  value: string
}

/** URL 结构解析：协议/主机/端口/路径/查询参数表/锚点（基于 WHATWG URL） */
export function parseUrl(input: string): UrlResult & { parts?: UrlPart[] } {
  const trimmed = input.trim()
  if (trimmed.length === 0) return { ok: true, output: '' }
  let url: URL
  try {
    url = new URL(trimmed)
  } catch {
    return {
      ok: false,
      output: '',
      error: '无法解析为绝对 URL（需要协议，例如 https://example.com/path?q=1）',
    }
  }
  const parts: UrlPart[] = [
    { labelZh: '协议', labelEn: 'Protocol', value: url.protocol },
    { labelZh: '主机', labelEn: 'Host', value: url.hostname },
    { labelZh: '端口', labelEn: 'Port', value: url.port === '' ? '（默认）' : url.port },
    { labelZh: '路径', labelEn: 'Path', value: url.pathname },
    { labelZh: '锚点', labelEn: 'Hash', value: url.hash === '' ? '—' : url.hash },
  ]
  const params = [...url.searchParams.entries()]
  parts.push({
    labelZh: '查询参数',
    labelEn: 'Query params',
    value: params.length === 0 ? '—' : params.map(([key, value]) => `${key} = ${value}`).join('\n'),
  })
  return { ok: true, output: '', parts }
}
