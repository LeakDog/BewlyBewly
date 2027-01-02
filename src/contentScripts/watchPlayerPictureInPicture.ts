type DocumentPiP = EventTarget & { window: Window | null }

export function watchPlayerPictureInPicture() {
  const pip = (window as Window & { documentPictureInPicture?: DocumentPiP }).documentPictureInPicture
  if (!pip)
    return

  // Bilibili moves the original danmaku bar into the PiP document before 'enter'.
  const origins = new WeakMap<Element, Element>()
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element))
      return
    const player = event.target.closest('.bpx-player-ctrl-pip')?.closest('.bpx-player-container[data-screen="web"]')
    const bar = player?.querySelector('.bpx-player-control-bottom-center > .bpx-player-sending-bar')
    if (bar?.parentElement)
      origins.set(bar, bar.parentElement)
  }, true)

  pip.addEventListener('enter', () => {
    const popup = pip.window
    const bar = popup?.document.querySelector('.bpx-player-sending-bar')
    if (!popup || !bar)
      return
    const center = origins.get(bar)
    if (!center)
      return
    origins.delete(bar)

    popup.addEventListener('pagehide', () => {
      // Let the player finish restoring its controls before checking where the bar landed.
      requestAnimationFrame(() => {
        if (!center.isConnected || center.childElementCount)
          return
        const player = center.closest('.bpx-player-container[data-screen="web"]')
        if (player?.querySelector('.bpx-player-sending-area > .bpx-player-sending-bar') === bar)
          center.append(bar)
      })
    }, { once: true })
  })
}
