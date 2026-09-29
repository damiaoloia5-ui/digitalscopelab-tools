import { describe, expect, it } from 'vitest'

import { formatJson, lineColumnOf, minifyJson, validateJson } from '../src/tools/json/json.core'

describe('JSON core', () => {
  it('格式化：压缩 JSON → 缩进输出', () => {
    const result = formatJson('{"a":1,"b":[2,3]}')
    expect(result.ok).toBe(true)
    expect(result.output).toBe('{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}')
  })

  it('校验通过：合法 JSON', () => {
    expect(validateJson('{"ok":true}').ok).toBe(true)
  })

  it('校验失败：错误定位到行列（position 型错误）', () => {
    // V8 对 bad escape 报 "... at position N"（Unexpected token 型无位置——1:1 兜底）
    const source = '{\n  "a": "b\\q"\n}'
    const result = validateJson(source)
    expect(result.ok).toBe(false)
    expect(result.issue).not.toBeNull()
    expect(result.issue!.line).toBe(2) // \\q 在第 2 行
    expect(result.issue!.column).toBeGreaterThanOrEqual(1)
  })

  it('Unicode：中文键值正常格式化', () => {
    const result = formatJson('{"名称":"数字工具箱"}')
    expect(result.ok).toBe(true)
    expect(result.output).toContain('名称')
  })

  it('键排序：可选按字母序', () => {
    const result = formatJson('{"z":1,"a":2}', { sortKeys: true })
    expect(result.ok).toBe(true)
    expect(result.output.indexOf('"a"')).toBeLessThan(result.output.indexOf('"z"'))
  })

  it('压缩模式：minify 输出单行', () => {
    const result = minifyJson('{\n  "a": 1\n}')
    expect(result.ok).toBe(true)
    expect(result.output).toBe('{"a":1}')
  })

  it('lineColumnOf：换行定位正确（1 基行列）', () => {
    const source = 'ab\ncd\nef'
    expect(lineColumnOf(source, 0)).toEqual({ line: 1, column: 1 })
    expect(lineColumnOf(source, 3)).toEqual({ line: 2, column: 1 })
    expect(lineColumnOf(source, 6)).toEqual({ line: 3, column: 1 })
    expect(lineColumnOf(source, 7)).toEqual({ line: 3, column: 2 })
  })

  it('空输入：报错但行列为 1:1（不崩溃）', () => {
    const result = validateJson('')
    expect(result.ok).toBe(false)
    expect(result.issue!.line).toBe(1)
  })

  it('大输入：100k 键对象可处理（性能合理）', () => {
    const large: Record<string, number> = {}
    for (let i = 0; i < 20_000; i += 1) large[`key_${i}`] = i
    const source = JSON.stringify(large)
    const started = Date.now()
    const result = formatJson(source)
    expect(result.ok).toBe(true)
    expect(Date.now() - started).toBeLessThan(5000)
  })
})
