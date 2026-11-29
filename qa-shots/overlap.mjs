import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'],
})
async function shot(width, height, tag) {
  const page = await browser.newPage()
  await page.setViewport({ width, height, deviceScaleFactor: 1 })
  const errors = []
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0,200)) })
  page.on('pageerror', e => errors.push('PAGEERROR ' + e.message))
  await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 1200))
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.consent button')].find(e => e.textContent.trim().toLowerCase().startsWith('essential'))
    b?.click()
  })
  await new Promise(r => setTimeout(r, 800))
  await page.waitForFunction(() => document.querySelector('.hero__viewer')?.dataset.loaded === 'true', { timeout: 120000 }).catch(() => {})
  await new Promise(r => setTimeout(r, 2500))
  await page.screenshot({ path: `qa-shots/overlap-hero-${tag}.png` })
  await page.evaluate(() => document.querySelector('#finale').scrollIntoView({ block: 'center' }))
  await page.waitForFunction(() => document.querySelector('.finale__viewer')?.dataset.loaded === 'true', { timeout: 120000 }).catch(() => {})
  await new Promise(r => setTimeout(r, 2500))
  await page.screenshot({ path: `qa-shots/overlap-finale-${tag}.png` })
  console.log(tag, 'errors:', errors.length ? errors : 'none')
  await page.close()
}
await shot(1440, 900, '1440')
await shot(1024, 768, '1024')
await shot(390, 844, '390')
await browser.close()
