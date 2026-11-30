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
  await new Promise(r=>setTimeout(r,700))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,400))
  return page
}
let p = await open(1440,900)
await p.evaluate(()=>document.querySelector('#brand .brand-intro__caption').scrollIntoView({block:'center'}))
await new Promise(r=>setTimeout(r,600))
await p.screenshot({path:'qa-shots/check-brand-caption2.png'})
const cap = await p.evaluate(()=>document.querySelector('.brand-intro__caption').textContent.trim()+' | '+document.querySelector('.brand-intro__disclaimer').textContent.trim())
console.log('caption:',cap)
await p.close()
p = await open(1440,900,'http://localhost:5173/credits')
await p.screenshot({path:'qa-shots/check-credits-1440b.png',fullPage:true})
await p.close()
p = await open(390,844,'http://localhost:5173/credits')
const m = await p.evaluate(()=>({page:document.documentElement.scrollWidth-window.innerWidth, table:document.querySelector('.legal__table').scrollWidth, client:document.querySelector('.legal__table').clientWidth}))
await p.screenshot({path:'qa-shots/check-credits-390b.png',fullPage:true})
console.log('credits390',JSON.stringify(m))
await p.close()
await browser.close()
