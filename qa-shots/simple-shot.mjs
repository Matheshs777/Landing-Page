import puppeteer from 'puppeteer-core'
const browser = await puppeteer.launch({ executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:'new', protocolTimeout:120000, args:['--no-sandbox','--disable-dev-shm-usage'] })
const page = await browser.newPage()
await page.setViewport({width:1440,height:900})
await page.goto('http://localhost:4173/',{waitUntil:'domcontentloaded'})
await new Promise(r=>setTimeout(r,1500))
await page.screenshot({path:'qa-shots/simple.png'})
console.log('ok')
await browser.close()
