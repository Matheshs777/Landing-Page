import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
for (const [w,h,tag] of [[1440,900,'1440'],[1024,768,'1024'],[390,844,'390']]) {
  const page = await browser.newPage()
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 })
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 1000))
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.consent button')].find(e => e.textContent.trim().toLowerCase().startsWith('essential'))
    b?.click()
  })
  await new Promise(r => setTimeout(r, 500))
  await page.evaluate(() => document.querySelector('#gallery').scrollIntoView({ block: 'start' }))
  await new Promise(r => setTimeout(r, 1400))
  await page.screenshot({ path: `qa-shots/gallery-${tag}.png` })
  const metrics = await page.evaluate(() => {
    const grid = document.querySelector('.gallery__grid')
    const items = [...document.querySelectorAll('.gallery__item')]
    return {
      cols: getComputedStyle(grid).gridTemplateColumns,
      gap: getComputedStyle(grid).gap,
      items: items.map(el => {
        const r = el.getBoundingClientRect()
        return { w: Math.round(r.width), h: Math.round(r.height), ratio: +(r.width / r.height).toFixed(2) }
      }),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    }
  })
  console.log(tag, JSON.stringify(metrics))
  await page.close()
}
await browser.close()
