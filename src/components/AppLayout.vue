<template>
  <div class="app" :class="{ 'avec-neige': themeStore.noel }">
    <!-- Thème de Noël : la neige tombe en haut de l'écran, derrière le contenu -->
    <div v-if="themeStore.noel" class="neige" aria-hidden="true"></div>
    <header class="app-header" :class="{ 'avec-guirlande': themeStore.noel }">
      <div class="brand">
        <span class="brand-logo">
          <img v-if="!themeStore.carnet" src="/logo.svg" alt="" class="brand-icon" width="38" height="38">
          <!-- Carnet : le logo dessiné ici, à la couleur choisie (public/logo-carnet.svg) -->
          <svg v-else class="brand-icon" viewBox="0 0 100 100" width="38" height="38" aria-hidden="true">
            <defs>
              <path id="entete-a" class="logo-glyphe" d="M39 10H61L88 90H68L63.5 76H36.5L32 90H12Z M50 34L58 60H42Z" fill-rule="evenodd" />
              <clipPath id="entete-t0"><rect x="-40" y="-10" width="180" height="49" /></clipPath>
              <clipPath id="entete-t1"><rect x="-40" y="42" width="180" height="23" /></clipPath>
              <clipPath id="entete-t2"><rect x="-40" y="68" width="180" height="42" /></clipPath>
            </defs>
            <rect class="logo-tuile" width="100" height="100" rx="18" />
            <g transform="translate(50 50) scale(0.66) translate(-50 -50) translate(10.6 0) skewX(-12)">
              <g clip-path="url(#entete-t0)"><use href="#entete-a" x="9" /></g>
              <g clip-path="url(#entete-t1)"><use href="#entete-a" x="2" /></g>
              <g clip-path="url(#entete-t2)"><use href="#entete-a" x="-5" /></g>
            </g>
          </svg>
          <svg v-if="themeStore.noel" class="bonnet" viewBox="0 0 40 34" aria-hidden="true">
            <path d="M7 24C9 14 16 6 31 6C27 11 28 17 31 24Z" fill="#C0392B" />
            <circle cx="32" cy="6" r="4.2" fill="#FFFFFF" stroke="#D9D2C4" stroke-width="0.8" />
            <rect x="4" y="22" width="30" height="7.5" rx="3.75" fill="#FFFFFF" stroke="#D9D2C4" stroke-width="0.8" />
          </svg>
        </span>
        <div class="brand-text">
          <h1>Athletia</h1>
          <span>{{ roleLabel }}</span>
        </div>
      </div>

      <nav class="header-nav">
        <slot name="nav" />
      </nav>

      <div class="header-right">
        <slot name="actions" />
        <div class="avatar-wrapper" ref="avatarRef">
          <button class="avatar" @click="toggleMenu" aria-label="Menu du compte">
            <img v-if="authStore.user?.photo_url" class="avatar-photo" :src="urlApi(authStore.user.photo_url)" alt="" />
            <template v-else>{{ initiales }}</template>
          </button>
          <Transition name="dropdown">
            <div v-if="menuOuvert" class="profile-dropdown">
              <div class="profile-info">
                <div class="profile-nom">{{ authStore.user?.nom }}</div>
                <div class="profile-role">{{ roleLabel }}</div>
              </div>
              <div class="dropdown-divider"></div>
              <button class="dropdown-item" @click="ouvrirProfil">
                <i class="ti ti-user-circle"></i> Mon profil
              </button>
              <button class="dropdown-item" @click="ouvrirModalePassword">
                <i class="ti ti-lock"></i> Changer le mot de passe
              </button>
              <div class="dropdown-divider"></div>
              <!-- Apparence : appliquée tout de suite, gardée sur le compte (les
                   clics ici ne referment pas le menu, on voit le résultat) -->
              <div class="apparence" role="group" aria-labelledby="apparence-titre">
                <span id="apparence-titre" class="apparence-titre">Apparence</span>
                <div class="apparence-styles" role="radiogroup" aria-label="Thème">
                  <button
                    v-for="st in STYLES"
                    :key="st.cle"
                    type="button"
                    role="radio"
                    class="apparence-style"
                    :class="[`apercu-${st.cle}`, { actif: themeStore.style === st.cle }]"
                    :style="{ '--marque-apercu': couleurCarnet.pastille }"
                    :aria-checked="themeStore.style === st.cle ? 'true' : 'false'"
                    @click="choisirStyle(st.cle)"
                  >
                    <span class="apparence-vignette" aria-hidden="true"></span>
                    <span class="apparence-nom">{{ st.label }}</span>
                  </button>
                </div>
                <div v-if="themeStore.carnet" class="apparence-couleurs" role="radiogroup" aria-label="Couleur du carnet">
                  <button
                    v-for="c in COULEURS_CARNET"
                    :key="c.cle"
                    type="button"
                    role="radio"
                    class="apparence-couleur"
                    :class="{ actif: themeStore.couleur === c.cle }"
                    :style="{ '--pastille': themeStore.theme === 'dark' ? c.pastilleSombre : c.pastille }"
                    :aria-checked="themeStore.couleur === c.cle ? 'true' : 'false'"
                    :aria-label="c.label"
                    :title="c.label"
                    @click="choisirCouleur(c.cle)"
                  ></button>
                </div>
                <button
                  type="button"
                  class="dropdown-item"
                  role="switch"
                  :aria-checked="themeStore.noel ? 'true' : 'false'"
                  @click="choisirNoel(!themeStore.noel)"
                >
                  <i class="ti ti-christmas-tree"></i> Thème de Noël
                  <span class="interrupteur" :class="{ actif: themeStore.noel }" aria-hidden="true"></span>
                </button>
                <button
                  type="button"
                  class="dropdown-item"
                  role="switch"
                  :aria-checked="themeStore.theme === 'dark' ? 'true' : 'false'"
                  @click="themeStore.toggleTheme()"
                >
                  <i class="ti ti-moon"></i> Mode sombre
                  <span class="interrupteur" :class="{ actif: themeStore.theme === 'dark' }" aria-hidden="true"></span>
                </button>
              </div>
              <div class="dropdown-divider"></div>
              <button class="dropdown-item danger" @click="deconnexion">
                <i class="ti ti-logout"></i> Se déconnecter
              </button>
            </div>
          </Transition>
        </div>
      </div>
      <span v-if="themeStore.noel" class="guirlande" aria-hidden="true"></span>
    </header>

    <!-- Proposition d'installation : sous l'en-tête et non plus collée en
         bas d'écran, où elle recouvrait les bannières de l'application
         (récap, wellness, ressenti…). Écartée, elle ne revient pas avant
         plusieurs jours au lieu de réapparaître à chaque ouverture. -->
    <!-- Bannière PWA Android/Chrome -->
    <div v-if="installPrompt && showInstallBanner && !isInStandaloneMode" class="install-banner">
      <div class="install-banner-content">
        <i class="ti ti-device-mobile install-icon"></i>
        <div>
          <div class="install-title">Installer Athletia</div>
          <div class="install-sub">Accès rapide depuis ton écran d'accueil</div>
        </div>
      </div>
      <div class="install-actions">
        <button class="btn btn-primary btn-sm" @click="installerApp">Installer</button>
        <button class="btn btn-sm" @click="ignorerInstallation(7)">Plus tard</button>
      </div>
    </div>

    <!-- Bannière PWA iOS -->
    <div v-if="isIos && !isInStandaloneMode && showIosBanner" class="install-banner">
      <div class="install-banner-content">
        <i class="ti ti-device-mobile install-icon"></i>
        <div>
          <div class="install-title">Installer Athletia</div>
          <div class="install-sub">
            Appuie sur <i class="ti ti-share"></i> puis "Sur l'écran d'accueil"
          </div>
        </div>
      </div>
      <div class="install-actions">
        <button class="btn btn-sm" @click="ignorerInstallation(30)">OK</button>
      </div>
    </div>
    <!-- Athlète sans préparateur : contenu voilé et inerte (cf. VoileCodePrepa) -->
    <div class="main-content" :class="{ 'sous-voile': voileCodePrepa }" :inert="voileCodePrepa || null">
      <slot />
    </div>
    <Transition name="voile">
      <VoileCodePrepa v-if="voileCodePrepa" />
    </Transition>

    <!-- Barre d'onglets mobile : la navigation sous le pouce, identique pour tous les rôles -->
    <nav ref="barreBas" class="bottom-nav">
      <!-- Fond de l'onglet actif : il glisse d'un onglet à l'autre -->
      <span ref="indicateur" class="nav-indicateur" aria-hidden="true"></span>
      <slot name="nav" />
    </nav>

    <ProfilModal v-if="profilOuvert" @fermer="profilOuvert = false" @modifie="rafraichirUtilisateur" />
    <ConsentementModal v-if="accordRequis" @deconnexion="deconnexion" />
    <BienvenueModal v-else-if="bienvenueRequise" @ferme="bienvenueFermee = true" @profil="ouvrirProfil" />
    <AnnonceTheme v-else-if="annonceThemeVisible" @fermee="fermerAnnonceTheme" />

    <!-- Modale changement de mot de passe -->
    <div v-if="modalePassword" class="modal-overlay" @click.self="fermerModalePassword">
      <div class="modal">
        <div class="modal-header">
          <h3>Changer le mot de passe</h3>
          <button class="modal-close" @click="fermerModalePassword">
            <i class="ti ti-x"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="field">
            <label>Ancien mot de passe</label>
            <input v-model="form.ancien" type="password" autocomplete="current-password" placeholder="••••••••" />
          </div>
          <div class="field">
            <label>Nouveau mot de passe</label>
            <input v-model="form.nouveau" type="password" autocomplete="new-password" placeholder="8 caractères minimum" />
          </div>
          <div class="field">
            <label>Confirmer le nouveau mot de passe</label>
            <input v-model="form.confirmation" type="password" autocomplete="new-password" placeholder="••••••••" />
          </div>
          <p v-if="passwordError" class="error">{{ passwordError }}</p>
          <p v-if="passwordSuccess" class="success">{{ passwordSuccess }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn" @click="fermerModalePassword">Annuler</button>
          <button class="btn btn-primary" @click="changerPassword" :disabled="loadingPassword">
            {{ loadingPassword ? 'Enregistrement...' : 'Enregistrer' }}
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useThemeStore } from '../stores/theme'
import { useRouter } from 'vue-router'
import { useApi, urlApi } from '../services/api'
import ProfilModal from './ProfilModal.vue'
import ConsentementModal from './ConsentementModal.vue'
import BienvenueModal from './BienvenueModal.vue'
import VoileCodePrepa from './VoileCodePrepa.vue'
import AnnonceTheme from './AnnonceTheme.vue'
import { useApparence } from '../composables/useApparence'
import { STYLES, COULEURS_CARNET } from '../data/apparence'
import { promptInstallation as installPrompt } from '../services/installationPwa'
import { erreurMotDePasse } from '../utils/motDePasse'
import { animate, set, spring } from 'animejs'
import { mouvementReduit } from '../animations/mouvement'

