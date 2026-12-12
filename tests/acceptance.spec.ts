import { test, expect } from '@playwright/test'

test('旧索引、论文目录和双来源检索使用同一套条件', async ({page})=>{
  for(const hash of ['#kg-graph?view=index','#papers']){
    await page.goto('/research/'+hash)
    await expect(page.locator('#matches')).toContainText('111 篇')
    for(const [word,count] of Object.entries({'HR-Pairs':1,RoofMapSet:1,'3DMender':3,'黄河流域植被':1,'Chen, Guanzhou':50,FACTS:1})){
      await page.locator('#work-query').fill(word)
      await expect(page.locator('#matches')).toHaveText(new RegExp('^'+count+' 篇'))
    }
  }
  for(const [hash,count] of [['#our','64'],['#collaborative','47']]){
    await page.goto('/research/'+hash)
    await expect(page.locator('#matches')).toContainText(count+' 篇')
  }
  await page.goto('/research/#kg-graph?view=index&paper=facts')
  await expect(page.locator('#work-name')).toHaveText('FACTS')
  await page.locator('#work-query').fill('MSSDF')
  await page.reload()
  await expect(page.locator('#work-query')).toHaveValue('MSSDF')
  await page.locator('#work-page').click()
  await expect(page).toHaveURL(/\/papers\/mssdf\/$/)
  await page.locator('#paper-return').click()
  await expect(page.locator('#work-query')).toHaveValue('MSSDF')
  await expect(page.locator('#work-page')).toBeInViewport()
})

test('分页与条目定位可恢复，只记录年份的题录不显示假月份',async({page})=>{
  await page.goto('/research/#papers')
  await expect(page.locator('#research-tabs')).toBeInViewport({ratio:1})
  await expect(page.locator('#work-query')).toBeInViewport({ratio:1})
  await page.locator('#next-work').click()
  const entry=page.locator('#work-list > a').nth(3)
  const target=await entry.getAttribute('href')
  await entry.click()
  await page.reload()
  await expect(page.locator('#matches')).toContainText('2 /')
  await expect(page.locator('#work-page')).toHaveAttribute('href',target!)
  await page.goto('/research/#papers?paper=1634311b50994b73')
  await expect(page.locator('#work-meta')).toHaveText(/^2006 ·/)
  await expect(page.locator('#work-list [aria-current] small').first()).toHaveText(/^2006 ·/)
})

test('语言切换保留原页签与非精选题录，手机英文菜单响应 Esc',async({page,hasTouch})=>{
  for(const route of ['/research/#open','/papers/1634311b50994b73/']){
    await page.goto(route)
    await page.locator('#language').click()
    await expect(page).toHaveURL(new RegExp(route.includes('open')?'/en/research/$':'/en'+route+'$'))
    if(hasTouch) {
      const menu=page.locator('header summary')
      await menu.click()
      await page.keyboard.press('Escape')
      await expect(page.locator('header details')).not.toHaveAttribute('open','')
      await expect(menu).toBeFocused()
    }
    await page.locator('#language').click()
    await expect(page).toHaveURL(new RegExp(route+'$'))
    if(route.includes('open')) await expect(page.locator('#open-projects')).toBeVisible()
  }
})

test('项目筛选与定位、校友列表、新闻与论文对应',async({page})=>{
  await page.goto('/research-projects/')
  await page.locator('#project-search').fill('基于深度迁移学习的遥感影像')
  await expect(page.locator('#project-count')).toContainText('已结题 1 项')
  await page.locator('#land-cover-transfer a').click()
  await page.locator('main a[href="/research-projects/#land-cover-transfer"]').click()
  await expect(page.locator('#land-cover-transfer')).toBeInViewport()
  await page.goto('/team/#alumni')
  if(page.viewportSize()!.width<768) {
    const more=page.locator('[data-more-alumni]').first()
    const entries=more.locator('..').locator('[data-alum]:visible')
    await expect(entries).toHaveCount(6)
    await more.click()
    expect(await entries.count()).toBeGreaterThan(6)
    await entries.first().locator('summary').click()
    await expect(entries.first().locator('p')).toBeVisible()
  }
  await page.goto('/news/')
  await page.locator('[data-topic="3"]').click()
  await expect(page.locator('[data-story]:visible')).toHaveCount(2)
  await page.locator('[data-story] a[href="/papers/mssdf/"]').click()
  await expect(page).toHaveURL(/\/papers\/mssdf\/$/)
})

test('截图翻页，剪贴板不可用时命令和邮箱可以手动复制',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.goto('/software/3dmender/')
  await page.locator('.shot-open').first().click()
  await page.locator('#shot-next').click()
  await expect(page.locator('#shot-count')).toHaveText(/^2 /)
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('#shot-count')).toHaveText(/^1 /)
  await page.keyboard.press('Escape')
  await expect(page.locator('#shot-lightbox')).toBeHidden()
  await page.goto('/software/digital-earth/#get')
  const copy=page.locator('[data-copy]').first()
  await copy.click()
  await expect(copy).toContainText('手动复制')
  expect(await page.evaluate(()=>getSelection()?.toString().trim())).toEqual(await copy.getAttribute('data-copy'))
  await page.goto('/join/#apply')
  await page.locator('[data-contact] button').first().click()
  expect(await page.evaluate(()=>getSelection()?.toString())).toMatch(/@whu\.edu\.cn$/)
})
