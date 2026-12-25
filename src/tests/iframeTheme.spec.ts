import { usePreferredDark } from '@vueuse/core'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'

import { settings } from '~/logic'
import { isInIframe, setCookie } from '~/utils/main'

const { addListener, get } = vi.hoisted(() => ({ addListener: vi.fn(), get: vi.fn() }))

vi.mock('@vueuse/core', () => ({ usePreferredDark: vi.fn() }))
vi.mock('webextension-polyfill', () => ({
  storage: { onChanged: { addListener }, local: { get } },
}))
vi.mock('~/logic', async () => {
  const { ref } = await import('vue')
  return { settings: ref({ theme: 'light' }), originalSettings: { theme: 'auto' } }
})
vi.mock('~/utils/main', () => ({ isInIframe: vi.fn(), setCookie: vi.fn() }))
vi.mock('~/utils/lazyLoad', () => ({ runWhenIdle: vi.fn() }))

const preferredDark = ref(false)
let scope: ReturnType<typeof effectScope>

beforeEach(() => {
  vi.resetModules()
  vi.clearAllMocks()
  settings.value.theme = 'light'
  preferredDark.value = false
  vi.mocked(usePreferredDark).mockReturnValue(preferredDark)
  scope = effectScope()
})

afterEach(() => {
  scope.stop()
  document.documentElement.classList.remove('dark')
  document.body.classList.remove('dark')
})

it('applies extension storage changes inside the iframe without overwriting its settings', async () => {
  vi.mocked(isInIframe).mockReturnValue(true)
  let resolveInitialSettings!: (value: { settings: string }) => void
  get.mockReturnValue(new Promise((resolve) => {
    resolveInitialSettings = resolve
  }))
  const { useDark } = await import('~/composables/useDark')
  const { isDark } = scope.run(() => useDark())!
  // The early content script and the mounted app use the same subscription.
  scope.run(() => useDark())
  expect(addListener).toHaveBeenCalledTimes(1)
  expect(get).toHaveBeenCalledWith('settings')
  const onChanged = addListener.mock.lastCall![0]

  onChanged({ settings: { newValue: '{"theme":"dark"}' } }, 'sync')
  onChanged({ otherKey: { newValue: '{"theme":"dark"}' } }, 'local')
  expect(isDark.value).toBe(false)

  onChanged({ settings: { newValue: '{"theme":"dark"}' } }, 'local')
  resolveInitialSettings({ settings: '{"theme":"light"}' })
  await nextTick()
  await nextTick()
  expect(isDark.value).toBe(true)
  expect(document.documentElement.classList.contains('dark')).toBe(true)
  expect(document.body.classList.contains('dark')).toBe(true)
  expect(setCookie).toHaveBeenLastCalledWith('theme_style', 'dark', expect.any(Number))
  expect(settings.value.theme).toBe('light')

  onChanged({ settings: { newValue: '{"theme":"light"}' } }, 'local')
  await nextTick()
  expect(isDark.value).toBe(false)
  expect(document.documentElement.classList.contains('dark')).toBe(false)
  expect(setCookie).toHaveBeenLastCalledWith('theme_style', 'light', expect.any(Number))

  onChanged({ settings: { newValue: '{"theme":"auto"}' } }, 'local')
  preferredDark.value = true
  await nextTick()
  expect(isDark.value).toBe(true)
  expect(document.documentElement.classList.contains('dark')).toBe(true)

  onChanged({ settings: { newValue: '{"theme":"light"}' } }, 'local')
  onChanged({ settings: { newValue: '{"theme":"invalid"}' } }, 'local')
  expect(isDark.value).toBe(false)

  onChanged({ settings: { newValue: '{}' } }, 'local')
  expect(isDark.value).toBe(true)
})

it('reads the saved theme when an iframe opens after the theme was changed', async () => {
  vi.mocked(isInIframe).mockReturnValue(true)
  get.mockResolvedValue({ settings: '{"theme":"dark"}' })
  const { useDark } = await import('~/composables/useDark')
  const { isDark } = scope.run(() => useDark())!

  await vi.waitFor(() => expect(isDark.value).toBe(true))
})

it('continues to use reactive settings on a top-level page', async () => {
  vi.mocked(isInIframe).mockReturnValue(false)
  const { useDark } = await import('~/composables/useDark')
  const { isDark } = scope.run(() => useDark())!
  expect(addListener).not.toHaveBeenCalled()
  expect(get).not.toHaveBeenCalled()

  settings.value.theme = 'dark'
  await nextTick()
  expect(isDark.value).toBe(true)
  expect(document.documentElement.classList.contains('dark')).toBe(true)
})
