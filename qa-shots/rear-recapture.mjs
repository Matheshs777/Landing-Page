import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
import fs from 'node:fs'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 })
await page.goto('http://localhost:5173/', { waitUntil: 'domcontentloaded' })
await new Promise(r => setTimeout(r, 900))
await page.evaluate(() => { const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential')); b?.click() })
await new Promise(r => setTimeout(r, 500))
await page.evaluate(() => {
  document.querySelector('#configurator').scrollIntoView({ block: 'center' })
  const v = document.querySelector('#configurator .viewer'); if (v) v.style.aspectRatio = '4 / 3'
  const c = document.querySelector('#configurator .viewer__chrome'); if (c) c.style.visibility = 'hidden'
  const cap = document.querySelector('#configurator .config__caption'); if (cap) cap.style.visibility = 'hidden'
})
await page.waitForFunction(() => { const el=document.querySelector('#configurator .model-viewer'); return el && el.dataset.loaded==='true' && el.querySelector('canvas') }, { timeout: 120000 })
await new Promise(r => setTimeout(r, 1800))
await page.evaluate(() => { [...document.querySelectorAll('#configurator .view-chip')].find(b=>b.textContent.trim().toLowerCase().includes('rear'))?.click() })
await new Promise(r => setTimeout(r, 3500))
for (let i=0;i<3;i++) { await page.evaluate(()=>document.querySelector('#configurator .viewer__zoom button[aria-label="Zoom out"]')?.click()); await new Promise(r=>setTimeout(r,900)) }
await new Promise(r => setTimeout(r, 1500))
const rect = await page.evaluate(() => { const r=document.querySelector('#configurator .viewer__model').getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height} })
const tmp='qa-shots/tmp-rear.png'; await page.screenshot({path:tmp})
const meta=await sharp(tmp).metadata(); const sx=meta.width/1440
await sharp(tmp).extract({left:Math.round(rect.x*sx),top:Math.round(rect.y*sx),width:Math.round(rect.width*sx),height:Math.round(rect.height*sx)}).resize(1280,960,{fit:'cover'}).jpeg({quality:90}).toFile('public/images/gallery/vx01-rear.jpg')
console.log('saved', fs.statSync('public/images/gallery/vx01-rear.jpg').size, rect)
await browser.close()

