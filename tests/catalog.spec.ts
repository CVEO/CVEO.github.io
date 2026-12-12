import { test, expect } from '@playwright/test'

test('公共领域背景、英文导航和中英文对应页', async ({page, hasTouch}) => {
  await page.goto('/')
  await expect(page.locator('#about img')).toHaveAttribute('src', /seattle/)
  await expect(page.locator('#about a[href*="wikimedia"]')).toContainText('CC0')
  await page.locator('#language').click()
  await expect(page.locator('html')).toHaveAttribute('lang','en')
  await expect(page.locator('main img').first()).toHaveAttribute('src', /seattle/)
  if (hasTouch) await page.locator('header summary').tap()
  await page.locator('header nav:visible a[href="/en/publications/"]').click()
  await page.getByRole('link',{name:/^STARS:/}).click()
  await expect(page).toHaveURL(/\/en\/papers\/stars\/$/)
  await page.locator('#language').click()
  await expect(page).toHaveURL(/\/papers\/stars\/$/)
  await expect(page.locator('main')).toContainText('缺少一种传感器')
  await page.goto('/news/')
  await expect(page.locator('#language')).toContainText('Overview')
  await page.locator('#language').click()
  await page.locator('#language').click()
  await expect(page).toHaveURL(/\/news\/$/)
})

test('关键词组合、空状态、论文详情和 BibTeX', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator,'clipboard',{value:{
      writeText: async (value: string) => {sessionStorage.setItem('test-bib',value)}
    }})
  })
  await page.goto('/research/#papers')
  const records = await page.locator('#explorer').evaluate(el=>JSON.parse(el.getAttribute('data-papers')!))
  const byTask = records.filter((r:{title:string})=>/SEGMENT CHANGE MODEL|Enlighten-GAN|Object-Based Land-Cover Supervised|INVITATION:|object-oriented UAV image change/i.test(r.title))
  expect(byTask).toHaveLength(5)
  expect(byTask.every((r:{group:number})=>r.group===0)).toBe(true)
  const box = page.locator('#work-query')
  await box.fill('no-matching-cveo-paper')
  await expect(page.locator('#matches')).toContainText('未找到')
  await page.locator('#clear-work').click()
  await expect(box).toHaveValue('')
  await box.fill('陈关州 MSSDF')
  await expect(page.locator('#work-list > [data-work]')).toHaveCount(1)
  await page.locator('#work-page').click()
  await expect(page).toHaveURL(/\/papers\/mssdf\/$/)
  await page.locator('[data-bib]').click()
  await expect(page.getByText('已复制')).toBeVisible()
  const bib = await page.evaluate(()=>sessionStorage.getItem('test-bib'))
  expect(bib).toContain('10.1016/j.inffus.2025.104006')
  expect(bib).toContain('Wang, Tong and Chen, Guanzhou')
  expect(bib).toBe(await page.locator('pre').textContent())
})

test('从图谱到论文、项目、成员再回到论文', async ({page}) => {
  await page.goto('/research/#kg-graph')
  await page.locator('[data-mode=map]').click()
  const node = page.locator('[data-node="paper-our/facts"]')
  await expect(node).toHaveAttribute('href','/papers/facts/')
  await node.press('Enter')
  const detail = page.locator('#kg-detail-link')
  await expect(detail).toHaveAttribute('href','/papers/facts/')
  const opened = page.waitForEvent('popup')
  await detail.click()
  const paper = await opened
  await expect(paper.locator('main a[href="/software/3dmender/"]')).toBeVisible()
  await paper.locator('a[href="/projects/land-cover-transfer/"]').click()
  await paper.locator('a[href="/people/researcher-cgz/"]').click()
  await expect(paper.locator('a[href="/projects/land-cover-transfer/"]')).toBeVisible()
  await paper.locator('a[href="/papers/facts/"]').click()
  await expect(paper.locator('a[href="/people/researcher-cgz/"]')).toBeVisible()
})

test('英文栏目、专题与中文案例布局', async ({page}) => {
  const sections = ['', 'research/', 'publications/', 'people/', 'software/', 'join/', 'contact/',
    ...['mssdf','facts','stars','trigeonet','roofstructnet'].map(k => 'papers/'+k+'/')]
  for(const path of [...sections.map(s=>'/en/'+s),'/people/pi/','/projects/few-shot-land-cover/','/collaboration/#cases','/papers/facts/']){
    const response = await page.goto(path)
    expect(response?.ok(),path).toBe(true)
    await expect(page.locator('main h1')).toHaveCount(1)
    expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth),path).toBeLessThanOrEqual(0)
  }
})
