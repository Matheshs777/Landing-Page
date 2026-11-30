import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:120000, args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader','--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({width:1440,height:900})
await page.goto('http://localhost:4173/',{waitUntil:'domcontentloaded'})
await new Promise(r=>setTimeout(r,900))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,1200))
await page.waitForFunction(()=>document.querySelector('.hero__viewer')?.dataset.loaded==='true',{timeout:120000}).catch(()=>{})
await new Promise(r=>setTimeout(r,2000))
try { await page.screenshot({path:'qa-shots/hero-surfacefalse.png', fromSurface:false}); console.log('fromSurface false ok') } catch(e){ console.log('fromSurface false fail', e.message) }
await browser.close()
