import puppeteer from 'puppeteer-core'
const BASE='http://localhost:4173/'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new', protocolTimeout: 120000,
  args: ['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'],
})
const errors=[]
async function capture(name, sel, mode='top', frac=0, url=BASE){
  const page = await browser.newPage()
  await page.setViewport({width:1440,height:900,deviceScaleFactor:1})
  page.on('pageerror',e=>errors.push(name+': '+e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(name+': '+m.text().slice(0,120))})
  await page.goto(url,{waitUntil:'networkidle0'})
  await new Promise(r=>setTimeout(r,700))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,400))
  if(mode==='stage'){
    await page.evaluate((s,f)=>{const el=document.querySelector(s);const r=el.getBoundingClientRect();const top=r.top+window.scrollY;window.scrollTo(0,top+(r.height-window.innerHeight)*f)}, sel, frac)
  } else {
    await page.evaluate((s)=>document.querySelector(s).scrollIntoView({block:'start'}), sel)
  }
  await new Promise(r=>setTimeout(r,900))
  await page.screenshot({path:`qa-shots/section-${name}.png`})
  console.log('shot',name)
  await page.close()
}
await capture('marque','#brand')
await capture('vintro-car','#automobile .vintro')
await capture('stage-car','#automobile .stage','stage',0.45)
await capture('performance','#automobile .band')
await capture('configurator','#configurator')
await capture('vintro-bike','#superbike .vintro')
await capture('stage-bike','#superbike .stage','stage',0.5)
await capture('engineering','#superbike .band')
await capture('gallery','#gallery')
await capture('philosophy','#philosophy')
await capture('finale','.finale')
await capture('credits','main h1','top',0,'http://localhost:4173/credits')
console.log('errors:',errors.length?errors:'none')
await browser.close()
