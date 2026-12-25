export function isFeedChannelPage(url: string) {
  return /^https?:\/\/(?:www\.)?bilibili\.com\/c\/[\w-]+\/?(?:[?#]|$)/.test(url)
}

export function isPopularPage(url: string) {
  return /^https?:\/\/(?:www\.)?bilibili\.com\/v\/popular(?:[/?#]|$)/.test(url)
}

export function isMusicPage(url: string) {
  return /^https?:\/\/music\.bilibili\.com\/pc\/(?:music-center|rank)\/?(?:[?#]|$)/.test(url)
}

export function isPassportSecurityPage(url: string) {
  return /^https?:\/\/passport\.bilibili\.com\/account\/security\/?(?:[?#]|$)/.test(url)
}

export function isAccountDestinationPage(url: string) {
  return /^https?:\/\/(?:live\.bilibili\.com\/p\/html\/live-fansmedal-wall|link\.bilibili\.com\/p\/center\/index|pay\.bilibili\.com\/(?:pay-v2-web\/bcoin_(?:index|recharge|record)|(?:paywallet-fe\/)?bb_balance\.html))\/?(?:[?#]|$)/.test(url)
}

export function isCreativeCenterPage(url: string) {
  return /^https?:\/\/member\.bilibili\.com\/(?:platform(?:[/?#]|$)|[?#]|$)/.test(url)
}
