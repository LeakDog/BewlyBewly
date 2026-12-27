import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'

import { describe, expect, it, vi } from 'vitest'

const source = readFileSync(resolve(process.cwd(), 'src/inject/index.js'), 'utf8')

function page(href = 'https://www.bilibili.com/video/BV1pgUrztETz/') {
  const contexts: unknown[] = []
  const writeText = vi.fn(function (this: unknown, _text: string) {
    contexts.push(this)
    return Promise.resolve()
  })
  const clipboard = { writeText }
  const root = document.createElement('div')
  root.innerHTML = '<div class="video-share-dropdown"><button class="copy-link"><span></span></button></div><button class="copy-link"></button>'
  const share = root.querySelector('.video-share-dropdown span')!
  const otherCopy = root.lastElementChild!
  const window = { history: { pushState() {}, forward() {}, replaceState() {} }, event: undefined as unknown }
  runInNewContext(source, {
    window,
    location: new URL(href),
    navigator: { clipboard },
    Element,
    URLSearchParams,
    CSSStyleSheet,
    ShadowRoot,
    customElements: { whenDefined: () => new Promise(() => {}) },
  })

  function event(target: Element, isTrusted = true) {
    window.event = { isTrusted, type: 'click', composedPath: () => [target, target.parentElement, target.parentElement?.parentElement] }
  }

  return { clipboard, writeText, contexts, share, otherCopy, event }
}

describe('native video share clipboard cleanup', () => {
  it.each([
    ['【Title】 https://www.bilibili.com/video/BV1pgUrztETz/?share_source=copy_web&vd_source=example', '【Title】 https://www.bilibili.com/video/BV1pgUrztETz/'],
    ['https://www.bilibili.com/video/BV1pgUrztETz/?p=2&vd_source=x&t=61&keep=a%20b&share_source=x#part。', 'https://www.bilibili.com/video/BV1pgUrztETz/?p=2&t=61&keep=a%20b#part。'],
    ['https://www.bilibili.com/video/av123?%76d_source=x&share_source=x&share_source=y&keep=1&keep=2', 'https://www.bilibili.com/video/av123?keep=1&keep=2'],
    ['https://www.bilibili.com/video/BV1pgUrztETz/?p=2&t=61&keep=a%20b', 'https://www.bilibili.com/video/BV1pgUrztETz/?p=2&t=61&keep=a%20b'],
    ['https://b23.tv/example?share_source=x https://example.test/?vd_source=x', 'https://b23.tv/example?share_source=x https://example.test/?vd_source=x'],
  ])('preserves copied text outside the tracking parameters: %s', async (text, expected) => {
    const { clipboard, writeText, contexts, share, event } = page()
    event(share)
    await clipboard.writeText(text)
    expect(writeText.mock.calls).toEqual([[expected]])
    expect(contexts).toEqual([clipboard])
  })

  it('passes through unrelated, programmatic, and off-page copy actions', async () => {
    const text = 'https://www.bilibili.com/video/BV1pgUrztETz/?vd_source=x'
    const { clipboard, writeText, share, otherCopy, event } = page()
    await clipboard.writeText(text)
    event(otherCopy)
    await clipboard.writeText(text)
    event(share, false)
    await clipboard.writeText(text)
    expect(writeText.mock.calls).toEqual([[text], [text], [text]])

    const homepage = page('https://www.bilibili.com/')
    homepage.event(homepage.share)
    expect(homepage.clipboard.writeText).toBe(homepage.writeText)
  })
})
