import puppeteer from 'puppeteer-core'

const url = process.argv[2] ?? 'http://localhost:4173/'
const suffix = process.argv[3] ? `-${process.argv[3]}` : ''

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const results = []
for (const setup of [
  { name: 'desktop', width: 1440, height: 900, scale: 1, mobile: false },
  { name: 'mobile', width: 390, height: 844, scale: 2, mobile: true },
]) {
  const page = await browser.newPage()
  await page.setViewport({
    width: setup.width,
    height: setup.height,
    deviceScaleFactor: setup.scale,
    isMobile: setup.mobile,
    hasTouch: setup.mobile,
  })
  const errors = []
  const warnings = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text().slice(0, 200))
    if (message.type() === 'warning') warnings.push(message.text().slice(0, 200))
  })

  await page.goto(url, { waitUntil: 'networkidle0' })
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('.consent button')].find((item) =>
      item.textContent.trim().toLowerCase().startsWith('essential'),
    )
    button?.click()
  })
  await page.evaluate(() => document.fonts?.ready)

  const footer = await page.$('footer.footer')
  await footer.evaluate((element) => element.scrollIntoView({ block: 'end' }))
  await new Promise((resolve) => setTimeout(resolve, 900))
  await footer.screenshot({ path: `qa-shots/footer-credit-${setup.name}${suffix}.png` })

  await page.hover('.footer__social:nth-child(3)')
  await new Promise((resolve) => setTimeout(resolve, 500))
  await footer.screenshot({
    path: `qa-shots/footer-credit-hover-${setup.name}${suffix}.png`,
  })

  const info = await page.evaluate(() => {
    const credit = document.querySelector('.footer__credit')
    const name = document.querySelector('.footer__credit-name')
    return {
      creditText: credit?.innerText.replace(/\s+/g, ' ').trim() ?? null,
      nameSize: name ? getComputedStyle(name).fontSize : null,
      links: [...document.querySelectorAll('.footer__socials a')].map((link) => ({
        label: link.getAttribute('aria-label'),
        href: link.getAttribute('href'),
        target: link.getAttribute('target'),
        rel: link.getAttribute('rel'),
        hasIcon: Boolean(link.querySelector('svg')),
      })),
      footerWidth: Math.round(credit?.getBoundingClientRect().width ?? 0),
      pageWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
    }
  })

  results.push({ name: setup.name, ...info, errors, warnings })
  await page.close()
}

console.log(JSON.stringify(results, null, 1))
await browser.close()
