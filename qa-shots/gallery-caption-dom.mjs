import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0' })
await new Promise(r => setTimeout(r, 800))
const info = await page.evaluate(() => {
  const cap = document.querySelector('.gallery__caption')
  const img = document.querySelector('.gallery__item img')
  const cs = cap ? getComputedStyle(cap) : null
  return {
    caption: cap?.textContent.trim(),
    z: cs?.zIndex,
    opacity: cs?.opacity,
    display: cs?.display,
    imgZ: img ? getComputedStyle(img).zIndex : null,
    captionRect: cap ? cap.getBoundingClientRect().toJSON() : null,
  }
})
console.log(JSON.stringify(info, null, 1))
await browser.close()
