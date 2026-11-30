import puppeteer from 'puppeteer-core'
const browser=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:'new',args:['--no-sandbox','--disable-dev-shm-usage']})
const page=await browser.newPage(); await page.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true})
const glbs=[],errs=[]; page.on('requestfinished',r=>{if(r.url().endsWith('.glb'))glbs.push(r.url().split('/').pop())}); page.on('pageerror',e=>errs.push(e.message)); page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.type()+':'+m.text().slice(0,100))})
await page.goto('http://localhost:4173/',{waitUntil:'domcontentloaded'}); await new Promise(r=>setTimeout(r,900))
await page.evaluate(()=>{const b=[...document.querySelectorAll('.consent button')].find(e=>e.textContent.trim().toLowerCase().startsWith('essential'));b?.click()})
await new Promise(r=>setTimeout(r,2500))
await page.screenshot({path:'qa-shots/final-mobile-hero-poster.png',optimizeForSpeed:true})
console.log('canvas',await page.evaluate(()=>!!document.querySelector('.hero__viewer canvas')),'glbs',glbs,'errors',errs.length?errs:'none')
// verify poster source loaded and displayed
console.log(await page.evaluate(()=>{const i=document.querySelector('.hero__viewer img');return {src:i?.getAttribute('src'),natural:i?`${i.naturalWidth}x${i.naturalHeight}`:'none',opacity:i?getComputedStyle(i).opacity:'none'}}))
await browser.close()
