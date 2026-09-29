import { describe, expect, it } from 'vitest'

import { decodeBase64, encodeBase64 } from '../src/tools/base64/base64.core'
import { decodeJwt, humanizeClaims } from '../src/tools/jwt/jwt.core'
import { generateUuids, uuidV7 } from '../src/tools/uuid/uuid.core'
import { highlightSegments, testRegex } from '../src/tools/regex/regex.core'
import { parseTimestamp, viewTimestamp } from '../src/tools/timestamp/timestamp.core'
import { nextRuns, parseCron } from '../src/tools/cron/cron.core'

describe('Base64 core', () => {
  it('UTF-8 编码：中文往返', () => {
    const text = '数字工具箱 DigitalScope ✓'
    const encoded = encodeBase64(text)
    expect(encoded.ok).toBe(true)
    const decoded = decodeBase64(encoded.output)
    expect(decoded.ok).toBe(true)
    expect(decoded.output).toBe(text)
  })

  it('URL-safe 变体：往返一致', () => {
    const text = 'a+b/c=d'
    const encoded = encodeBase64(text, true)
    expect(encoded.ok).toBe(true)
    expect(encoded.output).not.toContain('+')
    expect(encoded.output).not.toContain('/')
    const decoded = decodeBase64(encoded.output)
    expect(decoded.output).toBe(text)
  })

  it('无效输入：诚实报错', () => {
    const result = decodeBase64('!!!!not-base64!!!!')
    expect(result.ok).toBe(false)
    expect(result.error).toBeDefined()
  })

  it('缺失 padding 自动补齐', () => {
    // 'aGk=' 去掉 padding = 'aGk'
    const result = decodeBase64('aGk')
    expect(result.ok).toBe(true)
    expect(result.output).toBe('hi')
  })

  it('非 UTF-8 字节序列：报错（fatal TextDecoder）', () => {
    // 0xFF 0xFE 是无效 UTF-8 序列
    const result = decodeBase64('//4=')
    expect(result.ok).toBe(false)
  })
})

describe('JWT core', () => {
  const header = { alg: 'HS256', typ: 'JWT' }
  const payload = { sub: '123', name: '测试用户', iat: 1759046400, exp: 1790046400 }

  function makeToken(h: object, p: object): string {
    const enc = (obj: object) =>
      btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(obj))))
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replace(/=+$/, '')
    return `${enc(h)}.${enc(p)}.fake-signature`
  }

  it('解码 header/payload（UTF-8 中文名保留）', () => {
    const result = decodeJwt(makeToken(header, payload))
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(JSON.parse(result.header).alg).toBe('HS256')
    expect(JSON.parse(result.payload).name).toBe('测试用户')
  })

  it('畸形：两段 token 报错', () => {
    expect(decodeJwt('a.b').ok).toBe(false)
  })

  it('畸形：非 Base64URL 段报错', () => {
    expect(decodeJwt('!!.!!.!!').ok).toBe(false)
  })

  it('标准时间声明人类可读化（iat/exp）', () => {
    const claims = humanizeClaims(JSON.stringify(payload))
    const iat = claims.find((c) => c.claim === 'iat')
    expect(iat?.time).toContain('T') // ISO 格式
    const name = claims.find((c) => c.claim === 'name')
    expect(name?.time).toBeNull() // 非时间字段无 time
  })
})

