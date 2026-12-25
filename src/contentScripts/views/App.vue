<script setup lang="ts">
import { useEventListener, useThrottleFn, useToggle } from '@vueuse/core'
import type { Ref } from 'vue'

import type { BewlyAppProvider } from '~/composables/useAppProvider'
import { useDark } from '~/composables/useDark'
import { BEWLY_MOUNTED, DRAWER_VIDEO_ENTER_PAGE_FULL, DRAWER_VIDEO_EXIT_PAGE_FULL, IFRAME_PAGE_SWITCH_BEWLY, IFRAME_PAGE_SWITCH_BILI } from '~/constants/globalEvents'
import { AppPage } from '~/enums/appEnums'
import { settings } from '~/logic'
import { type DockItem, useMainStore } from '~/stores/mainStore'
import { useSettingsStore } from '~/stores/settingsStore'
import { isHomePage, isInIframe, isNotificationPage, isVideoOrBangumiPage, openLinkToNewTab, queryDomUntilFound, scrollToTop } from '~/utils/main'

import { setupNecessarySettingsWatchers } from './necessarySettingsWatchers'

const mainStore = useMainStore()
const settingsStore = useSettingsStore()
const { isDark } = useDark()
const [showSettings, toggleSettings] = useToggle(false)
const homeFiltersRequest = ref(0)
let nextHomeFiltersRequest = 0
watch(showSettings, (visible) => {
  if (!visible)
    homeFiltersRequest.value = 0
})
// The address bar can show a video while the homepage stays mounted behind its drawer.
const isHomeDocument = isHomePage() && !isInIframe()

// Get the 'page' query parameter from the URL
function getPageParam(): AppPage | null {
  const urlParams = new URLSearchParams(window.location.search)
  const result = urlParams.get('page') as AppPage | null
  if (result && Object.values(AppPage).includes(result))
    return result
  return null
}

const activatedPage = ref<AppPage>(getPageParam() || (settings.value.dockItemsConfig.find(e => e.visible === true)?.page || AppPage.Home))
const pages = {
  [AppPage.Home]: defineAsyncComponent(() => import('./Home/Home.vue')),
  [AppPage.Search]: defineAsyncComponent(() => import('./Search/Search.vue')),
  [AppPage.Anime]: defineAsyncComponent(() => import('./Anime/Anime.vue')),
  [AppPage.History]: defineAsyncComponent(() => import('./History/History.vue')),
  [AppPage.WatchLater]: defineAsyncComponent(() => import('./WatchLater/WatchLater.vue')),
  [AppPage.Favorites]: defineAsyncComponent(() => import('./Favorites/Favorites.vue')),
  [AppPage.Moments]: defineAsyncComponent(() => import('./Moments/Moments.vue')),
}
const mainAppRef = ref<HTMLElement>() as Ref<HTMLElement>
const bewlyPageRef = ref<HTMLElement>()
const handlePageRefresh = ref<() => void | Promise<void>>()
const handleReachBottom = ref<() => void | Promise<void>>()
const handleThrottledPageRefresh = useThrottleFn(handleDockRefresh, 500)
const handleThrottledReachBottom = useThrottleFn(() => handleReachBottom.value?.(), 500)
const handleThrottledBackToTop = useThrottleFn(() => handleBackToTop(), 1000)
const reachTop = ref<boolean>(true)

const iframeDrawerURL = ref<string>('')
const showIframeDrawer = ref<boolean>(false)
const drawerHistoryId = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')

useEventListener(window, 'popstate', (event) => {
  if (event.state?.bewlyDrawer?.id !== drawerHistoryId) {
    showIframeDrawer.value = false
    return
  }

  if (!showIframeDrawer.value) {
    iframeDrawerURL.value = location.href
    showIframeDrawer.value = true
  }
})

