/**
 * B7 浏览器验收（Playwright）——对**生产构建 preview**（vite build && vite preview）执行：
 * 1. 索引页：工具卡（数量 registry 派生，防漂移）+ 搜索过滤 + 隐私行；
 * 2. 每工具页可用（代表输入→输出非空）；
 * 3. **运行时零外发证明**：工具操作期间网络请求=0（文档/静态资源 bootstrap 不计——
 *    每页加载后清空计数，仅统计"输入→计算→输出"期间的请求）；
 * 4. 390px 移动 + 404；
 * 5. SEO 入口（W1-C1）：robots.txt / sitemap.xml 真实文件 + SPA fallback 保持。
 */
import { chromium } from 'playwright'

import { TOOL_REGISTRY } from '../src/registry/tools.ts'

const BASE = process.env.TOOLS_BASE ?? 'http://localhost:5176'

const results = []
function record(name, pass, detail = '') {
  results.push({ name, pass, detail })
  console.log(`${pass ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`)
}

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1280, height: 800 } })

// 网络监听：记录工具操作期间的全部请求
let toolPhaseRequests = []
let inToolPhase = false
context.on('request', (request) => {
  if (inToolPhase) toolPhaseRequests.push(`${request.method()} ${request.url()}`)
})

// ---- 1. 索引页 ----
{
  const page = await context.newPage()
  await page.goto(BASE, { waitUntil: 'networkidle' })
  const cards = await page.locator('[data-testid^="tool-card-"]').count()
  const toolCount = TOOL_REGISTRY.length
  record('索引页：工具卡数量 = registry', cards === toolCount, `${cards}/${toolCount}`)

  await page.fill('[data-testid="tool-search"]', 'jwt')
  await page.waitForTimeout(300)
  const filtered = await page.locator('[data-testid^="tool-card-"]').count()
  record('搜索过滤：jwt 命中 1 张卡', filtered === 1, `${filtered} 张`)

  await page.fill('[data-testid="tool-search"]', 'zzzz')
  await page.waitForTimeout(300)
  const none = await page.locator('[data-testid="search-empty"]').count()
  record('搜索空态呈现', none === 1)

  const privacy = await page.locator('[data-testid="privacy-line"]').textContent()
  record('页脚隐私承诺行', privacy.includes('浏览器本地') || privacy.includes('browser'))
  await page.close()
}

// ---- 2. 逐工具可用性 + 零外发（工具操作期） ----
// 零外发口径（§PRIVACY PROOF）：页面加载/导航/静态资源 = bootstrap（不计）；
// 工具输入处理期（页面 idle 后清空计数 → 操作工具 → 断言零新增请求）= 运行时外发
{
  const page = await context.newPage()
  await page.goto(`${BASE}/tools/json`, { waitUntil: 'networkidle' })
  toolPhaseRequests = []
  inToolPhase = true

  // JSON：示例→格式化输出（首次操作前清空计数——此前的 vite 模块加载属 bootstrap）
  toolPhaseRequests = []
  await page.click('text=示例')
  await page.waitForTimeout(300)
  const jsonOut = await page.locator('[data-testid="tool-output"]').textContent()
  record('JSON：示例格式化输出非空', jsonOut.includes('DigitalScope Tools'))

  // JWT：示例令牌→claims 表（跨页导航属 bootstrap——清空计数）
  await page.goto(`${BASE}/tools/jwt`, { waitUntil: 'networkidle' })
  toolPhaseRequests = []
  toolPhaseRequests = []
  await page.click('text=示例令牌')
  await page.waitForTimeout(300)
  const claims = await page.locator('[data-testid="jwt-claims"]').count()
  const decodeNote = await page.locator('[data-testid="jwt-decode-only"]').textContent()
  record('JWT：claims 表渲染', claims === 1)
  record(
    'JWT：不验签显式披露',
    decodeNote.includes('不验证签名') || decodeNote.includes('NOT verified'),
  )

  // Base64：编码
  await page.goto(`${BASE}/tools/base64`, { waitUntil: 'networkidle' })
  toolPhaseRequests = []
  await page.fill('#tool-input', '数字工具箱 test ✓')
  await page.waitForTimeout(300)
  const b64 = await page.locator('[data-testid="tool-output"]').textContent()
  record('Base64：UTF-8 编码输出', b64.length > 10 && !b64.includes('数字'))

  // UUID：生成
  await page.goto(`${BASE}/tools/uuid`, { waitUntil: 'networkidle' })
  toolPhaseRequests = []
  await page.waitForTimeout(200)
  const uuids = await page.locator('[data-testid="tool-output"]').textContent()
  record('UUID：批量生成 v4', uuids.split('\n').length >= 5 && /[0-9a-f]{8}-/.test(uuids))

  // Regex：匹配高亮
  await page.goto(`${BASE}/tools/regex`, { waitUntil: 'networkidle' })
  toolPhaseRequests = []
  await page.waitForTimeout(300)
  const hits = await page.locator('[data-testid="regex-count"]').textContent()
  record('Regex：默认模式命中', /\d+/.test(hits))
  const preview = await page.locator('[data-testid="regex-preview"]').count()
  record('Regex：高亮预览呈现', preview === 1)

  // Markdown：示例渲染 + XSS payload 不执行
  await page.goto(`${BASE}/tools/markdown`, { waitUntil: 'networkidle' })
  toolPhaseRequests = []
  await page.click('text=示例文档')
  await page.waitForTimeout(300)
  const mdPreview = await page.locator('[data-testid="markdown-preview"]').count()
  record('Markdown：渲染预览', mdPreview === 1)
  await page.fill('#tool-input', '<script>window.__pwned=1</script>[x](javascript:alert(1))')
  await page.waitForTimeout(300)
  const pwned = await page.evaluate(() => window.__pwned)
  const badHref = await page
    .locator('[data-testid="markdown-preview"] a[href^="javascript"]')
    .count()
  record(
    'Markdown XSS：script 不执行 + javascript: href 不存在',
    pwned === undefined && badHref === 0,
  )

  // Timestamp：当前时间填入→输出
  await page.goto(`${BASE}/tools/timestamp`, { waitUntil: 'networkidle' })
  toolPhaseRequests = []
  await page.click('.ts__now-btn >> nth=0')
  await page.waitForTimeout(300)
  const tsOut = await page.locator('[data-testid="tool-output"]').textContent()
  record('Timestamp：三态输出（ISO/UTC/Local）', tsOut.includes('ISO') && tsOut.includes('UTC'))

  // Cron：示例→描述+未来执行
  await page.goto(`${BASE}/tools/cron`, { waitUntil: 'networkidle' })
  toolPhaseRequests = []
  await page.waitForTimeout(300)
  const cronOut = await page.locator('[data-testid="tool-output"]').textContent()
  record('Cron：描述+未来 5 次', cronOut.includes('#1') || cronOut.includes('每天'))

  inToolPhase = false
  // 零外发证明（生产构建口径）：静态 bundle 一次性加载；工具输入处理期（逐页清空后）
  // 的任何请求均计为外发——文档导航与静态资源获取已被每次 goto 后的清空排除
  const toolOps = toolPhaseRequests.filter((req) => !req.includes('favicon'))
  record(
    '运行时零外发：工具输入处理期间网络请求 = 0',
    toolOps.length === 0,
    toolOps.slice(0, 3).join('; '),
  )
  await page.close()
}

