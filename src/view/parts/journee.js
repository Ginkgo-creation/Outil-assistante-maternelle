/**
 * Écran « Ma journée » : tous les enfants d'une même journée, sur une frise.
 *
 * Voir `src/logic/journee.js` pour la règle et les deux horloges — prévu au
 * contrat, réel saisi — qu'il ne faut pas confondre.
 */

import { fmtH, fmtEcartH, JOURS_FULL, MONTHS_FULL } from '../../lib/format.js';
import { FRISE_DEBUT, FRISE_FIN } from '../../logic/journee.js';

/** « 2026-06-09 » → « mardi 9 juin ». */
function jourLong(iso) {
  const [y, m, j] = String(iso).split('-').map(Number);
  const d = new Date(y, m - 1, j);
  return JOURS_FULL[(d.getDay() + 6) % 7].toLowerCase() + ' ' + j + ' ' + MONTHS_FULL[m - 1].toLowerCase();
}

/** Minutes depuis minuit → pourcentage sur la frise. */
function pourcent(min) {
  const total = (FRISE_FIN - FRISE_DEBUT) * 60;
  return Math.max(0, Math.min(100, ((min - FRISE_DEBUT * 60) / total) * 100));
}

/** « 510 » → « 8h30 ». */
function heureMin(min) {
  return Math.floor(min / 60) + 'h' + String(min % 60).padStart(2, '0');
}

/**
 * La clé du tampon de saisie numérique (§5.4), par jour ET par enfant.
 *
 * ⚠️ Le jour entre dans la clé : sans lui, une frappe laissée en cours sur
 * mardi réapparaîtrait sur mercredi en changeant de jour, le tampon primant sur
 * l'état à l'affichage.
 */
const cleSaisie = (jour, id) => 'j.' + jour + '.' + id;

