import postcss from 'postcss'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'

import packageJson from './package.json'
import { isDev, isFirefox, isSafari, r } from './scripts/utils'
import { sharedConfig } from './vite.config'

const unoLayerPrefix = 'bewly-utilities-'

// bundling the content script using Vite
export default defineConfig({
  ...sharedConfig,
  plugins: [
    ...sharedConfig.plugins!,
    UnoCSS({ outputToCssLayers: { cssLayerName: layer => `${unoLayerPrefix}${layer}` } }),
    {
      name: 'bewly-isolate-utilities',
      enforce: 'post',
      generateBundle(_options, bundle) {
        // UnoCSS has replaced its placeholders by this point. Keep its output
        // in the app stylesheet but leave it out of the manifest stylesheet.
        const asset = bundle['style.css']
        if (!asset || asset.type !== 'asset' || typeof asset.source !== 'string')
          this.error('Missing content script stylesheet')

        const pageCss = postcss.parse(asset.source)
        const appCss = pageCss.clone()
        let hasUtilities = false
        pageCss.walkAtRules('layer', (layer) => {
          if (layer.params.startsWith(unoLayerPrefix)) {
            hasUtilities = true
            layer.remove()
          }
        })
        if (!hasUtilities)
          this.error('Missing UnoCSS layers in the content script stylesheet')

        appCss.walkAtRules('layer', (layer) => {
          if (layer.params.startsWith(unoLayerPrefix))
            layer.replaceWith(...(layer.nodes ?? []))
        })

        asset.source = appCss.toString()
        this.emitFile({ type: 'asset', fileName: 'page.css', source: pageCss.toString() })
      },
    },
  ],
  build: {
    watch: isDev
      ? { include: ['./**/*'] }
      : undefined,
    outDir: r(isFirefox ? 'extension-firefox/dist/contentScripts' : isSafari ? 'extension-safari/dist/contentScripts' : 'extension/dist/contentScripts'),
    cssCodeSplit: false,
    emptyOutDir: false,
    sourcemap: false, // https://github.com/vitejs/vite-plugin-vue/issues/35
    lib: {
      entry: r('src/contentScripts/index.ts'),
      name: packageJson.name,
      formats: ['iife'],
    },
    rollupOptions: {
      output: {
        entryFileNames: 'index.global.js',
        extend: true,
      },
    },
  },
})
