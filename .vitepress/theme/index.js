import '@unocss/reset/tailwind.css'
import 'uno.css'
import './styles/index.css'
import './styles/main.css'

import Layout from './layout.vue'
import NotFound from './not-found.vue'

import AudioPlayer from './components/audio-player.vue'
import YoutubeEmbed from './components/youtube-embed.vue'
import SvgSave from './components/svg/save.vue'
import ListBooks from './components/list/books.vue'
import ListLinks from './components/list/links.vue'
import SatYantra from '../comps/sat-yantra.vue'
import Santana2 from '../comps/santana-2.vue'
import NewSantanaYantra from '../comps/new/santana-yantra.vue'
import ShivaSutraSans from '../comps/shiva-sutra/sans.vue'
import ShivaSutraTrans from '../comps/shiva-sutra/trans.vue'

export default {
  Layout,
  NotFound,
  enhanceApp({ app }) {
    app.component('AudioPlayer', AudioPlayer)
    app.component('YoutubeEmbed', YoutubeEmbed)
    app.component('SvgSave', SvgSave)
    app.component('ListBooks', ListBooks)
    app.component('ListLinks', ListLinks)
    app.component('SatYantra', SatYantra)
    app.component('Santana2', Santana2)
    app.component('NewSantanaYantra', NewSantanaYantra)
    app.component('ShivaSutraSans', ShivaSutraSans)
    app.component('ShivaSutraTrans', ShivaSutraTrans)
  },
}