// Comptes (sur cet appareil) à qui le nouveau thème a déjà été annoncé
const CLE_ANNONCE_THEME = 'athletia:annonce-theme-vue'
const lireAnnoncesVues = () => {
  try {
    const vus = JSON.parse(localStorage.getItem(CLE_ANNONCE_THEME) || '[]')
    return Array.isArray(vus) ? vus : []
  } catch {
    return []
  }
}

// Proposition d'installation écartée : date jusqu'à laquelle ne plus la montrer.
const CLE_INSTALLATION_IGNOREE = 'athletia:installation-ignoree'
const installationIgnoree = () => {
  try {
    return Date.now() < Number(localStorage.getItem(CLE_INSTALLATION_IGNOREE) || 0)
  } catch {
    return false
  }
}

export default {
  components: { ProfilModal, ConsentementModal, BienvenueModal, VoileCodePrepa, AnnonceTheme },
  props: {
    title: { type: String, required: true }
  },
  setup() {
    const authStore = useAuthStore()
    const themeStore = useThemeStore()
    const router = useRouter()
    const { patch, get } = useApi()

    const menuOuvert = ref(false)
    const modalePassword = ref(false)
    const avatarRef = ref(null)
    const loadingPassword = ref(false)
    const passwordError = ref('')
    const passwordSuccess = ref('')

    const form = ref({ ancien: '', nouveau: '', confirmation: '' })

    const roleLabel = computed(() => {
      const labels = {
        prepa: 'Préparateur physique',
        athlete: 'Athlète',
        admin: 'Administrateur',
        super_prepa: 'Préparateur physique (sans organisation)',
        super_admin: 'Administrateur plateforme'
      }
      return labels[authStore.role] || ''
    })


    const initiales = computed(() => {
      const nom = authStore.user?.nom || ''
      return nom.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    })

    const toggleMenu = () => { menuOuvert.value = !menuOuvert.value }

    const fermerMenu = (e) => {
      if (avatarRef.value && !avatarRef.value.contains(e.target)) {
        menuOuvert.value = false
      }
    }

    onMounted(() => {
      document.addEventListener('click', fermerMenu)
    })
    onUnmounted(() => {
      document.removeEventListener('click', fermerMenu)
    })

    // Profil : photo et nom affichés partout suivent ce qui vient d'être
    // enregistré (l'utilisateur en mémoire est relu sur l'API).
    const profilOuvert = ref(false)
    const ouvrirProfil = () => {
      menuOuvert.value = false
      profilOuvert.value = true
    }
    // Apparence (menu du compte)
    const { enregistrer: enregistrerApparence, choisirStyle, choisirCouleur, choisirNoel } = useApparence()
    const couleurCarnet = computed(() => COULEURS_CARNET.find((c) => c.cle === themeStore.couleur) || COULEURS_CARNET[0])

    // Compte relu à l'ouverture : l'annonce du thème attend l'apparence
    // enregistrée sur le compte (choisie peut-être sur un autre appareil).
    const compteRelu = ref(false)
    const rafraichirUtilisateur = async () => {
      try {
        const user = await get('/users/me')
        authStore.setAuth(authStore.token, user.role, user)
        compteRelu.value = true
        // Compte sans apparence enregistrée mais un choix fait sur cet
        // appareil (avant que le choix ne suive le compte) : on le lui garde.
        if (user.apparence_style == null && (themeStore.carnet || themeStore.noel)) enregistrerApparence()
      } catch (e) {
        console.error('Erreur rechargement du compte:', e)
      }
    }

    // Comptes créés par un club avant la case d'inscription : accord demandé
    // une fois. null explicite seulement (un compte gardé en mémoire avant
    // cette version n'a pas le champ : on attend le compte relu ci-dessous).
    const accordRequis = computed(() => authStore.user?.consentement_le === null)
    // Message de bienvenue, une fois par compte, après l'accord (même règle du
    // null explicite).
    const bienvenueFermee = ref(false)
    const bienvenueRequise = computed(() => !bienvenueFermee.value && authStore.user?.bienvenue_vue_le === null)
    onMounted(rafraichirUtilisateur)
    const voileCodePrepa = computed(() => authStore.sansPrepa)

    // Annonce du nouveau thème : une fois, après l'accord et la bienvenue, à
    // qui ne l'a pas déjà choisi (et pas sous le voile du code prépa).
    const annoncesVues = ref(lireAnnoncesVues())
    // Pour les comptes qui n'ont encore rien choisi dans le menu
    const annonceThemeVisible = computed(() => {
      const id = authStore.user?.id
      return compteRelu.value && id != null && authStore.user.apparence_style == null &&
        !themeStore.carnet && !voileCodePrepa.value && !annoncesVues.value.includes(id)
    })
    const fermerAnnonceTheme = () => {
      const id = authStore.user?.id
      if (id == null) return
      annoncesVues.value = [...annoncesVues.value, id]
      try {
        localStorage.setItem(CLE_ANNONCE_THEME, JSON.stringify(annoncesVues.value))
      } catch {
        // stockage refusé : l'annonce reviendra à la prochaine ouverture
      }
    }

    // --- Indicateur de l'onglet actif (barre du bas, mobile) ---
    // Les onglets viennent du slot #nav de chaque dashboard : on suit leur
    // classe « active » plutôt que l'état de chaque dashboard.
    const barreBas = ref(null)
    const indicateur = ref(null)
    let indicateurPlace = false
    let observateurOnglets = null
    let observateurTaille = null
    const placerIndicateur = () => {
      const barre = barreBas.value
      const ind = indicateur.value
      if (!barre || !ind) return
      const actif = barre.querySelector('.nav-item.active')
      // Barre masquée (grand écran) ou aucun onglet actif
      if (!actif || !barre.offsetWidth) {
        ind.style.opacity = '0'
        indicateurPlace = false
        return
      }
      ind.style.opacity = '1'
      const cible = { translateX: actif.offsetLeft, width: actif.offsetWidth }
      if (!indicateurPlace || mouvementReduit()) {
        set(ind, cible)
        indicateurPlace = true
        return
      }
      animate(ind, { ...cible, ease: spring({ bounce: 0.28, duration: 420 }) })
    }
    onMounted(() => {
      observateurOnglets = new MutationObserver(placerIndicateur)
      observateurOnglets.observe(barreBas.value, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] })
      observateurTaille = new ResizeObserver(() => {
        // Changement de taille : pas de glissade, l'indicateur se recale
        indicateurPlace = false
        placerIndicateur()
      })
      observateurTaille.observe(barreBas.value)
      placerIndicateur()
    })
    onUnmounted(() => {
      observateurOnglets?.disconnect()
      observateurTaille?.disconnect()
    })

    const deconnexion = () => {
      authStore.logout()
      router.push('/')
    }

    const ouvrirModalePassword = () => {
      menuOuvert.value = false
      modalePassword.value = true
      form.value = { ancien: '', nouveau: '', confirmation: '' }
      passwordError.value = ''
      passwordSuccess.value = ''
    }

    const fermerModalePassword = () => {
      modalePassword.value = false
    }

    const changerPassword = async () => {
      passwordError.value = ''
      passwordSuccess.value = ''

      if (!form.value.ancien || !form.value.nouveau || !form.value.confirmation) {
        passwordError.value = 'Tous les champs sont obligatoires'
        return
      }
      const erreurNouveau = erreurMotDePasse(form.value.nouveau)
      if (erreurNouveau) {
        passwordError.value = erreurNouveau
        return
      }
      if (form.value.nouveau !== form.value.confirmation) {
        passwordError.value = 'Les mots de passe ne correspondent pas'
        return
      }

      loadingPassword.value = true
      try {
        await patch('/users/me/password', {
          ancien_mdp: form.value.ancien,
          nouveau_mdp: form.value.nouveau
        })
        passwordSuccess.value = 'Mot de passe modifié avec succès !'
        form.value = { ancien: '', nouveau: '', confirmation: '' }
        setTimeout(() => fermerModalePassword(), 1500)
      } catch (e) {
        passwordError.value = e.message || 'Erreur lors du changement de mot de passe'
      } finally {
        loadingPassword.value = false
      }
    }

    const showInstallBanner = ref(!installationIgnoree())
    // iPadOS 13+ se présente comme un Mac (« Macintosh ») : seul l'écran
    // tactile le distingue, sinon les utilisateurs d'iPad n'avaient jamais
    // la bannière.
    const isIos =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1)
    // navigator.standalone en plus du media query : sur iOS, une app lancée
    // depuis l'écran d'accueil ne remonte pas display-mode: standalone, si
    // bien que la bannière « installez l'app » restait affichée en
    // permanence… dans l'app déjà installée.
    const isInStandaloneMode =
      window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true
    const showIosBanner = ref(isIos && !isInStandaloneMode && !installationIgnoree())
    const ignorerInstallation = (jours) => {
      showInstallBanner.value = false
      showIosBanner.value = false
      try {
        localStorage.setItem(CLE_INSTALLATION_IGNOREE, String(Date.now() + jours * 24 * 60 * 60 * 1000))
      } catch {
        // stockage indisponible : la bannière reviendra au prochain lancement
      }
    }

    const installerApp = () => {
      const prompt = installPrompt.value
      if (!prompt) return
      // prompt() n'est utilisable qu'une fois par événement : la bannière
      // disparaît quel que soit le choix (elle restait affichée, inerte).
      installPrompt.value = null
      prompt.prompt()
    }

    return {
      authStore, themeStore, roleLabel, initiales, urlApi, barreBas, indicateur,
      profilOuvert, ouvrirProfil, rafraichirUtilisateur, accordRequis, bienvenueFermee, bienvenueRequise, voileCodePrepa,
      annonceThemeVisible, fermerAnnonceTheme,
      STYLES, COULEURS_CARNET, couleurCarnet, choisirStyle, choisirCouleur, choisirNoel,
      menuOuvert, toggleMenu, avatarRef, deconnexion,
      modalePassword, ouvrirModalePassword, fermerModalePassword,
      form, changerPassword, loadingPassword, passwordError, passwordSuccess,
      installPrompt, showInstallBanner, isIos, isInStandaloneMode, showIosBanner, installerApp, ignorerInstallation
    }
  }
}
</script>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
  background: var(--color-bg-app);
}

