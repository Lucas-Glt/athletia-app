<template>
  <span class="titre-athlete" :class="`taille-${taille}`" :title="`Niveau ${progression.niveau} · ${progression.titre}`">
    <span class="titre-pastille">
      <i class="ti" :class="progression.icone || 'ti-star'" aria-hidden="true"></i>
      <span class="titre-niveau" :aria-label="`Niveau ${progression.niveau}`">{{ themeStore.carnet ? '' : 'Niv. ' }}{{ progression.niveau }}</span>
      <span class="titre-nom">{{ progression.titre }}</span>
    </span>
    <span
      v-if="avecSerie && progression.serie_jours >= 2"
      class="titre-serie"
      :title="`${progression.serie_jours} jours d'affilée`"
      :aria-label="`Série de ${progression.serie_jours} jours`"
    ><i class="ti ti-flame" aria-hidden="true"></i>{{ progression.serie_jours }} j</span>
  </span>
</template>

<script>
// Le titre gagné par l'athlète (Asticot, Crevette… Légende) et son niveau,
// tels qu'il les voit chez lui, en pastille « nuit néon » — la couleur des
// moments de progression dans toute l'app.
import { useThemeStore } from '../../stores/theme'

export default {
  props: {
    // { niveau, titre, icone, serie_jours } (résumé du cercle)
    progression: { type: Object, required: true },
    taille: { type: String, default: 'sm' }, // 'sm' (listes) | 'md' (fiche)
    avecSerie: { type: Boolean, default: true }
  },
  setup() {
    return { themeStore: useThemeStore() }
  }
}
</script>

<style scoped>
.titre-athlete { display: inline-flex; align-items: center; gap: 6px; min-width: 0; max-width: 100%; vertical-align: middle; }
/* Toujours de nuit, quel que soit le thème (comme le bandeau de niveau de
   l'athlète) : les couleurs y sont donc fixes. */
.titre-pastille {
  display: inline-flex; align-items: center; gap: 5px; min-width: 0;
  padding: 2px 9px 2px 7px;
  border: 1px solid rgba(194, 188, 255, 0.28);
  border-radius: var(--radius-full);
  background: linear-gradient(90deg, #211C4A, #17143A);
  color: #F6F5FF;
  font-size: 11px; font-weight: 600; line-height: 1.5; white-space: nowrap;
}
.titre-pastille .ti { flex-shrink: 0; font-size: 13px; color: #4FE3D6; }
.titre-niveau { flex-shrink: 0; font-weight: 800; color: #C2BCFF; font-variant-numeric: tabular-nums; }
.titre-nom { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.titre-serie {
  display: inline-flex; align-items: center; gap: 1px; flex-shrink: 0;
  font-size: 11px; font-weight: 700; color: var(--color-warning-text-strong);
  font-variant-numeric: tabular-nums;
}
.titre-serie .ti { font-size: 14px; color: #FB923C; }

.taille-md .titre-pastille { padding: 3px 11px 3px 8px; font-size: var(--font-size-sm); }
.taille-md .titre-pastille .ti { font-size: 16px; }
.taille-md .titre-serie { font-size: var(--font-size-sm); }
.taille-md .titre-serie .ti { font-size: 17px; }

/* ===== Nouveau thème « carnet » (bêta, cf. stores/theme.js) ===== */
/* Le niveau dans un petit tampon rouge, le titre en toutes lettres */
[data-style='carnet'] .titre-pastille {
  padding: 0;
  border: none;
  border-radius: 0;
  background: none;
  color: var(--color-text-body);
  font-size: var(--font-size-xs);
}
[data-style='carnet'] .titre-pastille .ti { display: none; }
[data-style='carnet'] .titre-niveau {
  min-width: 20px;
  padding: 0 3px;
  border: 1.5px solid var(--color-accent);
  border-radius: var(--radius-sm);
  color: var(--color-accent);
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
  text-align: center;
}
[data-style='carnet'] .titre-serie { font-family: var(--font-display); font-size: 13px; color: var(--color-accent); }
[data-style='carnet'] .titre-serie .ti { color: inherit; }
[data-style='carnet'] .taille-md .titre-pastille { padding: 0; font-size: var(--font-size-base); }
[data-style='carnet'] .taille-md .titre-niveau { font-size: 16px; line-height: 20px; min-width: 26px; }
[data-style='carnet'] .taille-md .titre-serie { font-size: var(--font-size-base); }
</style>
