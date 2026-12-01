import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const measure = () => {
  const box = (el) => {
    const r = el.getBoundingClientRect()
    return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) }
  }
  const staticHero = document.getElementById('static-hero')
  const staticH1 = staticHero?.querySelector('.hero__title')
  const staticSupport = staticHero?.querySelector('.hero__support')
  const reactH1 = document.querySelector('#root .hero:not(.hero--static-copy) .hero__title')
  const reactSupport = document.querySelector('#root .hero:not(.hero--static-copy) .hero__support')
  return {
    staticDisplay: staticHero ? getComputedStyle(staticHero).display : null,
    staticH1: staticH1 ? box(staticH1) : null,
    staticSupport: staticSupport ? box(staticSupport) : null,
    staticActionsVisibility: staticHero ? getComputedStyle(staticHero.querySelector('.hero__actions')).visibility : null,
    reactH1: reactH1 ? box(reactH1) : null,
    reactSupport: reactSupport ? box(reactSupport) : null,
    reactH1Visibility: reactH1 ? getComputedStyle(reactH1).visibility : null,
    reactSupportVisibility: reactSupport ? getComputedStyle(reactSupport).visibility : null,
    canvas: !!document.querySelector('.hero canvas'),
    h1Count: document.querySelectorAll('h1').length,
  }
}

// 1. Scripts blocked: exactly the pre-React paint from index.html.
const beforePage = await browser.newPage()
await beforePage.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
await beforePage.setRequestInterception(true)
beforePage.on('request', (request) => {
  if (request.resourceType() === 'script') request.abort()
  else request.continue()
})
await beforePage.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' })
await beforePage.waitForSelector('#static-hero .hero__title')
await new Promise((resolve) => setTimeout(resolve, 500))
const staticState = await beforePage.evaluate(measure)
await beforePage.screenshot({ path: 'qa-shots/static-hero-before-react-390.png', optimizeForSpeed: true })

// 2. Normal load: React renders the live hero under the static text layer.
const page = await browser.newPage()
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 200))
})
await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' })
await page.waitForSelector('#root .hero:not(.hero--static-copy) .hero__title')
await new Promise((resolve) => setTimeout(resolve, 1500))
const liveState = await page.evaluate(measure)
await page.screenshot({ path: 'qa-shots/static-hero-after-react-390.png', optimizeForSpeed: true })

// Scroll a little and confirm the static text and the live buttons move together.
await page.evaluate(() => window.scrollTo(0, 260))
await new Promise((resolve) => setTimeout(resolve, 400))
const scrolled = await page.evaluate(() => {
  const box = (sel) => {
    const r = document.querySelector(sel).getBoundingClientRect()
    return { y: +r.y.toFixed(1), h: +r.height.toFixed(1) }
  }
  return {
    staticH1: box('#static-hero .hero__title'),
    reactActions: box('#root .hero:not(.hero--static-copy) .hero__actions'),
    staticOpacity: getComputedStyle(document.querySelector('#static-hero .hero__content')).opacity,
  }
})

console.log('static', JSON.stringify(staticState))
console.log('live  ', JSON.stringify(liveState))
console.log('scroll', JSON.stringify(scrolled))
console.log('errors', errors.length ? errors : 'none')
await browser.close()