.app-header {
  height: var(--header-height-desktop);
  padding: 0 var(--spacing-2xl);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
  background: var(--color-bg);
  background: color-mix(in srgb, var(--color-bg) 92%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: var(--shadow-header);
  z-index: 20;
  gap: var(--spacing-2xl);
}

.brand { display: flex; align-items: center; gap: var(--spacing-md); flex-shrink: 0; }
.brand-logo { position: relative; display: block; flex-shrink: 0; }
.brand-icon {
  display: block; width: 38px; height: 38px; flex-shrink: 0;
  border-radius: var(--radius-md); /* ≈ arrondi de la tuile du logo */
  box-shadow: 0 2px 8px -2px rgba(31, 25, 84, 0.35);
}
/* Tuile marine sur en-tête sombre : un liseré pour la détacher. */
[data-theme='dark'] .brand-icon { box-shadow: 0 0 0 1px rgba(194, 188, 255, 0.22); }
.brand-text h1 { font-size: var(--font-size-lg); font-weight: 700; color: var(--color-text); letter-spacing: -0.3px; margin: 0; line-height: 1.2; }
.brand-text span { font-size: var(--font-size-xs); color: var(--color-text-secondary); }

.header-nav { display: flex; align-items: center; gap: 4px; flex: 1; }
.header-right { display: flex; align-items: center; gap: var(--spacing-sm); flex-shrink: 0; }

.avatar-wrapper { position: relative; }

.avatar {
  width: var(--avatar-lg); height: var(--avatar-lg); border-radius: 50%;
  background: linear-gradient(135deg, var(--color-avatar-prepa-bg), var(--color-superset-border));
  color: var(--color-primary-text);
  display: flex; align-items: center; justify-content: center;
  font-size: var(--font-size-sm); font-weight: 700; flex-shrink: 0;
  cursor: pointer;
  border: none;
  padding: 0;
  overflow: hidden;
  transition: opacity 0.15s;
}
.avatar:hover { box-shadow: 0 2px 10px -2px rgba(31, 25, 84, 0.4); }
.avatar:active { transform: scale(0.94); }

.profile-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  background: var(--color-bg);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-dropdown);
  min-width: 230px;
  width: 268px;
  max-width: calc(100vw - 2 * var(--spacing-lg));
  z-index: 100;
  overflow: hidden;
  transform-origin: top right;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity var(--transition-fast), transform var(--transition-fast);
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-4px);
}

