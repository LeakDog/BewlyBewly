<script setup lang="ts">
defineOptions({ inheritAttrs: false })

defineProps<{
  modelValue: string | number
}>()

const model = defineModel<string | number>()
const highlighting = ref<HTMLPreElement>()
const isComposing = ref(false)
const indent = '  '
let allowTabExit = false

const highlightedSource = computed(() => {
  const source = String(model.value ?? '')
  // This only recognizes a few token types. Incomplete comments and strings
  // stay highlighted while the user is typing them.
  const pattern = /\/\*[\s\S]*?(?:\*\/|$)|"(?:\\[\s\S]|[^"\\\r\n])*"?|'(?:\\[\s\S]|[^'\\\r\n])*'?|@[a-z-][\w-]*|!important\b/gi
  const parts: { text: string, kind?: 'comment' | 'string' | 'keyword' }[] = []
  let end = 0
  for (const match of source.matchAll(pattern)) {
    const text = match[0]
    const start = match.index
    if (start > end)
      parts.push({ text: source.slice(end, start) })
    const kind = text.startsWith('/*') ? 'comment' : text.startsWith('@') || text.startsWith('!') ? 'keyword' : 'string'
    parts.push({ text, kind })
    end = start + text.length
  }
  parts.push({ text: source.slice(end) + (source.endsWith('\n') ? ' ' : '') })
  return parts
})

function syncHighlightScroll(event: Event) {
  if (!highlighting.value)
    return
  const editor = event.currentTarget as HTMLTextAreaElement
  highlighting.value.scrollTop = editor.scrollTop
  highlighting.value.scrollLeft = editor.scrollLeft
}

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
  <div class="code-editor" :class="{ 'is-composing': isComposing }" bg="$bew-fill-1" rounded="4px">
    <pre ref="highlighting" class="code-highlight" aria-hidden="true"><span v-for="(part, index) in highlightedSource" :key="index" :class="part.kind">{{ part.text }}</span></pre>
    <textarea
      v-model="model"
      v-bind="$attrs"
      class="code-input"
      w-full h-500px
      border="1 solid $bew-border-color" rounded="4px" outline-none
      @keydown="handleKeydown" @blur="allowTabExit = false"
      @scroll="syncHighlightScroll"
      @compositionstart="isComposing = true" @compositionend="isComposing = false"
    />
  </div>
</template>

<style lang="scss" scoped>
.code-editor {
  position: relative;
  color: var(--bew-text-1);
}

.code-input,
.code-highlight {
  box-sizing: border-box;
  padding: 0.5rem;
  margin: 0;
  color: inherit;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-size: 0.875rem;
  line-height: 1.5;
  font-variant-ligatures: none;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  tab-size: 2;
  overflow-y: scroll;
}

.code-input {
  display: block;
  position: relative;
  background: transparent;
  color: transparent;
  caret-color: var(--bew-text-1);

  &::selection {
    color: var(--bew-text-1);
  }
}

.code-highlight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  border: 1px solid transparent;

  &::-webkit-scrollbar-thumb {
    background: transparent;
  }

  .comment {
    color: var(--bew-text-2);
  }

  .string {
    color: color-mix(in oklab, var(--bew-success-color) 65%, var(--bew-text-1));
  }

  .keyword {
    color: color-mix(in oklab, var(--bew-error-color) 65%, var(--bew-text-1));
  }
}

.is-composing {
  .code-highlight {
    visibility: hidden;
  }

  .code-input {
    color: inherit;
  }
}

@media (forced-colors: active) {
  .code-highlight {
    visibility: hidden;
  }

  .code-input {
    color: FieldText;
    caret-color: FieldText;
  }
}
</style>
