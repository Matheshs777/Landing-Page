import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
import fs from 'node:fs'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 240000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

async function dismiss(page) {
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('.consent button')].find((b) =>
      b.textContent.trim().toLowerCase().startsWith('essential'),
    )
    button?.click()
  })
  await new Promise((r) => setTimeout(r, 400))
}

async function compress(source, destination, width) {
  const buf = await sharp(source)
    .resize({ width, withoutEnlargement: true })
    .png({ palette: true, quality: 92, effort: 10, compressionLevel: 9 })
    .toBuffer()
  fs.writeFileSync(destination, buf)
  const meta = await sharp(buf).metadata()
  console.log(destination, `${meta.width}x${meta.height}`, `${(buf.length / 1024).toFixed(0)}KB`)
}

// Desktop home, clean consent state and live hero.
const desktop = await browser.newPage()
await desktop.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await desktop.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
await dismiss(desktop)
await desktop.waitForFunction(
  () => document.querySelector('.hero .model-viewer')?.dataset.loaded === 'true',
  { timeout: 120000 },
).catch(() => {})
await new Promise((r) => setTimeout(r, 1800))
await desktop.screenshot({ path: 'qa-shots/final-desktop-home-1440-clean.png', optimizeForSpeed: true })

// Mobile home, clean consent state and static hero.
const mobile = await browser.newPage()
await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
await mobile.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
await dismiss(mobile)
await mobile.evaluate(() => document.fonts?.ready)
await new Promise((r) => setTimeout(r, 900))
await mobile.screenshot({ path: 'qa-shots/final-mobile-home-390-clean.png', optimizeForSpeed: true })

await compress('qa-shots/final-desktop-home-1440-clean.png', 'docs/hero-desktop.png', 1440)
await compress('qa-shots/final-mobile-home-390-clean.png', 'docs/hero-mobile.png', 390)
await browser.close()
