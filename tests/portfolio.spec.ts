import { expect, test } from '@playwright/test';

test('首页提供键盘可用的 PDF 下载和联系入口', async ({ page, request }) => {
  await page.goto('/');
  const about = page.locator('#about');
  await expect(about.getByRole('link', { name: /查看完整案例/ })).toHaveCount(0);
  const link = page.getByRole('link', { name: /下载简历/ });
  for (let i = 0; i < 25 && !(await link.evaluate(el => el === document.activeElement)); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(link).toBeFocused();
  expect(await link.evaluate(el => getComputedStyle(el).boxShadow)).not.toBe('none');
  const downloadEvent = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe('谢擎宇-体验设计师简历.pdf');
  expect(await download.failure()).toBeNull();
  const response = await request.get('/resume/xie-qingyu-resume.pdf');
  expect(response.ok()).toBeTruthy();
  expect(response.headers()['content-type']).toContain('application/pdf');
  expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  for (const width of [1440, 1280, 1010, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await about.screenshot({ path: `/private/tmp/portfolio-about-${width}.png` });
  }
});

for (const width of [1440, 1280, 1010, 390]) {
  test(`首页和案例在 ${width}px 无横向溢出`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 900 });
    for (const path of ['/', '/work/low-altitude-operations/', '/work/real-estate-gis/', '/work/edgecase-planner/', '/work/brand-system/', '/work/execution-query/']) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      await expect(page.locator('h1')).toHaveCount(1);
    }
  });
}

test('窄屏隐藏三个 iframe 并保留完整原型入口', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/real-estate-gis/');
  await expect(page.locator('iframe')).toHaveCount(3);
  for (const iframe of await page.locator('iframe').all()) {
    await expect(iframe).toBeHidden();
  }
  await expect(page.getByRole('link', { name: /打开完整/ })).toHaveCount(3);
});

test('执行网案例展示人工接管、批量状态和三张导出表', async ({ page }) => {
  await page.goto('/work/execution-query/');
  await expect(page.locator('h1')).toHaveText('执行网查询助手');
  const ids = await page.locator('.case-section').evaluateAll((sections) =>
    sections.map((section) => section.id),
  );
  expect(ids).toEqual([
    'origin', 'split', 'flow', 'evidence',
  ]);
  await expect(page.locator('[data-evidence-kind="real-product-synthetic-data"]')).toHaveCount(5);
  await expect(page.locator('#flow')).toContainText('安全验证由人完成');
  await expect(page.locator('#split .eq-bridge__node')).toHaveCount(3);
  for (const id of ['breakage', 'decision', 'result', 'system']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
  await expect(page.locator('#system')).toContainText('变化比较');
  await expect(page.locator('#system')).toContainText('本次未见');
  await expect(page.locator('#system')).toContainText('未完成');
  await expect(page.locator('#evidence [data-field-trial]')).toContainText('两项任务');
  await expect(page.locator('#evidence [data-field-trial]')).toContainText('1 / 1 详情');
  await expect(page.locator('#evidence [data-field-trial]')).toContainText('2 / 2 项完成、0 项失败');
  await expect(page.locator('#evidence')).toContainText('2026 年 9 月 12 日');
  const publicCopy = await page.locator('main').innerText();
  expect(publicCopy).not.toMatch(/[：:—–]/);
  expect(publicCopy).not.toMatch(/不是.{0,30}而是|并非.{0,30}而是|不在于.{0,30}而在于|与其说.{0,30}不如说|看似.{0,30}实则/);
});

test('跳到主要内容和核心入口可通过键盘访问', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '跳到主要内容' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
  await expect(page.locator('#main')).toBeFocused();
  const firstCase = page.getByRole('link', { name: '打开房产 GIS 体验重构', exact: true });
  await expect(firstCase).toBeVisible();
  await firstCase.focus();
  await expect(firstCase).toBeFocused();
  await expect(page.getByRole('link', { name: /second988@qq.com/ }).first()).toBeVisible();
});

test('首页折页之间不显示橙色标记', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.project-fold__marker')).toHaveCount(0);
});

