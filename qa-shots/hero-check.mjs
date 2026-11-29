import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'],
})
for (const [w,h,tag] of [[1440,900,'1440'],[1024,768,'1024'],[390,844,'390']]) {
  const page = await browser.newPage()
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 })
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0,200)) })
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 1000))
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.consent button')].find(e => e.textContent.trim().toLowerCase().startsWith('essential'))
    b?.click()
  })
  await page.waitForFunction(() => document.querySelector('.hero__viewer')?.dataset.loaded === 'true', { timeout: 120000 }).catch(() => {})
  await new Promise(r => setTimeout(r, 2500))
  await page.screenshot({ path: `qa-shots/hero-final-${tag}.png` })
  console.log(tag, errors.length ? errors : 'ok')
  await page.close()
}
await browser.close()
