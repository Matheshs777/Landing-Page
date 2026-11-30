import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
const errors = []
page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0,160)) })
page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' })
await new Promise(r => setTimeout(r, 900))
await page.evaluate(() => {
  const b = [...document.querySelectorAll('.consent button')].find(e => e.textContent.trim().toLowerCase().startsWith('essential'))
  b?.click()
})
await new Promise(r => setTimeout(r, 500))

const shots = [
  ['brand', '#brand'],
  ['band', '.band'],
  ['philosophy', '#philosophy'],
]
for (const [name, sel] of shots) {
  await page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'start' }), sel)
  await page.waitForFunction((s) => document.querySelector(s + ' .model-viewer')?.dataset.loaded === 'true', { timeout: 120000 }, sel).catch(() => {})
  await new Promise(r => setTimeout(r, 2600))
  await page.screenshot({ path: `qa-shots/refix-${name}.png` })
}
await page.evaluate(() => window.scrollTo(0, 0))
await new Promise(r => setTimeout(r, 2500))
await page.screenshot({ path: 'qa-shots/refix-hero.png' })
console.log('errors:', errors.length ? errors : 'none')
await browser.close()
