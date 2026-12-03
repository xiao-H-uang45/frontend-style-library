import { createApp } from 'vue'
import App from './App.vue'
import '../style-library/styles/pixel-art/tokens.css'
import '../style-library/styles/pixel-art/components.css'
import '../style-library/styles/pixel-art/fonts.css'
import './app.css'

const app = createApp(App)
app.config.idPrefix = 'study-tasks'
app.mount('#app')
