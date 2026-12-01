import puppeteer from 'puppeteer-core'
import sharp from 'sharp'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 200))
})

// Hold the entry module so the pre-React paint can be inspected.
let held = false
await page.setRequestInterception(true)
page.on('request', async (request) => {
  if (!held && request.resourceType() === 'script') {
    held = true
    await new Promise((resolve) => setTimeout(resolve, 2500))
  }
  request.continue()
})

await page.goto('http://localhost:4173/', { waitUntil: 'commit' })
await page.waitForSelector('.hero--static', { timeout: 10000 })
await new Promise((resolve) => setTimeout(resolve, 900))
const staticState = await page.evaluate(() => {
  const h1 = document.querySelector('.hero--static .hero__title')
  const support = document.querySelector('.hero--static .hero__support')
  const rect = (el) => {
    const r = el.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height, text: el.textContent.trim() }
  }
  return {
    staticHero: !!document.querySelector('.hero--static'),
    h1: rect(h1),
    support: rect(support),
    font: getComputedStyle(h1).fontFamily,
    size: getComputedStyle(h1).fontSize,
    canvas: !!document.querySelector('.hero canvas'),
  }
})
await page.screenshot({ path: 'qa-shots/static-hero-before-react-390.png', optimizeForSpeed: true })

await page.waitForFunction(() => !!document.querySelector('#root > .app, #root > .site, #root .nav, #root .hero:not(.hero--static)'), { timeout: 30000 }).catch(() => {})
await new Promise((resolve) => setTimeout(resolve, 1500))
const liveState = await page.evaluate(() => {
  const h1 = document.querySelector('#root .hero:not(.hero--static) .hero__title')
  const support = document.querySelector('#root .hero:not(.hero--static) .hero__support')
  const rect = (el) => {
    const r = el.getBoundingClientRect()
    return { x: r.x, y: r.y, w: r.width, h: r.height, text: el.textContent.trim() }
  }
  return {
    staticHero: !!document.querySelector('.hero--static'),
    h1: rect(h1),
    support: rect(support),
    font: getComputedStyle(h1).fontFamily,
    size: getComputedStyle(h1).fontSize,
    canvas: !!document.querySelector('.hero canvas'),
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth,
  }
})
await page.screenshot({ path: 'qa-shots/static-hero-after-react-390.png', optimizeForSpeed: true })

// Pixel comparison of the two screenshots, ignoring the nav/consent chrome that
// only exists after React.
const before = await sharp('qa-shots/static-hero-before-react-390.png').extract({ left: 0, top: 120, width: 390, height: 560 }).raw().toBuffer()
const after = await sharp('qa-shots/static-hero-after-react-390.png').extract({ left: 0, top: 120, width: 390, height: 560 }).raw().toBuffer()
let diff = 0
for (let i = 0; i < before.length; i++) diff += Math.abs(before[i] - after[i])

console.log('static', JSON.stringify(staticState))
console.log('live  ', JSON.stringify(liveState))
console.log('hero pixel diff (120..680)', (diff / before.length).toFixed(2))
console.log('errors', errors.length ? errors : 'none')
await browser.close()
