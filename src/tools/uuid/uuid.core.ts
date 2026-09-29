/**
 * uuid 工具核心：v4（crypto.randomUUID）与 v7（时间有序，RFC 9562 简化实现）。
 * 纯函数 + 注入随机源（测试确定性）。
 */

export interface UuidOptions {
  count: number
  version: 'v4' | 'v7'
  uppercase: boolean
  hyphens: boolean
}

/** RFC 9562 v7：48 位毫秒时间戳（bytes 0-5）+ ver 7（byte 6 高半字节）+ var 10x（byte 7 高 2 位）+ 62 位随机 */
export function uuidV7(randomBytes: Uint8Array, timestampMs = Date.now()): string {
  if (randomBytes.length < 10) throw new Error('uuidV7 requires 10 random bytes')
  const ts = BigInt(timestampMs)
  const bytes = new Uint8Array(16)
  bytes[0] = Number((ts >> 40n) & 0xffn)
  bytes[1] = Number((ts >> 32n) & 0xffn)
  bytes[2] = Number((ts >> 24n) & 0xffn)
  bytes[3] = Number((ts >> 16n) & 0xffn)
  bytes[4] = Number((ts >> 8n) & 0xffn)
  bytes[5] = Number(ts & 0xffn)
  // ver 7（byte 6 高 4 位）+ 4 位随机
  bytes[6] = 0x70 | (randomBytes[0]! & 0x0f)
  // RFC 4122 变体 10x（byte 7 高 2 位）+ 6 位随机
  bytes[7] = 0x80 | (randomBytes[1]! & 0x3f)
  for (let i = 8; i < 16; i += 1) bytes[i] = randomBytes[i - 6]!

  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function uuidV4(): string {
  return crypto.randomUUID()
}

function randomBytes(count: number): Uint8Array {
  const bytes = new Uint8Array(count)
  crypto.getRandomValues(bytes)
  return bytes
}

export function generateUuids(options: UuidOptions): string[] {
  const count = Math.min(Math.max(1, options.count), 500)
  const result: string[] = []
  for (let i = 0; i < count; i += 1) {
    const raw = options.version === 'v4' ? uuidV4() : uuidV7(randomBytes(10))
    let formatted = raw
    if (!options.hyphens) formatted = formatted.replaceAll('-', '')
    if (options.uppercase) formatted = formatted.toUpperCase()
    result.push(formatted)
  }
  return result
}
