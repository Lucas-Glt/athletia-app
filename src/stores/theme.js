import { defineStore } from 'pinia'
import { STYLES, COULEURS_CARNET, COULEUR_DEFAUT } from '../data/apparence'

const CLES_STYLES = STYLES.map((s) => s.cle)
const CLES_COULEURS = COULEURS_CARNET.map((c) => c.cle)

function themeInitiale() {
  const stockee = localStorage.getItem('theme')
  if (stockee === 'dark' || stockee === 'light') return stockee
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

const lire = (cle, valides, defaut) => {
  const v = localStorage.getItem(cle)
  return valides.includes(v) ? v : defaut
}

// Style ('neon' classique ou 'carnet'), couleur du carnet et thème de Noël :
// choisis dans le menu du compte, gardés sur le compte (cf. useApparence) et
// en local pour le premier affichage — index.html les pose avant que l'appli
// ne charge, avec les mêmes règles.
export const useThemeStore = defineStore('theme', {
  state: () => ({
    theme: themeInitiale(),
    style: lire('style', CLES_STYLES, 'neon'),
    couleur: lire('couleur', CLES_COULEURS, COULEUR_DEFAUT),
    noel: localStorage.getItem('theme-noel') === '1'
  }),

  getters: {
    carnet: (state) => state.style === 'carnet',
    // Ce qui s'enregistre sur le compte (PUT /users/me/apparence)
    apparence: (state) => ({ style: state.style, couleur: state.couleur, noel: state.noel })
  },

  actions: {
    appliquer() {
      const racine = document.documentElement
      racine.setAttribute('data-theme', this.theme)
      racine.setAttribute('data-style', this.style)
      racine.setAttribute('data-couleur', this.couleur)
      if (this.noel) racine.setAttribute('data-saison', 'noel')
      else racine.removeAttribute('data-saison')
      // Barre d'état du téléphone (appli installée) : la couleur de l'en-tête
      // plutôt que le violet du manifeste, dans chaque thème
      const barre = document.querySelector('meta[name="theme-color"]')
      const fond = getComputedStyle(racine).getPropertyValue('--color-bg').trim()
      if (barre && fond) barre.setAttribute('content', fond)
    },

    memoriser() {
      try {
        localStorage.setItem('style', this.style)
        localStorage.setItem('couleur', this.couleur)
        localStorage.setItem('theme-noel', this.noel ? '1' : '0')
      } catch {
        // stockage refusé : le choix vaut pour cette visite
      }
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
      if (!CLES_STYLES.includes(style)) return
      this.style = style
      this.memoriser()
      this.appliquer()
    },

    setCouleur(couleur) {
      if (!CLES_COULEURS.includes(couleur)) return
      this.couleur = couleur
      this.memoriser()
      this.appliquer()
    },

    setNoel(actif) {
      this.noel = !!actif
      this.memoriser()
      this.appliquer()
    },

    // Le compte relu (/users/me) fait foi : le choix suit la personne d'un
    // appareil à l'autre. Jamais choisi sur le compte (apparence_style
    // null) : on garde celui de cet appareil, sauf s'il est celui d'un autre
    // compte (appareil partagé) — retour alors au thème par défaut.
    depuisCompte(user) {
      if (user?.id == null) return
      const compteLocal = localStorage.getItem('apparence-compte')
      try {
        localStorage.setItem('apparence-compte', String(user.id))
      } catch {
        // stockage refusé : sans effet sur le choix affiché
      }
      if (user.apparence_style != null) {
        this.style = CLES_STYLES.includes(user.apparence_style) ? user.apparence_style : 'neon'
        this.couleur = CLES_COULEURS.includes(user.apparence_couleur) ? user.apparence_couleur : COULEUR_DEFAUT
        this.noel = !!user.apparence_noel
      } else if (compteLocal && compteLocal !== String(user.id)) {
        this.style = 'neon'
        this.couleur = COULEUR_DEFAUT
        this.noel = false
      } else {
        return
      }
      this.memoriser()
      this.appliquer()
    }
  }
})
