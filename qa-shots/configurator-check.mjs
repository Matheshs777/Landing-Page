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
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 200))
})
await page.goto('http://localhost:4173/', { waitUntil: 'networkidle0' })
await page.evaluate(() => {
  const button = [...document.querySelectorAll('.consent button')].find((b) =>
    b.textContent.trim().toLowerCase().startsWith('essential'),
  )
  button?.click()
})
await page.evaluate(() => {
  const el = document.querySelector('#configurator')
  el.scrollIntoView()
})
await page.waitForFunction(
  () => document.querySelector('#configurator .model-viewer')?.dataset.loaded === 'true',
  { timeout: 120000 },
)
await new Promise((r) => setTimeout(r, 600))

const controls = await page.evaluate(() => {
  const section = document.querySelector('#configurator')
  return {
    viewChips: [...section.querySelectorAll('.view-chip')].map((b) => ({
      label: b.textContent.trim(),
      checked: b.getAttribute('aria-checked'),
    })),
    buttons: [...section.querySelectorAll('button')].map((b) => b.textContent.trim()),
    colorInputs: section.querySelectorAll('input[type="color"], input[type="radio"]').length,
    paintLabel: section.querySelector('.config__paint')?.textContent.trim(),
    finishLabel: section.querySelector('.config__finish')?.textContent.trim(),
    caption: section.querySelector('.config__caption')?.textContent.replace(/\s+/g, ' ').trim(),
  }
})

const pressed = []
for (let i = 0; i < controls.viewChips.length; i++) {
  await page.evaluate((i) => document.querySelectorAll('#configurator .view-chip')[i].click(), i)
  await new Promise((r) => setTimeout(r, 250))
  pressed.push(
    await page.evaluate(
      () =>
        [...document.querySelectorAll('#configurator .view-chip')]
          .filter((b) => b.getAttribute('aria-checked') === 'true')
          .map((b) => b.textContent.trim())[0],
    ),
  )
}

const credits = await page.evaluate(async () => {
  const res = await fetch('/credits')
  return res.status
})

console.log(JSON.stringify({ controls, pressed, creditsStatus: credits, errors }, null, 1))
await browser.close()
