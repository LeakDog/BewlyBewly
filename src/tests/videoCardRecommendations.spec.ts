import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { App } from 'vue'
import { createApp, h, nextTick } from 'vue'

import VideoCard from '~/components/VideoCard/VideoCard.vue'
import ForYou from '~/contentScripts/views/Home/components/ForYou.vue'
import { settings } from '~/logic'
import { i18n } from '~/utils/i18n'

const { feed, page, setActivatedCover, getVideoPreview } = vi.hoisted(() => ({
  feed: vi.fn(),
  setActivatedCover: vi.fn(),
  getVideoPreview: vi.fn(),
  page: {
    mainAppRef: document.createElement('div'),
    handleReachBottom: { value: async () => {} },
    handlePageRefresh: { value: async () => {} },
    haveScrollbar: async () => true,
  },
}))

vi.mock('~/utils/api', () => ({ default: { video: { getRecommendVideos: feed, getVideoPreview } } }))
vi.mock('~/composables/useAppProvider', () => ({ useBewlyApp: () => page }))
vi.mock('~/logic', async () => ({
  settings: (await import('vue')).ref({ recommendationMode: 'web', filterByTitle: [] }),
}))
vi.mock('~/stores/mainStore', () => ({ useMainStore: () => ({ setActivatedCover }) }))
vi.mock('~/utils/authProvider', () => ({ TVAppKey: {} }))
vi.mock('~/utils/main', () => ({ removeHttpFromUrl: (url: string) => url }))
vi.mock('~/utils/tabs', () => ({}))
vi.mock('vue-toastification', () => ({ useToast: () => ({ success: vi.fn() }) }))

let app: App
const host = document.createElement('div')
const cards = () => host.querySelectorAll<HTMLElement>('.video-card')
const items = () => Array.from(page.mainAppRef.querySelectorAll<HTMLElement>('.context-menu-item'))

function response(start: number, mids: number[]) {
  return {
    code: 0,
    data: {
      item: mids.map((mid, i) => ({
        id: start + i,
        title: 'Video',
        bvid: `BV${start + i}`,
        cid: start + i,
        owner: { mid, name: 'Creator', face: '' },
        stat: {},
        pic: '',
        is_followed: Number(mid === 8),
      })),
    },
  }
}

beforeEach(async () => {
  vi.useFakeTimers()
  vi.clearAllMocks()
  settings.value.enableVideoPreview = true
  settings.value.filterByUser = []
  settings.value.enableFilterByUser = false
  settings.value.disableFilterForFollowedUser = true
  feed.mockReset().mockResolvedValue(response(1, [7, 7, 8, 0, ...Array.from({ length: 26 }, (_, i) => i + 10)]))
  i18n.global.locale.value = 'en'
  app = createApp(ForYou, { gridLayout: 'adaptive' })
  app.use(i18n)
  app.component('VideoCard', VideoCard)
  app.component('ALink', {
    render() {
      return h('div', this.$slots.default?.())
    },
  })
  for (const name of ['Loading', 'Picture', 'Empty', 'PipWindow', 'Dialog', 'Button'])
    app.component(name, { render: () => h('div') })
  app.mount(host)
  await vi.advanceTimersByTimeAsync(200)
})

afterEach(() => {
  app.unmount()
  vi.useRealTimers()
})

async function openMenu(index: number) {
  cards()[index].querySelector<HTMLElement>('[i-mingcute\\:more-2-line]')!.click()
  await nextTick()
  return items().map(item => item.textContent?.trim())
}

async function click(element: HTMLElement) {
  element.click()
  await nextTick()
  expect(items()).toHaveLength(0)
}

it('translates web recommendations while the menu is open', async () => {
  expect((await openMenu(0)).slice(0, 2)).toEqual(['Not Interested', 'Hide This Creator Until Refresh'])
  for (const [locale, video, creator] of [
    ['cmn-CN', '不感兴趣', '刷新前隐藏此 UP 主'],
    ['cmn-TW', '不感興趣', '重新整理前隱藏此創作者'],
  ]) {
    i18n.global.locale.value = locale
    await nextTick()
    expect(items().slice(0, 2).map(item => item.textContent?.trim())).toEqual([video, creator])
  }
})

it('keeps individual removals independent of creator hiding, undo and feed refresh', async () => {
  await openMenu(0)
  await click(items()[0])
  expect(cards()[0].textContent).toContain('Video removed')
  await openMenu(1)
  await click(items()[1])
  expect(cards()[0].textContent).toContain('Creator hidden')
  expect(cards()[1].textContent).toContain('Creator hidden')
  expect(cards()[4].querySelector('h3')).toBeTruthy()

  feed.mockResolvedValueOnce(response(31, [7, 11]))
  await page.handleReachBottom.value()
  expect(cards()[30].textContent).toContain('Creator hidden')
  expect(cards()[31].querySelector('h3')).toBeTruthy()
  await click(cards()[30].querySelector('button')!)
  expect(cards()[0].textContent).toContain('Video removed')
  expect(cards()[1].querySelector('h3')).toBeTruthy()
  await click(cards()[0].querySelector('button')!)
  await openMenu(0)
  await click(items()[1])
  await page.handlePageRefresh.value()
  expect(cards()[0].querySelector('h3')).toBeTruthy()
  expect(settings.value.filterByUser).toEqual([])
  expect(settings.value.enableFilterByUser).toBe(false)
})

it('skips cover changes and delayed previews for hidden recommendations', async () => {
  const link = cards()[1].firstElementChild!
  link.dispatchEvent(new MouseEvent('mouseenter'))
  expect(setActivatedCover).toHaveBeenCalledTimes(1)
  await openMenu(0)
  await click(items()[1])
  cards()[0].firstElementChild!.dispatchEvent(new MouseEvent('mouseenter'))
  await vi.advanceTimersByTimeAsync(1500)
  expect(setActivatedCover).toHaveBeenCalledTimes(1)
  expect(getVideoPreview).not.toHaveBeenCalled()
})

it.each([2, 3])('omits both creator actions for exempt or invalid author on card %i', async (index) => {
  const labels = await openMenu(index)
  expect(labels).toContain('Not Interested')
  expect(labels).not.toContain('Hide This Creator Until Refresh')
  expect(labels).not.toContain('Hide this creator from recommendations')
})

it('only adds a lasting filter through the existing local filter command', async () => {
  const labels = await openMenu(0)
  await click(items()[labels.indexOf('Hide this creator from recommendations')])
  expect(settings.value.filterByUser).toEqual([{ keyword: 'mid:7', remark: 'Creator' }])
  expect(settings.value.enableFilterByUser).toBe(true)
  expect(cards()).toHaveLength(28)
})
