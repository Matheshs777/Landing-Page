import puppeteer from 'puppeteer-core'
const BASE='http://localhost:4173/'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:120000, args:['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'] })
async function capture(name, sel, wait=600){
  const page = await browser.newPage()
  await page.setViewport({width:1440,height:900})
  await page.goto(BASE,{waitUntil:'networkidle0'})
  await new Promise(r=>setTimeout(r,700))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,400))
  await page.evaluate((s)=>{const el=document.querySelector(s);const top=el.getBoundingClientRect().top+window.scrollY;if(window.__lenis?.scrollTo)window.__lenis.scrollTo(top,{immediate:true});else window.scrollTo(0,top)}, sel)
  await new Promise(r=>setTimeout(r,wait))
  const copy = await page.evaluate((s)=>document.querySelector(s).innerText.replace(/\s+/g,' ').slice(0,400), sel)
  await page.screenshot({path:`qa-shots/section-${name}.png`})
  console.log(name, 'scrollY', await page.evaluate(()=>window.scrollY), '\n ', copy)
  await page.close()
}
await capture('vintro-car','#automobile .vintro')
await capture('performance','#automobile .band',2600)
await capture('philosophy','#philosophy',1200)
await browser.close()
