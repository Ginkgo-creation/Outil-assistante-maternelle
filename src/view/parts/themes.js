/**
 * Thème saisonnier : les valeurs d'affichage qui en découlent.
 *
 * Le thème ne fournit que des FONDS et du DÉCOR (§5.12). Tout ce qui est
 * produit ici est donc soit une teinte de fond, soit un motif, soit une
 * phrase — jamais une encre, jamais une couleur de sens, jamais un montant.
 */

import { THEMES, THEME_NEUTRE, THEME_AUTO } from '../../data/themes.js';
import { DESSINS, DESSINS_THEME } from '../../data/dessins.js';
import { MONTHS_FULL } from '../../lib/format.js';

/** « 5 avril », sans l'année : la fenêtre revient chaque année. */
function fmtJourMois(d) {
  return d.getDate() + ' ' + (MONTHS_FULL[d.getMonth()] || '').toLowerCase();
}

export function themesVals(app, base) {
  const { st } = base;
  const t = app.theme();
  const auto = app.themeAuto();
  const choisi = app.themeChoisi();

  /** Les dessins d'un thème, résolus depuis leurs clés. */
  const dessinsDe = (code) => (DESSINS_THEME[code] || []).map((k) => DESSINS[k]).filter(Boolean);

  /** Une ligne de la liste des Réglages. */
  const ligne = (code, nom, emoji, detail) => ({
    code,
    nom,
    emoji,
    detail,
    // La pastille de la liste montre le premier dessin du thème : elle en
    // donne un aperçu, ce qu'un emoji ne faisait pas.
    dessin: dessinsDe(code === THEME_AUTO ? auto.code : code)[0] || null,
    actif: choisi === code,
    onChoisir: () => app.setTheme(code),
    style: 'display:flex;align-items:center;gap:11px;padding:11px 12px;border-radius:13px;'
      + 'cursor:pointer;'
      + (choisi === code ? 'background:#E6F0E7;' : 'background:#FBFAFE;'),
    pastille: 'width:34px;height:34px;flex:none;border-radius:11px;display:flex;'
      + 'align-items:center;justify-content:center;font-size:17px;background:'
      + (choisi === code ? 'rgba(255,255,255,.75)' : '#F4F1FB') + ';',
    nomStyle: "font-family:'Quicksand',sans-serif;font-size:14px;font-weight:700;color:"
      + (choisi === code ? '#2B745C' : '#3A3550') + ';',
    detailStyle: 'font-size:11.5px;font-weight:600;color:#6B6580;margin-top:1px;line-height:1.4;',
    cocheStyle: 'flex:none;font-size:15px;font-weight:900;color:#2B745C;',
  });

  const fenetreTexte = (theme) => {
    const f = app.prochaineFenetre(theme);
    if (!f) return 'Toute l’année, hors saison';
    const plage = 'du ' + fmtJourMois(f.debut) + ' au ' + fmtJourMois(f.fin);
    return f.encours ? 'En ce moment, ' + plage : 'Prochaine fois : ' + plage;
  };

  return {
    // --- ce que le thème peint ---
    themeCode: t.code,
    themeNom: t.nom,
    themeEmoji: t.emoji,
    themeFondAppli: t.fondAppli,
    themeFondAccueil: t.fondAccueil,
    themeFondCreux: t.fondCreux,
    themeFondBandeau: t.fondBandeau,
    // Le motif de l'écran d'ouverture : quelques pictogrammes, pas un décor.
    themeMotif: t.motif || [],
    themeMotifShow: !!(t.motif && t.motif.length),

    // --- les dessins de saison (§5.12 bis) ---
    themeDessins: dessinsDe(t.code),
    themeDessinsShow: dessinsDe(t.code).length > 0,
    themeDessinPrincipal: dessinsDe(t.code)[0] || null,

    // --- le bandeau discret de l'accueil ---
    themeBandeau: t.bandeau || '',
    themeBandeauShow: !!t.bandeau,
    // ⚠️ Le bandeau est le signal principal du thème : c'est le seul endroit
    // qui peut être franchement coloré, parce qu'il porte l'encre foncée et non
    // le gris du reste (§5.12). Un fond translucide blanc, comme dans la
    // première version, rendait le thème invisible.
    themeBandeauStyle: 'margin:12px 22px 0;display:flex;align-items:center;gap:10px;'
      + 'background:' + (t.fondBandeau || 'transparent')
      + ';border-radius:14px;padding:11px 13px;',
    themeBandeauTexte: 'flex:1;min-width:0;font-size:12.5px;font-weight:700;'
      + 'color:#3A3550;line-height:1.4;',

    // --- le réglage ---
    themeChoisiCode: choisi,
    themeAutoActif: choisi === THEME_AUTO,
    themeAutoNom: auto.nom,
    themeLignes: [
      ligne(THEME_AUTO, 'Automatique', '🗓️',
        auto.code === THEME_NEUTRE.code
          ? 'Suit la saison. En ce moment : aspect habituel.'
          : 'Suit la saison. En ce moment : ' + auto.nom + ' ' + auto.emoji),
      ...THEMES.map((x) => ligne(x.code, x.nom, x.emoji, fenetreTexte(x))),
      ligne(THEME_NEUTRE.code, THEME_NEUTRE.nom, THEME_NEUTRE.emoji,
        'Aucun décor de saison, en toute saison.'),
    ],
    themeAide: 'Le thème suit la date par défaut : Noël en décembre, Pâques trois'
      + ' semaines avant, l’été en juillet et août. Il ne change que des fonds et'
      + ' quelques dessins — jamais un montant, jamais la couleur d’une alerte.',
    themeAideVacances: 'Les vacances d’hiver et d’été couvrent une plage large, car les'
      + ' dates dépendent de la zone scolaire et changent chaque année. C’est une'
      + ' ambiance, pas un calendrier.',
  };
}
