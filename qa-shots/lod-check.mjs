import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 240000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 200))
})
const models = []
page.on('response', (res) => {
  const url = res.url()
  if (url.endsWith('.glb')) models.push({ url: url.split('/').pop(), status: res.status() })
})

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const scrollTo = async (selector) => {
  await page.evaluate((selector) => {
    const el = document.querySelector(selector)
    if (!el) throw new Error(`Missing ${selector}`)
    const top = el.getBoundingClientRect().top + window.scrollY
    if (window.__lenis?.scrollTo) window.__lenis.scrollTo(top, { immediate: true })
    else window.scrollTo(0, top)
  }, selector)
  await sleep(1800)
}

await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' })
await sleep(6000)
const heroModels = [...models]
const timing = await page.evaluate(() => ({
  paint: performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]),
  load: Math.round(performance.getEntriesByType('navigation')[0]?.loadEventEnd ?? 0),
  glb: performance
    .getEntriesByType('resource')
    .filter((r) => r.name.endsWith('.glb'))
    .map((r) => [r.name.split('/').pop(), Math.round(r.startTime)]),
}))
await page.screenshot({ path: 'qa-shots/desktop-hero-compact.png', optimizeForSpeed: true })

await page.evaluate(() => {
  const button = [...document.querySelectorAll('.consent button')].find((b) =>
    b.textContent.trim().toLowerCase().startsWith('essential'),
  )
  button?.click()
})
await scrollTo('#brand')
const afterBrand = [...models]
await scrollTo('#automobile .stage')
await sleep(2500)
const afterCarStage = [...models]
await scrollTo('#configurator')
await sleep(1200)
const afterConfigurator = [...models]
await scrollTo('#philosophy')
await sleep(1200)
const afterPhilosophy = [...models]
await scrollTo('#superbike .stage')
await sleep(3000)
const afterBikeStage = [...models]

const client = await page.createCDPSession()
const targets = await client.send('Target.getTargets')
const workers = targets.targetInfos
  .filter((t) => /worker/i.test(t.type))
  .map((t) => ({ type: t.type, url: t.url }))

console.log(
  JSON.stringify(
    {
      timing,
      heroModels,
      afterBrand,
      afterCarStage,
      afterConfigurator,
      afterPhilosophy,
      afterBikeStage,
      workers,
      errors,
    },
    null,
    1,
  ),
)
await browser.close()
