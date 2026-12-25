<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { storage } from 'webextension-polyfill'

import type { Settings } from '~/logic/storage'

const { t, locale, availableLocales } = useI18n()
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
  }
  catch {
    status.value = 'error'
  }
})

watchEffect(() => {
  document.documentElement.lang = languageTags[locale.value] ?? locale.value
  document.title = t('options.title')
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
    <h1>{{ $t('options.title') }}</h1>
    <h2>{{ $t('options.recovery') }}</h2>
    <p>{{ $t('options.description') }}</p>
    <button type="button" :disabled="saving" @click="disableCustomCSS">
      {{ $t('options.disable_css') }}
    </button>
    <p v-if="status === 'error'" role="alert">
      {{ $t('options.storage_error') }}
    </p>
    <p v-else role="status">
      {{ status === 'saved' ? $t('options.css_disabled') : status === 'alreadyDisabled' ? $t('options.css_already_disabled') : '' }}
    </p>
  </main>
</template>

<style>
:root {
  color-scheme: light dark;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}

main {
  max-width: 40rem;
  margin: 3rem auto;
  padding: 0 1rem;
}

button {
  padding: 0.45em 0.8em;
  font: inherit;
}
</style>
