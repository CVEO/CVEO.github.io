import { test, expect } from '@playwright/test'

test.beforeEach(async ({page}) => {
  await page.goto('/research/#kg-graph')
  await page.locator('[data-mode=map]').click()
  await expect(page.locator('#kg-world')).toHaveCSS('transform', /^matrix/)
  await expect(page.locator('#kg-title')).toBeInViewport()
})

test('节点圆心命中自身，鼠标与触屏均能点选 FACTS', async ({page, hasTouch}) => {
  const missed = await page.locator('.kg-node').evaluateAll(nodes => nodes.flatMap(node => {
    const r = node.querySelector('.kg-shape')!.getBoundingClientRect()
    const hit = document.elementFromPoint(r.x + r.width/2, r.y + r.height/2)?.closest('[data-node]')
    return hit === node ? [] : [node.getAttribute('data-node')]
  }))
  expect(missed).toEqual([])
  const r = (await page.locator('[data-node="paper-our/facts"] .kg-shape').boundingBox())!
  const x = r.x + r.width/2, y = r.y + r.height/2
  if (hasTouch) await page.touchscreen.tap(x, y)
  else await page.mouse.click(x, y)
  await expect(page.locator('#kg-detail-link')).toHaveAttribute('href','/papers/facts/')
  if (hasTouch) {
    const stage = (await page.locator('#kg-stage').boundingBox())!
    const detail = (await page.locator('#kg-detail').boundingBox())!
    expect(detail.y).toBeGreaterThanOrEqual(stage.y + stage.height)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('#kg-detail')).toBeHidden()
})

test('按名定位和连续分类筛选同步更新节点、连线与详情', async ({page}) => {
  await page.locator('#kg-picker').selectOption('paper-our/mssdf')
  await expect(page.locator('#kg-detail-link')).toHaveAttribute('href','/papers/mssdf/')
  for (const type of ['paper','award','paper','award']) {
    await page.locator('.kg-legend-btn[data-type="'+type+'"]').click()
    await expect(page.locator('#kg-detail')).toBeHidden()
    const errors = await page.evaluate(()=>{
      const hidden = new Set([...document.querySelectorAll('.kg-node.kg-hidden')].map(n=>n.getAttribute('data-node')))
      return [...document.querySelectorAll('.kg-edge')].filter(e =>
        e.classList.contains('kg-hidden') !== (hidden.has(e.getAttribute('data-s')) || hidden.has(e.getAttribute('data-t')))
      ).length
    })
    expect(errors).toBe(0)
  }
})

test('方向聚焦、缩放复位与全屏工具栏', async ({page}) => {
  const transform = () => page.locator('#kg-world').evaluate(el => getComputedStyle(el).transform)
  const initial = await transform()
  await page.locator('[data-sector="dir-1"]').click()
  await expect(page.locator('#kg-detail-title')).toContainText('三维遥感重建')
  expect(await transform()).not.toBe(initial)
  await page.locator('#kg-zoom-reset').click()
  expect(await transform()).toBe(initial)
  if (await page.evaluate(()=> document.fullscreenEnabled)) {
    await page.locator('#kg-fullscreen').click()
    await expect(page.locator('#knowledge-graph:fullscreen #kg-zoom-reset')).toBeVisible()
    await page.locator('#kg-fullscreen').click()
    await expect(page.locator('#knowledge-graph:fullscreen')).toHaveCount(0)
  }
})

test('浏览图谱时默认允许页面滚动，合作论文入口定位到目录顶部', async ({page, hasTouch}) => {
  const stage = page.locator('#kg-stage')
  const initial = await page.evaluate(()=>scrollY)
  const transform = await page.locator('#kg-world').evaluate(el => getComputedStyle(el).transform)
  const box = (await stage.boundingBox())!
  const x = box.x + 28, y = box.y + 208
  if (hasTouch) {
    const session = await page.context().newCDPSession(page)
    await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    for (let i = 1; i <= 6; i++) {
      await session.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-15*i}]})
    }
    await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  } else {
    await page.mouse.move(x,y)
    await page.mouse.wheel(0,140)
  }
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(initial)
  await expect(page.locator('#kg-world')).toHaveCSS('transform',transform)
  await page.locator('#kg-graph a[href="#collaborative"]').click()
  await expect(page.locator('#work-query')).toBeInViewport()
  await expect(page.locator('#work-source-filter')).toHaveValue('collab')
})
