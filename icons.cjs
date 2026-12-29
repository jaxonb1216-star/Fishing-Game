const {chromium}=require('playwright')
const path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const size of [512,192,180]){
  const page=await browser.newPage({viewport:{width:size,height:size}})
  await page.goto(pathToFileURL(path.resolve('icon.html')).href)
  await page.screenshot({path:size===180?'apple-touch-icon.png':'icon-'+size+'.png'})
 }
 }finally{await browser.close()}
})()