export function journeeVals(app, base) {
  const { st, screen } = base;
  const jour = app.jourVue();
  const d = app.journeeData(jour);
  const aujourdhui = jour === app.aujourdhuiISO();

  // Les graduations de la frise : une toutes les deux heures, sinon illisible
  // sur un téléphone.
  const graduations = [];
  for (let h = FRISE_DEBUT; h <= FRISE_FIN; h += 2) {
    graduations.push({ label: h + 'h', gauche: pourcent(h * 60) + '%' });
  }

  return {
    isJournee: screen === 'journee',
    navJournee: () => app.setState({ screen: 'journee' }),

    // --- le jour ---
    journeeLabel: aujourdhui ? "Aujourd'hui" : jourLong(jour),
    journeeSous: aujourdhui ? jourLong(jour) : '',
    journeeEstAujourdhui: aujourdhui,
    journeePrec: () => app.decalerJourVue(-1),
    journeeSuiv: () => app.decalerJourVue(1),
    journeeRetour: () => app.revenirJourVue(),

    // --- la frise ---
    journeeGraduations: graduations,
    journeeLignes: d.lignes.map((l) => {
      const en = l.enfant;
      const ni = l.nature ? app.natureInfo(l.nature) : null;
      return {
        prenom: en.prenom,
        initial: app.childGlyph(en),
        inits: app.childInits(en),
        avatarStyle: `width:36px;height:36px;border-radius:50%;flex:none;display:flex;align-items:center;justify-content:center;flex-direction:column;color:#221F33;font-family:'Quicksand',sans-serif;font-size:15px;font-weight:700;background:linear-gradient(135deg,${en.colors[0]},${en.colors[1]});`,
        // La barre n'existe que si un créneau est prévu : on ne place pas sur
        // une frise des heures dont on ignore le début.
        barre: !!l.prevu,
        barreStyle: l.prevu
          ? 'position:absolute;top:6px;bottom:6px;border-radius:7px;'
            + 'left:' + pourcent(l.prevu.debutMin) + '%;'
            + 'width:' + (pourcent(l.prevu.finMin) - pourcent(l.prevu.debutMin)) + '%;'
            + (l.present
              ? 'background:linear-gradient(135deg,' + en.colors[0] + ',' + en.colors[1] + ');'
              : 'background:#E4E0F0;')
          : '',
        creneau: l.prevu ? l.prevu.debut + ' → ' + l.prevu.fin : '',
        dureePrevue: l.prevu ? fmtH(l.prevu.duree) : '',
        // Le réel, à côté du prévu : deux horloges distinctes.
        saisiLabel: l.saisi > 0 ? fmtH(l.saisi) + ' saisies' : 'rien de saisi',
        ecartLabel: l.prevu && Math.abs(l.ecart) > 0.004 ? fmtEcartH(l.ecart) : '',
        ecartStyle: Math.abs(l.ecart) >= 1
          ? 'font-size:11px;font-weight:800;color:#9F5617;'
          : 'font-size:11px;font-weight:800;color:#2B745C;',
        natureShow: !!ni,
        natureLabel: ni ? ni.emoji + ' ' + ni.short : '',
        natureStyle: ni
          ? 'flex:none;background:' + ni.bg + ';color:' + ni.color
            + ';border-radius:7px;padding:2px 8px;font-size:10.5px;font-weight:800;'
          : '',
        // --- la saisie des heures, directement ici ---
        // Un jour verrouillé par une nature sans travail ne reçoit PAS de champ :
        // la pastille de nature dit déjà pourquoi, et un champ grisé de plus
        // n'apprendrait rien. Même frontière que `setDay` (§5.4, §5.13).
        saisieShow: !app.isNatureSansTravail(l.nature),
        saisieValue: app.nfVal(cleSaisie(jour, en.id), l.saisi > 0 ? l.saisi : ''),
        onSaisie: (e) => app.nfChange(cleSaisie(jour, en.id), e.target.value,
          (val) => app.setHeuresLe(en.id, jour, val)),
        onFiche: () => app.setState({ screen: 'fiche', selChild: en.id }),
      };
    }),
    journeeVide: d.lignes.length === 0,
    journeeVideTexte: 'Aucun enfant accueilli ce jour-là.',

    // --- la capacité ---
    journeeSimultane: d.simultaneMax,
    journeeSimultaneLabel: d.simultaneMax === 0
      ? 'Aucun enfant en même temps'
      : d.simultaneMax + ' enfant' + (d.simultaneMax > 1 ? 's' : '') + ' en même temps'
        + (d.heureMax != null ? ', à partir de ' + heureMin(d.heureMax) : ''),
    journeeCapaciteShow: d.capaciteConnue,
    journeeCapaciteLabel: d.capaciteConnue
      ? (d.depassement
        ? 'Capacité d’agrément dépassée : ' + d.simultaneMax + ' pour ' + d.capacite + ' autorisés.'
        : 'Dans la limite de votre agrément : ' + d.capacite + ' enfant'
          + (d.capacite > 1 ? 's' : '') + ' autorisé' + (d.capacite > 1 ? 's' : '') + '.')
      : '',
    journeeCapaciteStyle: d.depassement
      ? 'background:#FDE7E1;color:#8C2F1C;border-radius:12px;padding:11px 13px;font-size:12.5px;font-weight:800;line-height:1.45;'
      : 'background:#E6F0E7;color:#2B745C;border-radius:12px;padding:11px 13px;font-size:12.5px;font-weight:700;line-height:1.45;',
    // Sans capacité renseignée, on invite à la saisir plutôt que de se taire.
    // ⚠️ Sans horaires saisis, la frise ne peut rien placer : on le dit, et on
    // renvoie à la fiche. Inventer un créneau reviendrait à afficher un contrat
    // que personne n'a écrit (voir logic/journee.js).
    journeeSansHorairesShow: d.sansHoraires.length > 0,
    journeeSansHorairesTexte: 'Horaires du contrat non renseignés pour '
      + d.sansHoraires.map((en) => en.prenom).join(', ')
      + ' : la frise ne peut pas placer '
      + (d.sansHoraires.length > 1 ? 'leurs journées' : 'sa journée')
      + '. Renseignez-les dans la fiche, section « Contrat » — les heures saisies,'
      + ' elles, restent comptées.',
    journeeCapaciteAbsente: !d.capaciteConnue && d.lignes.length > 0,
    journeeCapaciteAbsenteTexte: d.complet
      ? 'Renseignez le nombre d’enfants autorisés par votre agrément'
        + ' dans les Réglages : la journée dira alors si la limite est respectée.'
      : 'Tant que des horaires manquent, la journée ne peut pas dire si la limite'
        + ' de votre agrément est respectée : le compte des présents serait incomplet.',

    // --- les totaux ---
    journeeAmplitude: d.amplitudeDebut != null
      ? 'Journée de ' + heureMin(d.amplitudeDebut) + ' à ' + heureMin(d.amplitudeFin)
      : '',
    journeeTotalPrevu: fmtH(d.total) + ' d’accueil prévues au total',
    journeeTotalSaisi: d.totalSaisi > 0 ? fmtH(d.totalSaisi) + ' saisies' : '',
    journeeSaisieNote: 'Les heures tapées ici sont les mêmes que celles de l’écran'
      + ' Saisie : elles se rangent dans la semaine de cette date.',
    journeeDeuxHorloges: 'La frise repose sur les horaires du contrat, qui ont un début et'
      + ' une fin. Les heures saisies ne donnent qu’une durée : elles sont affichées à côté,'
      + ' pas placées sur la frise.',
  };
}
