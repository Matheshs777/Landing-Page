import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1 })
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1000))
await page.evaluate(() => {
  const b = [...document.querySelectorAll('.consent button')].find(e => e.textContent.trim().toLowerCase().startsWith('essential'))
  b?.click()
})
await new Promise(r => setTimeout(r, 500))
const stage = await page.evaluate(() => {
  const el = document.querySelector('.stage')
  const r = el.getBoundingClientRect()
  return { top: r.top + window.scrollY, height: r.height }
})
for (const p of [0.1, 0.5, 0.9]) {
  await page.evaluate((y) => window.scrollTo(0, y), stage.top + (stage.height - 844) * p)
  await new Promise(r => setTimeout(r, 700))
  await page.screenshot({ path: `qa-shots/stage-mobile-${Math.round(p*100)}.png` })
}
console.log(JSON.stringify(stage))
await browser.close()
