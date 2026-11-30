import puppeteer from 'puppeteer-core'
const BASE='http://localhost:4173/'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:120000, args:['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'] })
async function capture(name, sel, url=BASE){
  const page = await browser.newPage()
  await page.setViewport({width:1440,height:900})
  await page.goto(url,{waitUntil:'networkidle0'})
  await new Promise(r=>setTimeout(r,700))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,400))
  const info = await page.evaluate((s)=>{
    const el=document.querySelector(s); if(!el) return {missing:true}
    const top=el.getBoundingClientRect().top+window.scrollY
    if(window.__lenis?.scrollTo) window.__lenis.scrollTo(top,{immediate:true}); else window.scrollTo(0,top)
    return {top, lenis:!!window.__lenis}
  }, sel)
  await new Promise(r=>setTimeout(r,600))
  const y = await page.evaluate(()=>window.scrollY)
  await page.screenshot({path:`qa-shots/section-${name}.png`})
  console.log(name, JSON.stringify(info), 'scrollY', y)
  await page.close()
}
await capture('gallery','#gallery')
await capture('finale','.finale')
await capture('vintro-bike','#superbike .vintro')
await capture('engineering','#superbike .band')
await browser.close()
