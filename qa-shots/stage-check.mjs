import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1200))
await page.evaluate(() => {
  const b = [...document.querySelectorAll('.consent button')].find(e => e.textContent.trim().toLowerCase().startsWith('essential'))
  b?.click()
})
await new Promise(r => setTimeout(r, 700))
const stages = await page.evaluate(() => [...document.querySelectorAll('.stage')].map(el => {
  const r = el.getBoundingClientRect()
  return { top: r.top + window.scrollY, height: r.height }
}))
for (const [i, s] of stages.entries()) {
  for (const p of [0.05, 0.35, 0.65, 0.95]) {
    const y = s.top + (s.height - 900) * p
    await page.evaluate((v) => window.scrollTo(0, v), y)
    await new Promise(r => setTimeout(r, 700))
    await page.screenshot({ path: `qa-shots/stage-${i + 1}-${Math.round(p * 100)}.png` })
  }
}
console.log(JSON.stringify(stages))
await browser.close()
