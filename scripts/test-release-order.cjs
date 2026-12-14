/* eslint-disable @typescript-eslint/no-require-imports -- this standalone release check is CommonJS. */
const assert = require('node:assert/strict');
const { chromium } = require('@playwright/test');

(async () => {
  const executablePath = process.env.TEST_CHROMIUM_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : { channel: 'chrome' });
  const base = process.env.TEST_BASE_URL || 'http://localhost:4317';
  try {
    for (const viewport of [{ width: 1366, height: 768 }, { width: 375, height: 812 }]) {
      const page = await browser.newPage({ viewport, hasTouch: viewport.width === 375, isMobile: viewport.width === 375 });
      for (const prefix of ['', '/zh']) {
        const clockOut = prefix + '/games/clock-out-3d';
        const apocalypse = prefix + '/games/apocalypse30';
        const street = prefix + '/games/street-downstairs';
        const jelly = prefix + '/games/jelly-worms';
        await page.goto(base + (prefix || '/'));
        await page.locator('#latest-home-title').waitFor();
        assert.match(await page.locator('#latest-home-title').innerText(), /Clock Out 3D|暴力下班/);
        for (const selector of ['.headliner-grid .game-tile', '.discovery .game-tile']) {
          assert.equal(await page.locator(selector).first().locator('a').first().getAttribute('href'), clockOut);
        }
        for (const [path, expected] of [['/games', clockOut], ['/category/action', clockOut], ['/category/strategy', apocalypse], ['/category/casual', street], ['/category/puzzle', jelly]]) {
          await page.goto(base + prefix + path);
          assert.equal(await page.locator('.game-tile').first().locator('a').first().getAttribute('href'), expected);
        }
        await page.goto(base + clockOut);
        await page.frameLocator('iframe[data-game-fullscreen-target]').locator('#challenges').waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.goto(base + apocalypse);
        await page.frameLocator('iframe[data-game-fullscreen-target]').getByRole('button', {name:/醒来/}).waitFor();
        await page.goto(base + street);
        const frame = page.frameLocator('iframe[data-game-fullscreen-target]');
        await frame.locator('#map').waitFor();
        await frame.getByRole('button', { name: '全区地图' }).click();
        await frame.locator('#dialog').waitFor();
        await frame.getByRole('button', { name: '关闭' }).click();
        await frame.locator('#advance').click();
        if (await frame.locator('#dialog').isVisible()) await frame.getByRole('button', { name: '关闭' }).click();
        await frame.locator('#journal').click();
        await frame.getByRole('heading', { name: '街区账本' }).waitFor();
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      }
      await page.close();
    }
    const response = await fetch(base + '/sitemap.xml');
    const sitemap = await response.text();
    for (const prefix of ['', '/zh']) {assert.ok(sitemap.includes('https://gamevado.com' + prefix + '/games/street-downstairs'));assert.ok(sitemap.includes('https://gamevado.com' + prefix + '/games/apocalypse30'));}
    console.log('PASS: EN/ZH desktop and mobile release order, Street map and daily ledger, sitemap inclusion');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
