const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const baseURL = process.env.GGAME_2D_BASE_URL
    || 'http://127.0.0.1:4198/项目/GGame/GGame二维游戏大厅/';
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  const errors = [];

  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));

  try {
    await page.goto(baseURL, { waitUntil: 'networkidle' });

    assert.equal(await page.title(), '最强大脑 项目组办公室');
    assert.equal(await page.locator('.brand-title-main').count(), 0);
    assert.equal(await page.locator('.brand-title-sub').innerText(), '项目组办公室');
    assert.equal(await page.locator('#enter-lobby span').innerText(), '开始挑战');
    assert.equal(await page.getByText('G·GAME / COGNITIVE ARENA', { exact: true }).count(), 0);
    assert.equal(await page.getByText('聚焦 · 推演 · 破局', { exact: true }).count(), 0);
    assert.equal(await page.getByText('六维能力大厅', { exact: true }).count(), 0);

    const logo = page.locator('.start-brand-logo');
    await logo.evaluate(async image => image.decode());
    const logoState = await logo.evaluate(image => ({
      src: image.getAttribute('src'),
      loaded: image.complete && image.naturalWidth > 0 && image.naturalHeight > 0
    }));
    assert.match(logoState.src, /strongest-brain-office-logo\.png$/);
    assert.equal(logoState.loaded, true);

    const logoRect = await logo.boundingBox();
    const officeRect = await page.locator('.brand-title-sub').boundingBox();
    const cardRect = await page.locator('.start-card').boundingBox();
    assert.ok(logoRect.width >= 320, `logo should be enlarged, got ${logoRect.width}px`);
    assert.ok(logoRect.width <= cardRect.width - 8, 'logo should stay inside the start card');
    assert.ok(logoRect.height >= 170, `logo should retain a prominent triangle, got ${logoRect.height}px`);
    assert.ok(officeRect.y <= logoRect.y + logoRect.height + 2, '项目组办公室应紧贴三角 Logo 下方');
    assert.ok(officeRect.y >= logoRect.y + logoRect.height - 28, '项目组办公室不应过度压住 Logo');

    assert.equal(await page.locator('#enter-lobby').isVisible(), true);
    await page.locator('#enter-lobby').click();
    assert.equal(await page.locator('#ability-screen').isVisible(), true);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
    await browser.close();
  }

  process.stdout.write('start office branding passed\n');
})().catch(error => {
  console.error(error);
  process.exit(1);
});
