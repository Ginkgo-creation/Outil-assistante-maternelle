/**
 * Petits dessins de saison, façon crayon d'enfant.
 *
 * Ce sont des SVG écrits à la main : quelques traits, un aplat, un contour
 * arrondi. **Aucun fichier image, aucune dépendance, aucun appel réseau** —
 * c'est la même raison qui a fait embarquer les polices (§8) et fabriquer les
 * exports Office à la main (§5.7).
 *
 * ⚠️ **Un dessin ne se met JAMAIS derrière du texte.** La suite 24 mesure le
 * contraste d'un texte contre la couleur de son fond : elle ne verrait pas un
 * dessin glissé dessous, alors qu'il gênerait la lecture. Ils ne vont donc que
 * dans des zones vides — le motif de l'écran d'ouverture, la pastille du
 * bandeau, le coin de la carte des totaux, la fin de l'accueil.
 *
 * ⚠️ **Chaque dessin porte ses propres couleurs**, il ne suit pas la teinte du
 * thème : une citrouille est orange, un sapin est vert. C'est ce qui les fait
 * ressembler à des dessins et non à des pictogrammes teintés. Comme ils sont
 * purement décoratifs, le seuil de contraste ne s'y applique pas (WCAG 1.4.3
 * écarte ce qui ne porte aucune information) — mais ils restent doux, jamais
 * saturés.
 *
 * Convention : `vb` est le cadre, `t` la liste des traits. Chaque trait a son
 * chemin `d`, un remplissage `f` facultatif, et une épaisseur `w` facultative.
 * Le contour est toujours `#5B5470`, un gris-violet doux qui va avec tout.
 */

/** Le contour commun, comme un feutre gris tenu par un enfant. */
export const TRAIT = '#5B5470';