test('低空智航界面集锦独立选图，可暂停并支持减弱动效', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/work/low-altitude-operations/');
  const gallery = page.locator('#gallery');
  const viewport = gallery.getByRole('group', { name: '界面集锦' });
  const figures = viewport.locator('figure:not([aria-hidden])');
  const cards = figures.locator('img');
  const gallerySources = await cards.evaluateAll(images => images.map(image => image.getAttribute('src')));
  const bodySources = await page.locator('main .media-stage img').evaluateAll(images =>
    images.filter(image => !image.closest('#gallery')).map(image => image.getAttribute('src')),
  );

  expect(new Set(gallerySources).size).toBe(8);
  expect(gallerySources.every(src => !bodySources.includes(src))).toBeTruthy();
  await expect(figures.getByText('巡查成果', { exact: true })).toHaveCount(1);
  await expect(figures.getByText('多屏直播', { exact: true })).toHaveCount(0);

  const galleryFramesFitImages = await cards.evaluateAll(images => images.every(image => {
    const frame = image.parentElement?.getBoundingClientRect();
    const imageRect = image.getBoundingClientRect();
    return frame && Math.abs(frame.y - imageRect.y) <= 1 &&
      Math.abs(frame.height - imageRect.height) <= 1;
  }));
  expect(galleryFramesFitImages).toBeTruthy();

  await viewport.scrollIntoViewIfNeeded();
  const left = () => viewport.evaluate(element => element.scrollLeft);
  await expect.poll(left).toBeGreaterThan(10);
  await gallery.getByRole('button', { name: '暂停滚动' }).click();
  await expect(gallery.getByRole('button', { name: '播放滚动' })).toBeVisible();
  const pausedAt = await left();
  await viewport.evaluate(() => new Promise<void>(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  }));
  expect(await left()).toBe(pausedAt);

  await gallery.getByRole('button', { name: '下一张界面' }).click();
  await expect.poll(left).toBeGreaterThan(pausedAt + 10);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(gallery.getByRole('button', { name: /滚动/ })).toHaveCount(0);
  await expect(viewport.locator('figure')).toHaveCount(8);
  await viewport.focus();
  await page.keyboard.press('Home');
  const beforeArrow = await left();
  await page.keyboard.press('ArrowRight');
  await expect.poll(left).not.toBe(beforeArrow);
});

test('作品媒体不显示右键菜单或允许拖拽，普通区域不受影响', async ({ page }) => {
  const casePaths = [
    '/work/low-altitude-operations/',
    '/work/real-estate-gis/',
    '/work/edgecase-planner/',
    '/work/brand-system/',
    '/work/execution-query/',
  ];

  for (const path of casePaths) {
    await page.goto(path);
    const allCaseMediaAreProtected = await page.locator('main img, main video').evaluateAll((elements) =>
      elements.length > 0 && elements.every((element) => element.closest('[data-protected-media]')),
    );
    expect(allCaseMediaAreProtected).toBeTruthy();
  }

  await page.goto('/work/real-estate-gis/');
  const image = page.locator('.media-stage img').first();
  const contextMenuAllowed = await image.evaluate((element) =>
    element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })),
  );
  const dragAllowed = await image.evaluate((element) =>
    element.dispatchEvent(new DragEvent('dragstart', { bubbles: true, cancelable: true })),
  );

  expect(contextMenuAllowed).toBeFalsy();
  expect(dragAllowed).toBeFalsy();

  const ordinaryContextMenuAllowed = await page.locator('body').evaluate((element) =>
    element.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })),
  );
  expect(ordinaryContextMenuAllowed).toBeTruthy();
});

test('三个原型深链可独立打开', async ({ request }) => {
  const paths = [
    '/projects/real-estate-gis/prototypes/map/index.html?restore=1&building=宇济一号&code=17幢',
    '/projects/real-estate-gis/prototypes/building/index.html?building=宇济一号&code=17幢&owner=1&room=1501',
    '/projects/real-estate-gis/prototypes/task/index.html?building=宇济一号&code=17幢&from=gis&step=3&view=cards&filter=review',
  ];

  for (const path of paths) {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    expect(response.headers()['content-type']).toContain('text/html');
  }
});

test('案例主标题使用文章型固定字阶', async ({ page }) => {
  await page.setViewportSize({ width: 1033, height: 735 });
  await page.goto('/work/real-estate-gis/');
  await expect(page.locator('.case-hero h1')).toHaveCSS('font-size', '44px');
  await expect(page.locator('.case-hero h1')).toHaveCSS('font-weight', '400');

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.case-hero h1')).toHaveCSS('font-size', '40px');
});

test('案例章节标题与导语保持一档层级差', async ({ page }) => {
  await page.setViewportSize({ width: 837, height: 735 });
  await page.goto('/work/real-estate-gis/#building');
  const section = page.locator('#building .case-section__header');
  await expect(section.locator('h2')).toHaveCSS('font-size', '26px');
  await expect(section.locator('h2')).toHaveCSS('font-weight', '400');
  await expect(section.locator('p:not(.case-section__label)')).toHaveCSS('font-size', '20px');
});