const iframePageRef = ref()
useEventListener(window, 'message', ({ data }) => {
  switch (data) {
    case IFRAME_PAGE_SWITCH_BEWLY:
      {
        const currentDockItemConfig = settingsStore.getDockItemConfigByPage(activatedPage.value)
        if (currentDockItemConfig)
          currentDockItemConfig.useOriginalBiliPage = false
      }
      break
    case IFRAME_PAGE_SWITCH_BILI:
      {
        const currentDockItemConfig = settingsStore.getDockItemConfigByPage(activatedPage.value)
        if (currentDockItemConfig)
          currentDockItemConfig.useOriginalBiliPage = true
      }
      break
  }
})
const iframePageURL = computed((): string => {
  // If the iframe is not the BiliBili homepage or in iframe, then don't show the iframe page
  if (!isHomeDocument)
    return ''
  const currentDockItemConfig = settings.value.dockItemsConfig.find(e => e.page === activatedPage.value)
  if (currentDockItemConfig) {
    return currentDockItemConfig.useOriginalBiliPage || !mainStore.getDockItemByPage(activatedPage.value)?.hasBewlyPage ? mainStore.getBiliWebPageURLByPage(activatedPage.value) : ''
  }
  return ''
})
const showBewlyPage = computed((): boolean => {
  if (!isHomeDocument)
    return false

  const dockItem = mainStore.getDockItemByPage(activatedPage.value)
  if (!dockItem?.hasBewlyPage)
    return false

  if (iframePageURL.value)
    return false

  return !settings.value.useOriginalBilibiliHomepage
})
const showTopBar = computed((): boolean => {
  // When using the open in drawer feature, the iframe inside the page will hide the top bar
  if (isVideoOrBangumiPage() && isInIframe())
    return false

  // when user open the notifications page as a drawer, don't show the top bar
  if (isNotificationPage() && settings.value.openNotificationsPageAsDrawer && isInIframe())
    return false

  // When the user switches to the original Bilibili page, BewlyBewly will only show the top bar inside the iframe.
  // This helps prevent the outside top bar from covering the contents.
  // reference: https://github.com/BewlyBewly/BewlyBewly/issues/1235

  // when using original bilibili homepage, show top bar
  return settings.value.useOriginalBilibiliHomepage
  // when on home page and not using original bilibili page, show top bar
    || (isHomeDocument && !settingsStore.getDockItemIsUseOriginalBiliPage(activatedPage.value))
  // when in iframe and using original bilibili page, show top bar
    || (settingsStore.getDockItemIsUseOriginalBiliPage(activatedPage.value) && isInIframe())
  // when not on home page, show top bar
    || !isHomePage()
})

const isFirstTimeActivatedPageChange = ref<boolean>(true)
watch(
  () => activatedPage.value,
  () => {
    mainStore.setActivatedCover('')

    if (!isFirstTimeActivatedPageChange.value) {
      // Update the URL query parameter when activatedPage changes
      const url = new URL(window.location.href)
      url.searchParams.set('page', activatedPage.value)
      window.history.replaceState({}, '', url.toString())
    }

    if (!isFirstTimeActivatedPageChange.value && isHomeDocument && !settings.value.useOriginalBilibiliHomepage)
      window.scrollTo({ top: 0, behavior: 'instant' })
    isFirstTimeActivatedPageChange.value = false
  },
  { immediate: true },
)

watch([() => showTopBar.value, () => activatedPage.value], () => {
  // Remove the original Bilibili top bar when using original bilibili page to avoid two top bars showing
  const biliHeader = document.querySelector('.bili-header') as HTMLElement | null
  if (biliHeader && isHomePage()) {
    if (settingsStore.getDockItemIsUseOriginalBiliPage(activatedPage.value) && !isInIframe()) {
      biliHeader.style.visibility = 'hidden'
    }
    else {
      biliHeader.style.visibility = 'visible'
    }
  }
}, { immediate: true })

// Setup necessary settings watchers
setupNecessarySettingsWatchers()

onMounted(() => {
  window.dispatchEvent(new CustomEvent(BEWLY_MOUNTED))

  if (isHomePage()) {
    // Force overwrite Bilibili Evolved body tag & html tag background color
    document.body.style.setProperty('background-color', 'unset', 'important')
  }
  reachTop.value = window.scrollY <= 0
})

useEventListener(window, 'scroll', () => {
  reachTop.value = window.scrollY <= 0
  const viewport = document.scrollingElement
  if (showBewlyPage.value && viewport && viewport.clientHeight + viewport.scrollTop >= viewport.scrollHeight - 300)
    handleThrottledReachBottom()
}, { passive: true })

