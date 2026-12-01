import puppeteer from 'puppeteer-core'
import fs from 'node:fs'

const BASE = 'http://localhost:4173'
const routes = [
  { path: '/', expect: 'Beyond the machine.' },
  { path: '/credits', expect: 'Asset Credits' },
  { path: '/privacy', expect: 'Privacy' },
  { path: '/cookies', expect: 'Cookies' },
  { path: '/error', expect: 'Something interrupted the studio.' },
  { path: '/definitely-not-a-page', expect: 'This road is not on the map.' },
]

const vercel = JSON.parse(fs.readFileSync('vercel.json', 'utf8'))
const source = vercel.rewrites[0].source
const rewriteRe = new RegExp(`^${source}$`)
const paths = ['/', '/credits', '/privacy', '/cookies', '/error', '/definitely-not-a-page']
const assets = ['/assets/index.js', '/models/car/supercar-v2.glb', '/images/og.jpg', '/favicon.svg']
const routeMatch = Object.fromEntries(paths.map((p) => [p, rewriteRe.test(p)]))
const assetMatch = Object.fromEntries(assets.map((p) => [p, rewriteRe.test(p)]))

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
const consoleErrors = []
page.on('pageerror', (e) => consoleErrors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 200))
})

const results = []
for (const route of routes) {
  await page.goto(BASE + route.path, { waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, 500))
  const state = await page.evaluate(() => ({
    title: document.title,
    h1: document.querySelector('#root h1')?.textContent.replace(/\s+/g, ' ').trim(),
    status: document.body.innerText.includes('This road is not on the map.')
      ? 404
      : 200,
    staticHero: getComputedStyle(document.getElementById('static-hero')).display,
    staticHidden: document.getElementById('static-hero').hidden,
    hasClass: document.documentElement.classList.contains('has-static-hero'),
    overflow: document.documentElement.scrollWidth > window.innerWidth,
  }))
  results.push({ path: route.path, ...state, expected: route.expect })
}

// Reload every route to prove refresh works, not just client-side navigation.
const refreshes = []
for (const route of routes) {
  await page.goto(BASE + route.path, { waitUntil: 'networkidle0' })
  await page.reload({ waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, 350))
  refreshes.push({
    path: route.path,
    title: await page.title(),
    h1: await page.evaluate(() =>
      document.querySelector('#root h1')?.textContent.replace(/\s+/g, ' ').trim(),
    ),
  })
}

// Asset and model URLs must still return 200 with the versioned filenames.
const assetStatus = {}
for (const path of [
  '/models/car/supercar-v2.glb',
  '/models/car/supercar-v2-1024.glb',
  '/models/bike/superbike-v2.glb',
  '/models/bike/superbike-v2-1024.glb',
  '/images/og.jpg',
  '/favicon.svg',
  '/sitemap.xml',
  '/robots.txt',
]) {
  const res = await fetch(BASE + path, { method: 'HEAD' })
  assetStatus[path] = res.status
}

const summary = {
  routeMatch,
  assetMatch,
  routes: results.map((r) => ({
    path: r.path,
    title: r.title,
    h1: r.h1,
    status: r.status,
    staticHidden: r.staticHidden,
    hasStaticHeroClass: r.hasClass,
    overflow: r.overflow,
  })),
  refreshes: refreshes.map((r) => ({ path: r.path, title: r.title, h1: r.h1 })),
  assetStatus,
  consoleErrors,
}
console.log(JSON.stringify(summary, null, 1))
await browser.close()
