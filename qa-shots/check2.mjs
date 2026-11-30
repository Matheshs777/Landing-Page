import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
async function open(w,h,url='http://localhost:5173/'){
  const page = await browser.newPage()
  await page.setViewport({ width:w, height:h, deviceScaleFactor:1 })
  await page.goto(url,{waitUntil:'networkidle0'})
  await new Promise(r=>setTimeout(r,800))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,400))
  return page
}
// brand caption
let p = await open(1440,900)
await p.evaluate(()=>document.querySelector('#brand .brand-intro__caption').scrollIntoView({block:'center'}))
await new Promise(r=>setTimeout(r,700))
await p.screenshot({path:'qa-shots/check-brand-caption.png'})
// stat band at 900 (2 col)
await p.setViewport({width:900,height:900})
await new Promise(r=>setTimeout(r,500))
await p.evaluate(()=>document.querySelector('.band .stats').scrollIntoView({block:'center'}))
await new Promise(r=>setTimeout(r,700))
await p.screenshot({path:'qa-shots/check-stats-900.png'})
await p.close()
// stat band at 390
p = await open(390,844)
await p.evaluate(()=>document.querySelector('.band .stats').scrollIntoView({block:'center'}))
await new Promise(r=>setTimeout(r,700))
await p.screenshot({path:'qa-shots/check-stats-390.png'})
await p.close()
// credits
p = await open(1440,900,'http://localhost:5173/credits')
await p.screenshot({path:'qa-shots/check-credits-1440.png',fullPage:true})
await p.close()
p = await open(390,844,'http://localhost:5173/credits')
const overflow = await p.evaluate(()=>({page:document.documentElement.scrollWidth-window.innerWidth, table:document.querySelector('.legal__table').scrollWidth, client:document.querySelector('.legal__table').clientWidth}))
await p.screenshot({path:'qa-shots/check-credits-390.png',fullPage:true})
console.log('credits390',JSON.stringify(overflow))
await p.close()
// stage end / after unpin
p = await open(1440,900)
const s = await p.evaluate(()=>{const el=document.querySelector('.stage');const r=el.getBoundingClientRect();return {top:r.top+window.scrollY,h:r.height}})
await p.evaluate((y)=>window.scrollTo(0,y),s.top+s.h-900)
await new Promise(r=>setTimeout(r,800))
await p.screenshot({path:'qa-shots/check-stage-end.png'})
await p.evaluate((y)=>window.scrollTo(0,y),s.top+s.h+2)
await new Promise(r=>setTimeout(r,800))
await p.screenshot({path:'qa-shots/check-stage-after.png'})
await p.close()
await browser.close()
