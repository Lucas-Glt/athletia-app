import { defineStore } from 'pinia'

function themeInitiale() {
  const stockee = localStorage.getItem('theme')
  if (stockee === 'dark' || stockee === 'light') return stockee
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// Style de l'appli : 'neon' (celui de toujours) ou 'carnet', le nouveau thème
// en bêta, choisi dans « Mon profil ». Mêmes règles dans index.html, qui le
// pose avant le premier affichage.
export const STYLES = ['neon', 'carnet']
function styleInitial() {
  const stocke = localStorage.getItem('style')
  return STYLES.includes(stocke) ? stocke : 'neon'
}

export const useThemeStore = defineStore('theme', {
  state: () => ({
    theme: themeInitiale(),
    style: styleInitial(),
    // Thème de Noël : seulement pour qui l'allume (« Mon profil »)
    noel: localStorage.getItem('theme-noel') === '1'
  }),

  getters: {
    carnet: (state) => state.style === 'carnet'
  },

  actions: {
    appliquer() {
      const racine = document.documentElement
      racine.setAttribute('data-theme', this.theme)
      racine.setAttribute('data-style', this.style)
      if (this.noel) racine.setAttribute('data-saison', 'noel')
      else racine.removeAttribute('data-saison')
    },

    setTheme(theme) {
      this.theme = theme
      localStorage.setItem('theme', theme)
      this.appliquer()
    },

    toggleTheme() {
      this.setTheme(this.theme === 'dark' ? 'light' : 'dark')
    },

    setStyle(style) {
      if (!STYLES.includes(style)) return
      this.style = style
      localStorage.setItem('style', style)
      this.appliquer()
    },

    setNoel(actif) {
      this.noel = !!actif
      localStorage.setItem('theme-noel', this.noel ? '1' : '0')
      this.appliquer()
    }
  }
})