function handleDockItemClick(dockItem: DockItem) {
  // Opening in a new tab while still on the current tab doesn't require changing the `activatedPage`
  if (dockItem.openInNewTab) {
    openLinkToNewTab(`https://www.bilibili.com/?page=${dockItem.page}`)
  }
  else {
    if (dockItem.useOriginalBiliPage) {
      // It seem like the `activatedPage` watcher above will handle this, so no need to set iframePageURL.value here
      // iframePageURL.value = dockItem.url
      if (!isHomePage()) {
        location.href = `https://www.bilibili.com/?page=${dockItem.page}`
      }
    }
    else {
      if (isHomePage()) {
        nextTick(() => {
          changeActivatePage(dockItem.page)
        })
      }
      else {
        location.href = `https://www.bilibili.com/?page=${dockItem.page}`
      }
    }

    // When not opened in a new tab, change the `activatedPage`
    activatedPage.value = dockItem.page
  }
}

function changeActivatePage(pageName: AppPage) {
  if (activatedPage.value === pageName) {
    if (activatedPage.value !== AppPage.Search) {
      if (window.scrollY === 0)
        handleThrottledPageRefresh()
      else
        handleThrottledBackToTop()
    }
    return
  }
  activatedPage.value = pageName
}

function handleBackToTop(targetScrollTop = 0 as number) {
  const viewport = document.scrollingElement
  if (showBewlyPage.value && viewport instanceof HTMLElement)
    scrollToTop(viewport, targetScrollTop)

  iframePageRef.value?.handleBackToTop()
}

function openHomeFilters() {
  homeFiltersRequest.value = ++nextHomeFiltersRequest
  showSettings.value = true
}

async function handleDockRefresh(independent = false) {
  const page = bewlyPageRef.value?.querySelector<HTMLElement>('.bewly-home-page')
  const content = page?.querySelector('main')
  const refresh = handlePageRefresh.value
  if (!independent || !showBewlyPage.value || activatedPage.value !== AppPage.Home || !page || !content) {
    const pending = refresh?.()
    if (independent)
      handleThrottledBackToTop()
    await pending
    return
  }

  if (!refresh || page.style.minHeight)
    return

  // Keep the scroll range while the current tab replaces its old cards with loading placeholders.
  const scrollTop = window.scrollY
  page.style.minHeight = `${page.offsetHeight}px`
  page.style.overflowAnchor = 'none'
  try {
    await refresh()
    await nextTick()

    // Deeper positions may need more than the first page of freshly loaded cards.
    for (let i = 0; i < 3 && page.isConnected && handlePageRefresh.value === refresh; i++) {
      const bottom = content.getBoundingClientRect().bottom
      if (window.scrollY !== scrollTop || bottom >= window.innerHeight)
        break
      await handleReachBottom.value?.()
      await nextTick()
      if (content.getBoundingClientRect().bottom <= bottom)
        break
    }
  }
  finally {
    page.style.minHeight = ''
    page.style.overflowAnchor = ''
  }
}

function openIframeDrawer(url: string) {
  const isSameOrigin = (origin: URL, destination: URL) =>
    origin.protocol === destination.protocol && origin.host === destination.host && origin.port === destination.port

  const currentUrl = new URL(location.href)
  const destination = new URL(url)

  try {
    if (!isSameOrigin(currentUrl, destination)) {
      openLinkToNewTab(url)
      return
    }
  }
  catch {
    openLinkToNewTab(url)
    return
  }

  const drawer = history.state?.bewlyDrawer
  if (drawer?.id === drawerHistoryId)
    history.replaceState(history.state, '', url)
  else
    history.pushState({ bewlyDrawer: { id: drawerHistoryId, sourceUrl: location.href, sourceState: history.state } }, '', url)
  iframeDrawerURL.value = url
  showIframeDrawer.value = true
}

/**
 * Checks if the current viewport has a scrollbar.
 * @returns {boolean} Returns true if the viewport has a scrollbar, false otherwise.
 */
async function haveScrollbar() {
  await nextTick()
  const viewport = document.scrollingElement
  return showBewlyPage.value && !!viewport && viewport.scrollHeight > viewport.clientHeight
}

