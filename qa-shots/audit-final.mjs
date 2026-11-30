import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', args:['--disable-3d-apis','--disable-webgl','--disable-webgl2','--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({width:1440,height:900})
await page.goto('http://localhost:4173/',{waitUntil:'networkidle0'})
const audit = await page.evaluate(()=>{
  const pick=(sel)=>{const el=document.querySelector(sel); if(!el) return null; const cs=getComputedStyle(el); return {size:cs.fontSize,color:cs.color,bg:cs.backgroundImage.slice(0,60)}}
  const stats=[...document.querySelectorAll('.stat')].map(el=>{const cs=getComputedStyle(el);return {left:cs.paddingLeft,right:cs.paddingRight}})
  const sticky=document.querySelector('.stage__sticky')
  return {
    footerLegal:pick('.footer__legal p'), footerNote:pick('.footer__note'), configNote:pick('.config__note'),
    brandDisclaimer:pick('.brand-intro__disclaimer'), legalNote:pick('.legal__note'), galleryCaption:pick('.gallery__caption'),
    stats, stickyH: sticky?Math.round(sticky.getBoundingClientRect().height):null,
    nav:[...document.querySelectorAll('.nav a')].map(a=>a.textContent.trim()),
    footerExplore:[...document.querySelectorAll('.footer__column:first-child a')].map(a=>a.textContent.trim()),
    overflow:document.documentElement.scrollWidth-window.innerWidth,
  }
})
console.log(JSON.stringify(audit,null,1))
await page.close()
const p2=await browser.newPage(); await p2.setViewport({width:390,height:844}); await p2.goto('http://localhost:4173/',{waitUntil:'networkidle0'})
const m=await p2.evaluate(()=>({overflow:document.documentElement.scrollWidth-window.innerWidth, stage:[...document.querySelectorAll('.stage')].map(e=>Math.round(e.getBoundingClientRect().height)), sticky:[...document.querySelectorAll('.stage__sticky')].map(e=>Math.round(e.getBoundingClientRect().height))}))
console.log('mobile',JSON.stringify(m))
await browser.close()
