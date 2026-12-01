import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
await page.evaluate(() => {
  const button = [...document.querySelectorAll('.consent button')].find((b) =>
    b.textContent.trim().toLowerCase().startsWith('essential'),
  )
  button?.click()
})
await page.evaluate(() => {
  const el = document.querySelector('#automobile .stats')
  const top = el.getBoundingClientRect().top + window.scrollY - 140
  window.scrollTo(0, top)
})
await new Promise((r) => setTimeout(r, 1200))
await page.screenshot({ path: 'qa-shots/stats-desktop-final.png', optimizeForSpeed: true })
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await page.reload({ waitUntil: 'networkidle0' })
await page.evaluate(() => {
  const el = document.querySelector('#automobile .stats')
  const top = el.getBoundingClientRect().top + window.scrollY - 100
  window.scrollTo(0, top)
})
await new Promise((r) => setTimeout(r, 1200))
await page.screenshot({ path: 'qa-shots/stats-mobile-final.png', optimizeForSpeed: true })
console.log('ok')
await browser.close()