// In drawer video, watch btn className changed and post message to parent
watchEffect(async (onCleanUp) => {
  if (!isInIframe())
    return null

  const observer = new MutationObserver(([{ target: el }]) => {
    if (!(el instanceof HTMLElement))
      return null
    if (el.classList.contains('bpx-state-entered')) {
      parent.postMessage(DRAWER_VIDEO_ENTER_PAGE_FULL)
    }
    else {
      parent.postMessage(DRAWER_VIDEO_EXIT_PAGE_FULL)
    }
  })

  const abort = new AbortController()
  queryDomUntilFound('.bpx-player-ctrl-btn.bpx-player-ctrl-web', 500, abort).then((openVideo2WebFullBtn) => {
    if (!openVideo2WebFullBtn)
      return
    observer.observe(openVideo2WebFullBtn, { attributes: true })
  })

  onCleanUp(() => {
    observer.disconnect()
    abort.abort()
  })
})

provide<BewlyAppProvider>('BEWLY_APP', {
  activatedPage,
  mainAppRef,
  reachTop,
  handleBackToTop,
  handlePageRefresh,
  handleReachBottom,
  openIframeDrawer,
  openHomeFilters,
  haveScrollbar,
})
</script>

<template>
  <div
    id="bewly-wrapper"
    ref="mainAppRef"
    class="bewly-wrapper"
    :class="{ dark: isDark }"
    text="$bew-text-1 size-$bew-base-font-size"
  >
    <!-- Background -->
    <template v-if="showBewlyPage">
      <AppBackground :activated-page="activatedPage" pos="fixed inset-0" pointer-events-none />
    </template>

    <!-- Settings -->
    <KeepAlive>
      <Settings v-if="showSettings" :home-filters-request="homeFiltersRequest" z-10002 @close="showSettings = false" />
    </KeepAlive>

    <!-- Dock & RightSideButtons -->
    <div
      v-if="!isInIframe()"
      :pos="isHomeDocument ? 'fixed top-0 left-0' : 'absolute top-0 left-0'" w-full h-full overflow-hidden
      :z="isHomeDocument ? '100' : undefined"
      pointer-events-none
    >
      <Dock
        v-if="!settings.useOriginalBilibiliHomepage && (settings.alwaysUseDock || (showBewlyPage || iframePageURL))"
        pointer-events-auto
        :activated-page="activatedPage"
        @settings-visibility-change="toggleSettings"
        @refresh="handleThrottledPageRefresh"
        @back-to-top="handleThrottledBackToTop"
        @dock-item-click="handleDockItemClick"
      />
      <SideBar
        v-else
        pointer-events-auto
        @settings-visibility-change="toggleSettings"
      />
    </div>

    <!-- TopBar -->
    <div
      v-if="showTopBar"
      m-auto max-w="$bew-page-max-width"
    >
      <BewlyOrBiliTopBarSwitcher v-if="settings.showBewlyOrBiliTopBarSwitcher" />

      <OldTopBar
        v-if="settings.useOldTopBar"
        pos="top-0 left-0" z="99 hover:1001" w-full
      />
      <TopBar
        v-else
        pos="top-0 left-0" z="99 hover:1001" w-full
      />
    </div>

    <Transition name="fade">
      <main
        v-if="showBewlyPage" ref="bewlyPageRef" relative min-h-100dvh m-auto
        max-w="$bew-page-max-width"
      >
        <div
          p="t-[calc(var(--bew-top-bar-height)+10px)]" m-auto
          w="lg:[calc(100%-200px)] [calc(100%-150px)]"
        >
          <Transition name="page-fade">
            <Component :is="pages[activatedPage]" />
          </Transition>
        </div>
      </main>
    </Transition>

    <Transition name="fade">
      <div v-if="!settings.useOriginalBilibiliHomepage && iframePageURL" pos="absolute top-0 left-0" w-full h-100dvh>
        <IframePage ref="iframePageRef" :url="iframePageURL" />
      </div>
    </Transition>

    <IframeDrawer
      v-if="showIframeDrawer"
      :url="iframeDrawerURL"
      :history-id="drawerHistoryId"
      @close="showIframeDrawer = false"
    />
  </div>
</template>

<style lang="scss" scoped>
.bewly-wrapper {
  // To fix the filter used in `.bewly-wrapper` that cause the positions of elements become discorded.
  > * > * {
    filter: var(--bew-filter-force-dark);
  }
}
</style>
