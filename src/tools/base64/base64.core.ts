/** base64 工具核心：UTF-8 安全编解码（TextEncoder/Decoder）+ URL-safe 变体。纯函数。 */

export interface Base64Result {
  ok: boolean
  output: string
  error?: string
}

/** 文本 → Base64（UTF-8 安全：先编码字节再 btoa） */
export function encodeBase64(text: string, urlSafe = false): Base64Result {
  try {
    const bytes = new TextEncoder().encode(text)
    let binary = ''
    for (const byte of bytes) binary += String.fromCharCode(byte)
    let output = btoa(binary)
    if (urlSafe) output = output.replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
    return { ok: true, output }
  } catch (err) {
    return { ok: false, output: '', error: err instanceof Error ? err.message : 'encode failed' }
  }
}

/** Base64 → 文本（自动兼容 URL-safe 与缺失 padding） */
export function decodeBase64(input: string): Base64Result {
  const trimmed = input.trim()
  if (trimmed.length === 0) return { ok: true, output: '' }
  try {
    let base64 = trimmed.replaceAll('-', '+').replaceAll('_', '/').replaceAll(' ', '')
    base64 += '='.repeat((4 - (base64.length % 4)) % 4)
    const binary = atob(base64)
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
    const output = new TextDecoder('utf-8', { fatal: true }).decode(bytes)
    return { ok: true, output }
  } catch {
    return {
      ok: false,
      output: '',
      error: 'not valid Base64 (or not UTF-8 after decode) — check for corrupted characters',
    }
  }
}
