import { expect, test } from '@playwright/test';

for (const { path, next, previous, skip, street, jelly, play } of [
  { path: '/', next: 'Next exhibit', previous: 'Previous exhibit', skip: 'Skip to all games', street: 'The Street Downstairs', jelly: 'Jelly Worms', play: 'Play this game' },
  { path: '/zh', next: '下一个展品', previous: '上一个展品', skip: '跳过，浏览全部', street: '楼下那条街', jelly: '果冻虫回家', play: '进入游戏' },
]) {
  test(`showroom can be browsed or skipped from ${path}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(path);
    const region = page.getByRole('region').filter({ has: page.locator('#showroom-title') });
    const prefix = path === '/zh' ? '/zh' : '';
    await expect(region.getByRole('link', { name: new RegExp(play) })).toHaveAttribute('href', prefix + '/games/starlight-keeper');
    await region.getByRole('button', { name: next }).click();
    await expect(region.getByRole('heading', { name: street })).toBeVisible();
    await expect(region.getByRole('link', { name: new RegExp(play) })).toHaveAttribute('href', prefix + '/games/street-downstairs');
    await region.getByRole('button', { name: previous }).click();
    await region.getByRole('button', { name: previous }).click();
    await expect(region.getByRole('button', { name: jelly })).toHaveAttribute('aria-pressed', 'true');
    await region.getByRole('link', { name: skip }).click();
    await expect(page).toHaveURL(/#discover$/);
    await expect(page.locator('#discover')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await region.getByRole('link', { name: new RegExp(play) }).click();
    await expect(page).toHaveURL(new RegExp(prefix + '/games/jelly-worms$'));
    expect(errors).toEqual([]);
  });
}
