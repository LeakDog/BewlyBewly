import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { App } from 'vue'
import { createApp, h, nextTick, ref } from 'vue'
import { createI18n } from 'vue-i18n'

import MomentsPop from '~/components/TopBar/components/MomentsPop.vue'
import api from '~/utils/api'

vi.mock('~/utils/api', () => ({
  default: { moment: { getTopBarMoments: vi.fn() } },
}))
vi.mock('~/utils/main', () => ({ getCSRF: vi.fn(), scrollToTop: vi.fn() }))
vi.mock('webextension-polyfill', () => ({ default: { runtime: { getURL: (path: string) => path } } }))

const getMoments = vi.mocked(api.moment.getTopBarMoments)
const visible = ref(false)
let host: HTMLDivElement
let app: App

function feed(titles: string[], baseline: string, updateCount = 0) {
  return {
    code: 0,
    data: {
      has_more: false,
      items: titles.map(title => ({ title, author: { name: 'Author' } })),
      offset: '',
      update_baseline: baseline,
      update_num: updateCount,
    },
  }
}

beforeEach(() => {
  getMoments.mockReset()
  visible.value = false
  host = document.createElement('div')
  app = createApp({ render: () => h(MomentsPop, { visible: visible.value }) })
  app.use(createI18n({ legacy: false, locale: 'en', missingWarn: false, fallbackWarn: false }))
  app.component('ALink', {
    render() {
      return h('span', this.$slots.default?.())
    },
  })
})

afterEach(() => app.unmount())

it('loads the final page and prepends new moments whenever the popup opens', async () => {
  getMoments.mockResolvedValueOnce(feed(['First video'], 'first'))
  getMoments.mockResolvedValueOnce(feed(['New video', 'First video'], 'second', 1))
  getMoments.mockResolvedValueOnce(feed(['Newest video'], 'third', 2))
  app.mount(host)

  await vi.waitFor(() => expect(host.querySelector('main')?.textContent).toContain('First video'))
  expect(getMoments).toHaveBeenCalledTimes(1)

  visible.value = true
  await vi.waitFor(() => expect(host.querySelector('main')?.textContent).toContain('New video'))
  expect(getMoments).toHaveBeenNthCalledWith(2, { type: 'video', update_baseline: 'first' })
  const text = host.querySelector('main')?.textContent ?? ''
  expect(text).toMatch(/New video.*First video/s)
  expect(text.match(/First video/g)).toHaveLength(1)

  visible.value = false
  await nextTick()
  expect(getMoments).toHaveBeenCalledTimes(2)
  visible.value = true
  await vi.waitFor(() => expect(host.querySelector('main')?.textContent).toContain('Newest video'))
  expect(getMoments).toHaveBeenNthCalledWith(3, { type: 'video', update_baseline: 'second' })
})
