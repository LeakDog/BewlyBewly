import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const { get, set, isHomePage, isInIframe, useDark } = vi.hoisted(() => ({
  get: vi.fn<[string], Promise<Record<string, string>>>(),
  set: vi.fn<[Record<string, string>], Promise<void>>(),
  isHomePage: vi.fn<[], boolean>(),
  isInIframe: vi.fn<[], boolean>(),
  useDark: vi.fn(),
}))

vi.mock('webextension-polyfill', () => {
  const runtime = { getURL: (path: string) => path }
  return { default: { runtime }, runtime, storage: { local: { get, set } } }
})
vi.mock('~/composables/useDark', () => ({ useDark }))
vi.mock('~/logic/common-setup', () => ({ setupApp: vi.fn() }))
vi.mock('~/contentScripts/views/App.vue', () => ({ default: { render: () => null } }))
vi.mock('~/utils/lazyLoad', () => ({ runWhenIdle: (task: () => void) => task() }))
vi.mock('~/utils/main', () => ({
  injectCSS(css: string) {
    const style = document.createElement('style')
    style.textContent = css
    document.documentElement.append(style)
    return style
  },
  isHomePage,
  isInIframe,
  isNotificationPage: () => false,
  isVideoOrBangumiPage: () => false,
}))

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  get.mockResolvedValue({})
  set.mockResolvedValue(undefined)
  isHomePage.mockReturnValue(false)
  isInIframe.mockReturnValue(false)
  vi.spyOn(document, 'URL', 'get').mockReturnValue('https://t.bilibili.com/')
})

afterEach(() => {
  vi.restoreAllMocks()
  document.documentElement.classList.remove('bewly-design')
  document.documentElement.classList.remove('feedChannelPage', 'popularPage', 'musicPage', 'accountSettingsPage', 'accountDestinationPage', 'creativeCenterPage', 'forceDark', 'modify-fonts', 'dark')
  document.documentElement.style.removeProperty('--bew-custom-fonts')
  document.documentElement.querySelectorAll(':scope > style').forEach(style => style.remove())
  document.body.replaceChildren()
})

it.each([false, true])('honors stored disabled styles before mounting (iframe: %s)', async (inIframe) => {
  isInIframe.mockReturnValue(inIframe)
  let resolveSettings: (settings: Record<string, string>) => void
  const pendingSettings = new Promise<Record<string, string>>((resolve) => {
    resolveSettings = resolve
  })
  get.mockImplementation(key => key === 'settings' ? pendingSettings : Promise.resolve({}))

  const html = document.documentElement
  const addClass = vi.spyOn(html.classList, 'add')

  await import('~/contentScripts/index')

  expect(get).toHaveBeenCalledWith('settings')
  expect(html.classList.contains('bewly-design')).toBe(false)
  expect(document.getElementById('bewly')).toBeNull()

  resolveSettings!({ settings: JSON.stringify({ adaptToOtherPageStyles: false }) })

  await vi.waitFor(() => expect(document.getElementById('bewly')).not.toBeNull())
  expect(useDark).not.toHaveBeenCalled()
  expect(addClass).not.toHaveBeenCalledWith('bewly-design')
  expect(html.classList.contains('bewly-design')).toBe(false)
  expect(get.mock.calls.filter(([key]) => key === 'settings')).toHaveLength(1)
})

it('applies default styles on a fresh install without waiting for defaults to be written', async () => {
  set.mockImplementation(values => 'settings' in values ? new Promise(() => {}) : Promise.resolve())

  await import('~/contentScripts/index')

  await vi.waitFor(() => expect(document.getElementById('bewly')).not.toBeNull())
  expect(document.documentElement.classList.contains('bewly-design')).toBe(true)
  expect(useDark).toHaveBeenCalledOnce()
  expect(set).toHaveBeenCalledWith({ settings: expect.any(String) })
})

