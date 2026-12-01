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
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
await page.evaluate(() => {
  const button = [...document.querySelectorAll('.consent button')].find((b) =>
    b.textContent.trim().toLowerCase().startsWith('essential'),
  )
  button?.click()
})
await page.waitForFunction(
  () => document.querySelector('.hero .model-viewer')?.dataset.loaded === 'true',
  { timeout: 120000 },
)
await new Promise((r) => setTimeout(r, 800))
const client = await page.createCDPSession()
const { targetInfos } = await client.send('Target.getTargets')
const workers = targetInfos
  .filter((t) => /worker/i.test(t.type))
  .map((t) => ({ type: t.type, url: t.url }))
const dracoResources = await page.evaluate(() =>
  performance
    .getEntriesByType('resource')
    .filter((r) => /draco/.test(r.name))
    .map((r) => r.name.split('/').pop()),
)
console.log(JSON.stringify({ workers, dracoResources, errors }, null, 1))
await browser.close()
