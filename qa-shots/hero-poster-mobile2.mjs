import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:180000, args:['--no-sandbox','--disable-dev-shm-usage'] })
const page=await browser.newPage()
await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
await page.goto('http://localhost:5173/',{waitUntil:'domcontentloaded'})
await new Promise(r=>setTimeout(r,900))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,700))
await page.waitForFunction(()=>document.querySelector('.hero__viewer')?.dataset.loaded==='true',{timeout:120000})
await new Promise(r=>setTimeout(r,3500))
await page.evaluate(()=>{
  for (const sel of ['.nav','.hero__content','.hero__foot','.hero__rail','.hero__scrim','.hero__glow','.hero__grain','.consent']) {
    document.querySelectorAll(sel).forEach(el=>{el.style.visibility='hidden'})
  }
})
await new Promise(r=>setTimeout(r,300))
const buf=await page.screenshot({optimizeForSpeed:true})
const meta=await sharp(buf).metadata()
await sharp(buf).resize(780,1688,{fit:'cover'}).jpeg({quality:88,mozjpeg:true}).toFile('public/images/hero-poster-mobile.jpg')
console.log('saved', meta.width, meta.height)
await browser.close()
