import puppeteer from 'puppeteer-core'
import sharp from 'sharp'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 200))
})
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
const meta = await page.evaluate(() => {
  const get = (selector, attr = 'content') =>
    document.querySelector(selector)?.getAttribute(attr) ?? null
  return {
    title: document.title,
    description: get('meta[name="description"]'),
    favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href'),
    ogTitle: get('meta[property="og:title"]'),
    ogDescription: get('meta[property="og:description"]'),
    ogImage: get('meta[property="og:image"]'),
    ogImageWidth: get('meta[property="og:image:width"]'),
    ogImageHeight: get('meta[property="og:image:height"]'),
    twitterCard: get('meta[name="twitter:card"]'),
    twitterImage: get('meta[name="twitter:image"]'),
  }
})
const ogPath = new URL(meta.ogImage).pathname
const ogRes = await fetch('http://localhost:4173' + ogPath, { method: 'HEAD' })
const image = await sharp('public/images/og.jpg').metadata()
console.log(
  JSON.stringify(
    {
      meta,
      ogStatus: ogRes.status,
      ogBytes: (await sharp('public/images/og.jpg').toBuffer()).length,
      ogDimensions: `${image.width}x${image.height}`,
      errors,
    },
    null,
    1,
  ),
)
await browser.close()
