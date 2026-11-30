import puppeteer from 'puppeteer-core'
const [name, sel, mode='top', frac='0', url='http://localhost:5173/'] = process.argv.slice(2)
const browser = await puppeteer.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: 'new', protocolTimeout: 180000,
  args: ['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'],
})
const page = await browser.newPage()
await page.setViewport({width:1280,height:800,deviceScaleFactor:1})
const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
await page.goto(url,{waitUntil:'domcontentloaded'})
await new Promise(r=>setTimeout(r,800))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,500))
if(mode==='stage'){
  await page.evaluate((s,f)=>{const el=document.querySelector(s);const r=el.getBoundingClientRect();const top=r.top+window.scrollY;window.scrollTo(0,top+(r.height-window.innerHeight)*f)}, sel, parseFloat(frac))
} else {
  await page.evaluate((s)=>document.querySelector(s).scrollIntoView({block:'start'}), sel)
}
await new Promise(r=>setTimeout(r,700))
await page.waitForFunction((s)=>{const el=document.querySelector(s+' .model-viewer');return el && el.dataset.loaded==='true'},{timeout:120000},sel).catch(()=>{})
await new Promise(r=>setTimeout(r,2200))
await page.screenshot({path:`qa-shots/section-${name}.png`})
console.log(name,'ok','errors',errors.length?errors:'none')
await browser.close()