.profile-info { padding: var(--spacing-md) var(--spacing-lg); }
.profile-nom { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-text); }
.profile-role { font-size: var(--font-size-xs); color: var(--color-text-secondary); margin-top: 2px; }

.dropdown-divider { height: 1px; background: var(--color-bg-tertiary); }

.dropdown-item {
  width: 100%;
  min-height: var(--tap-min);
  padding: 0 var(--spacing-lg);
  background: none; border: none;
  text-align: left; font-size: var(--font-size-sm); color: var(--color-text-body);
  cursor: pointer; display: flex; align-items: center; gap: var(--spacing-sm);
  transition: background 0.1s;
}
.dropdown-item:hover { background: var(--color-bg-secondary); }
.dropdown-item.danger { color: var(--color-danger-text); }
.dropdown-item.danger:hover { background: var(--color-danger-bg-soft); }

.main-content { flex: 1; overflow: hidden; display: flex; flex-direction: column; min-height: 0; }
/* Sous le voile : tout le contenu (fenêtres et bannières fixes comprises)
   passe dessous, l'en-tête et la barre du bas restent au-dessus. */
.main-content.sous-voile { position: relative; z-index: 0; }
.voile-enter-from, .voile-leave-to { opacity: 0; }
.voile-enter-active { transition: opacity 0.3s ease; }
/* Le code accepté : le voile se dissipe et la carte s'envole */
.voile-leave-active { transition: opacity 0.6s ease, backdrop-filter 0.6s ease, -webkit-backdrop-filter 0.6s ease; }
.voile-leave-to { backdrop-filter: blur(0); -webkit-backdrop-filter: blur(0); }
.voile-leave-active :deep(.voile-carte) { transition: transform 0.5s cubic-bezier(0.5, 0, 0.75, 0), opacity 0.45s ease; }
.voile-leave-to :deep(.voile-carte) { transform: translateY(-24px) scale(1.06); opacity: 0; }

