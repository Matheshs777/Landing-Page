import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
for (const [w,h,tag] of [[1440,900,'1440'],[1024,768,'1024'],[900,900,'900'],[768,1024,'768'],[390,844,'390']]) {
  const page = await browser.newPage()
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 })
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' })
  await new Promise(r => setTimeout(r, 800))
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.consent button')].find(e => e.textContent.trim().toLowerCase().startsWith('essential'))
    b?.click()
  })
  await new Promise(r => setTimeout(r, 400))
  const info = await page.evaluate(() => {
    const stages = [...document.querySelectorAll('.stage')].map(el => {
      const r = el.getBoundingClientRect()
      return { top: Math.round(r.top + window.scrollY), h: Math.round(r.height) }
    })
    const after = stages.map(s => {
      const next = [...document.querySelectorAll('.band, .config')].find(el => el.getBoundingClientRect().top + window.scrollY >= s.top + s.h - 2)
      const r = next.getBoundingClientRect()
      return { next: next.className.split(' ')[0], nextTop: Math.round(r.top + window.scrollY), gap: Math.round(r.top + window.scrollY - (s.top + s.h)) }
    })
    return { height: document.documentElement.scrollHeight, vh: window.innerHeight, stages, after, overflow: document.documentElement.scrollWidth - window.innerWidth }
  })
  console.log(tag, JSON.stringify(info))
  await page.close()
}
await browser.close()
