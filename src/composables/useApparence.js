import { useApi } from '../services/api'
import { useAuthStore } from '../stores/auth'
import { useThemeStore } from '../stores/theme'
import { afficherToast } from './useToast'

// Un envoi à la fois : deux couleurs choisies coup sur coup partaient en
// parallèle, et la réponse arrivée la dernière pouvait remettre l'ancienne.
// Un choix fait pendant un envoi en relance un seul, avec l'état du moment.
let envoiEnCours = null
let aRenvoyer = false

// Choisir le thème, la couleur du carnet ou le thème de Noël : appliqué tout
// de suite sur cet appareil, et gardé sur le compte pour les autres.
export function useApparence() {
  const api = useApi()
  const authStore = useAuthStore()
  const themeStore = useThemeStore()

  const enregistrer = () => {
    if (envoiEnCours) {
      aRenvoyer = true
      return envoiEnCours
    }
    envoiEnCours = (async () => {
      try {
        do {
          aRenvoyer = false
          const user = await api.put('/users/me/apparence', { ...themeStore.apparence })
          if (!aRenvoyer) authStore.setAuth(authStore.token, user.role, user)
        } while (aRenvoyer)
      } catch (e) {
        afficherToast(e.message || "Ce choix n'a pas pu être gardé sur votre compte", 'erreur')
      } finally {
        envoiEnCours = null
      }
    })()
    return envoiEnCours
  }

  return {
    enregistrer,
    choisirStyle: (style) => { themeStore.setStyle(style); return enregistrer() },
    choisirCouleur: (couleur) => { themeStore.setCouleur(couleur); return enregistrer() },
    choisirNoel: (actif) => { themeStore.setNoel(actif); return enregistrer() }
  }
}