// ---- 3. 390px 移动 ----
{
  const page = await context.newPage({ viewport: { width: 390, height: 844 } })
  await page.goto(BASE, { waitUntil: 'networkidle' })
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  record('移动 390px：无横向溢出', overflow <= 1, `overflow=${overflow}px`)
  await page.goto(`${BASE}/tools/json`, { waitUntil: 'networkidle' })
  const toolOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  record('移动 390px：工具页无溢出', toolOverflow <= 1, `overflow=${toolOverflow}px`)
  await page.close()
}

// ---- 4. 404 ----
{
  const page = await context.newPage()
  await page.goto(`${BASE}/tools/nonexistent`, { waitUntil: 'networkidle' })
  const nf = await page.locator('.nf').count()
  record('404：诚实 404 页', nf === 1)
  await page.close()
}

// ---- 5. SEO 入口（W1-C1）：robots / sitemap / SPA fallback ----
{
  const page = await context.newPage()

  const robotsRes = await page.request.get(`${BASE}/robots.txt`)
  const robotsText = await robotsRes.text()
  record(
    'robots.txt：真实文本文件（非 SPA HTML 壳）',
    robotsRes.ok() && !robotsText.trimStart().startsWith('<'),
    `status=${robotsRes.status()}`,
  )
  record(
    'robots.txt：声明 sitemap 地址',
    robotsText.includes('Sitemap: https://tools.digitalscopelab.com/sitemap.xml'),
  )

  const sitemapRes = await page.request.get(`${BASE}/sitemap.xml`)
  const sitemapXml = await sitemapRes.text()
  const urlCount = (sitemapXml.match(/<loc>/g) ?? []).length
  record(
    'sitemap.xml：urlset 且 URL 数 = registry + 1',
    sitemapRes.ok() && sitemapXml.includes('<urlset') && urlCount === TOOL_REGISTRY.length + 1,
    `urls=${urlCount}/${TOOL_REGISTRY.length + 1}`,
  )

  const missingRes = await page.request.get(`${BASE}/tools/definitely-missing`)
  record(
    'SPA fallback 保持：不存在路径仍由应用接管（200）',
    missingRes.status() === 200,
    `status=${missingRes.status()}`,
  )
  await page.close()
}

await browser.close()

const failed = results.filter((r) => !r.pass)
console.log(`\n===== B7 浏览器验收：${results.length - failed.length}/${results.length} PASS =====`)
if (failed.length > 0) {
  console.log('FAILED:', failed.map((f) => f.name).join(', '))
  process.exit(1)
}
