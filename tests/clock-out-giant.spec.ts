import { test, expect } from "./fixtures";

test("Clock Out 3D • miniature city actions and office round trip", async ({ page, isMobile }) => {
  test.setTimeout(240_000);
  page.setDefaultTimeout(30_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  // Start with a returning player's unlocked map menu. Use the normal map
  // selection and the original sand bomb mechanic to come back to the office.
  await page.addInitScript(() => {
    localStorage.setItem("clock-out-2", JSON.stringify({ breached: true, bought: [4] }));
  });
  await page.goto("/play/clock-out-3d/index.html");
  const tap = async (selector: string) => {
    const button = page.locator(selector);
    if (isMobile) await button.tap();
    else await button.click();
  };
  const giant = page.locator("#giant");
  const focus = page.locator("#giantTarget");
  const score = page.locator("#score");
  const action = async (name: string, key: string) => {
    if (isMobile) await tap(`[data-move="${name}"]`);
    else await page.keyboard.press(key);
    await expect(giant).toHaveAttribute("data-action", "", { timeout: 30_000 });
  };
  await tap("#maps");
  await tap('#body aside button:has-text("微缩城市")');
  await expect(focus).toContainText("可拔 · 小镇钟楼", { timeout: 30_000 });

  await action("lift", "e");
  await expect(focus).toContainText("举起 · 小镇钟楼");
  await expect(page.locator('[data-move="lift"]')).toContainText("放下");
  await action("lift", "e");
  await expect(focus).toContainText("可拔 · 小镇钟楼");
  await expect(score).toHaveText("0");
  await action("punch", "f");
  await expect(score).toHaveText("970");
  await tap("#stop");
  await tap('#body button:text("重置场景")');
  await tap("#primary");
  await expect(score).toHaveText("0");
  await action("stomp", "q");
  await expect(page.locator("#streak")).toContainText("连击");
  expect(Number((await score.innerText()).replaceAll(",", ""))).toBeGreaterThan(970);

  await tap("#giantSwitch");
  await tap('.slot[aria-label="沙炸弹"]');
  if (isMobile) await tap("#use");
  else await page.keyboard.press("f");
  await tap("#maps");
  await tap('#body aside button:has-text("写字楼")');
  await expect(page.locator("#area")).toHaveText("办公区", { timeout: 30_000 });
  await expect(giant).toHaveCount(0);
  await tap('.slot[aria-label="重锤"]');
  await expect(page.locator("#equipped")).toHaveText("重锤");
  await tap("#challenges");
  await tap('[data-mode="trial"]');
  await expect(page.locator("#modeLabel")).toHaveText("限时拆除");
  expect(errors).toEqual([]);
});

test("Clock Out 3D • dragging the joystick over punch does not attack", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Touch gesture");
  test.setTimeout(90_000);
  await page.addInitScript(() => localStorage.setItem("clock-out-2", JSON.stringify({ map: 8 })));
  await page.goto("/play/clock-out-3d/index.html");
  const giant = page.locator("#giant");
  const score = page.locator("#score");
  await expect(page.locator("#giantTarget")).toContainText("小镇钟楼", { timeout: 30_000 });
  // Drag from the joystick onto the attack button. Releasing a movement
  // pointer must not trigger an attack, even if it ends over the button.
  const session = await page.context().newCDPSession(page);
  const stick = await page.locator("#stick").boundingBox();
  const punch = await page.locator('[data-move="punch"]').boundingBox();
  const finger = (x: number, y: number) => [{ x, y }];
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: finger(stick!.x + stick!.width / 2, stick!.y + stick!.height / 2),
  });
  await session.send("Input.dispatchTouchEvent", {
    type: "touchMove",
    touchPoints: finger(punch!.x + 20, punch!.y + 20),
  });
  await expect(page.locator("#giantTarget")).not.toContainText("小镇钟楼");
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await session.detach();
  await expect(page.locator("#stick span")).toHaveCSS("transform", "none");
  expect(await giant.getAttribute("data-action")).toBeFalsy();
  await expect(score).toHaveText("0");
  await page.locator("#stop").tap();
  await expect(page.locator("#dialogTitle")).toHaveText("暂停游戏");
});
