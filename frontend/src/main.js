import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import './style.css' // Optional if we keep it, but App.vue will have styles too.

const app = createApp(App)

app.use(router)

app.mount('#app')
