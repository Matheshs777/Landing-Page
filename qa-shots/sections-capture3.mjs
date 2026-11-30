import puppeteer from 'puppeteer-core'
const BASE='http://localhost:5173/'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  protocolTimeout: 180000,
  args: ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'],
})
const errors=[]
async function capture({name, sel, mode='top', frac=0, url=BASE}){
  const page = await browser.newPage()
  await page.setViewport({width:1440,height:900,deviceScaleFactor:1})
  page.on('pageerror',e=>errors.push(name+': '+e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(name+': '+m.text().slice(0,120))})
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await new Promise(r=>setTimeout(r,800))
  await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
  await new Promise(r=>setTimeout(r,500))
  if(mode==='stage'){
    await page.evaluate((s,f)=>{const el=document.querySelector(s);const r=el.getBoundingClientRect();const top=r.top+window.scrollY;window.scrollTo(0,top+(r.height-window.innerHeight)*f)}, sel, frac)
  } else {
    await page.evaluate((s)=>document.querySelector(s).scrollIntoView({block:'start'}), sel)
  }
  await new Promise(r=>setTimeout(r,800))
  await page.waitForFunction((s)=>{const el=document.querySelector(s+' .model-viewer');return el && el.dataset.loaded==='true'},{timeout:120000},sel).catch(()=>{})
  await new Promise(r=>setTimeout(r,2500))
  await page.screenshot({path:`qa-shots/section-${name}.png`})
  console.log('shot',name)
  await page.close()
}
await capture({name:'vintro-car',sel:'#automobile .vintro'})
await capture({name:'stage-car',sel:'#automobile .stage',mode:'stage',frac:0.45})
await capture({name:'performance',sel:'#automobile .band'})
await capture({name:'configurator',sel:'#configurator'})
await capture({name:'vintro-bike',sel:'#superbike .vintro'})
await capture({name:'stage-bike',sel:'#superbike .stage',mode:'stage',frac:0.5})
await capture({name:'engineering',sel:'#superbike .band'})
await capture({name:'gallery',sel:'#gallery'})
await capture({name:'philosophy',sel:'#philosophy'})
await capture({name:'finale',sel:'.finale'})
await capture({name:'credits',url:'http://localhost:5173/credits',sel:'main h1'})
console.log('errors:',errors.length?errors:'none')
await browser.close()
