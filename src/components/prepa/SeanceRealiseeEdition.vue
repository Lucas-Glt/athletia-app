<template>
  <!-- Correction d'une séance validée par l'athlète : ses séries (valeurs,
       faite ou non) et son ressenti, ou sa suppression. La correction
       remplace ce qu'il avait noté, dans son historique aussi. -->
  <form class="edition" novalidate @submit.prevent="enregistrer">
    <p class="edition-intro">
      Corrige ce que {{ prenomAthlete }} a noté : tes valeurs remplacent les siennes, dans son historique aussi.
    </p>

    <p v-if="chargement" class="edition-etat"><i class="ti ti-loader-2 tourne"></i> Chargement des séries…</p>
    <p v-else-if="erreurChargement" class="edition-etat edition-erreur" role="alert">
      <i class="ti ti-alert-triangle"></i> {{ erreurChargement }}
      <button type="button" class="lien" @click="charger">Réessayer</button>
    </p>

    <!-- Séries, exercice par exercice -->
    <div v-for="exo in exercices" :key="exo.id" class="edition-exo">
      <div class="edition-exo-nom">{{ exo.nom }}</div>
      <div
        v-for="(log, i) in exo.logs"
        :key="log.id"
        class="edition-serie"
        :class="{ 'non-faite': !form.series[log.id].fait }"
      >
        <span class="edition-num">S{{ i + 1 }}</span>
        <span class="edition-prescrit" :title="`Prescrit : ${textePrescrit(log.serie, type)}`">{{ textePrescrit(log.serie, type) }}</span>
        <input
          v-model="form.series[log.id].reps_realisees"
          class="edition-champ"
          :placeholder="champs.reps"
          maxlength="20"
          :aria-label="`${exo.nom}, série ${i + 1} : ${champs.reps}`"
        />
        <input
          v-model="form.series[log.id].poids_realise"
          class="edition-champ"
          :placeholder="champs.poids"
          maxlength="20"
          :aria-label="`${exo.nom}, série ${i + 1} : ${champs.poids}`"
        />
        <label class="edition-faite">
          <input v-model="form.series[log.id].fait" type="checkbox" />
          <span>Faite</span>
        </label>
      </div>
    </div>

    <!-- Ressenti : RPE × durée = charge (les deux, ou aucun) -->
    <fieldset class="edition-ressenti">
      <legend>Ressenti</legend>
      <label class="edition-ressenti-champ">
        <span>RPE</span>
        <select v-model="form.rpe" aria-label="RPE de 0 à 10">
          <option v-if="!seance.hors_programme" :value="null">—</option>
          <option v-for="n in 11" :key="n - 1" :value="n - 1">{{ n - 1 }}</option>
        </select>
      </label>
      <label class="edition-ressenti-champ">
        <span>Durée</span>
        <input
          v-model.number="form.duree_minutes"
          type="number"
          inputmode="numeric"
          min="1"
          :max="DUREE_MAX"
          aria-label="Durée en minutes"
        />
        <span>min</span>
      </label>
      <span v-if="chargeCalculee !== null" class="edition-charge">Charge : {{ chargeCalculee }} UA</span>
    </fieldset>

    <p v-if="erreur" class="error" role="alert">{{ erreur }}</p>

    <div class="edition-actions">
      <button type="submit" class="btn btn-sm btn-primary" :disabled="envoi || chargement">
        <i class="ti ti-check"></i> Enregistrer
      </button>
      <button type="button" class="btn btn-sm" :disabled="envoi" @click="$emit('fermer')">Annuler</button>
      <button type="button" class="btn btn-sm btn-danger edition-supprimer" :disabled="envoi" @click="confirmation = true">
        <i class="ti ti-trash"></i> Supprimer la séance
      </button>
    </div>

    <div v-if="confirmation" class="edition-confirmation" role="alert">
      <p>
        Supprimer « {{ seance.seance_nom }} », faite par {{ prenomAthlete }} {{ quand }} ?
        Ses séries et son ressenti sont effacés pour de bon, de son historique aussi.
      </p>
      <div class="edition-confirmation-actions">
        <button type="button" class="btn btn-sm btn-danger" :disabled="envoi" @click="supprimer">
          {{ envoi ? 'Suppression…' : 'Supprimer définitivement' }}
        </button>
        <button type="button" class="btn btn-sm" :disabled="envoi" @click="confirmation = false">Garder la séance</button>
      </div>
    </div>
  </form>
</template>

<script>
import { ref, computed, onMounted } from 'vue'
import { useApi } from '../../services/api'
import { afficherToast } from '../../composables/useToast'
import { DUREE_MAX } from '../../data/ressenti'
import { champsSaisie, jourDe, libelleJour, textePrescrit } from '../../data/seancesRealisees'

