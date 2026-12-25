import { settings } from '~/logic'

export function watchPageFont() {
  watch(
    [() => settings.value.customizeFont, () => settings.value.fontFamily],
    () => {
      if (typeof settings.value.customizeFont === 'boolean')
        settings.value.customizeFont = 'recommend'

      // Set the default font family
      if (!settings.value.fontFamily && settings.value.customizeFont !== 'custom') {
        /* Do not wrap following line */
        settings.value.fontFamily = `CJKEmDash, Numbers, Onest, ShangguSansSCVF, -apple-system, BlinkMacSystemFont, InterVariable, Inter, "Segoe UI", Cantarell, "Noto Sans", "Roboto Flex", Roboto, sans-serif, ui-sans-serif, system-ui, "Apple Color Emoji", "Twemoji Mozilla", "Noto Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", emoji`
      }

      const root = document.documentElement
      root.classList.toggle('modify-fonts', settings.value.customizeFont !== 'default')
      if (settings.value.customizeFont !== 'default' && settings.value.customizeFont !== 'recommend')
        root.style.setProperty('--bew-custom-fonts', settings.value.fontFamily)
      else
        root.style.removeProperty('--bew-custom-fonts')
    },
    { immediate: true },
  )
}
