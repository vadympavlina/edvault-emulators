// Перевірка адаптивної панелі студії. Запуск через node tests/blogger-studio-e2e.mjs.
import assert from 'node:assert/strict';
import { startServer, launch, newPage, step } from './_harness.mjs';

const server = await startServer(), browser = await launch(), errors = [];
try {
  const p = await newPage(await browser.newContext({ viewport: { width: 390, height: 844 } }), errors);
  p.setDefaultTimeout(9000);
  await p.goto(server.url + '/blogger');
  const controls = p.locator('#game-controls');
  await step('час і перехід до профілю з мобільної панелі', async () => {
    await p.click('.controls-open');
    await p.click('[data-speed="0"]');
    await p.click('[data-jump="evening"]');
    assert.equal(await controls.locator('.pn-time b').innerText(), '18:00');
    await p.click('[data-channel="likeer"]');
    assert.equal(await controls.isVisible(), false);
    await p.click('[data-act="lk.signup"]');
    assert.match(await p.innerText('.step-count'), /1 із 4/);
    await p.click('.homebar');
    await p.click('.controls-open');
    await p.keyboard.press('Escape');
    assert.equal(await controls.isVisible(), false);
    assert.equal(await p.innerText('.hm-clock b'), '18:00');
  });
  await step('поворот екрана з відкритою панеллю та зміна ширини', async () => {
    await p.click('.controls-open');
    for (const width of [850, 1366, 1041, 768, 320]) {
      await p.setViewportSize({width, height: 720});
      if (width > 760) await p.waitForSelector('.stage .channels');
      else await p.click('.controls-open');
      assert.equal(await p.locator('[data-channel="tg"]').isVisible(), true);
      assert.equal(await p.locator('.panel').count(), 1);
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      assert.equal(await p.locator('.panel').evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
    }
    await p.click('[data-channel="tg"]');
    await p.waitForSelector('[data-scroll="tgchats"]');
    assert.deepEqual(errors, []);
  });
} finally {
  await browser.close();
  server.close();
}