export default {
  props: {
    // Une ligne de GET /monitoring/seances (avec peut_modifier)
    seance: { type: Object, required: true },
    athleteNom: { type: String, default: '' }
  },
  emits: ['fermer', 'enregistree', 'supprimee'],
  setup(props, { emit }) {
    const api = useApi()
    const logs = ref([])
    const chargement = ref(false)
    const erreurChargement = ref('')
    const erreur = ref('')
    const envoi = ref(false)
    const confirmation = ref(false)
    const form = ref({
      rpe: props.seance.rpe ?? null,
      duree_minutes: props.seance.duree_minutes ?? null,
      series: {}
    })

    const type = computed(() => props.seance.type_seance)
    const champs = computed(() => champsSaisie(type.value))
    const prenomAthlete = computed(() => (props.athleteNom || props.seance.athlete_nom || 'ton athlète').split(' ')[0])
    // « aujourd'hui », « hier », « le lundi 17 novembre »
    const quand = computed(() => {
      const libelle = libelleJour(jourDe(props.seance.date))
      if (libelle === "Aujourd'hui" || libelle === 'Hier') return libelle.toLowerCase()
      return `le ${libelle.charAt(0).toLowerCase()}${libelle.slice(1)}`
    })

    // Séries par exercice, dans l'ordre de la séance
    const exercices = computed(() => {
      const parExo = new Map()
      for (const log of logs.value) {
        if (!parExo.has(log.exercice.id)) parExo.set(log.exercice.id, { id: log.exercice.id, nom: log.exercice.nom, logs: [] })
        parExo.get(log.exercice.id).logs.push(log)
      }
      return [...parExo.values()]
    })

    const charger = async () => {
      if (!props.seance.detail_disponible) return
      chargement.value = true
      erreurChargement.value = ''
      try {
        logs.value = await api.get(`/monitoring/seances/${props.seance.id}/series`)
        form.value.series = Object.fromEntries(logs.value.map((l) => [l.id, {
          reps_realisees: l.reps_realisees || '',
          poids_realise: l.poids_realise || '',
          fait: !!l.fait
        }]))
      } catch (e) {
        erreurChargement.value = e.message || 'Impossible de charger les séries'
      } finally {
        chargement.value = false
      }
    }

    const dureeSaisie = computed(() => {
      const d = form.value.duree_minutes
      return d === '' || d === null || d === undefined ? null : d
    })
    const chargeCalculee = computed(() =>
      form.value.rpe !== null && dureeSaisie.value ? form.value.rpe * dureeSaisie.value : null
    )

    // Mêmes règles que l'API, dites avant l'envoi
    const verifier = () => {
      const rpe = form.value.rpe
      const duree = dureeSaisie.value
      if (props.seance.hors_programme && (rpe === null || duree === null)) {
        return 'Une séance hors programme garde son RPE et sa durée : c\'est toute sa charge.'
      }
      if ((rpe === null) !== (duree === null)) return 'Indique le RPE et la durée, ou aucun des deux.'
      if (duree !== null && (!Number.isInteger(duree) || duree < 1 || duree > DUREE_MAX)) {
        return `La durée va de 1 minute à ${DUREE_MAX / 60} h.`
      }
      if (logs.value.length && !logs.value.some((l) => form.value.series[l.id]?.fait)) {
        return 'Plus aucune série n\'est faite : supprime plutôt la séance.'
      }
      return ''
    }

    const enregistrer = async () => {
      erreur.value = verifier()
      if (erreur.value || envoi.value) return
      envoi.value = true
      try {
        const ligne = await api.put(`/monitoring/seances/${props.seance.id}`, {
          rpe: form.value.rpe,
          duree_minutes: dureeSaisie.value,
          series: logs.value.map((l) => ({ log_id: l.id, ...form.value.series[l.id] }))
        })
        afficherToast('Séance corrigée', 'succes')
        emit('enregistree', ligne)
      } catch (e) {
        erreur.value = e.message || "La correction n'a pas pu être enregistrée"
      } finally {
        envoi.value = false
      }
    }

    const supprimer = async () => {
      if (envoi.value) return
      envoi.value = true
      erreur.value = ''
      try {
        await api.del(`/monitoring/seances/${props.seance.id}`)
        afficherToast('Séance supprimée', 'succes')
        emit('supprimee')
      } catch (e) {
        erreur.value = e.message || "La séance n'a pas pu être supprimée"
        confirmation.value = false
      } finally {
        envoi.value = false
      }
    }

    onMounted(charger)

    return {
      DUREE_MAX, logs, chargement, erreurChargement, erreur, envoi, confirmation, form,
      type, champs, prenomAthlete, quand, exercices, chargeCalculee, textePrescrit,
      charger, enregistrer, supprimer
    }
  }
}
</script>

