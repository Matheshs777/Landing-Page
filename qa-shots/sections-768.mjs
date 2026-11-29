import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 768, height: 1024, deviceScaleFactor: 1 })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 1200))
const info = await page.evaluate(() => {
  const out = []
  for (const el of document.querySelectorAll('main > section, main > div, .vehicle-block > *, .stage, .band, .config')) {
    const r = el.getBoundingClientRect()
    out.push({ tag: el.tagName, cls: el.className?.toString().slice(0,50), id: el.id, top: Math.round(r.top + window.scrollY), h: Math.round(r.height) })
  }
  return { height: document.documentElement.scrollHeight, out }
})
console.log(JSON.stringify(info, null, 1))
await browser.close()
