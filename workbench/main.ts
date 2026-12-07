import { createApp } from 'vue'

/* Layer 1: V2 core base styles & all 10 mold skeleton CSS (9 components + 1 block) */
import '../core/styles/reset.css'
import '../core/styles/primitives.css'
import '../core/components/SfButton/SfButton.css'
import '../core/components/SfPanel/SfPanel.css'
import '../core/components/SfInput/SfInput.css'
import '../core/components/SfDateInput/SfDateInput.css'
import '../core/components/SfCheckbox/SfCheckbox.css'
import '../core/components/SfSelect/SfSelect.css'
import '../core/components/SfProgress/SfProgress.css'
import '../core/components/SfTabs/SfTabs.css'
import '../core/components/SfDialog/SfDialog.css'
import '../core/blocks/SfTimerDisplay/SfTimerDisplay.css'

/* Layer 2: Multi-style V2 tokens, fonts, skins & extensions (strictly scoped, zero :root pollution) */
import '../styles/pixel-art/fonts.css'
import '../styles/pixel-art/v2/tokens.css'
import '../styles/pixel-art/v2/skin.css'

import '../styles/night-handheld/fonts.css'
import '../styles/night-handheld/v2/tokens.css'
import '../styles/night-handheld/v2/skin.css'
import '../styles/night-handheld/v2/extensions/NightHandheldFrame/NightHandheldFrame.css'
import '../styles/night-handheld/v2/extensions/NightMilestone/NightMilestone.css'

import '../styles/soft-aura/v2/fonts.css'
import '../styles/soft-aura/v2/tokens.css'
import '../styles/soft-aura/v2/skin.css'

/* Layer 4: Workbench shell layout CSS (scoped to .wb-*) */
import './workbench.css'

import App from './App.vue'

createApp(App).mount('#app')
