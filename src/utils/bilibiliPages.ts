export function isFeedChannelPage(url: string) {
  return /^https?:\/\/(?:www\.)?bilibili\.com\/c\/[\w-]+\/?(?:[?#]|$)/.test(url)
}

export function isPopularPage(url: string) {
  return /^https?:\/\/(?:www\.)?bilibili\.com\/v\/popular(?:[/?#]|$)/.test(url)
}

export function isMusicPage(url: string) {
  return /^https?:\/\/music\.bilibili\.com\/pc\/(?:music-center|rank)\/?(?:[?#]|$)/.test(url)
}
