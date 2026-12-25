<script setup lang="ts">
import { usePreferredDark } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { storage } from 'webextension-polyfill'

import Button from '~/components/Button.vue'
import Logo from '~/components/Logo.vue'
import type { Settings } from '~/logic/storage'

const { t, locale, availableLocales } = useI18n()
const prefersDark = usePreferredDark()
const theme = ref<Settings['theme']>('auto')
const themeColor = ref<string>()
const saving = ref(false)
const status = ref<'saved' | 'alreadyDisabled' | 'error'>()
const languageTags: Record<string, string> = { 'cmn-CN': 'zh-Hans', 'cmn-TW': 'zh-Hant' }

async function readSettings(): Promise<Partial<Settings>> {
  const { settings } = await storage.local.get('settings')
  if (settings == null)
    return {}

  const value = JSON.parse(settings)
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new TypeError('Invalid BewlyBewly settings')

  return value
}

onMounted(async () => {
  try {
    const saved = await readSettings()
    // New options strings fall back to Traditional Chinese for Cantonese users.
    const language = saved.language === 'jyut' ? 'cmn-TW' : saved.language
    if (language && availableLocales.includes(language))
      locale.value = language
    if (saved.theme === 'light' || saved.theme === 'dark')
      theme.value = saved.theme
    if (saved.themeColor && CSS.supports('color', saved.themeColor))
      themeColor.value = saved.themeColor
  }
  catch {
    status.value = 'error'
  }
})

watchEffect(() => {
  document.documentElement.lang = languageTags[locale.value] ?? locale.value
  document.title = t('options.title')
})

watchEffect(() => {
  document.documentElement.classList.toggle('dark', theme.value === 'auto' ? prefersDark.value : theme.value === 'dark')
  if (themeColor.value)
    document.documentElement.style.setProperty('--bew-theme-color', themeColor.value)
})

async function disableCustomCSS() {
  if (saving.value)
    return

  saving.value = true
  status.value = undefined
  try {
    // Re-read on click so settings edited since this tab opened are preserved.
    const saved = await readSettings()
    if (saved.customizeCSS !== true) {
      status.value = 'alreadyDisabled'
      return
    }
    saved.customizeCSS = false
    await storage.local.set({ settings: JSON.stringify(saved) })
    status.value = 'saved'
  }
  catch {
    status.value = 'error'
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <main>
    <header class="options-heading">
      <Logo :size="80" color="var(--bew-logo-color)" aria-hidden="true" />
      <h1>{{ $t('options.title') }}</h1>
    </header>
    <section class="recovery-panel" aria-labelledby="recovery-title">
      <h2 id="recovery-title">
        {{ $t('options.recovery') }}
      </h2>
      <p class="recovery-description">
        {{ $t('options.description') }}
      </p>
      <Button type="primary" :disabled="saving" @click="disableCustomCSS">
        {{ $t('options.disable_css') }}
      </Button>
      <p v-if="status === 'error'" role="alert">
        {{ $t('options.storage_error') }}
      </p>
      <p v-else role="status">
        {{ status === 'saved' ? $t('options.css_disabled') : status === 'alreadyDisabled' ? $t('options.css_already_disabled') : '' }}
      </p>
    </section>
  </main>
</template>

<style>
:root {
  color-scheme: light;
  color: var(--bew-text-1);
  background-color: var(--bew-bg);
  font: var(--bew-base-font-size) / 1.6 var(--bew-fonts);
}

:root.dark {
  color-scheme: dark;
}
</style>

<style scoped>
main {
  max-width: 40rem;
  margin: 3rem auto;
  padding: 0 1rem;
}

.options-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.recovery-panel {
  padding: 1.5rem;
  border: 1px solid var(--bew-border-color);
  border-radius: var(--bew-radius);
  background-color: var(--bew-elevated-solid);
  box-shadow: var(--bew-shadow-1);
}

.recovery-description {
  color: var(--bew-text-2);
}

.recovery-panel [role="alert"] {
  color: var(--bew-error-color);
}

.recovery-panel :disabled {
  opacity: 0.65;
}

.recovery-panel :focus-visible {
  outline: 2px solid var(--bew-theme-color);
  outline-offset: 3px;
}
</style>
