import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'logo.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Athletia',
        short_name: 'Athletia',
        description: 'Plateforme de suivi sportif',
        // Barre d'état au lancement de l'appli installée ; la balise
        // theme-color d'index.html prend ensuite la couleur du thème
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png'
          },
          {
            // Fond plein et A dans le cercle central de 80 % : Android
            // recadre cette icône selon la forme du lanceur.
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            // Illustrations d'exercices : un fichier = une entrée du catalogue,
            // jamais modifié. Doit passer AVANT la règle /api (première règle
            // qui matche gagne), sinon le NetworkFirst en no-store les
            // retélécharge à chaque affichage de la feuille de séance.
            urlPattern: /^https:\/\/athletia\.espacenum\.fr\/api\/static\/exercices\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'exercices-images',
              cacheableResponse: { statuses: [0, 200] },
              expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 90 }
            }
          },
          {
            urlPattern: /^https:\/\/athletia\.espacenum\.fr\/api\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'api-cache',
              networkTimeoutSeconds: 10,
              cacheableResponse: { statuses: [0, 200] },
              // Sans ça, le fetch réseau de NetworkFirst peut être
              // silencieusement satisfait par le cache HTTP du navigateur
              // au lieu d'atteindre le serveur : le prépa modifie une
              // donnée, l'athlète recharge la page et voit quand même
              // l'ancienne valeur, sans aucune erreur visible.
              fetchOptions: { cache: 'no-store' }
            }
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})