it.each([
  ['https://www.bilibili.com/c/music/?spm_id_from=333.1007', 'feedChannelPage'],
  ['https://www.bilibili.com/c/car', 'feedChannelPage'],
  ['https://www.bilibili.com/v/popular/weekly', 'popularPage'],
  ['https://www.bilibili.com/v/popular/history', 'popularPage'],
  ['https://www.bilibili.com/v/popular/rank/all', 'popularPage'],
  ['https://www.bilibili.com/v/popular/music', 'popularPage'],
  ['https://music.bilibili.com/pc/music-center/', 'musicPage'],
  ['https://music.bilibili.com/pc/rank#chart', 'musicPage'],
  ['https://member.bilibili.com/', 'creativeCenterPage'],
])('mounts on %s and assigns its page style class', async (url, pageClass) => {
  vi.spyOn(document, 'URL', 'get').mockReturnValue(url)

  await import('~/contentScripts/index')

  await vi.waitFor(() => {
    expect(document.getElementById('bewly')).not.toBeNull()
    expect(document.documentElement.classList.contains(pageClass)).toBe(true)
  })
})

it.each([
  ['https://passport.bilibili.com/account/security?from=account', 'accountSettingsPage'],
  ['https://live.bilibili.com/p/html/live-fansmedal-wall/', 'accountDestinationPage'],
  ['https://pay.bilibili.com/pay-v2-web/bcoin_index', 'accountDestinationPage'],
  ['https://pay.bilibili.com/pay-v2-web/bcoin_recharge', 'accountDestinationPage'],
  ['https://pay.bilibili.com/pay-v2-web/bcoin_record', 'accountDestinationPage'],
  ['https://pay.bilibili.com/paywallet-fe/bb_balance.html', 'accountDestinationPage'],
  ['https://link.bilibili.com/p/center/index#/user-center', 'accountDestinationPage'],
])('applies only native-page styling on %s', async (url, pageClass) => {
  vi.spyOn(document, 'URL', 'get').mockReturnValue(url)
  get.mockResolvedValue({ settings: JSON.stringify({ theme: 'dark', customizeFont: 'custom', fontFamily: 'Arial', useOriginalBilibiliTopBar: false }) })
  const html = document.documentElement

  await import('~/contentScripts/index')

  await vi.waitFor(() => {
    expect(html.classList.contains(pageClass)).toBe(true)
    expect(html.classList.contains('bewly-design')).toBe(true)
    expect(html.classList.contains('dark')).toBe(true)
    expect(html.style.getPropertyValue('--bew-custom-fonts')).toBe('Arial')
  })
  expect(html.classList.contains('remove-top-bar')).toBe(false)
  expect(document.getElementById('bewly')).toBeNull()
})

it('replaces the homepage without detaching the crxMouse overlay', async () => {
  isHomePage.mockReturnValue(true)
  const overlay = document.createElement('div')
  overlay.id = 'crx-mouse-redesign-content-root'
  const originalHome = document.createElement('main')
  document.body.append(overlay, originalHome)
  const removed: Node[] = []
  const observer = new MutationObserver((records) => {
    for (const record of records)
      removed.push(...Array.from(record.removedNodes))
  })
  observer.observe(document.body, { childList: true })

  await import('~/contentScripts/index')

  await vi.waitFor(() => expect(document.getElementById('bewly')).not.toBeNull())
  expect(originalHome.isConnected).toBe(false)
  expect(document.getElementById(overlay.id)).toBe(overlay)
  expect(removed).not.toContain(overlay)
  observer.disconnect()
})

it('applies default styles when an older settings record does not contain the option', async () => {
  get.mockResolvedValue({ settings: JSON.stringify({ theme: 'light' }) })

  await import('~/contentScripts/index')

  await vi.waitFor(() => expect(document.getElementById('bewly')).not.toBeNull())
  expect(document.documentElement.classList.contains('bewly-design')).toBe(true)
})

it.each([
  () => Promise.reject(new Error('storage unavailable')),
  () => Promise.resolve({ settings: '{' }),
])('continues startup with defaults if reading or parsing settings fails (%#)', async (readSettings) => {
  const logError = vi.spyOn(console, 'error').mockImplementation(() => {})
  get.mockImplementation(key => key === 'settings' ? readSettings() : Promise.resolve({}))

  await import('~/contentScripts/index')

  await vi.waitFor(() => expect(document.getElementById('bewly')).not.toBeNull())
  expect(document.documentElement.classList.contains('bewly-design')).toBe(true)
  expect(logError).toHaveBeenCalledOnce()
  expect(set).not.toHaveBeenCalledWith({ settings: expect.anything() })
})
