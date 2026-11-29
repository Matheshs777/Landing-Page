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
const info = await page.evaluate(() => {
  const out = []
  const walk = (el, depth = 0) => {
    for (const child of el.children) {
      if (['SCRIPT','STYLE','LINK'].includes(child.tagName)) continue
      const r = child.getBoundingClientRect()
      const top = r.top + window.scrollY
      if (child.matches('main > *, main > section, #root > *, .vehicle-block > *, .section, .stage, .band, .finale')) {
        out.push({ tag: child.tagName, cls: child.className?.toString().slice(0,60), id: child.id, top: Math.round(top), h: Math.round(r.height), sticky: getComputedStyle(child).position })
      }
      if (depth < 3) walk(child, depth + 1)
    }
  }
  walk(document.querySelector('#root'))
  return { height: document.documentElement.scrollHeight, out }
})
console.log(JSON.stringify(info, null, 1))
await browser.close()
