import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new',
  args: ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({ width:1440, height:900, deviceScaleFactor:1 })
const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,140))})
await page.goto('http://localhost:4173/',{waitUntil:'domcontentloaded'})
await new Promise(r=>setTimeout(r,900))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,500))

async function waitViewer(sel){
  await page.waitForFunction((s)=>{const el=document.querySelector(s+' .model-viewer');return el && el.dataset.loaded==='true'}, {timeout:120000}, sel).catch(()=>{})
  await new Promise(r=>setTimeout(r,2200))
}
async function shot(name, sel, block='start'){
  await page.evaluate((s,b)=>document.querySelector(s).scrollIntoView({block:b}), sel, block)
  await new Promise(r=>setTimeout(r,700))
  await waitViewer(sel)
  await page.screenshot({path:`qa-shots/section-${name}.png`})
  console.log('shot',name)
}

await shot('hero','#home','start')
await shot('marque','#brand','start')
await shot('vintro-car','#automobile .vintro','start')
// car stage mid chapter
await page.evaluate(()=>{const el=document.querySelector('#automobile .stage');const r=el.getBoundingClientRect();const top=r.top+window.scrollY;const h=r.height;window.scrollTo(0,top+(h-window.innerHeight)*0.45)})
await new Promise(r=>setTimeout(r,900)); await waitViewer('#automobile .stage'); await page.screenshot({path:'qa-shots/section-stage-car.png'}); console.log('shot stage-car')
await shot('performance','#automobile .band','start')
await shot('configurator','#configurator','start')
await shot('vintro-bike','#superbike .vintro','start')
await page.evaluate(()=>{const el=document.querySelector('#superbike .stage');const r=el.getBoundingClientRect();const top=r.top+window.scrollY;const h=r.height;window.scrollTo(0,top+(h-window.innerHeight)*0.5)})
await new Promise(r=>setTimeout(r,900)); await waitViewer('#superbike .stage'); await page.screenshot({path:'qa-shots/section-stage-bike.png'}); console.log('shot stage-bike')
await shot('engineering','#superbike .band','start')
await shot('gallery','#gallery','start')
await shot('philosophy','#philosophy','start')
await shot('finale','.finale','start')

await page.goto('http://localhost:4173/credits',{waitUntil:'networkidle0'})
await new Promise(r=>setTimeout(r,700))
await page.screenshot({path:'qa-shots/section-credits.png'})
console.log('errors:',errors.length?errors:'none')
await browser.close()
