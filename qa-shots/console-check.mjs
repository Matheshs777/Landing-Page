import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 })
const errors = []
const warnings = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 200))
  if (m.type() === 'warning') warnings.push(m.text().slice(0, 200))
})

const routes = ['/', '/privacy', '/cookies', '/credits', '/error', '/not-a-real-page']
const results = []
for (const path of routes) {
  await page.goto('http://localhost:4173' + path, { waitUntil: 'networkidle0' })
  await new Promise((r) => setTimeout(r, 350))
  results.push({
    path,
    title: await page.title(),
    h1: await page.evaluate(() =>
      document.querySelector('#root h1')?.textContent.replace(/\s+/g, ' ').trim(),
    ),
  })
}

await page.goto('http://localhost:4173/credits', { waitUntil: 'networkidle0' })
const creditsText = await page.evaluate(() => document.querySelector('#root')?.innerText)
const creditsChecks = {
  supersport: creditsText?.includes('SUPersport S'),
  decalsIntact: creditsText?.includes('intentionally left intact'),
  editorialThumbnails: creditsText?.includes('editorial thumbnails'),
  nonAffiliation: creditsText?.includes('not associated with Porsche, Ducati'),
}

console.log(JSON.stringify({ results, creditsChecks, errors, warnings }, null, 1))
await browser.close()
