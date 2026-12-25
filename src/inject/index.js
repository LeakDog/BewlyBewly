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
