import { startServer, launch, newPage, step } from './_harness.mjs';
import assert from 'node:assert/strict';
const browser = await launch(), server = await startServer(), errors = [];
const count = 3;
try {
  for (const width of [1366,390,320]) {
    const ctx = await browser.newContext({ viewport:{width,height:width===1366?910:844}, hasTouch:width<500, isMobile:width<500, colorScheme:width===320?'dark':'light' });
    const p = await newPage(ctx,errors);
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    p.setDefaultTimeout(3300);
    const press = async selector => {
      const el = p.locator(selector).first();
      if(width<500)await el.tap();else await el.click();
    };
    const shot = async name => {
      if(!process.env.CATALOG_SHOTS)return;
      await p.waitForTimeout(200);
      await p.screenshot({path:process.env.CATALOG_SHOTS+'/emulators-'+name+'-'+width+'.png',clip:{x:0,y:0,width,height:width===1366?910:844},animations:'disabled'});
    };
    await p.goto(server.url+'/catalog');
    await step(width+' · картки, обране, фільтри та тема',async()=>{
      await p.waitForSelector('article');
      assert.equal(await p.locator('article').count(),count);
      assert.ok(await p.evaluate(()=>Array.from(document.images).every(i=>i.naturalWidth)));
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
      await shot('cards');
      await press('.fav');
      await press('[data-cat=favorites]');
      assert.equal(await p.locator('article').count(),1);
      await press('[data-view=list]');
      await press('#theme');
      await p.reload();
      await p.waitForSelector('.list article');
      assert.equal(await p.getAttribute('html','data-theme'),width===320?'light':'dark');
      assert.equal(await p.locator('.fav[aria-pressed=true]').count(),1);
      await shot('list');
      await p.fill('[data-q]','zzzzzzzz');
      assert.equal(await p.locator('article').count(),0);
      await press('[data-reset]');
      await press('[data-view=grid]');
      await press('#theme');
      assert.equal(await p.locator('article').count(),count);
    });
    await step(width+' · прямий запуск із карток та списку',async()=>{
      for (const view of ['grid','list']) {
        await press('[data-view='+view+']');
        assert.equal(await p.locator('dialog,[data-demo]').count(),0);
        assert.deepEqual(await p.locator('article a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
          ['https://windows.edvault.online/','blogger','https://startup.edvault.online/']);
        for (const cover of await p.locator('.cover').all()) {
          await cover.scrollIntoViewIfNeeded();
          assert.ok(await cover.evaluate(el=>{
            const box=el.getBoundingClientRect();
            return document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)?.closest('a')===el.parentElement.querySelector('.launch');
          }));
        }
      }
    });
    await ctx.close();
  }
  assert.deepEqual(errors,[]);
} finally { await browser.close(); server.close(); }
