import { storage } from 'webextension-polyfill'

import { originalSettings, type Settings } from '~/logic'
import { isInIframe } from '~/utils/main'

let iframeTheme: ReturnType<typeof observeIframeTheme> | undefined

export function getIframeTheme() {
  if (isInIframe())
    return (iframeTheme ??= observeIframeTheme())
}

function observeIframeTheme() {
  const theme = shallowRef<Settings['theme']>()

  function updateTheme(value: unknown) {
    if (value == null) {
      theme.value = originalSettings.theme
      return
    }
    if (typeof value !== 'string')
      return

    try {
      const nextTheme = JSON.parse(value)?.theme ?? originalSettings.theme
      if (nextTheme === 'light' || nextTheme === 'dark' || nextTheme === 'auto')
        theme.value = nextTheme
    }
    catch (error) {
      console.error(error)
    }
  }

  // Both the early content script and the Vue app use this document-lifetime listener.
  // Only read from extension storage; assigning to settings would write back from the iframe.
  let receivedChange = false
  storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !changes.settings)
      return

    receivedChange = true
    updateTheme(changes.settings.newValue)
  })

  // Subscribe before getting the initial value, and don't let an older read replace an event.
  storage.local.get('settings').then(({ settings }) => {
    if (!receivedChange)
      updateTheme(settings)
  }).catch(error => console.error(error))

  return theme
}
