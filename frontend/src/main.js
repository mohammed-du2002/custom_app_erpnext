import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { autoAnimatePlugin } from '@formkit/auto-animate/vue'
import {
  setConfig,
  frappeRequest,
  resourcesPlugin,
} from 'frappe-ui'
import App from './App.vue'
import router from './router'
import './assets/css/main.css'

// Configure frappe-ui
setConfig('resourceFetcher', frappeRequest)

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)
app.use(resourcesPlugin)
app.use(autoAnimatePlugin)

app.mount('#app')
