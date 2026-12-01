/**
 * Sections repliables des Réglages : en-têtes et résumés d'une ligne.
 *
 * Même motif que la fiche (`sectionsFiche`, §5.2 decies) : un résumé ne
 * s'affiche que replié, et il dit l'essentiel — sinon replier cacherait
 * l'information au lieu de dégager de la place.
 *
 * ⚠️ Un résumé signale ce qui demande d'agir (« sous le minimum », « barèmes
 * à revoir », « à compléter ») : replier une section ne doit pas faire taire un
 * avertissement qu'elle contient.
 */

import { SECTIONS_REGLAGES } from '../../logic/sections.js';
import { MODES } from '../../data/affichage.js';
import { fmtEur } from '../../lib/format.js';

/** Les morceaux non vides, joints par « · ». */
const joindre = (morceaux) => morceaux.filter(Boolean).join(' · ');

export function reglagesSectionsVals(app, base) {
  const { st } = base;
  const r = st.reglages || {};
  const o = st.optionsJours || {};
  const perime = app.etatBaremes().perime;

  const miniNet = app.minimumNetHoraire();
  const tauxSous = miniNet != null && (+r.taux || 0) < miniNet - 0.005;
  const entretienSous = (+r.entretien || 0) < app.entretienMiniJourneeReference() - 0.005
    || app.enfantsEntretienSousMini().length > 0;

  const mode = MODES.find((m) => m.code === app.affichageChoisi()) || MODES[0];
  const ag = app.agrement();
  const theme = app.themeChoisi() === 'auto' ? 'Automatique · ' + app.theme().nom : app.theme().nom;

  const resumes = {
    autorisation: (st.consentementTexte || '').trim() ? 'Modèle personnalisé' : 'Modèle proposé par l’application',
    affichage: mode.nom + (app.affichageChoisi() === 'auto' ? ' · ' + (app.estPC() ? 'ordinateur' : 'téléphone') : ''),
    remuneration: joindre([fmtEur(+r.taux || 0) + ' net de l’heure', 'majoration ' + (+r.major || 0) + ' %',
      tauxSous ? '⚠ sous le minimum' : '', perime ? '⚠ barèmes à revoir' : '']),
    indemnites: joindre(['entretien ' + fmtEur(+r.entretien || 0), 'repas ' + fmtEur(+r.midi || 0),
      'km ' + fmtEur(+r.km || 0), entretienSous ? '⚠ sous le minimum' : '']),
    absences: joindre([o.deduireAbsences ? 'absences déduites' : 'aucune déduction',
      (+o.majoFerieTrav || 0) > 0 ? 'férié travaillé +' + o.majoFerieTrav + ' %' : '',
      app.entretienHoraireActif() ? 'entretien à l’heure' : '']),
    identite: joindre([app.amNomComplet() || 'à compléter',
      ag.numero ? 'agrément ' + ag.numero : 'agrément à renseigner']),
    sauvegarde: app.libelleDerniereSauvegarde(),
    code: app.codeActif() ? 'Code demandé à l’ouverture' : 'Désactivé',
    zero: 'Effacer toutes les données',
    theme,
  };

  const secs = {};
  SECTIONS_REGLAGES.forEach((s) => {
    const ouvert = app.reglageOuvert(s.cle);
    const alerte = /⚠/.test(resumes[s.cle] || '');
    secs[s.cle] = {
      cle: 'reglages-' + s.cle,
      titre: s.titre,
      resume: ouvert ? '' : resumes[s.cle],
      ouvert,
      chevron: ouvert ? '▾' : '▸',
      entete: 'display:flex;align-items:center;gap:10px;cursor:pointer;padding:2px 0;',
      titreStyle: "font-family:'Quicksand',sans-serif;font-size:13px;font-weight:700;"
        + 'color:#6B6580;text-transform:uppercase;letter-spacing:.04em;',
      // Un avertissement replié reste lisible : encre d'alerte, pas de gris.
      resumeStyle: alerte
        ? 'font-size:12px;color:#8C2F1C;font-weight:800;margin-top:3px;'
        : 'font-size:12px;color:#6B6580;font-weight:700;margin-top:3px;',
      onToggle: () => app.basculerReglage(s.cle),
    };
  });
  return { rSecs: secs };
}
