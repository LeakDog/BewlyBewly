<script setup lang="ts">
import { useEventListener, useResizeObserver } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'

import { useBewlyApp } from '~/composables/useAppProvider'
import { settings } from '~/logic'
import { Type as ThreePointV2Type } from '~/models/video/appForYou'
import { openLinkToNewTab } from '~/utils/main'
import { openLinkInBackground } from '~/utils/tabs'

import type { Video } from '../types'
import { getMenuPosition } from '../utils'
import DislikeDialog from './components/DislikeDialog.vue'

const props = defineProps<{
  video: Video
  anchor: HTMLElement
  watchLaterAdded: boolean | null
}>()
const emit = defineEmits<{
  (event: 'removed', selectedOpt?: { dislikeReasonId: number }): void
  (event: 'hideAuthor'): void
  (event: 'close'): void
  (event: 'toggleWatchLater'): void
}>()

const getVideoType = inject<() => string>('getVideoType')!

const { t } = useI18n()
const toast = useToast()
const showContextMenu = ref(true)
const overlayRef = ref<HTMLElement>()
const menuRef = ref<HTMLElement>()
const menuPosition = ref({ top: '0px', left: '0px' })
const showDislikeDialog = ref<boolean>(false)
const showPipWindow = ref<boolean>(false)
const { openIframeDrawer } = useBewlyApp()
const filterAuthor = computed(() => {
  if (!['rcmd', 'appRcmd'].includes(getVideoType()) || props.video.type === 'bangumi')
    return
  const author = props.video.author
  if (!author || Array.isArray(author) || !author.mid || !/^[1-9]\d*$/.test(String(author.mid)))
    return
  if (author.followed && settings.value.disableFilterForFollowedUser)
    return
  return author
})

enum VideoOption {
  OpenInNewTab,
  OpenInBackground,
  OpenInCurrentTab,
  OpenInNewWindow,
  OpenInDrawer,

  ViewTheOriginalCover,
  ViewThisUserChannel,

  CopyVideoLink,
  CopyBVNumber,
  CopyAVNumber,
  ToggleWatchLater,
  AddAuthorFilter,
}

const commonOptions = computed((): { command: VideoOption, name: string, icon: string, color?: string }[][] => {
  let result = [
    [
      { command: VideoOption.OpenInNewTab, name: t('video_card.operation.open_in_new_tab'), icon: 'i-solar:square-top-down-bold-duotone' },
      { command: VideoOption.OpenInBackground, name: t('video_card.operation.open_in_background'), icon: 'i-solar:square-top-down-bold-duotone' },
      { command: VideoOption.OpenInNewWindow, name: t('video_card.operation.open_in_new_window'), icon: 'i-solar:maximize-square-3-bold-duotone' },
      { command: VideoOption.OpenInCurrentTab, name: t('video_card.operation.open_in_current_tab'), icon: 'i-solar:square-top-down-bold-duotone' },
      { command: VideoOption.OpenInDrawer, name: t('video_card.operation.open_in_drawer'), icon: 'i-solar:archive-up-minimlistic-bold-duotone' },
    ],

    [
      { command: VideoOption.CopyVideoLink, name: t('video_card.operation.copy_video_link'), icon: 'i-solar:copy-bold-duotone' },
      { command: VideoOption.CopyBVNumber, name: t('video_card.operation.copy_bv_number'), icon: 'i-solar:copy-bold-duotone' },
      { command: VideoOption.CopyAVNumber, name: t('video_card.operation.copy_av_number'), icon: 'i-solar:copy-bold-duotone' },
    ],

    [
      { command: VideoOption.ViewTheOriginalCover, name: t('video_card.operation.view_the_original_cover'), icon: 'i-solar:gallery-minimalistic-bold-duotone' },
    ],
  ]
  if (props.watchLaterAdded !== null) {
    result[2].unshift({
      command: VideoOption.ToggleWatchLater,
      name: t(props.watchLaterAdded ? 'common.remove_from_watch_later' : 'common.save_to_watch_later'),
      icon: 'i-mingcute:carplay-line',
    })
  }
  if (filterAuthor.value) {
    result[2].unshift({
      command: VideoOption.AddAuthorFilter,
      name: t('video_card.operation.filter_this_author'),
      icon: 'i-mingcute:filter-line',
    })
  }
  if (getVideoType() === 'bangumi' || getVideoType() === 'live') {
    result = result.map((group) => {
      return group.filter((opt) => {
        return opt.command !== VideoOption.CopyBVNumber && opt.command !== VideoOption.CopyAVNumber && opt.command !== VideoOption.ViewThisUserChannel
      })
    })
  }
  return result
})

function positionMenu() {
  const overlay = overlayRef.value
  const menu = menuRef.value
  if (!overlay || !menu)
    return

  // The fixed overlay and the button bounds both use viewport coordinates.
  const { top, left } = getMenuPosition(props.anchor.getBoundingClientRect(), menu, overlay)
  menuPosition.value = { top: `${top}px`, left: `${left}px` }
}

onMounted(positionMenu)
useResizeObserver([overlayRef, menuRef], positionMenu)
useEventListener(window, 'scroll', () => {
  if (showContextMenu.value && !showPipWindow.value)
    handleClose()
})

function hideAuthor() {
  emit('hideAuthor')
  handleClose()
}

function handleAppMoreCommand(command: ThreePointV2Type) {
  switch (command) {
    case ThreePointV2Type.Feedback:
      break
    case ThreePointV2Type.Dislike:
      openAppDislikeDialog()
      break
  }
}

