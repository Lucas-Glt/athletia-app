<template>
  <!-- Annonce du thème « Carnet d'entraînement », une fois par compte sur cet
       appareil : un aperçu dessiné à ses couleurs, l'essayer d'un geste. Le
       choix (thème, couleur, Noël) se change ensuite dans le menu du compte. -->
  <div class="modal-overlay" @click.self="plusTard">
    <div class="modal annonce" role="dialog" aria-modal="true" aria-labelledby="annonce-titre">
      <div class="modal-header">
        <h3 id="annonce-titre">Nouveau thème : carnet d'entraînement</h3>
        <button class="modal-close" aria-label="Fermer" @click="plusTard"><i class="ti ti-x"></i></button>
      </div>
      <div class="modal-body">
        <!-- Aperçu : une ligne de séance telle que la montre le nouveau thème -->
        <div class="apercu" aria-hidden="true">
          <div class="apercu-tete">
            <img class="apercu-tuile" src="/logo-carnet.svg" alt="" width="26" height="26" />
            <span class="apercu-nom">ATHLETIA</span>
          </div>
          <div class="apercu-ligne">
            <span class="apercu-case"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
            <span class="apercu-seance">Bas du corps</span>
            <span class="apercu-points"></span>
            <span class="apercu-jour">aujourd'hui</span>
          </div>
          <div class="apercu-meta"><span class="apercu-carre"></span>Musculation · 5 exercices</div>
        </div>

        <p class="annonce-texte">
          Hey ! Je vous propose un thème plus fort en caractère et moins « IA » :
          le carnet d'entraînement. Essayez-le, choisissez sa couleur et donnez-moi votre avis !
        </p>
        <label class="annonce-noel">
          <input v-model="avecNoel" type="checkbox" />
          <span><strong>PS :</strong> pour les fans de Noël, le thème de Noël est là aussi. L'activer en même temps</span>
        </label>
        <p class="annonce-aide">Thème, couleur et Noël se changent à tout moment dans le menu de vos initiales, en haut à droite.</p>
      </div>
      <div class="modal-footer">
        <button class="btn" @click="plusTard">Plus tard</button>
        <button class="btn btn-primary" @click="essayer">Essayer le carnet</button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref } from 'vue'
import { useThemeStore } from '../stores/theme'
import { useApparence } from '../composables/useApparence'

export default {
  emits: ['fermee'],
  setup(_, { emit }) {
    const themeStore = useThemeStore()
    const { enregistrer } = useApparence()
    const avecNoel = ref(false)

    // Appliqué tout de suite, gardé sur le compte (un seul envoi)
    const essayer = () => {
      themeStore.setStyle('carnet')
      if (avecNoel.value) themeStore.setNoel(true)
      enregistrer()
      emit('fermee')
    }
    // Le thème ne change pas (Noël, si la case est cochée) ; l'annonce ne
    // reviendra pas, le menu du compte garde le choix
    const plusTard = () => {
      if (avecNoel.value) {
        themeStore.setNoel(true)
        enregistrer()
      }
      emit('fermee')
    }

    return { avecNoel, essayer, plusTard }
  }
}
</script>

<style scoped>
.annonce { max-width: 420px; }
/* L'aperçu reprend les couleurs du nouveau thème, quel que soit le thème
   affiché autour : c'est lui qu'on montre. */
.apercu {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 6px;
  background: #F2EEE5;
  border: 1px solid #BCB2A1;
  color: #1C1A17;
  font-family: 'Barlow', system-ui, sans-serif;
}
.apercu-tete { display: flex; align-items: center; gap: 8px; padding-bottom: 8px; border-bottom: 2px solid #1C1A17; }
.apercu-tuile { display: block; width: 26px; height: 26px; border-radius: 18%; }
.apercu-nom { font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 18px; letter-spacing: 0.04em; }
.apercu-ligne { display: flex; align-items: baseline; gap: 8px; }
.apercu-case {
  align-self: center;
  width: 20px; height: 20px; flex-shrink: 0;
  border: 2px solid #3F7A3A; border-radius: 2px;
  display: inline-flex; align-items: center; justify-content: center;
}
.apercu-case svg { width: 22px; height: 22px; transform: translate(2px, -3px); fill: none; stroke: #3F7A3A; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
.apercu-seance { font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 20px; line-height: 1; }
.apercu-points { flex: 1; border-bottom: 2px dotted #BCB2A1; transform: translateY(-3px); }
.apercu-jour { font-family: 'Caveat Variable', 'Caveat', cursive; font-size: 19px; font-weight: 600; color: #B83A28; }
.apercu-meta { display: flex; align-items: center; gap: 6px; padding-left: 28px; font-size: 12px; font-weight: 600; color: #5F584E; }
.apercu-carre { width: 8px; height: 8px; background: #9C3A2A; }

.annonce-texte { margin: 0; font-size: var(--font-size-base); line-height: 1.5; color: var(--color-text); }
.annonce-noel {
  display: flex; align-items: flex-start; gap: var(--spacing-sm);
  font-size: var(--font-size-sm); line-height: 1.45; color: var(--color-text-body); cursor: pointer;
}
.annonce-noel input { flex-shrink: 0; width: 20px; height: 20px; margin: 1px 0 0; accent-color: var(--color-primary); }
.annonce-aide { margin: 0; font-size: var(--font-size-xs); color: var(--color-text-secondary); }
.modal-footer { flex-wrap: wrap; }
</style>
