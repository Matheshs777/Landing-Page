import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function open(viewport, isMobile) {
  const page = await browser.newPage()
  await page.setViewport({ ...viewport, deviceScaleFactor: 1, isMobile, hasTouch: isMobile })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
  })
  await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
  await sleep(1200)
  return { page, errors }
}

const mobile = await open({ width: 390, height: 844 }, true)
const mobileState = await mobile.page.evaluate(() => {
  const staticHero = document.getElementById('static-hero')
  const staticH1 = staticHero?.querySelector('h1')
  const liveHero = document.querySelector('#root .hero')
  const liveTitle = liveHero?.querySelector('.hero__title')
  const support = staticHero?.querySelector('.hero__support')
  const actions = liveHero?.querySelector('.hero__actions')
  return {
    h1Count: document.querySelectorAll('h1').length,
    staticVisible: staticHero ? getComputedStyle(staticHero).display !== 'none' : false,
    staticH1Text: staticH1?.textContent.replace(/\s+/g, ' ').trim(),
    staticH1Font: staticH1 ? getComputedStyle(staticH1).fontFamily : null,
    liveTitleTag: liveTitle?.tagName,
    liveTitleAriaHidden: liveTitle?.getAttribute('aria-hidden'),
    liveTitleVisibility: liveTitle ? getComputedStyle(liveTitle).visibility : null,
    supportText: support?.textContent.trim(),
    actionsVisible: actions ? getComputedStyle(actions).visibility : null,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    canvas: document.querySelectorAll('canvas').length,
  }
})
await mobile.page.screenshot({ path: 'qa-shots/final-mobile-home-390.png', optimizeForSpeed: true })

const desktop = await open({ width: 1440, height: 900 }, false)
const desktopState = await desktop.page.evaluate(() => {
  const liveHero = document.querySelector('#root .hero')
  const liveTitle = liveHero?.querySelector('.hero__title')
  const staticHero = document.getElementById('static-hero')
  return {
    h1Count: document.querySelectorAll('h1').length,
    liveTitleTag: liveTitle?.tagName,
    liveTitleVisibility: liveTitle ? getComputedStyle(liveTitle).visibility : null,
    staticDisplay: staticHero ? getComputedStyle(staticHero).display : null,
    titleOpacity: liveTitle ? getComputedStyle(liveTitle).opacity : null,
    canvas: document.querySelectorAll('canvas').length,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }
})
await sleep(1500)
await desktop.page.screenshot({ path: 'qa-shots/final-desktop-home-1440.png', optimizeForSpeed: true })

await desktop.page.goto('http://localhost:4173/credits', { waitUntil: 'networkidle0' })
await sleep(800)
const credits = await desktop.page.evaluate(() => {
  const links = [...document.querySelectorAll('a')].map((a) => a.href)
  const body = document.body.innerText
  return {
    ccByLink: links.some((h) => h.includes('creativecommons.org/licenses/by/4.0')),
    carSource: links.some((h) => h.includes('2024-porsche-992-gt3-r')),
    bikeSource: links.some((h) => h.includes('sports-bike-a80259b859c842d5824c25c61e0fc421')),
    hasAuthors: body.includes('Dave Love') && body.includes('Futurealiti'),
    hasChanges: body.includes('50% fewer triangles') && body.includes('derived lower-detail'),
    hasOptimised: body.includes('optimised for the web'),
    hasUnmodified: /unmodified|no material is overridden/i.test(body),
  }
})
await desktop.page.screenshot({ path: 'qa-shots/final-credits-1440.png', optimizeForSpeed: true })

console.log(JSON.stringify({ mobileState, desktopState, credits, errors: { mobile: mobile.errors, desktop: desktop.errors } }, null, 1))
await browser.close()