describe('UUID core', () => {
  it('v4：标准格式 8-4-4-4-12', () => {
    const [uuid] = generateUuids({ count: 1, version: 'v4', uppercase: false, hyphens: true })
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('v4：批量不重复', () => {
    const uuids = generateUuids({ count: 100, version: 'v4', uppercase: false, hyphens: true })
    expect(new Set(uuids).size).toBe(100)
  })

  it('v7：版本位与变体位正确（RFC 4122：ver 7 / variant 10x）', () => {
    const fixed = new Uint8Array(10).fill(0xab)
    const uuid = uuidV7(fixed, 1759046400000)
    expect(uuid).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('v7：时间有序（同随机源下晚时间戳 > 早时间戳）', () => {
    const fixed = new Uint8Array(10).fill(0x01)
    const early = uuidV7(fixed, 1000000000000)
    const late = uuidV7(fixed, 2000000000000)
    expect(late > early).toBe(true)
  })

  it('格式选项：大写 + 去连字符', () => {
    const [uuid] = generateUuids({ count: 1, version: 'v4', uppercase: true, hyphens: false })
    expect(uuid).toMatch(/^[0-9A-F]{32}$/)
  })
})

describe('Regex core', () => {
  it('全局匹配全部命中 + 分组捕获', () => {
    const result = testRegex('2026-09-28 and 2026-12-31', '(\\d{4})-(\\d{2})-(\\d{2})', 'g')
    expect(result.ok).toBe(true)
    expect(result.matches).toHaveLength(2)
    expect(result.matches[0]!.groups).toEqual(['2026', '09', '28'])
  })

  it('命名分组', () => {
    const result = testRegex('john@example.com', '(?<user>[a-z]+)@(?<host>[a-z.]+)', '')
    expect(result.ok).toBe(true)
    expect(result.matches[0]!.namedGroups.user).toBe('john')
    expect(result.matches[0]!.namedGroups.host).toBe('example.com')
  })

  it('无效正则：报错不崩溃', () => {
    const result = testRegex('x', '[unclosed', 'g')
    expect(result.ok).toBe(false)
    expect(result.error).toBeDefined()
  })

  it('零宽匹配不死循环（a* 全局）', () => {
    const result = testRegex('bbb', 'a*', 'g')
    expect(result.ok).toBe(true)
    expect(result.matches.length).toBeLessThan(10) // 应正常终止
  })

  it('无标志：单次匹配', () => {
    const result = testRegex('a a a', 'a', '')
    expect(result.matches).toHaveLength(1)
  })

  it('非法标志被清洗（不报错）', () => {
    const result = testRegex('a', 'a', 'gx!@#')
    expect(result.ok).toBe(true)
  })

  it('高亮切分：命中/未命中交替', () => {
    const result = testRegex('hello world', 'world', 'g')
    const segments = highlightSegments('hello world', result.matches)
    expect(segments.some((s) => s.hit && s.text === 'world')).toBe(true)
    expect(segments.some((s) => !s.hit && s.text === 'hello ')).toBe(true)
  })
})

describe('Timestamp core', () => {
  it('秒（10 位）自动识别 ×1000', () => {
    const result = parseTimestamp('1759046400')
    expect(result.ok).toBe(true)
    expect(result.unit).toBe('s')
    expect(result.ms).toBe(1759046400000)
  })

  it('毫秒（13 位）自动识别', () => {
    const result = parseTimestamp('1759046400000')
    expect(result.unit).toBe('ms')
  })

  it('ISO 字符串解析', () => {
    const result = parseTimestamp('2026-09-28T12:00:00Z')
    expect(result.ok).toBe(true)
    expect(result.ms).toBe(Date.parse('2026-09-28T12:00:00Z'))
  })

  it('无效输入报错', () => {
    expect(parseTimestamp('not-a-date').ok).toBe(false)
    expect(parseTimestamp('').ok).toBe(false)
  })

  it('三态视图：ISO/UTC/Local', () => {
    const view = viewTimestamp(1759046400000)
    expect(view.iso).toBe('2025-09-28T08:00:00.000Z')
    expect(view.utc).toContain('28 Sep 2025')
    expect(view.local).toBeTruthy()
    expect(view.relative).toMatch(/(ago|from now)/)
  })
})

describe('Cron core', () => {
  it('标准 5 段解析 + 人类描述', () => {
    const result = parseCron('0 9 * * 1-5')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.describeZh).toContain('周一')
    expect(result.fields[1]!.values).toEqual([9])
  })

  it('步进（*/15）展开', () => {
    const result = parseCron('*/15 * * * *')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.fields[0]!.values).toEqual([0, 15, 30, 45])
  })

  it('列表（1,15,30）展开', () => {
    const result = parseCron('1,15,30 * * * *')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.fields[0]!.values).toEqual([1, 15, 30])
  })

  it('周 7 归一化为 0（周日）', () => {
    const result = parseCron('* * * * 7')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.fields[4]!.values).toEqual([0])
  })

  it('无效表达式：字段级报错', () => {
    expect(parseCron('61 * * * *').ok).toBe(false)
    expect(parseCron('* 25 * * *').ok).toBe(false)
    expect(parseCron('* * * *').ok).toBe(false) // 4 段
  })

  it('@宏：明确报不支持（方言声明）', () => {
    const result = parseCron('@daily')
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.reason).toContain('not supported')
  })

  it('未来执行时间：daily 0 9 * * * 的下一次是本地 09:00（cron 语义=本地时间）', () => {
    const result = parseCron('0 9 * * *')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const from = new Date('2026-09-28T10:00:00Z') // 本地（UTC+8）18:00，当天 09:00 已过
    const runs = nextRuns(result.fields, 1, from)
    expect(runs).toHaveLength(1)
    expect(runs[0]!.date.getHours()).toBe(9) // 本地小时
    expect(runs[0]!.date.getDate()).toBe(29) // 次日
  })

  it('周末过滤：0 9 * * 1-5 从周五到周一', () => {
    const result = parseCron('0 9 * * 1-5')
    expect(result.ok).toBe(true)
    if (!result.ok) return
    const from = new Date('2026-09-25T10:00:00Z') // 周五 10:00 UTC
    const runs = nextRuns(result.fields, 1, from)
    expect(runs[0]!.date.getUTCDay()).toBe(1) // 周一
  })
})
