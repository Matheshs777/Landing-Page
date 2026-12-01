import puppeteer from 'puppeteer-core'

const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 240000,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
})

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function collect(page, client) {
  await client.send('HeapProfiler.collectGarbage')
  await sleep(350)
  const metrics = await page.metrics()
  return {
    heapMB: +(metrics.JSHeapUsedSize / 1048576).toFixed(1),
    nodes: metrics.Nodes,
    documents: metrics.Documents,
    canvases: await page.evaluate(() => document.querySelectorAll('canvas').length),
  }
}

async function scrollTo(page, selector, fraction = 0.12) {
  await page.evaluate(
    ({ selector, fraction }) => {
      const el = document.querySelector(selector)
      if (!el) throw new Error(`Missing ${selector}`)
      const top = el.getBoundingClientRect().top + window.scrollY
      const target = top + (el.offsetHeight - window.innerHeight) * fraction
      if (window.__lenis?.scrollTo) window.__lenis.scrollTo(target, { immediate: true })
      else window.scrollTo(0, target)
    },
    { selector, fraction },
  )
}

async function waitLoaded(page, selector) {
  await page.waitForFunction(
    (selector) => document.querySelector(`${selector} .model-viewer`)?.dataset.loaded === 'true',
    { timeout: 120000 },
    selector,
  )
  await sleep(600)
}

async function switchStage(page, selector, clicks) {
  const labels = await page.evaluate(
    (selector) => [...document.querySelectorAll(`${selector} .stage__preset`)].map((b) => b.textContent.trim()),
    selector,
  )
  if (labels.length < 5) throw new Error(`Expected 5 presets in ${selector}, got ${labels.length}`)
  const seen = []
  for (let i = 0; i < clicks; i++) {
    const label = labels[i % labels.length]
    await page.evaluate(
      ({ selector, label }) => {
        const button = [...document.querySelectorAll(`${selector} .stage__preset`)].find(
          (b) => b.textContent.trim() === label,
        )
        button?.click()
      },
      { selector, label },
    )
    await sleep(220)
    const pressed = await page.evaluate(
      (selector) =>
        [...document.querySelectorAll(`${selector} .stage__preset`)]
          .filter((b) => b.getAttribute('aria-pressed') === 'true')
          .map((b) => b.textContent.trim()),
      selector,
    )
    seen.push(pressed[0] === label)
  }
  return { clicks, labels, allPressed: seen.every(Boolean) }
}

async function run(name, viewport, isMobile) {
  const page = await browser.newPage()
  await page.setViewport({ ...viewport, deviceScaleFactor: 1, isMobile, hasTouch: isMobile })
  const errors = []
  const warnings = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 200))
    if (m.type() === 'warning') warnings.push(m.text().slice(0, 200))
  })
  const client = await page.createCDPSession()
  await client.send('HeapProfiler.enable')

  await page.goto('http://localhost:4173/', { waitUntil: 'domcontentloaded' })
  await sleep(1000)
  await page.evaluate(() => {
    const button = [...document.querySelectorAll('.consent button')].find((b) =>
      b.textContent.trim().toLowerCase().startsWith('essential'),
    )
    button?.click()
  })
  await sleep(600)

  await scrollTo(page, '#automobile .stage')
  await waitLoaded(page, '#automobile .stage')
  await switchStage(page, '#automobile .stage', 2)
  const carBase = await collect(page, client)
  const carSwitches = await switchStage(page, '#automobile .stage', 15)
  const carAfter = await collect(page, client)

  await scrollTo(page, '#superbike .stage')
  await waitLoaded(page, '#superbike .stage')
  await switchStage(page, '#superbike .stage', 2)
  const bikeBase = await collect(page, client)
  const bikeSwitches = await switchStage(page, '#superbike .stage', 15)
  const bikeAfter = await collect(page, client)

  await scrollTo(page, '#configurator')
  await waitLoaded(page, '#configurator')
  const configLabels = await page.evaluate(() =>
    [...document.querySelectorAll('#configurator .view-chip')].map((b) => b.textContent.trim()),
  )
  for (let i = 0; i < 12; i++) {
    const index = i % configLabels.length
    await page.evaluate((index) => {
      document.querySelectorAll('#configurator .view-chip')[index]?.click()
    }, index)
    await sleep(220)
  }
  const configChecked = await page.evaluate(
    () =>
      [...document.querySelectorAll('#configurator .view-chip')]
        .filter((b) => b.getAttribute('aria-checked') === 'true')
        .map((b) => b.textContent.trim()),
  )
  const configAfter = await collect(page, client)

  // Leave the stages: the canvases must unmount.
  await scrollTo(page, '#gallery', 0.2)
  await sleep(1200)
  const away = await collect(page, client)

  // Come back once: the canvas must remount and the model still render.
  await scrollTo(page, '#automobile .stage')
  await waitLoaded(page, '#automobile .stage')
  await sleep(800)
  const back = await collect(page, client)

  await page.screenshot({
    path: `qa-shots/stage-stress-${name}.png`,
    optimizeForSpeed: true,
  })

  console.log(
    JSON.stringify(
      {
        name,
        carBase,
        carAfter,
        carDeltaMB: +(carAfter.heapMB - carBase.heapMB).toFixed(1),
        carSwitches,
        bikeBase,
        bikeAfter,
        bikeDeltaMB: +(bikeAfter.heapMB - bikeBase.heapMB).toFixed(1),
        bikeSwitches,
        configLabels: configLabels.length,
        configChecked,
        configAfter,
        away,
        back,
        errors,
        warnings,
      },
      null,
      1,
    ),
  )
  await page.close()
}

await run('mobile', { width: 390, height: 844 }, true)
await run('desktop', { width: 1440, height: 900 }, false)
await browser.close()
