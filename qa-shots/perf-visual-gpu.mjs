import puppeteer from 'puppeteer-core'
const BASE='http://localhost:4173/'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:180000, args:['--no-sandbox','--disable-dev-shm-usage'] })
const errors=[]; const glbs=[]
async function open(w,h){
  const page=await browser.newPage()
  await page.setViewport({width:w,height:h,deviceScaleFactor:1})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.type()+': '+m.text().slice(0,160))})
  page.on('requestfinished',r=>{const u=r.url();if(u.endsWith('.glb'))glbs.push(u.split('/').pop())})
  await page.goto(BASE,{waitUntil:'domcontentloaded'})
  await new Promise(r=>setTimeout(r,900))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,500))
  return page
}
async function shot(page,name){ await page.screenshot({path:`qa-shots/perf-${name}.png`,optimizeForSpeed:true}); console.log('shot',name) }
async function waitLoaded(page,sel){ await page.waitForFunction((s)=>{const el=document.querySelector(s+' .model-viewer');return el && el.dataset.loaded==='true'},{timeout:120000},sel).catch(()=>console.log('not loaded',sel)); await new Promise(r=>setTimeout(r,2200)) }
async function scrollTo(page,sel,frac){ await page.evaluate((s,f)=>{const el=document.querySelector(s);const r=el.getBoundingClientRect();const top=r.top+window.scrollY;const t=f==null?top:top+(r.height-window.innerHeight)*f;if(window.__lenis?.scrollTo)window.__lenis.scrollTo(t,{immediate:true});else window.scrollTo(0,t)},sel,frac); await new Promise(r=>setTimeout(r,900)) }

let p=await open(1440,900)
await p.waitForFunction(()=>document.querySelector('.hero__viewer')?.dataset.loaded==='true',{timeout:120000}).catch(()=>{})
await new Promise(r=>setTimeout(r,2000)); await shot(p,'hero2-1440')
await scrollTo(p,'#automobile .stage',0.12); await waitLoaded(p,'#automobile .stage'); await shot(p,'car-stage2-1440')
await p.evaluate(()=>{const b=[...document.querySelectorAll('#automobile .stage .stage__preset')].find(e=>e.textContent.trim().toLowerCase()==='side');b?.click()})
await new Promise(r=>setTimeout(r,2200)); await shot(p,'car-side2-1440')
await scrollTo(p,'#superbike .stage',0.2); await waitLoaded(p,'#superbike .stage'); await shot(p,'bike-stage2-1440')
await scrollTo(p,'.finale',null); await waitLoaded(p,'.finale'); await shot(p,'finale2-1440')
await p.close()

p=await open(390,844)
await new Promise(r=>setTimeout(r,2000)); await shot(p,'hero2-390')
await scrollTo(p,'#automobile .stage',0.12); await waitLoaded(p,'#automobile .stage'); await shot(p,'car-stage2-390')
await p.evaluate(()=>{const b=[...document.querySelectorAll('#automobile .stage .stage__preset')].find(e=>e.textContent.trim().toLowerCase()==='front');b?.click()})
await new Promise(r=>setTimeout(r,2200)); await shot(p,'car-front2-390')
await scrollTo(p,'#superbike .stage',0.2); await waitLoaded(p,'#superbike .stage'); await shot(p,'bike-stage2-390')
await p.close()
console.log('glb requests',[...new Set(glbs)])
console.log('console',errors.length?errors:'none')
await browser.close()
