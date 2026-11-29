import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
import fs from 'node:fs'

const BASE = 'http://localhost:5173/'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'],
})

const shots = [
  { section: '#configurator', label: 'Side', zoom: 1, out: 'public/images/gallery/vx01-side.jpg' },
  { section: '#configurator', label: 'Detail', zoom: -2, out: 'public/images/gallery/vx01-detail.jpg' },
  { section: '#configurator', label: 'Rear', zoom: -1, out: 'public/images/gallery/vx01-rear.jpg' },
  { section: '#bike-configurator', label: 'Detail', zoom: 0, out: 'public/images/gallery/r01-detail.jpg' },
  { section: '#bike-configurator', label: 'Side', zoom: 1, out: 'public/images/gallery/r01-side.jpg' },
  { section: '#bike-configurator', label: 'Front', zoom: 1, out: 'public/images/gallery/r01-front.jpg' },
]

for (const shot of shots) {
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
  await page.goto(BASE, { waitUntil: 'domcontentloaded' })
  await new Promise(r => setTimeout(r, 900))
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('.consent button')].find(e => e.textContent.trim().toLowerCase().startsWith('essential'))
    b?.click()
  })
  await new Promise(r => setTimeout(r, 500))
  await page.evaluate((sel) => {
    document.querySelector(sel).scrollIntoView({ block: 'center' })
    const v = document.querySelector(`${sel} .viewer`)
    if (v) v.style.aspectRatio = '4 / 3'
    const chrome = document.querySelector(`${sel} .viewer__chrome`)
    if (chrome) chrome.style.visibility = 'hidden'
    const cap = document.querySelector(`${sel} .config__caption`)
    if (cap) cap.style.visibility = 'hidden'
  }, shot.section)
  await page.waitForFunction((sel) => {
    const el = document.querySelector(`${sel} .model-viewer`)
    return el && el.dataset.loaded === 'true' && el.querySelector('canvas')
  }, { timeout: 120000 }, shot.section)
  await new Promise(r => setTimeout(r, 1800))
  await page.evaluate((sel, label) => {
    const buttons = [...document.querySelectorAll(`${sel} .view-chip`)]
    const btn = buttons.find((b) => b.textContent.trim().toLowerCase().includes(label.toLowerCase()))
    btn?.click()
  }, shot.section, shot.label)
  await new Promise(r => setTimeout(r, 3500))
  if (shot.zoom) {
    const action = shot.zoom > 0 ? 'Zoom in' : 'Zoom out'
    for (let i = 0; i < Math.abs(shot.zoom); i += 1) {
      await page.evaluate((sel, action) => {
        const btn = document.querySelector(`${sel} .viewer__zoom button[aria-label="${action}"]`)
        btn?.click()
      }, shot.section, action)
      await new Promise(r => setTimeout(r, 900))
    }
  }
  await new Promise(r => setTimeout(r, 1500))
  const rect = await page.evaluate((sel) => {
    const r = document.querySelector(`${sel} .viewer__model`).getBoundingClientRect()
    return { x: r.x, y: r.y, width: r.width, height: r.height }
  }, shot.section)
  const tmp = `qa-shots/tmp-${shot.label.toLowerCase()}-${shot.section.includes('bike') ? 'bike' : 'car'}.png`
  await page.screenshot({ path: tmp })
  const meta = await sharp(tmp).metadata()
  const sx = meta.width / 1440
  await sharp(tmp)
    .extract({ left: Math.round(rect.x * sx), top: Math.round(rect.y * sx), width: Math.round(rect.width * sx), height: Math.round(rect.height * sx) })
    .resize(1280, 960, { fit: 'cover' })
    .jpeg({ quality: 90 })
    .toFile(shot.out)
  console.log('saved', shot.out, fs.statSync(shot.out).size, rect)
  await page.close()
}

await browser.close()
