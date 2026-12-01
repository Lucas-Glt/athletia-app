import { defineStore } from 'pinia'
import { useThemeStore } from './theme'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    role: localStorage.getItem('role') || null,
    user: JSON.parse(localStorage.getItem('user') || 'null'),
  }),

  actions: {
    setAuth(token, role, user) {
      this.token = token
      this.role = role
      this.user = user
      localStorage.setItem('token', token)
      localStorage.setItem('role', role)
      localStorage.setItem('user', JSON.stringify(user))
      // L'apparence enregistrée sur le compte suit la personne sur cet appareil
      useThemeStore().depuisCompte(user)
    },

    logout() {
      this.token = null
      this.role = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('role')
      localStorage.removeItem('user')
      // Le cache Workbox des réponses API (vite.config.js) est indexé par URL,
      // pas par utilisateur : sur un appareil partagé, le compte suivant
      // pouvait voir les données du précédent dès que le réseau dépassait le
      // timeout du NetworkFirst (/users/me, programmes…).
      if ('caches' in window) caches.delete('api-cache')
    }
  },

  getters: {
    isAuthenticated: (state) => !!state.token,
    // Athlète suivi par aucun préparateur : l'appli est voilée jusqu'à la
    // saisie d'un code coach (cf. VoileCodePrepa.vue). false explicite
    // seulement : un compte gardé en mémoire avant cette version n'a pas le
    // champ, on attend le compte relu par AppLayout.
    sansPrepa: (state) => state.user?.role === 'athlete' && state.user?.a_un_prepa === false
  }
})