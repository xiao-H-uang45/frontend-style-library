import { createApp } from 'vue'

/* Layer 1: V2 core base styles & mold skeleton CSS */
import '../core/styles/reset.css'
import '../core/styles/primitives.css'
import '../core/components/SfButton/SfButton.css'
import '../core/components/SfPanel/SfPanel.css'
import '../core/components/SfDialog/SfDialog.css'

/* Layer 2: Multi-style V2 tokens, fonts, skins & extensions (strictly scoped, zero :root pollution) */
import '../styles/pixel-art/fonts.css'
import '../styles/pixel-art/v2/tokens.css'
import '../styles/pixel-art/v2/skin.css'

import '../styles/night-handheld/fonts.css'
import '../styles/night-handheld/v2/tokens.css'
import '../styles/night-handheld/v2/skin.css'
import '../styles/night-handheld/v2/extensions/NightHandheldFrame/NightHandheldFrame.css'

import '../styles/soft-aura/v2/fonts.css'
import '../styles/soft-aura/v2/tokens.css'
import '../styles/soft-aura/v2/skin.css'

/* Layer 4: Workbench shell layout CSS (scoped to .wb-*) */
import './workbench.css'

import App from './App.vue'

createApp(App).mount('#app')
