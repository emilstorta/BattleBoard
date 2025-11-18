import { createApp } from 'vue'
import App from './App.vue'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import 'vuetify/styles'
import './index.css'
import { initializeFirebase } from './firebase'
import { createPinia } from 'pinia'
import router from './router'

const vuetify = createVuetify({
  components,
  directives,
})

initializeFirebase()

const app = createApp(App)
app.use(vuetify)
app.use(createPinia())
app.use(router)
app.mount('#app')
