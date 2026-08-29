const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const ROOT_URL = process.env.GGAME_PROJECT_ROOT_URL
  || 'http://127.0.0.1:4198/项目/GGame/GGame游戏研发/游戏项目分支/';

const GAMES = [
  ['gcd', '连连看/公约数列.html'],
  ['black-white', '黑白迭代/index.html'],
  ['fold-color', '缤纷叠影/index.html'],
  ['number-puzzle', '数字华容道/index.html'],
  ['nebula', '星云穿越/index.html'],
  ['brush-world', '蜂巢一笔/index.html'],
  ['sand-blocks', '沙画方块/index.html'],
  ['one-shutter', '一秒快门/index.html'],
  ['light-cruise', '光点巡航/index.html'],
  ['magic-wall-spot', '镜像裂隙/index.html'],
  ['snake-weave', '结绳立方/index.html'],
  ['tangshi', '唐诗华容道/唐诗华容道.html'],
  ['hex-speed', '六边速滑/index.html'],
  ['operator-factory', '算符工厂/index.html'],
  ['rotate-array', '旋转数阵/index.html'],
  ['calendar', '日历拼图/index.html'],
  ['arrow-field', '箭阵谜域/index.html']
];

const VIEWPORTS = [
  { name: 'standard', width: 390, height: 844 },
  { name: 'compact', width: 360, height: 780 }
];

(async () => {
  const browser = await chromium.launch({ headless: true });
  const failures = [];

  try {
    for (const viewport of VIEWPORTS) {
      const page = await browser.newPage({ viewport });

      for (const [gameId, relativePath] of GAMES) {
        process.stdout.write(`检查返回键安全区 ${viewport.name} ${gameId}\n`);
        const url = new URL(relativePath, ROOT_URL);
        url.searchParams.set('from', 'ggame-2d-hub');
        url.searchParams.set('gameId', gameId);
        url.searchParams.set('level', '79');
        await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 20000 });

        const nativeStart = page.locator('[data-ggame-native-start]');
        await nativeStart.waitFor({ state: 'visible', timeout: 7000 });
        await nativeStart.evaluate(element => element.click());
        await page.waitForSelector('body[data-ggame-active-level="79"]', { timeout: 7000 });
        await page.waitForTimeout(520);

        const result = await page.evaluate(() => {
          const button = document.getElementById('hubReturnBtn');
          if (!button) return { missingButton: true, overlaps: [], wrappedHeadings: [] };

          const rect = button.getBoundingClientRect();
          const clearance = 6;
          const safeRect = {
            left: rect.left - clearance,
            right: rect.right + clearance,
            top: rect.top - clearance,
            bottom: rect.bottom + clearance
          };
          const overlaps = [];
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let node;

          while ((node = walker.nextNode())) {
            const parent = node.parentElement;
            const text = node.nodeValue.trim().replace(/\s+/g, ' ');
            if (!parent || !text) continue;
            if (parent.closest('#hubReturnBtn, [data-ggame-level-picker], .ggame-level-dialog, #welcome-mask')) continue;

            const style = getComputedStyle(parent);
            const visible = (!parent.checkVisibility || parent.checkVisibility({
              checkOpacity: true,
              checkVisibilityCSS: true
            })) && style.display !== 'none'
              && style.visibility !== 'hidden'
              && Number(style.opacity) !== 0;
            if (!visible) continue;

            const range = document.createRange();
            range.selectNodeContents(node);
            const intersects = [...range.getClientRects()].some(textRect =>
              textRect.width > 0
              && textRect.height > 0
              && textRect.left < safeRect.right
              && textRect.right > safeRect.left
              && textRect.top < safeRect.bottom
              && textRect.bottom > safeRect.top
            );
            if (!intersects) continue;

            overlaps.push({
              text: text.slice(0, 40),
              tag: parent.tagName.toLowerCase(),
              id: parent.id,
              className: typeof parent.className === 'string' ? parent.className : ''
            });
          }

          const wrappedHeadings = [...document.querySelectorAll('h1')].flatMap(heading => {
            if (heading.closest('#welcome-mask')) return [];
            const style = getComputedStyle(heading);
            if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return [];
            const range = document.createRange();
            range.selectNodeContents(heading);
            const lineTops = new Set(
              [...range.getClientRects()]
                .filter(line => line.width > 0 && line.height > 0)
                .map(line => Math.round(line.top))
            );
            return lineTops.size > 1
              ? [{ text: heading.textContent.trim().replace(/\s+/g, ' '), lines: lineTops.size }]
              : [];
          });

          return {
            missingButton: false,
            button: {
              left: Math.round(rect.left),
              top: Math.round(rect.top),
              right: Math.round(rect.right),
              bottom: Math.round(rect.bottom)
            },
            overlaps,
            wrappedHeadings
          };
        });

        if (result.missingButton || result.overlaps.length || result.wrappedHeadings.length) {
          failures.push({ viewport: viewport.name, gameId, ...result });
        }
      }

      await page.close();
    }
  } finally {
    await browser.close();
  }

  assert.deepEqual(
    failures,
    [],
    `返回键缺失、与可见文字的 6px 安全区重叠，或修复后标题被挤成多行：\n${JSON.stringify(failures, null, 2)}`
  );
  process.stdout.write('17 个游戏在两档手机尺寸下，返回键均与所有可见文字保持至少 6px 间距，且标题未被挤换行\n');
})().catch(error => {
  console.error(error);
  process.exit(1);
});
