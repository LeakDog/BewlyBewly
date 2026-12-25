<script setup lang="ts">
defineProps<{
  modelValue: string | number
}>()

const model = defineModel<string | number>()
const indent = '  '
let allowTabExit = false

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    allowTabExit = true
    return
  }

  const shouldExit = allowTabExit
  allowTabExit = false
  if (event.key !== 'Tab' || shouldExit || event.ctrlKey || event.altKey || event.metaKey || event.isComposing)
    return

  event.preventDefault()
  const editor = event.currentTarget as HTMLTextAreaElement
  const { value, selectionStart, selectionEnd, selectionDirection } = editor
  const lineStart = selectionStart === 0 ? 0 : value.lastIndexOf('\n', selectionStart - 1) + 1

  if (!event.shiftKey && selectionStart === selectionEnd) {
    replaceText(editor, indent, selectionStart, selectionEnd)
  }
  else {
    // A selection ending exactly at the next line does not include that line.
    const lastSelected = selectionEnd > selectionStart ? selectionEnd - 1 : selectionEnd
    const nextLine = value.indexOf('\n', lastSelected)
    const lineEnd = nextLine === -1 ? value.length : nextLine
    const lines = value.slice(lineStart, lineEnd).split('\n')
    const changes = lines.map(line => event.shiftKey ? -(line.match(/^(?:\t| {1,2})/)?.[0].length ?? 0) : indent.length)
    const replacement = lines.map((line, index) => event.shiftKey ? line.slice(-changes[index]) : indent + line).join('\n')

    if (replacement === value.slice(lineStart, lineEnd))
      return
    replaceText(editor, replacement, lineStart, lineEnd)
    const start = Math.max(lineStart, selectionStart + changes[0])
    const end = Math.max(start, selectionEnd + changes.reduce((sum, length) => sum + length, 0))
    editor.setSelectionRange(start, end, selectionDirection)
  }
  model.value = editor.value
}

function replaceText(editor: HTMLTextAreaElement, replacement: string, start: number, end: number) {
  editor.setSelectionRange(start, end)
  // Keep the standard undo history where the browser supports insertion as an edit.
  if (!document.execCommand('insertText', false, replacement))
    editor.setRangeText(replacement, start, end, 'end')
}
</script>

<template>
  <textarea
    v-model="model"
    w-full
    h-500px
    border="1 solid $bew-border-color" rounded="4px" p-2 outline-none bg="$bew-fill-1"
    @keydown="handleKeydown" @blur="allowTabExit = false"
  />
</template>

<style lang="scss" scoped>
textarea {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; /* 1 */
}
</style>
