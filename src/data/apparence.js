// Apparence de l'appli, choisie dans le menu du compte (initiales en haut à
// droite) et gardée sur le compte. Mêmes listes que STYLES_APPARENCE et
// COULEURS_CARNET côté API (app/schemas/user.py) : les changer ensemble.

export const STYLES = [
  { cle: 'neon', label: 'Classique' },
  { cle: 'carnet', label: "Carnet d'entraînement" }
]

// Couleur du carnet : la tuile du logo et les annotations (tampon du niveau,
// « aujourd'hui », mots du prépa). `pastille` / `pastilleSombre` = la tuile
// du logo, montrée dans le menu ; les valeurs du thème vivent dans tokens.css.
export const COULEURS_CARNET = [
  { cle: 'piste', label: 'Rouge piste', pastille: '#C2412D', pastilleSombre: '#D0533D' },
  { cle: 'orange', label: 'Orange', pastille: '#D2601A', pastilleSombre: '#DD6B26' },
  { cle: 'bleu', label: 'Bleu', pastille: '#2C6FB0', pastilleSombre: '#3A7CC0' },
  { cle: 'vert', label: 'Vert', pastille: '#2F7A4D', pastilleSombre: '#348457' },
  { cle: 'prune', label: 'Prune', pastille: '#8A3B6E', pastilleSombre: '#9A4A80' },
  { cle: 'encre', label: 'Encre', pastille: '#1C1A17', pastilleSombre: '#EFEBE1' }
]

export const COULEUR_DEFAUT = 'piste'
