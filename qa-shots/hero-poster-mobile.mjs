import puppeteer from 'puppeteer-core'
import sharp from 'sharp'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:180000, args:['--no-sandbox','--disable-dev-shm-usage'] })
const page=await browser.newPage()
await page.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true})
const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
await page.goto('http://localhost:5173/',{waitUntil:'domcontentloaded'})
await new Promise(r=>setTimeout(r,900))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,700))
await page.waitForFunction(()=>document.querySelector('.hero__viewer')?.dataset.loaded==='true',{timeout:120000})
await new Promise(r=>setTimeout(r,3500))
const rect=await page.evaluate(()=>{const el=document.querySelector('.hero__viewer');const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}})
const buf=await page.screenshot({optimizeForSpeed:true})
const meta=await sharp(buf).metadata(); const sx=meta.width/390
await sharp(buf).extract({left:Math.round(rect.x*sx),top:Math.round(rect.y*sx),width:Math.round(rect.width*sx),height:Math.round(rect.height*sx)}).resize(780,1688,{fit:'cover'}).jpeg({quality:88,mozjpeg:true}).toFile('public/images/hero-poster-mobile.jpg')
console.log('saved', rect, require('fs').statSync('public/images/hero-poster-mobile.jpg').size, errors.length?errors:'no errors')
await browser.close()
