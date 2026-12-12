import { test, expect, type Page } from '@playwright/test'
import { readdirSync } from 'node:fs'

const count = (folder: string) => readdirSync('src/content/papers/' + folder).filter(f => f.endsWith('.md')).length
const our = count('our')
const all = our + count('collaborative')

async function shortcut(page: Page, name: string) {
  await page.goto('/')
  const links = page.getByRole('navigation', { name: '首页快捷入口' }).getByRole('link')
  await expect(links).toHaveCount(5)
  for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 })
  await links.filter({ hasText: name }).click()
}

test('菜单和主要页面布局', async ({ page, hasTouch }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  const menu = page.locator('#mobile-menu-btn')
  if (hasTouch) {
    await menu.tap()
    await expect(page.locator('#mobile-nav')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toHaveAttribute('aria-expanded', 'false')
    await menu.tap()
    await page.locator('#mobile-nav a[href="/team"]').tap()
  } else {
    await expect(menu).toBeHidden()
    await page.locator('#main-nav a[href="/team"]').click()
  }
  await expect(page.locator('#faculty')).toBeVisible()
  for (const path of ['', 'team', 'news', 'research', 'research-projects', 'join', 'collaboration', 'software', 'software/3dmender', 'software/digital-earth']) {
    const res = await page.goto(path ? '/' + path + '/' : '/')
    expect(res?.ok(), path).toBe(true)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0)
  }
  expect(errors).toEqual([])
})

test('两类来源、年代范围、重置和公开数据', async ({ page }) => {
  await shortcut(page, '论文目录')
  const total = page.locator('#matches')
  await expect(total).toContainText(all+' 篇')
  const source = page.locator('#work-source-filter')
  await source.selectOption('our')
  await expect(total).toContainText(our+' 篇')
  await source.selectOption('collab')
  await expect(total).toContainText((all-our)+' 篇')
  await source.selectOption('all')
  const years = await page.locator('#explorer').evaluate(el => JSON.parse(el.getAttribute('data-papers')!).map((p:{year:string})=>Number(p.year)))
  for (const [start,end] of [[0,2010],[2011,2015],[2016,2020],[2021,2023],[2024,Infinity]]) {
    await page.locator('#work-year').selectOption(String(start))
    const count=years.filter((y:number)=>y>=start && y<=end).length
    await expect(total).toContainText(count+' 篇')
  }
  await page.locator('#clear-work').click()
  await expect(total).toContainText(all+' 篇')
  await page.locator('#tab-open').click()
  await expect(page.locator('#open-projects')).toContainText('HR-Pairs')
  await expect(page.locator('#open-projects a[href="https://github.com/CVEO/MSSDF"]').first()).toBeVisible()
})

test('软件获取和合作咨询', async ({ page }) => {
  for (const slug of ['digital-earth', '3dmender']) {
    await shortcut(page, '软件工具')
    await page.locator('nav[aria-label="快速获取软件"] a[href*="' + slug + '"]').click()
    await expect(page.locator('#get')).toBeInViewport()
    await expect(page.locator(slug === 'digital-earth' ? '[data-copy]' : 'main img[alt*="公众号"]')).toBeVisible()
    await page.getByText('了解合作方式').click()
    await expect(page.locator('#contact')).toBeInViewport()
  }
  await shortcut(page, '合作咨询')
  await expect(page.locator('#contact')).toContainText('cgz#whu.edu.cn')
})

test('申请材料、导师和校友去向', async ({ page }) => {
  for (const id of ['apply','faculty','alumni']) {
    await shortcut(page, '加入我们')
    await page.locator('nav[aria-label="招生快捷入口"] a[href$="#' + id + '"]').click()
    await expect(page.locator('#' + id)).toBeInViewport()
  }
})

test('研究方向、获奖记录与项目公开范围', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('#directions article')).toHaveCount(3)
  await page.locator('#news a[href="#awards"]').click()
  await expect(page.locator('#awards ul')).toBeVisible()
  await page.goto('/research-projects/')
  const card = page.getByRole('heading', { name: '国家重点研发计划课题' }).locator('../..')
  await expect(card).toHaveText(/国家重点研发计划课题\s*国家级\s*在研/)
  await expect(card.locator('p')).toHaveCount(0)
  await page.goto('/research/#kg-graph')
  await page.locator('[data-mode=map]').click()
  await expect(page.locator('#knowledge-graph')).toBeInViewport()
  await expect(page.locator('#knowledge-graph [data-sub="在研"][aria-label*="国家重点研发计划课题"]')).toHaveCount(1)
  await expect(page.locator('#overview a:has(img)[href^="/papers/"]')).toHaveCount(3)
})
