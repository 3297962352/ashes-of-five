const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--mute-audio']})
try{
const page=await browser.newPage({hasTouch:!!process.env.TOUCH,viewport:{width:+process.env.W||1280,height:+process.env.H||720}})
page.on('pageerror',e=>{console.log(e.stack.slice(0,540));process.exitCode=1})
page.on('console',msg=>{if(msg.type()!='warning')console.log(msg.text().slice(0,400))})
await page.goto(pathToFileURL(path.resolve(process.argv[2]||'index.html')).href)
const shot=async(name='test')=>page.screenshot({path:'review/'+name+'.png'})
const run=fn=>page.evaluate(fn)
await page.waitForFunction(()=>window.ready,null,{timeout:18000})
if(process.argv[3])await require('./'+process.argv[3])(page,run,shot)
else await shot()
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