<style scoped>
.edition { display: flex; flex-direction: column; gap: var(--spacing-md); }
.edition-intro { margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary); }
.edition-etat { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; margin: 0; font-size: var(--font-size-sm); color: var(--color-text-muted); }
.edition-erreur { color: var(--color-danger-text); }
.tourne { animation: tourner 0.9s linear infinite; }
@keyframes tourner { to { transform: rotate(360deg); } }

.edition-exo { display: flex; flex-direction: column; gap: 6px; }
.edition-exo + .edition-exo { padding-top: var(--spacing-sm); border-top: 1px solid var(--color-border); }
.edition-exo-nom { font-size: var(--font-size-base); font-weight: 700; color: var(--color-text); }
/* Une ligne par série : numéro, prescrit, les deux valeurs, faite */
.edition-serie {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) 72px 72px auto;
  align-items: center;
  gap: var(--spacing-sm);
  padding: 4px var(--spacing-sm);
  border-radius: var(--radius-md);
  background: var(--color-bg-secondary);
}
.edition-serie.non-faite { background: var(--color-danger-bg-soft); }
.edition-num { font-size: var(--font-size-xs); font-weight: 700; color: var(--color-text-secondary); text-align: center; }
.edition-prescrit { min-width: 0; font-size: var(--font-size-xs); color: var(--color-text-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.edition-champ {
  width: 100%;
  min-width: 0;
  min-height: 40px;
  padding: 0 6px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  font-size: var(--font-size-sm);
  font-weight: 600;
  text-align: center;
  font-variant-numeric: tabular-nums;
}
.edition-champ::placeholder { font-size: var(--font-size-xs); font-weight: 400; color: var(--color-text-muted); }
.edition-champ:focus { outline: none; border-color: var(--color-primary); box-shadow: var(--shadow-focus); }
.edition-faite {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: var(--tap-min);
  font-size: var(--font-size-xs);
  font-weight: 600;
  color: var(--color-text-body);
  cursor: pointer;
}
.edition-faite input { width: 18px; height: 18px; margin: 0; accent-color: var(--color-valid-text); }

.edition-ressenti {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: var(--spacing-sm) var(--spacing-lg);
  margin: 0;
  padding: var(--spacing-sm) 0 0;
  border: none;
  border-top: 1px solid var(--color-border);
}
.edition-ressenti legend { padding: 0; margin-bottom: 4px; font-size: var(--font-size-sm); font-weight: 700; color: var(--color-text); }
.edition-ressenti-champ { display: inline-flex; align-items: center; gap: 6px; font-size: var(--font-size-sm); color: var(--color-text-secondary); }
.edition-ressenti-champ select,
.edition-ressenti-champ input {
  min-height: 40px;
  padding: 0 8px;
  border: 1px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--color-bg);
  font-size: var(--font-size-sm);
  font-weight: 600;
}
.edition-ressenti-champ input { width: 76px; text-align: center; }
.edition-charge { font-size: var(--font-size-sm); font-weight: 600; color: var(--color-text-body); font-variant-numeric: tabular-nums; }

.edition-actions { display: flex; flex-wrap: wrap; gap: var(--spacing-sm); }
.edition-supprimer { margin-left: auto; }
.edition-confirmation {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  padding: var(--spacing-md);
  border: 1px solid var(--color-danger-border);
  border-radius: var(--radius-md);
  background: var(--color-danger-bg-soft);
}
.edition-confirmation p { margin: 0; font-size: var(--font-size-sm); color: var(--color-text); }
.edition-confirmation-actions { display: flex; flex-wrap: wrap; gap: var(--spacing-sm); }

/* Téléphone étroit : le prescrit passe au-dessus des valeurs */
@media (max-width: 420px) {
  .edition-serie { grid-template-columns: 28px 1fr 1fr auto; }
  .edition-prescrit { grid-column: 2 / -1; grid-row: 1; }
  .edition-num { grid-row: 1 / span 2; }
}
@media (prefers-reduced-motion: reduce) {
  .tourne { animation: none; }
}

/* ===== Nouveau thème « carnet » (bêta, cf. stores/theme.js) ===== */
[data-style='carnet'] .edition-exo-nom { font-family: var(--font-display); font-size: var(--font-size-lg); }
[data-style='carnet'] .edition-num { font-family: var(--font-display); font-size: var(--font-size-sm); }
[data-style='carnet'] .edition-serie { border: 1px solid var(--color-border); background: var(--color-bg); }
[data-style='carnet'] .edition-champ { font-family: var(--font-display); font-size: var(--font-size-base); }
[data-style='carnet'] .edition-champ::placeholder { font-family: var(--font-sans); }
[data-style='carnet'] .edition-champ:focus { border-color: var(--color-text); box-shadow: 0 0 0 1px var(--color-text); }
[data-style='carnet'] .edition-ressenti legend { font-family: var(--font-display); font-size: var(--font-size-lg); }
</style>
