const isArray = val => Array.isArray(val)
function injectFunction(
  origin,
  keys,
  cb,
) {
  if (!isArray(keys))
    keys = [keys]

  const originKeysValue = keys.reduce((obj, key) => {
    obj[key] = origin[key]
    return obj
  }, {})

  keys.map(k => origin[k])

  keys.forEach((key) => {
    const fn = (...args) => {
      cb(...args)
      return (originKeysValue[key]).apply(origin, args)
    }
    fn.toString = (origin)[key].toString
    ;(origin)[key] = fn
  })

  return {
    originKeysValue,
    restore: () => {
      for (const key in originKeysValue) {
        origin[key] = (originKeysValue[key]).bind(origin)
      }
    },
  }
}

injectFunction(
  window.history,
  ['pushState', 'forward', 'replaceState'],
  (...args) => {
    window.dispatchEvent(new CustomEvent('historyChange', { detail: args }))
  },
)

window.___inject = true

// The native video share control writes synchronously in its click handler.
// Leave other clipboard writes alone, including other controls on video pages.
if (location.hostname === 'www.bilibili.com' && location.pathname.startsWith('/video/') && navigator.clipboard?.writeText) {
  const clipboard = navigator.clipboard
  const writeText = clipboard.writeText
  clipboard.writeText = function (...args) {
    const event = window.event
    const [text] = args
    if (typeof text === 'string' && event?.type === 'click' && event.isTrusted
      && event.composedPath().some(node => node instanceof Element && node.matches('.video-share-dropdown .copy-link'))) {
      args[0] = text.replace(/(https?:\/\/(?:www\.)?bilibili\.com\/video\/(?:BV[\da-z]+|av\d+)\/?)\?([^\s#<>"'【】（）。，；！？、]+)/gi, (url, path, query) => {
        const params = query.split('&')
        const kept = params.filter((param) => {
          const entry = new URLSearchParams(`?${param}`)
          return !entry.has('share_source') && !entry.has('vd_source')
        })
        if (kept.length === params.length)
          return url
        const cleaned = kept.join('&')
        return cleaned ? `${path}?${cleaned}` : path
      })
    }
    return writeText.apply(this, args)
  }
}

// Bilibili doesn't expose the VIP nickname as a CSS part. Install the style
// when this specific comment component creates its shadow root.
if (typeof CSSStyleSheet.prototype.replaceSync === 'function' && 'adoptedStyleSheets' in ShadowRoot.prototype) {
  customElements.whenDefined('bili-comment-user-info').then(({ prototype }) => {
    const createRenderRoot = prototype.createRenderRoot
    if (typeof createRenderRoot !== 'function')
      return

    const nicknameStyle = new CSSStyleSheet()
    nicknameStyle.replaceSync('#user-name a[style*="color:"] { color: var(--bew-theme-color) !important; }')

    const updateStyle = () => {
      nicknameStyle.disabled = !document.documentElement.classList.contains('bewly-design')
    }
    updateStyle()
    new MutationObserver(updateStyle).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    Object.defineProperty(prototype, 'createRenderRoot', {
      configurable: true,
      writable: true,
      value() {
        const root = createRenderRoot.call(this)
        if (root instanceof ShadowRoot && !root.adoptedStyleSheets.includes(nicknameStyle))
          root.adoptedStyleSheets = [...root.adoptedStyleSheets, nicknameStyle]
        return root
      },
    })
  })
}

// History.prototype.pushState = history.pushState
// History.prototype.replaceState = history.replaceState
// History.prototype.forward = history.forward
