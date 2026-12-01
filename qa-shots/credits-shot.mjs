import puppeteer from 'puppeteer-core'
import sharp from 'sharp'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await page.goto('http://localhost:4173/credits', { waitUntil: 'networkidle0' })
await page.evaluate(() => {
  const button = [...document.querySelectorAll('.consent button')].find((b) =>
    b.textContent.trim().toLowerCase().startsWith('essential'),
  )
  button?.click()
})
await new Promise((r) => setTimeout(r, 500))
await page.evaluate(() => {
  const table = document.querySelector('.legal__table')
  const top = table.getBoundingClientRect().top + window.scrollY - 120
  window.scrollTo(0, top)
})
await new Promise((r) => setTimeout(r, 500))
await page.screenshot({ path: 'qa-shots/final-credits-1440-clean.png', optimizeForSpeed: true })

const buf = await sharp('qa-shots/final-credits-1440-clean.png')
  .resize({ width: 1440, withoutEnlargement: true })
  .png({ palette: true, quality: 92, effort: 10, compressionLevel: 9 })
  .toBuffer()
const fs = await import('node:fs')
fs.writeFileSync('docs/credits.png', buf)
const meta = await sharp(buf).metadata()
console.log(JSON.stringify({ width: meta.width, height: meta.height, bytes: buf.length }))
await browser.close()
