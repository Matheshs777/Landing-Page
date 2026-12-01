import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
const client = await page.createCDPSession()
await client.send('Network.enable')
await client.send('Network.emulateNetworkConditions', {
  offline: false,
  latency: 150,
  downloadThroughput: (1.6 * 1024 * 1024) / 8,
  uploadThroughput: (750 * 1024) / 8,
})
await client.send('Emulation.setCPUThrottlingRate', { rate: 4 })
await page.evaluateOnNewDocument(() => {
  window.__lcp = []
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      window.__lcp.push({
        startTime: Math.round(entry.startTime),
        size: entry.size,
        tag: entry.element?.tagName,
        text: entry.element?.textContent?.replace(/\s+/g, ' ').trim().slice(0, 80),
        cls: entry.element?.className,
        font: entry.element ? getComputedStyle(entry.element).fontFamily : null,
        display: entry.element ? getComputedStyle(entry.element).display : null,
        visibility: entry.element ? getComputedStyle(entry.element).visibility : null,
      })
    }
  }).observe({ type: 'largest-contentful-paint', buffered: true })
})
await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' })
await new Promise((r) => setTimeout(r, 8000))
const result = await page.evaluate(() => ({
  lcp: window.__lcp,
  paint: performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]),
  fonts: performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.woff2')).map((r) => [r.name.split('/').pop(), Math.round(r.startTime), Math.round(r.responseEnd)]),
  title: document.title,
}))
console.log(JSON.stringify(result, null, 1))
await browser.close()
