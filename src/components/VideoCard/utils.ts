import type { Author, Video } from './types'

export function getAuthorJumpUrl(author?: Author) {
  if (!author)
    return ''

  return author.authorUrl || (author.mid ? `//space.bilibili.com/${author.mid}` : '')
}

export function getCurrentTime(videoElement: Ref<HTMLVideoElement | null>) {
  if (videoElement.value) {
    return videoElement.value.currentTime
  }
  return null
}

export function getCurrentVideoUrl(video: Video, videoCurrentTime: Ref<number | null>) {
  const baseUrl = `https://www.bilibili.com/video/${video.bvid ?? `av${video.aid}`}`
  const currentTime = videoCurrentTime.value
  return currentTime && currentTime > 5 ? `${baseUrl}/?t=${currentTime}` : baseUrl
}

export function getMenuPosition(
  anchor: Pick<DOMRect, 'top' | 'bottom' | 'left' | 'right'>,
  menu: Pick<HTMLElement, 'offsetWidth' | 'offsetHeight'>,
  viewport: Pick<HTMLElement, 'clientWidth' | 'clientHeight'>,
) {
  // Keep a clickable strip of the backdrop even on very small screens.
  const gap = 8
  const maxTop = viewport.clientHeight - menu.offsetHeight - gap
  const maxLeft = viewport.clientWidth - menu.offsetWidth - gap
  let top = anchor.bottom
  let left = anchor.right - menu.offsetWidth

  if (top > maxTop) {
    if (anchor.top - menu.offsetHeight >= gap) {
      top = anchor.top - menu.offsetHeight
    }
    else {
      // Neither side fits vertically. Keep the button clear where possible.
      top = maxTop
      if (anchor.left - menu.offsetWidth >= gap)
        left = anchor.left - menu.offsetWidth
      else if (anchor.right <= maxLeft)
        left = anchor.right
    }
  }

  return {
    top: Math.max(gap, top),
    left: Math.max(gap, Math.min(left, maxLeft)),
  }
}
