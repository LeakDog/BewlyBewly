import { afterEach, expect, it, vi } from 'vitest'

import { watchPlayerPictureInPicture } from '~/contentScripts/watchPlayerPictureInPicture'

afterEach(() => {
  vi.unstubAllGlobals()
})

function openPip(screen = 'web', inline = true) {
  vi.stubGlobal('document', document.implementation.createHTMLDocument())
  document.body.innerHTML = `
    <div class="bpx-player-container" data-screen="${screen}">
      <div class="bpx-player-control-bottom-center"></div>
      <button class="bpx-player-ctrl-pip"><svg></svg></button>
      <div class="bpx-player-sending-area"></div>
    </div>`
  const player = document.querySelector<HTMLElement>('.bpx-player-container')!
  const center = player.querySelector('.bpx-player-control-bottom-center')!
  const area = player.querySelector('.bpx-player-sending-area')!
  const bar = document.createElement('div')
  bar.className = 'bpx-player-sending-bar'
  const origin = inline ? center : area
  origin.append(bar)

  const popup = Object.assign(new EventTarget(), { document: document.implementation.createHTMLDocument() })
  const pip = Object.assign(new EventTarget(), { window: popup })
  vi.stubGlobal('documentPictureInPicture', pip)
  const frame = vi.fn()
  vi.stubGlobal('requestAnimationFrame', frame)
  watchPlayerPictureInPicture()
  player.querySelector('svg')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  popup.document.body.append(bar)
  pip.dispatchEvent(new Event('enter'))

  function close() {
    popup.dispatchEvent(new Event('pagehide'))
    area.append(bar)
    frame.mock.calls.forEach(([render]) => render())
  }
  return { player, center, bar, area, close }
}

it('returns the same danmaku bar to the web fullscreen controls after document PiP', () => {
  const { center, area, bar, close } = openPip()
  close()
  expect(center.firstElementChild).toBe(bar)
  expect(area.childElementCount).toBe(0)
})

it.each([
  ['normal', false],
  ['full', true],
  ['web', false],
] as const)('preserves the original layout in %s mode with inline bar = %s', (screen, inline) => {
  const { area, bar, close } = openPip(screen, inline)
  close()
  expect(bar.parentElement).toBe(area)
})

it('leaves the bar below the player if web fullscreen ended in PiP', () => {
  const { player, bar, area, close } = openPip()
  player.dataset.screen = 'normal'
  close()
  expect(bar.parentElement).toBe(area)
})

it('does not overwrite controls replaced during PiP', () => {
  const { center, bar, area, close } = openPip()
  center.append(bar.cloneNode())
  close()
  expect(bar.parentElement).toBe(area)
  expect(center.childElementCount).toBe(1)
})
