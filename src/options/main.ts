import { createApp } from 'vue'

import { i18n } from '~/utils/i18n'

import App from './Options.vue'

const app = createApp(App)
app.use(i18n)
app.mount('#app')
