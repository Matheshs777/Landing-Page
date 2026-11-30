import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:180000, args:['--no-sandbox','--disable-dev-shm-usage'] })
for (let run=0; run<2; run++) {
  const page=await browser.newPage()
  await page.setViewport({width:412,height:823,deviceScaleFactor:2,isMobile:true,hasTouch:true})
  await page.evaluateOnNewDocument(()=>{
    window.__lcp=[]; window.__fcp=[]
    new PerformanceObserver(l=>{for(const e of l.getEntries()){window.__lcp.push({t:e.startTime,render:e.renderTime,load:e.loadTime,label:e.element?.textContent?.slice(0,24)})}}).observe({type:'largest-contentful-paint',buffered:true})
    new PerformanceObserver(l=>{for(const e of l.getEntries())window.__fcp.push(e.startTime)}).observe({type:'paint',buffered:true})
  })
  const client=await page.createCDPSession()
  await client.send('Emulation.setCPUThrottlingRate',{rate:4})
  await page.goto('http://localhost:4173/',{waitUntil:'domcontentloaded'})
  await new Promise(r=>setTimeout(r,5000))
  const data=await page.evaluate(()=>({lcp:window.__lcp,fcp:window.__fcp, lines:[...document.querySelectorAll('.hero__line')].map(e=>getComputedStyle(e).transform), compact:matchMedia('(max-width: 820px)').matches}))
  console.log(run, JSON.stringify(data))
  await page.close()
}
await browser.close()
