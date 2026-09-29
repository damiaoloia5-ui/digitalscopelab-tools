/** jwt 工具核心：仅解码 header/payload（Base64URL → JSON）。不验证签名——诚实披露。 */

export interface JwtDecodeSuccess {
  ok: true
  header: string
  payload: string
  signature: string
}

export interface JwtDecodeFailure {
  ok: false
  reason: string
}

export type JwtDecodeResult = JwtDecodeSuccess | JwtDecodeFailure

/** Base64URL → Base64（补 padding、替换字母表）再解码为 UTF-8 文本 */
function base64UrlToText(input: string): string {
  const base64 = input.replaceAll('-', '+').replaceAll('_', '/')
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
  const binary = atob(padded)
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/** 解码 JWT：拆三段，解 header 与 payload；签名段原样保留（不做任何验证）。 */
export function decodeJwt(token: string): JwtDecodeResult {
  const trimmed = token.trim()
  if (trimmed.length === 0) return { ok: false, reason: 'empty token' }
  const parts = trimmed.split('.')
  if (parts.length !== 3) {
    return {
      ok: false,
      reason: `expected 3 segments (header.payload.signature), got ${parts.length}`,
    }
  }
  try {
    const headerText = base64UrlToText(parts[0]!)
    const payloadText = base64UrlToText(parts[1]!)
    // 结构校验：两段必须是合法 JSON 对象（不是则可能是误粘贴的别的东西）
    const headerObj: unknown = JSON.parse(headerText)
    const payloadObj: unknown = JSON.parse(payloadText)
    if (headerObj === null || typeof headerObj !== 'object' || Array.isArray(headerObj)) {
      return { ok: false, reason: 'header segment is not a JSON object' }
    }
    if (payloadObj === null || typeof payloadObj !== 'object' || Array.isArray(payloadObj)) {
      return { ok: false, reason: 'payload segment is not a JSON object' }
    }
    return {
      ok: true,
      header: JSON.stringify(headerObj, null, 2),
      payload: JSON.stringify(payloadObj, null, 2),
      signature: parts[2]!,
    }
  } catch {
    return { ok: false, reason: 'segment is not valid Base64URL/JSON' }
  }
}

/** 常见标准声明的时间戳字段 → 人类可读时间（iat/exp/nbf） */
export function humanizeClaims(
  payloadText: string,
): Array<{ claim: string; value: string; time: string | null }> {
  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(payloadText) as Record<string, unknown>
  } catch {
    return []
  }
  const TIME_CLAIMS = new Set(['iat', 'exp', 'nbf'])
  const result: Array<{ claim: string; value: string; time: string | null }> = []
  for (const [claim, value] of Object.entries(payload)) {
    const numeric = typeof value === 'number' ? value : Number.parseInt(String(value), 10)
    const time =
      TIME_CLAIMS.has(claim) && Number.isInteger(numeric) && numeric > 0
        ? new Date(numeric * 1000).toISOString()
        : null
    result.push({ claim, value: JSON.stringify(value), time })
  }
  return result
}
