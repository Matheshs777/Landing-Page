import puppeteer from 'puppeteer-core'
import sharp from 'sharp'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const measure = () => {
  const h1 = document.querySelector('.hero__title')
  const support = document.querySelector('.hero__support')
  const rect = (el) => {
    const r = el.getBoundingClientRect()
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1), text: el.textContent.trim() }
  }
  return {
    staticHero: !!document.querySelector('.hero--static'),
    h1: rect(h1),
    support: rect(support),
    font: getComputedStyle(h1).fontFamily,
    size: getComputedStyle(h1).fontSize,
    canvas: !!document.querySelector('.hero canvas'),
  }
}

// 1. Scripts blocked: this is exactly the pre-React paint from index.html.
const beforePage = await browser.newPage()
await beforePage.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
await beforePage.setRequestInterception(true)
beforePage.on('request', (request) => {
  if (request.resourceType() === 'script') request.abort()
  else request.continue()
})
await beforePage.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' })
await beforePage.waitForSelector('.hero--static .hero__title')
await new Promise((resolve) => setTimeout(resolve, 500))
const staticState = await beforePage.evaluate(measure)
await beforePage.screenshot({ path: 'qa-shots/static-hero-before-react-390.png', optimizeForSpeed: true })

// 2. Normal load: React replaces the shell.
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 200))
})
await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' })
await page.waitForSelector('.hero:not(.hero--static) .hero__title')
await new Promise((resolve) => setTimeout(resolve, 1500))
const liveState = await page.evaluate(measure)
await page.screenshot({ path: 'qa-shots/static-hero-after-react-390.png', optimizeForSpeed: true })

// Pixel comparison, ignoring the nav/consent chrome that only exists after React.
const before = await sharp('qa-shots/static-hero-before-react-390.png').extract({ left: 0, top: 120, width: 390, height: 560 }).raw().toBuffer()
const after = await sharp('qa-shots/static-hero-after-react-390.png').extract({ left: 0, top: 120, width: 390, height: 560 }).raw().toBuffer()
let diff = 0
for (let i = 0; i < before.length; i++) diff += Math.abs(before[i] - after[i])

console.log('static', JSON.stringify(staticState))
console.log('live  ', JSON.stringify(liveState))
console.log('hero pixel diff (120..680)', (diff / before.length).toFixed(2))
console.log('errors', errors.length ? errors : 'none')
await browser.close()
