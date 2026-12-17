const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
(async()=>{
  const base = process.argv[2];
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const p=await browser.newPage({viewport:{width:1440,height:900}});
    p.setDefaultTimeout(30000);
    const errs=[];
    p.on('pageerror',e=>{console.error(e.message);errs.push(e.message)});
    p.on('response',r=>{if(r.status()>=400){console.error(r.status(),r.url());errs.push(r.url())}});
    await p.goto(base,{waitUntil:'domcontentloaded'});
    const btn=key=>p.locator('#zones [data-next="'+key+'"]').first();
    const tap=key=>btn(key).click();
    const home=async()=>{await p.keyboard.press('h');await btn('family').waitFor()};
    await p.waitForFunction(()=>document.querySelector('#home').naturalWidth>0);
    assert.equal(await p.title(),'ROVA · 나의 드라이브');
    await tap('family');
    await btn('mood').waitFor();
    await tap('dial1');
    await btn('dial2').waitFor();
    console.log('Home, departure and lower dial motion OK');
    await home();
    await tap('reel');
    await p.waitForFunction(()=>document.querySelector('video.ambientFilm')?.currentTime>0.1);
    await tap('swiped');
    await btn('reelAgain').waitFor();
    console.log('Browse and video motion OK');
    await home();
    await tap('shelf');
    await p.locator('iframe.archiveView.shown').waitFor();
    console.log('Archive rendered OK');
    await home();
    await tap('family');
    for(const key of ['mood','sky','hours','place','ready','simple','camera','selected','ride','recording']) await tap(key);
    for(const [i,key] of ['road','selfie','dog','road'].entries()){
      if(i>0) await tap('switchCamera');
      await p.waitForFunction(name=>{
        const v=document.querySelector('#cameraPane video.in');
        return v?.src.endsWith('/'+name+'.mp4') && !v.paused && v.currentTime>0.08;
      },key);
      console.log('Inline video OK',key);
    }
    await p.getByRole('button',{name:'지도보기',exact:true}).click();
    await btn('editJourney').waitFor();
    await home();
    console.log('Map and home OK');
    await p.reload({waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>document.querySelector('#home').naturalWidth>0);
    await btn('family').waitFor();
    console.log('Refresh OK');
    assert.deepEqual(errs,[]);
    const mobile=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    await mobile.goto(base,{waitUntil:'domcontentloaded'});
    await mobile.locator('[data-next="family"]').tap();
    await mobile.locator('[data-next="mood"]').waitFor();
    console.log('Touch landscape OK');
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
