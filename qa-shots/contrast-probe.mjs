import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
})
const page = await browser.newPage()
await page.setViewport({ width: 412, height: 823, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true })
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
const info = await page.evaluate(() => {
  const label = document.querySelector('#automobile .stat__label')
  const chain = []
  let el = label
  while (el && el !== document.documentElement) {
    const cs = getComputedStyle(el)
    chain.push({
      tag: el.tagName,
      cls: el.className,
      color: cs.color,
      background: cs.backgroundColor,
      opacity: cs.opacity,
      filter: cs.filter,
      mixBlendMode: cs.mixBlendMode,
      fontSize: cs.fontSize,
      fontWeight: cs.fontWeight,
    })
    el = el.parentElement
  }
  return chain
})
console.log(JSON.stringify(info, null, 1))
await browser.close()
