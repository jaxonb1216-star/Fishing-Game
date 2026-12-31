const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const suite of ['career','life','fieldbook','clerks','outings','roads','controls','surf','fights','worlds','expedition','depth','pond','travel','test','waters','reserve','batch','lakes','features','movement']){
  if(process.argv.length>2&&!process.argv.slice(2).includes(suite))continue
  const file=path.join(__dirname,'.check-'+suite+'.html')
  fs.writeFileSync(file,fs.readFileSync(path.join(__dirname,'index.html'),'utf8')+fs.readFileSync(path.join(__dirname,suite+'.part'),'utf8'))
  const page=await browser.newPage({viewport:{width:1024,height:768}})
  const errors=[]
  await page.addInitScript(mode=>{sessionStorage.setItem('fh27-play','1');if(mode==='career')localStorage.setItem('fh27-mode',mode)},suite)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  try{
   await page.goto(pathToFileURL(file).href)
   await page.waitForFunction(()=>document.title.startsWith('Uncaught')||document.title.startsWith('PASS')&&!document.title.includes('pending'),null,{timeout:90000,polling:100})
   if(errors.length||!(await page.title()).startsWith('PASS'))throw Error(errors.join(' ')||await page.title())
   console.log(suite,await page.title())
  }catch(err){console.error(suite,await page.title(),errors);throw err}
  finally{await page.close();fs.unlinkSync(file)}
 }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
