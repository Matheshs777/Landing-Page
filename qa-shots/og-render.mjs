import puppeteer from 'puppeteer-core'
import sharp from 'sharp'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
await page.evaluate(() => {
  const button = [...document.querySelectorAll('.consent button')].find((b) =>
    b.textContent.trim().toLowerCase().startsWith('essential'),
  )
  button?.click()
})
await page.waitForFunction(
  () => document.querySelector('.hero .model-viewer')?.dataset.loaded === 'true',
  { timeout: 30000 },
).catch(() => {})
await new Promise((r) => setTimeout(r, 1200))
await page.evaluate(() => window.scrollTo(0, 0))
await page.screenshot({ path: 'public/images/og.jpg', type: 'jpeg', quality: 86 })
const meta = await sharp('public/images/og.jpg').metadata()
const size = (await sharp('public/images/og.jpg').toBuffer()).length
console.log(JSON.stringify({ width: meta.width, height: meta.height, bytes: size }))
await browser.close()