function handleCommonCommand(command: VideoOption) {
  switch (command) {
    case VideoOption.OpenInNewTab:
      openLinkToNewTab(props.video.url!)
      handleClose()
      break
    case VideoOption.OpenInBackground:
      openLinkInBackground(props.video.url!)
      handleClose()
      break
    case VideoOption.OpenInNewWindow:
      showPipWindow.value = true
      break
    case VideoOption.OpenInCurrentTab:
      window.open(props.video.url, '_self')
      handleClose()
      break
    case VideoOption.OpenInDrawer:
      openIframeDrawer(props.video.url || '')
      handleClose()
      break

    case VideoOption.CopyVideoLink:
      navigator.clipboard.writeText(props.video.url!)
      handleClose()
      break
    case VideoOption.CopyBVNumber:
      navigator.clipboard.writeText(props.video.bvid!)
      handleClose()
      break
    case VideoOption.CopyAVNumber:
      navigator.clipboard.writeText(`av${props.video.id.toString()}`)
      handleClose()
      break

    case VideoOption.ViewTheOriginalCover:
      window.open(props.video.cover, '_blank')
      handleClose()
      break
    case VideoOption.ToggleWatchLater:
      emit('toggleWatchLater')
      handleClose()
      break
    case VideoOption.AddAuthorFilter: {
      const author = filterAuthor.value
      if (!author)
        break
      const mid = String(author.mid)
      const keyword = `mid:${mid}`
      const filters = settings.value.filterByUser
      if (filters.some(item => [mid, keyword].includes(item.keyword.trim().toLowerCase()))) {
        toast.warning(t('settings.filter_item_already_exist'))
      }
      else {
        filters.unshift({ keyword, remark: author.name ?? '' })
        toast.success(t('video_card.operation.author_filter_added'))
      }
      settings.value.enableFilterByUser = true
      handleClose()
      break
    }
  }
}

function openAppDislikeDialog() {
  showDislikeDialog.value = true
  showContextMenu.value = false
}

function handleClose() {
  showContextMenu.value = false
  showPipWindow.value = false
  emit('close')
}

function handleRemoved(selectedOpt?: { dislikeReasonId: number }) {
  emit('removed', selectedOpt)
  handleClose()
}
</script>

<template>
  <div>
    <!-- more popup -->
    <div
      v-if="showContextMenu"
      ref="overlayRef"
      pos="fixed inset-0" z-1002
      @click.self="handleClose"
      @contextmenu.self.prevent.stop="handleClose"
    >
      <div
        ref="menuRef"
        style="backdrop-filter: var(--bew-filter-glass-1); box-shadow: var(--bew-shadow-edge-glow-1), var(--bew-shadow-1);"
        class="context-menu"
        :style="menuPosition"
        p-1 bg="$bew-elevated" rounded="$bew-radius"
        absolute overflow-y-auto overscroll-contain
        border="1 $bew-border-color"
      >
        <ul flex="~ col gap-1">
          <template v-if="getVideoType() === 'appRcmd'">
            <template v-for="option in video.threePointV2" :key="option.type">
              <li
                v-if="option.type !== ThreePointV2Type.WatchLater && option.type !== ThreePointV2Type.Feedback"
                class="context-menu-item"
                @click="handleAppMoreCommand(option.type)"
              >
                <i class="item-icon" i-solar:confounded-circle-bold-duotone />
                <span v-if="option.type === ThreePointV2Type.Dislike">{{ $t('video_card.operation.not_interested') }}</span>
                <span v-else>{{ option.title }}</span>
              </li>
            </template>
          </template>
          <template v-else-if="getVideoType() === 'rcmd'">
            <li class="context-menu-item" @click="handleRemoved()">
              <i class="item-icon" i-solar:confounded-circle-bold-duotone />
              {{ $t('video_card.operation.not_interested') }}
            </li>
            <li v-if="filterAuthor" class="context-menu-item" @click="hideAuthor">
              <i class="item-icon" i-solar:confounded-circle-bold-duotone />
              {{ $t('video_card.operation.hide_author_until_refresh') }}
            </li>
            <div class="divider" />
          </template>

          <template v-for="(optionGroup, index) in commonOptions" :key="index">
            <li
              v-for="option in optionGroup"
              :key="option.command"
              class="context-menu-item"
              @click="handleCommonCommand(option.command)"
            >
              <i class="item-icon" :class="option.icon" />
              {{ option.name }}
            </li>

            <div v-if="index !== commonOptions.length - 1" class="divider" />
          </template>
        </ul>
      </div>
    </div>

    <DislikeDialog
      v-model="showDislikeDialog"
      :video="video"
      @close="handleClose"
      @removed="handleRemoved"
    />

    <PipWindow
      v-if="showPipWindow"
      :url="video.url"
      @close="handleClose"
    />
  </div>
</template>

<style lang="scss" scoped>
.context-menu {
  width: max-content;
  min-width: min(200px, 100% - 16px);
  max-width: calc(100% - 16px);
  max-height: calc(100% - 16px);
}

.context-menu-item {
  --uno: "hover:bg-$bew-fill-2 text-sm px-2.5 py-1.75 rounded-$bew-radius-half cursor-pointer";
  --uno: "flex items-center";
}

.item-icon {
  --uno: "mr-2 inline-block color-$bew-text-color-2";
}

.divider {
  --uno: "w-full h-1px px-2px bg-$bew-border-color";
}
</style>
