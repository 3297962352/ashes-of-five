module.exports=async(page,run,shot)=>{
 await shot('mobileIntro')
 await page.locator('#start').tap()
 await run(()=>{window.requestAnimationFrame=()=>0})
 await page.waitForTimeout(700)
 console.log('touch start',await run(()=>state))
 await page.touchscreen.tap(570,166)
 console.log('touch destination',await run(()=>{let p=dest?.x;for(let i=0;i<110;i++){update(1/90);frame(.014)}draw(.05);return [p,hero.x]}))
 await shot('mobile')
}