for (const section of ['building', 'map']) {
  test(`GIS ${section} 对照图无白底、同排等高且图注对齐`, async ({ page }) => {
    await page.setViewportSize({ width: 1305, height: 593 });
    await page.goto(`/work/real-estate-gis/#${section}`);
    await page.evaluate(() => document.fonts.ready);
    const figures = page.locator(`#${section} .evidence-grid .media-stage`);
    await expect(figures).toHaveCount(2);
    for (const figure of await figures.all()) {
      await expect(figure.locator('.media-stage__frame')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(figure.locator('img')).toHaveCSS('object-fit', 'cover');
    }
    const [before, after] = await figures.evaluateAll((stages) => stages.map((stage) => {
      const frame = stage.querySelector('.media-stage__frame')!.getBoundingClientRect();
      const [label, caption] = stage.querySelector('.media-stage__caption')!.children;
      const labelRect = label.getBoundingClientRect();
      const captionRect = caption.getBoundingClientRect();
      return {
        ratio: frame.width / frame.height,
        imageTop: frame.top,
        imageHeight: frame.height,
        captionTop: captionRect.top,
        gap: captionRect.left - labelRect.right,
      };
    }));
    expect(before.ratio).toBeCloseTo(16 / 10, 2);
    expect(after.ratio).toBeCloseTo(16 / 10, 2);
    expect(after.imageTop).toBeCloseTo(before.imageTop, 1);
    expect(after.imageHeight).toBeCloseTo(before.imageHeight, 1);
    expect(after.captionTop).toBeCloseTo(before.captionTop, 1);
    expect(after.gap).toBeCloseTo(before.gap, 1);
  });
}

test('Arco 独立评审展示操作结果并链接原页面', async ({ page }) => {
  await page.goto('/work/edgecase-planner/#arco');
  await expect(page.locator('#arco li')).toHaveCount(3);
  await expect(page.locator('#arco').getByRole('link', { name: '打开官方演示 ↗' })).toHaveAttribute('href', 'https://react-pro.arco.design/form/step');
  await expect(page.locator('#arco')).toContainText('链接填入 not-a-url');
  await expect(page.locator('[data-demo="context"], video')).toHaveCount(0);
  for (const width of [1129, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.locator('#arco ol')).toHaveCSS('gap', '32px');
    await page.locator('#arco').screenshot({path: `/private/tmp/edgecase-arco-${width}.png`});
  }
});

test('分页示意展示历史选择丢失', async ({ page }) => {
  await page.goto('/work/edgecase-planner/');
  for (const [section, count] of [['origin', '已选 0 项']]) {
    const demo = page.locator(`#${section} [data-demo="selection"]`);
    await demo.getByLabel('全选').check();
    await expect(demo.locator('[data-count]')).toHaveText('已选 3 项');
    await demo.getByRole('button', { name: '2', exact: true }).click();
    await demo.getByRole('button', { name: '1', exact: true }).click();
    await expect(demo.locator('[data-count]')).toHaveText(count);
    await expect(demo.getByLabel('全选')).toBeChecked({ checked: section === 'method' });
  }
});

test('AI 评审案例按经验、方法和验证连续展开', async ({ page }) => {
  await page.goto('/work/edgecase-planner/');
  const ids = await page.locator('.case-section').evaluateAll((sections) =>
    sections.map((section) => section.id),
  );
  expect(ids).toEqual([
    'origin', 'cases', 'calendar', 'verify',
  ]);
  await expect(page.getByRole('link', { name: '↑ 返回开头，继续阅读' })).toHaveCount(0);
  for (const id of ['direction', 'method', 'flight', 'evolution', 'arco', 'boundary']) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
});

test('巡查架构图在窄屏保留有任务的日期与状态', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/work/edgecase-planner/#calendar');
  const comparison = page.locator('#calendar .arch-compare');
  await expect(comparison.locator('.arch-event.is-ok')).toBeVisible();
  await expect(comparison.locator('.arch-cal-cells .is-ok')).toBeVisible();
  await expect(comparison.locator('.arch-cal-cells .is-fail')).toBeVisible();
});


test('新增案例模块的间距与布局实际生效', async ({ page }) => {
  await page.goto('/work/edgecase-planner/');
  await expect(page.locator('#method [data-demo="selection"]')).toHaveCount(0);
  for (const width of [1129, 390]) {
    await page.setViewportSize({width, height: 900});
    const example = page.locator('#evolution.method-example');
    await expect(example).toHaveCSS('display', 'grid');
    await expect(example).toHaveCSS('row-gap', width === 390 ? '24px' : '48px');
    await expect(page.locator('#evolution .example-copy')).toHaveCSS('row-gap', '16px');
    const bounds = await example.evaluate(el => {
      const [demo, copy] = Array.from(el.children).map(child => child.getBoundingClientRect());
      return { vertical: copy.top - demo.bottom, horizontal: copy.left - demo.right };
    });
    expect(width === 390 ? bounds.vertical : bounds.horizontal).toBeGreaterThanOrEqual(23);
    await page.locator('#evolution').screenshot({path: `/private/tmp/edgecase-spacing-${width}.png`});
  }
});