export const DESSINS = {
  // ---------------- Halloween ----------------
  citrouille: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 15C33 15 40 22 40 30C40 38 33 43 24 43C15 43 8 38 8 30C8 22 15 15 24 15Z', f: '#F5A960' },
      // Deux nervures seulement, sur les côtés : une nervure centrale
      // traverserait le visage et brouillerait le dessin.
      { d: 'M33 19C31 25 31 34 33 40' },
      { d: 'M15 19C17 25 17 34 15 40' },
      { d: 'M24 15V9', w: 3.2 },
      { d: 'M24 11C27 8 32 8 34 11C31 14 26 14 24 11Z', f: '#8FBF7A' },
      { d: 'M18 26L23 31H18Z', f: '#5B5470' },
      { d: 'M30 26L25 31H30Z', f: '#5B5470' },
      { d: 'M18 35C20 38 28 38 30 35' },
    ],
  },
  sorciere: {
    vb: '0 0 48 48',
    t: [
      { d: 'M26 7C24 14 20 25 16 33C22 35 28 35 34 33C31 25 28 14 26 7Z', f: '#7C6FA8' },
      { d: 'M6 36C6 32 15 30 24 30C33 30 42 32 42 36C42 40 33 42 24 42C15 42 6 40 6 36Z', f: '#6B5F94' },
      { d: 'M18 30C20 27 28 27 31 30' },
      { d: 'M22 28C23 26 26 26 27 28', f: '#F5C96B' },
    ],
  },
  fantome: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 7C32 7 38 14 38 22V40L33 35L28 40L24 35L19 40L14 35L10 40V22C10 14 16 7 24 7Z', f: '#F3F1FA' },
      { d: 'M19 21C19 22.5 18 23.5 17 23.5C16 23.5 15 22.5 15 21C15 19.5 16 18.5 17 18.5C18 18.5 19 19.5 19 21Z', f: '#5B5470' },
      { d: 'M33 21C33 22.5 32 23.5 31 23.5C30 23.5 29 22.5 29 21C29 19.5 30 18.5 31 18.5C32 18.5 33 19.5 33 21Z', f: '#5B5470' },
      { d: 'M21 28C22 30 26 30 27 28' },
    ],
  },

  // ---------------- Noël ----------------
  sapin: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 8L32 20H16Z', f: '#7FB08A' },
      { d: 'M24 16L35 30H13Z', f: '#7FB08A' },
      { d: 'M24 25L39 40H9Z', f: '#7FB08A' },
      { d: 'M21 40H27V44H21Z', f: '#B08968' },
      { d: 'M24 4L26 8L24 10L22 8Z', f: '#F5C96B' },
      { d: 'M19 33C19 33.8 18.3 34.5 17.5 34.5C16.7 34.5 16 33.8 16 33C16 32.2 16.7 31.5 17.5 31.5C18.3 31.5 19 32.2 19 33Z', f: '#EC8B7A' },
      { d: 'M32 33C32 33.8 31.3 34.5 30.5 34.5C29.7 34.5 29 33.8 29 33C29 32.2 29.7 31.5 30.5 31.5C31.3 31.5 32 32.2 32 33Z', f: '#8AA9DB' },
    ],
  },
  etoile: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 6L29 19L43 20L32 29L36 42L24 34L12 42L16 29L5 20L19 19Z', f: '#F5C96B' },
    ],
  },
  cadeau: {
    vb: '0 0 48 48',
    t: [
      { d: 'M9 20H39V42H9Z', f: '#EC8B7A' },
      { d: 'M7 14H41V20H7Z', f: '#E27A6A' },
      { d: 'M21 14H27V42H21Z', f: '#F5E4D6' },
      { d: 'M24 14C21 14 17 11 18 8C20 6 23 9 24 14C25 9 28 6 30 8C31 11 27 14 24 14Z', f: '#F5C96B' },
    ],
  },

  // ---------------- Vacances d'hiver ----------------
  bonhommeNeige: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 27C30 27 35 32 35 37C35 41 30 44 24 44C18 44 13 41 13 37C13 32 18 27 24 27Z', f: '#F4F7FC' },
      { d: 'M24 12C29 12 33 16 33 21C33 25 29 28 24 28C19 28 15 25 15 21C15 16 19 12 24 12Z', f: '#F4F7FC' },
      { d: 'M16 12H32V9H16Z', f: '#6B5F94' },
      { d: 'M20 9H28V4H20Z', f: '#6B5F94' },
      { d: 'M21 20C21 20.8 20.5 21.5 20 21.5C19.5 21.5 19 20.8 19 20C19 19.2 19.5 18.5 20 18.5C20.5 18.5 21 19.2 21 20Z', f: '#5B5470' },
      { d: 'M29 20C29 20.8 28.5 21.5 28 21.5C27.5 21.5 27 20.8 27 20C27 19.2 27.5 18.5 28 18.5C28.5 18.5 29 19.2 29 20Z', f: '#5B5470' },
      { d: 'M24 22L27 24L24 25Z', f: '#F0995E' },
      { d: 'M13 33L5 30' },
      { d: 'M35 33L43 30' },
    ],
  },
  flocon: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 6V42' },
      { d: 'M8 15L40 33' },
      { d: 'M40 15L8 33' },
      { d: 'M24 12L20 9M24 12L28 9M24 36L20 39M24 36L28 39' },
      { d: 'M14 18L11 15M14 18L11 22M34 30L37 33M34 30L37 26' },
      { d: 'M34 18L37 15M34 18L37 22M14 30L11 33M14 30L11 26' },
    ],
  },
  tasse: {
    vb: '0 0 48 48',
    t: [
      { d: 'M10 22H34V34C34 39 30 42 22 42C14 42 10 39 10 34Z', f: '#EC8B7A' },
      { d: 'M34 26H38C41 26 42 28 42 30C42 33 40 34 37 34H34' },
      { d: 'M18 16C16 13 20 11 18 8' },
      { d: 'M26 16C24 13 28 11 26 8' },
    ],
  },

  // ---------------- Carnaval ----------------
  masque: {
    vb: '0 0 48 48',
    t: [
      { d: 'M6 20C6 15 12 13 24 13C36 13 42 15 42 20C42 28 34 34 24 34C14 34 6 28 6 20Z', f: '#B58ADB' },
      { d: 'M12 21C12 18 15 17 17 17C19 17 21 18 21 21C21 24 19 26 17 26C14 26 12 24 12 21Z', f: '#F6F2FB' },
      { d: 'M27 21C27 18 29 17 31 17C33 17 36 18 36 21C36 24 34 26 31 26C29 26 27 24 27 21Z', f: '#F6F2FB' },
      { d: 'M24 34V44' },
      { d: 'M18 8L21 13M30 8L27 13M24 6V13' },
    ],
  },
  clown: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 10L36 36H12Z', f: '#EC8B7A' },
      { d: 'M12 36H36V40H12Z', f: '#F5C96B' },
      { d: 'M24 10C24 7.8 25.8 6 28 6C25.8 6 24 4.2 24 2C24 4.2 22.2 6 20 6C22.2 6 24 7.8 24 10Z', f: '#8AA9DB' },
      { d: 'M20 24C20 25 19.2 26 18 26C16.8 26 16 25 16 24C16 23 16.8 22 18 22C19.2 22 20 23 20 24Z', f: '#F6F2FB' },
      { d: 'M30 30C30 31 29.2 32 28 32C26.8 32 26 31 26 30C26 29 26.8 28 28 28C29.2 28 30 29 30 30Z', f: '#F6F2FB' },
    ],
  },
  confettis: {
    vb: '0 0 48 48',
    t: [
      { d: 'M10 10C14 14 12 20 16 24C20 28 18 34 22 38', w: 3 },
      { d: 'M32 8L36 12L32 16L28 12Z', f: '#EC8B7A' },
      { d: 'M38 24L42 28L38 32L34 28Z', f: '#F5C96B' },
      { d: 'M28 34C28 35.7 26.7 37 25 37C23.3 37 22 35.7 22 34C22 32.3 23.3 31 25 31C26.7 31 28 32.3 28 34Z', f: '#8AA9DB' },
      { d: 'M14 34C14 35.1 13.1 36 12 36C10.9 36 10 35.1 10 34C10 32.9 10.9 32 12 32C13.1 32 14 32.9 14 34Z', f: '#B58ADB' },
    ],
  },

  // ---------------- Pâques ----------------
  oeuf: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 6C32 6 38 18 38 28C38 37 32 43 24 43C16 43 10 37 10 28C10 18 16 6 24 6Z', f: '#F7EFC8' },
      { d: 'M11 24C15 21 19 27 24 24C29 21 33 27 37 24' },
      { d: 'M11 33C15 30 19 36 24 33C29 30 33 36 37 33' },
      { d: 'M18 15C18 16.1 17.1 17 16 17C14.9 17 14 16.1 14 15C14 13.9 14.9 13 16 13C17.1 13 18 13.9 18 15Z', f: '#EC8B7A' },
      { d: 'M32 17C32 18.1 31.1 19 30 19C28.9 19 28 18.1 28 17C28 15.9 28.9 15 30 15C31.1 15 32 15.9 32 17Z', f: '#8FBF7A' },
    ],
  },
  poussin: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 12C32 12 38 19 38 27C38 35 32 40 24 40C16 40 10 35 10 27C10 19 16 12 24 12Z', f: '#F7DF8E' },
      { d: 'M24 12C24 9 22 6 19 5C20 8 21 10 24 12Z', f: '#F7DF8E' },
      { d: 'M20 24C20 25.1 19.1 26 18 26C16.9 26 16 25.1 16 24C16 22.9 16.9 22 18 22C19.1 22 20 22.9 20 24Z', f: '#5B5470' },
      { d: 'M32 24C32 25.1 31.1 26 30 26C28.9 26 28 25.1 28 24C28 22.9 28.9 22 30 22C31.1 22 32 22.9 32 24Z', f: '#5B5470' },
      { d: 'M24 28L29 31L24 33L19 31Z', f: '#F0995E' },
      { d: 'M18 40L15 44M30 40L33 44' },
    ],
  },
  fleur: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 6C28 6 30 9 30 13C34 11 38 13 38 17C38 21 35 23 31 23C34 26 34 30 30 32C27 34 24 32 24 28C24 32 21 34 18 32C14 30 14 26 17 23C13 23 10 21 10 17C10 13 14 11 18 13C18 9 20 6 24 6Z', f: '#F0AECB' },
      { d: 'M24 20C24 21.7 22.7 23 21 23C22.7 23 24 24.3 24 26C24 24.3 25.3 23 27 23C25.3 23 24 21.7 24 20Z', f: '#F5C96B' },
      { d: 'M24 32V44' },
      { d: 'M24 38C20 36 17 37 15 39C18 41 22 41 24 38Z', f: '#8FBF7A' },
    ],
  },

  // ---------------- Vacances d'été ----------------
  soleil: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 14C29.5 14 34 18.5 34 24C34 29.5 29.5 34 24 34C18.5 34 14 29.5 14 24C14 18.5 18.5 14 24 14Z', f: '#F7DF8E' },
      { d: 'M24 4V9M24 39V44M4 24H9M39 24H44' },
      { d: 'M10 10L13.5 13.5M34.5 34.5L38 38M38 10L34.5 13.5M13.5 34.5L10 38' },
      { d: 'M20 23C20 23.8 19.5 24.5 19 24.5C18.5 24.5 18 23.8 18 23C18 22.2 18.5 21.5 19 21.5C19.5 21.5 20 22.2 20 23Z', f: '#5B5470' },
      { d: 'M30 23C30 23.8 29.5 24.5 29 24.5C28.5 24.5 28 23.8 28 23C28 22.2 28.5 21.5 29 21.5C29.5 21.5 30 22.2 30 23Z', f: '#5B5470' },
      { d: 'M21 27C22 29 26 29 27 27' },
    ],
  },
  parasol: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 8C33 8 41 15 41 22H7C7 15 15 8 24 8Z', f: '#EC8B7A' },
      { d: 'M24 8V22' },
      { d: 'M24 8C20 12 18 17 17 22M24 8C28 12 30 17 31 22' },
      { d: 'M24 22V42' },
      { d: 'M24 42C22 42 20 41 19 40' },
    ],
  },
  pasteque: {
    vb: '0 0 48 48',
    t: [
      // Écorce verte : tout le pourtour arrondi.
      { d: 'M4 15H44C44 31 35 42 24 42C13 42 4 31 4 15Z', f: '#8FBF7A' },
      // Chair rouge, en retrait : c'est ce décalage qui fait l'écorce.
      { d: 'M9 19H39C39 31 32 39 24 39C16 39 9 31 9 19Z', f: '#EC8B7A' },
      { d: 'M4 15H44' },
      { d: 'M17 25C17 26.1 16.1 27 15 27C13.9 27 13 26.1 13 25C13 23.9 13.9 23 15 23C16.1 23 17 23.9 17 25Z', f: '#5B5470' },
      { d: 'M26 29C26 30.1 25.1 31 24 31C22.9 31 22 30.1 22 29C22 27.9 22.9 27 24 27C25.1 27 26 27.9 26 29Z', f: '#5B5470' },
      { d: 'M35 25C35 26.1 34.1 27 33 27C31.9 27 31 26.1 31 25C31 23.9 31.9 23 33 23C34.1 23 35 23.9 35 25Z', f: '#5B5470' },
    ],
  },

  // ---------------- Rentrée des classes ----------------
  cartable: {
    vb: '0 0 48 48',
    t: [
      { d: 'M8 20C8 17 10 15 13 15H35C38 15 40 17 40 20V38C40 41 38 43 35 43H13C10 43 8 41 8 38Z', f: '#C9906B' },
      { d: 'M8 22H40V30H8Z', f: '#B87F5C' },
      { d: 'M20 26H28V32H20Z', f: '#F5E4D6' },
      { d: 'M17 15V11C17 8 20 6 24 6C28 6 31 8 31 11V15' },
    ],
  },
  crayon: {
    vb: '0 0 48 48',
    t: [
      { d: 'M12 40L16 26L34 8L40 14L22 32Z', f: '#F5C96B' },
      { d: 'M16 26L22 32' },
      { d: 'M12 40L18 38L14 34Z', f: '#5B5470' },
      { d: 'M31 11L37 17' },
    ],
  },
  pomme: {
    vb: '0 0 48 48',
    t: [
      { d: 'M24 14C29 14 34 15 36 20C39 27 36 40 30 42C27 43 25 41 24 41C23 41 21 43 18 42C12 40 9 27 12 20C14 15 19 14 24 14Z', f: '#EC8B7A' },
      { d: 'M24 14C24 10 23 7 21 5' },
      { d: 'M24 12C27 9 32 9 34 12C31 15 26 15 24 12Z', f: '#8FBF7A' },
    ],
  },
};

/**
 * Les dessins de chaque thème, dans l'ordre où ils s'affichent. Trois par
 * saison : assez pour un motif, pas de quoi charger l'écran.
 */
export const DESSINS_THEME = {
  halloween: ['citrouille', 'sorciere', 'fantome'],
  noel: ['sapin', 'etoile', 'cadeau'],
  hiver: ['bonhommeNeige', 'flocon', 'tasse'],
  carnaval: ['masque', 'clown', 'confettis'],
  paques: ['oeuf', 'poussin', 'fleur'],
  ete: ['soleil', 'parasol', 'pasteque'],
  rentree: ['cartable', 'crayon', 'pomme'],
  neutre: [],
};
