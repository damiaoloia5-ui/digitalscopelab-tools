/**
 * hash 工具核心：文本散列。SHA-1/256/384/512 走 Web Crypto（crypto.subtle，
 * 本地计算、零网络），CRC-32 为查表同步实现。纯函数。
 */

export interface HashResult {
  ok: boolean
  output: string
  error?: string
}

export const HASH_ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const
export type HashAlgo = (typeof HASH_ALGOS)[number]

/** CRC-32（IEEE 802.3 多项式 0xEDB88320，查表法） */
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n += 1) {
    let c = n
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? (0xedb88320 ^ (c >>> 1)) >>> 0 : c >>> 1
    }
    table[n] = c >>> 0
  }
  return table
})()

export function crc32Hex(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let crc = 0xffffffff
  for (const byte of bytes) {
    crc = CRC32_TABLE[(crc ^ byte) & 0xff]! ^ (crc >>> 8)
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0')
}

function toHex(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let out = ''
  for (const byte of bytes) out += byte.toString(16).padStart(2, '0')
  return out
}

async function shaHex(algo: HashAlgo, bytes: Uint8Array): Promise<string> {
  const digest = await crypto.subtle.digest(algo, bytes as ArrayBufferView<ArrayBuffer>)
  return toHex(digest)
}

/** 一次输入，输出全部算法的摘要清单（含 CRC-32） */
export async function computeHashes(text: string): Promise<HashResult> {
  const trimmed = text
  if (trimmed.length === 0) return { ok: true, output: '' }
  if (typeof crypto === 'undefined' || crypto.subtle === undefined) {
    return {
      ok: false,
      output: '',
      error: '当前环境无 Web Crypto（crypto.subtle）：需要 HTTPS 或 localhost 的安全上下文',
    }
  }
  try {
    const bytes = new TextEncoder().encode(trimmed)
    const lines: string[] = []
    for (const algo of HASH_ALGOS) {
      lines.push(`${algo.padEnd(8)}: ${await shaHex(algo, bytes)}`)
    }
    lines.push(`CRC-32  : ${crc32Hex(trimmed)}`)
    return { ok: true, output: lines.join('\n') }
  } catch (error) {
    return {
      ok: false,
      output: '',
      error: error instanceof Error ? `散列计算失败：${error.message}` : '散列计算失败',
    }
  }
}