/* --- Barre d'onglets mobile --- */
.bottom-nav {
  display: none;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: var(--color-bg);
  background: color-mix(in srgb, var(--color-bg) 94%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-top: 1px solid var(--color-border);
  box-shadow: 0 -4px 16px -4px rgba(31, 25, 84, 0.08);
  z-index: 90;
  padding-bottom: env(safe-area-inset-bottom);
}

.nav-indicateur { display: none; }

.install-banner {
  flex-shrink: 0;
  background: var(--color-bg);
  border-bottom: 1px solid var(--color-primary-light);
  padding: var(--spacing-md) var(--spacing-lg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-md);
}

.install-banner-content {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.install-icon { font-size: 24px; color: var(--color-primary); }

.install-title {
  font-size: var(--font-size-sm);
  font-weight: 600;
  color: var(--color-text);
}

.install-sub {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.install-actions {
  display: flex;
  gap: var(--spacing-sm);
  flex-shrink: 0;
}

@media (max-width: 768px) {
  .app-header {
    padding: 0 var(--spacing-lg);
    gap: var(--spacing-sm);
    height: var(--header-height-mobile);
  }
  .brand-text span { display: none; }
  .brand-text h1 { font-size: var(--font-size-base); }
  .brand-icon { width: var(--avatar-md); height: var(--avatar-md); border-radius: 7px; }

  /* La nav du header part dans la barre du bas ; les actions vivent dans le contenu */
  .header-nav { display: none; }
  .header-right :deep(.btn) { display: none; }

  .bottom-nav { display: flex; }
  .bottom-nav :deep(.nav-item) {
    flex: 1;
    flex-direction: column;
    justify-content: center;
    gap: 2px;
    min-height: var(--bottom-nav-h);
    /* Padding minimal et débordement coupé : avec six onglets (athlète), la
       largeur par item tombe sous la longueur d'un libellé, et un mot trop
       long débordait sur ses voisins au lieu de rester dans sa case. */
    padding: var(--spacing-xs) 2px;
    font-size: var(--font-size-xs);
    text-align: center;
    line-height: 1.15;
    min-width: 0;
    overflow: hidden;
    border-radius: 0;
  }
  .bottom-nav :deep(.nav-item i) { font-size: 22px; }
  /* Six onglets sur un écran de 360 px laissent 60 px par case : « Blessures »
     à 12 px n'y tient plus. Seul le libellé rétrécit, l'icône et la hauteur de
     cible tactile ne bougent pas. */
  @media (max-width: 400px) {
    .bottom-nav :deep(.nav-item) { font-size: 11px; letter-spacing: -0.2px; }
  }
  /* Le fond de l'onglet actif est l'indicateur qui glisse (cf. placerIndicateur) */
  .bottom-nav :deep(.nav-item) { position: relative; z-index: 1; }
  .bottom-nav :deep(.nav-item.active) {
    background: transparent;
    color: var(--color-primary-dark);
  }
  .nav-indicateur {
    display: block;
    position: absolute;
    top: 0;
    left: 0;
    width: 0;
    height: var(--bottom-nav-h);
    opacity: 0;
    background: var(--color-primary-light);
    pointer-events: none;
    transition: opacity var(--transition-fast);
  }
  /* Trait néon en haut de l'onglet actif */
  .nav-indicateur::before {
    content: '';
    position: absolute;
    top: 0;
    left: 24%;
    right: 24%;
    height: 3px;
    border-radius: 0 0 3px 3px;
    background: var(--gradient-neon);
    box-shadow: var(--glow-neon);
  }

  /* Le contenu ne doit jamais passer sous la barre */
  .main-content { padding-bottom: calc(var(--bottom-nav-h) + env(safe-area-inset-bottom)); }

}

/* --- Apparence (menu du compte) --- */
.apparence { display: flex; flex-direction: column; padding: var(--spacing-sm) 0 var(--spacing-xs); }
.apparence-titre {
  padding: 0 var(--spacing-lg) 6px;
  font-size: var(--font-size-xs);
  font-weight: 700;
  color: var(--color-text-secondary);
}
.apparence-styles { display: grid; grid-template-columns: 1fr 1fr; gap: var(--spacing-sm); padding: 0 var(--spacing-lg); }
.apparence-style {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 6px;
  padding: 6px;
  border: 1.5px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  font: inherit;
  color: var(--color-text-body);
  cursor: pointer;
  text-align: center;
}
.apparence-style.actif { border-color: var(--color-primary); box-shadow: 0 0 0 1px var(--color-primary); }
.apparence-nom { font-size: var(--font-size-xs); font-weight: 600; line-height: 1.2; }
/* Vignettes dessinées : le néon et la page de carnet */
.apparence-vignette { position: relative; display: block; height: 34px; border-radius: 4px; overflow: hidden; }
.apercu-neon .apparence-vignette { background: linear-gradient(135deg, #2A2268, #0C0A22); }
.apercu-neon .apparence-vignette::after {
  content: '';
  position: absolute; left: 10px; right: 10px; bottom: 10px; height: 5px; border-radius: 999px;
  background: linear-gradient(90deg, #C2BCFF, #4FE3D6);
}
.apercu-carnet .apparence-vignette { background: #F2EEE5; box-shadow: inset 0 0 0 1px #BCB2A1; }
.apercu-carnet .apparence-vignette::before {
  content: '';
  position: absolute; left: 7px; top: 7px; width: 13px; height: 13px; border-radius: 3px;
  background: var(--marque-apercu, #C2412D);
}
.apercu-carnet .apparence-vignette::after {
  content: '';
  position: absolute; left: 26px; right: 8px; top: 13px;
  border-bottom: 2px dotted #BCB2A1;
  box-shadow: 0 9px 0 -0.5px #1C1A17;
}
.apparence-couleurs { display: flex; gap: 8px; padding: var(--spacing-sm) var(--spacing-lg) 2px; }
.apparence-couleur {
  width: 28px;
  height: 28px;
  flex-shrink: 0;
  padding: 0;
  border: 2px solid var(--color-bg);
  border-radius: 50%;
  background: var(--pastille);
  box-shadow: 0 0 0 1px var(--color-border-strong);
  cursor: pointer;
}
.apparence-couleur.actif { box-shadow: 0 0 0 2px var(--color-text); }
/* Interrupteur : rond quel que soit le thème */
.interrupteur {
  margin-left: auto;
  width: 34px;
  height: 20px;
  flex-shrink: 0;
  border-radius: 999px;
  border: 1.5px solid var(--color-border-strong);
  background: var(--color-bg-tertiary);
  position: relative;
  transition: background var(--transition-fast), border-color var(--transition-fast);
}
.interrupteur::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: var(--color-text-muted);
  transition: transform var(--transition-fast), background var(--transition-fast);
}
.interrupteur.actif { background: var(--color-valid-text); border-color: var(--color-valid-text); }
.interrupteur.actif::after { transform: translateX(14px); background: var(--color-bg); }
@media (prefers-reduced-motion: reduce) {
  .interrupteur, .interrupteur::after { transition: none; }
}

/* --- Thème de Noël (les deux styles) --- */
/* Contexte d'empilement : la neige (z-index -1) passe au-dessus du fond et
   sous tout le reste, fenêtres comprises. Elle tombe en haut de l'écran et
   s'efface avant le contenu : un décor, jamais un voile sur les chiffres. */
.app.avec-neige { position: relative; isolation: isolate; }
.app > .neige {
  z-index: -1;
  -webkit-mask-image: linear-gradient(#000 0, #000 70px, transparent 240px);
  mask-image: linear-gradient(#000 0, #000 70px, transparent 240px);
}
.app-header.avec-guirlande { position: relative; }
/* Bonnet posé de travers sur le A */
.bonnet { position: absolute; width: 30px; top: -15px; right: -13px; transform: rotate(16deg); pointer-events: none; }
@media (max-width: 768px) {
  .bonnet { width: 26px; top: -13px; right: -11px; }
}

/* ===== Nouveau thème « carnet » (bêta, cf. stores/theme.js) ===== */
/* L'en-tête : une bande de papier, un filet dessous, pas de verre dépoli */
[data-style='carnet'] .app-header {
  border-bottom: 1px solid var(--color-border-strong);
  background: var(--color-bg);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: none;
}
[data-style='carnet'] .brand-icon { border-radius: 18%; box-shadow: none; }
[data-style='carnet'] .logo-tuile { fill: var(--color-marque); }
[data-style='carnet'] .logo-glyphe { fill: var(--color-on-marque); }
[data-style='carnet'] .apparence-style.actif { border-color: var(--color-text); box-shadow: 0 0 0 1px var(--color-text); }
/* Le nom en condensée capitale, comme sur un maillot */
[data-style='carnet'] .brand-text h1 {
  font-family: var(--font-display);
  font-size: 22px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  line-height: 1;
}
[data-style='carnet'] .avatar {
  background: var(--color-bg-tertiary);
  color: var(--color-text);
  font-family: var(--font-display);
  font-size: var(--font-size-base);
  border: 1.5px solid var(--color-text);
}
[data-style='carnet'] .avatar:hover { background: var(--color-bg-secondary); box-shadow: none; }
[data-style='carnet'] .bottom-nav {
  background: var(--color-bg);
  border-top: 1px solid var(--color-border-strong);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: none;
}
@media (max-width: 768px) {
  [data-style='carnet'] .brand-text h1 { font-size: 20px; }
  [data-style='carnet'] .brand-icon { border-radius: 18%; }
  [data-style='carnet'] .bottom-nav :deep(.nav-item) {
    font-family: var(--font-display);
    font-size: 13px;
    font-weight: 600;
  }
  [data-style='carnet'] .bottom-nav :deep(.nav-item.active) { box-shadow: none; color: var(--color-text); }
  /* Un trait d'encre au-dessus de l'onglet actif, comme un intercalaire */
  [data-style='carnet'] .nav-indicateur { background: transparent; }
  [data-style='carnet'] .nav-indicateur::before {
    top: -1px;
    left: 22%;
    right: 22%;
    background: var(--color-text);
    border-radius: 0;
    box-shadow: none;
  }
}
</style>
