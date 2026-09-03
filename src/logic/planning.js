/**
 * Planification des congés — les siens, et les absences des familles.
 *
 * « Congé AM » existait comme nature de jour, une fois la journée passée. Poser
 * ses semaines à l'avance, et noter les absences que les familles annoncent,
 * n'était pas possible.
 *
 * ⚠️ **Ce que dit la convention collective**, et qui fait tout l'intérêt de
 * l'écran :
 *
 *  - les dates sont fixées **d'un commun accord**, à partir du 1ᵉʳ janvier et
 *    **au plus tard le 1ᵉʳ mars** de chaque année ;
 *  - à défaut d'accord, l'assistante maternelle qui a **plusieurs employeurs**
 *    fixe elle-même ses dates : **quatre semaines entre le 1ᵉʳ mai et le
 *    31 octobre, et une semaine en hiver**, communiquées **par écrit** au plus
 *    tard le 1ᵉʳ mars.
 *
 * L'écran compte donc les semaines posées, les situe dans ces deux fenêtres, et
 * rappelle l'échéance du 1ᵉʳ mars. La note imprimable est l'écrit que la
 * convention demande.
 *
 * Forme des données :
 *
 *   state.conges = [
 *     { id, debut: 'AAAA-MM-JJ', fin: 'AAAA-MM-JJ',
 *       type: 'am' | 'famille', idEnfant, libelle, communique }
 *   ]
 *
 * ⚠️ **Rien n'est écrit dans `saisie`.** Un congé posé est un projet : le
 * reporter d'office en nature de jour créerait des lignes de saisie pour des
 * dates à venir, et l'application ne touche à la paie que sur choix explicite
 * (§5.1). La planification informe, elle ne calcule pas.
 */

import { JOURS_FULL, MONTHS_FULL } from '../lib/format.js';

/** Un identifiant de période. */
function nouvelIdPeriode() {
  return 'cg-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
}

/** La fenêtre d'été prévue par la convention, pour une année donnée. */
export const FENETRE_ETE = { debut: '05-01', fin: '10-31' };
/** L'échéance de communication des dates. */
export const ECHEANCE_MOIS = 3;
export const ECHEANCE_JOUR = 1;

export default {
  /** L'année de planification affichée. L'année en cours par défaut. */
  anneeConges() {
    return this.state.congesAnnee != null ? this.state.congesAnnee : new Date().getFullYear();
  },

  decalerAnneeConges(n) { this.setState({ congesAnnee: this.anneeConges() + n }); },

  /** Les périodes d'une année, triées par date de début. */
  periodesConges(annee) {
    const a = annee != null ? annee : this.anneeConges();
    return (this.state.conges || [])
      .filter((p) => String(p.debut).slice(0, 4) === String(a))
      .sort((a2, b) => String(a2.debut).localeCompare(String(b.debut)));
  },

  /** Nombre de jours d'une période, bornes incluses. `0` si elle est incohérente. */
  joursPeriode(p) {
    const d1 = this._dateISO(p.debut);
    const d2 = this._dateISO(p.fin);
    if (!d1 || !d2 || d2 < d1) return 0;
    return Math.round((d2 - d1) / 86400000) + 1;
  },

  /**
   * Jours ouvrables d'une période : tout sauf le dimanche.
   *
   * C'est l'unité des congés payés — 30 jours ouvrables pour cinq semaines —
   * donc la seule qui se compare aux droits acquis (§5.1 septies). Compter en
   * jours calendaires donnerait 35 pour cinq semaines et fausserait la
   * comparaison.
   */
  joursOuvrablesPeriode(p) {
    const d1 = this._dateISO(p.debut);
    const d2 = this._dateISO(p.fin);
    if (!d1 || !d2 || d2 < d1) return 0;
    let n = 0;
    for (const d = new Date(d1); d <= d2; d.setDate(d.getDate() + 1)) {
      if (d.getDay() !== 0) n += 1;
    }
    return n;
  },

  _dateISO(iso) {
    const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  },

  /** Une période tombe-t-elle dans la fenêtre du 1ᵉʳ mai au 31 octobre ? */
  dansFenetreEte(p) {
    const debut = String(p.debut).slice(5);
    return debut >= FENETRE_ETE.debut && debut <= FENETRE_ETE.fin;
  },

  // ---------- écriture ----------
  ajouterPeriode(type, idEnfant) {
    const a = this.anneeConges();
    // Une semaine en été par défaut : c'est la forme la plus fréquente, et il
    // n'y a plus qu'à déplacer les bornes.
    const debut = a + '-07-06';
    const fin = a + '-07-12';
    const p = {
      id: nouvelIdPeriode(),
      debut,
      fin,
      type: type === 'famille' ? 'famille' : 'am',
      idEnfant: type === 'famille' ? (idEnfant || null) : null,
      libelle: '',
      communique: false,
    };
    this.setState({ conges: [...(this.state.conges || []), p] });
  },

  setPeriode(id, champ, valeur) {
    this.setState({
      conges: (this.state.conges || []).map((p) => (p.id === id ? { ...p, [champ]: valeur } : p)),
    });
  },

  basculerCommunique(id) {
    const p = (this.state.conges || []).find((x) => x.id === id);
    if (p) this.setPeriode(id, 'communique', !p.communique);
  },

  retirerPeriode(id) {
    if (!window.confirm('Retirer cette période de congés ?')) return;
    this.setState({ conges: (this.state.conges || []).filter((p) => p.id !== id) });
  },

  // ---------- la note écrite ----------
  /**
   * La note de congés à remettre aux familles.
   *
   * ⚠️ C'est **l'écrit que la convention demande** au plus tard le 1ᵉʳ mars,
   * pas une simple courtoisie : la note le rappelle et porte sa date d'édition,
   * qui fait la preuve de la communication.
   */
  imprimerNoteConges() {
    const b = this.planningConges();
    if (!b.miennes.length) {
      window.alert('Aucune période de congés posée pour ' + b.annee
        + '. Ajoutez vos dates avant d’imprimer la note.');
      return;
    }
    const w = window.open('', '_blank');
    if (!w) {
      window.alert("Veuillez autoriser l'ouverture des fenêtres pour imprimer la note.");
      return;
    }
    w.document.open();
    w.document.write(this._pageNoteConges(b));
    w.document.close();
  },

  /** La page de la note de congés. */
  _pageNoteConges(b) {
    const esc = (x) => String(x == null ? '' : x)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const jourLong = (iso) => {
      const d = this._dateISO(iso);
      if (!d) return String(iso);
      return JOURS_FULL[(d.getDay() + 6) % 7].toLowerCase() + ' ' + d.getDate()
        + ' ' + MONTHS_FULL[d.getMonth()].toLowerCase() + ' ' + d.getFullYear();
    };
    const lignes = b.miennes.map((p) => {
      const n = this.joursOuvrablesPeriode(p);
      return '<tr><td class="v"><b>Du ' + esc(jourLong(p.debut)) + '</b><br>au <b>'
        + esc(jourLong(p.fin)) + '</b>'
        + (p.libelle ? '<br><span class="d">' + esc(p.libelle) + '</span>' : '')
        + '</td><td class="c">' + n + ' jour' + (n > 1 ? 's' : '')
        + '<br><span class="d">ouvrable' + (n > 1 ? 's' : '') + '</span></td></tr>';
    }).join('');
    const parAM = this.amNomComplet() || (this.state.amNom || '').trim();
    const familles = (this.state.enfants || [])
      .map((en) => this.libelleParents(en) || ((en.prenom || '') + ' ' + (en.nom || '')).trim())
      .filter(Boolean);

    return '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>Dates de congés ' + b.annee + '</title><style>'
      + '*{box-sizing:border-box;margin:0;padding:0}'
      + 'body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2A2540;'
        + 'background:#fff;padding:24px 22px 60px;line-height:1.6;max-width:700px;margin:0 auto}'
      + '.barre{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;'
        + 'align-items:center;gap:10px;padding:10px 0 14px;background:#fff}'
      + '.barre button{border:none;border-radius:10px;padding:11px 17px;font-size:14px;'
        + 'font-weight:700;cursor:pointer;font-family:inherit}'
      + '.fermer{background:#F1EFF8;color:#5A5280}'
      + '.imprimer{background:#5FA98C;color:#fff;box-shadow:0 6px 16px -6px rgba(95,169,140,.7)}'
      + '.aide{margin:0 0 14px;background:#FAEEDA;border-radius:10px;padding:10px 13px;'
        + 'font-size:12.5px;color:#633806}'
      + 'h1{font-size:19px;text-transform:uppercase;letter-spacing:.04em;text-align:center}'
      + '.sur{text-align:center;font-size:12.5px;color:#8C86A8;margin-top:5px}'
      + 'p{font-size:14px;margin-top:14px}'
      + 'table{width:100%;border-collapse:collapse;margin-top:16px}'
      + 'td{padding:11px 8px;border-bottom:1px solid #EDEAF6;vertical-align:top;font-size:14px}'
      + 'td.c{text-align:right;white-space:nowrap;color:#5A5280}'
      + '.d{color:#8C86A8;font-size:12.5px}'
      + '.cadre{margin-top:18px;background:#F6F4FB;border-left:4px solid #9D7CDB;'
        + 'border-radius:8px;padding:12px 14px;font-size:12.5px;color:#5A5280}'
      + '.sig{margin-top:30px;font-size:13.5px}'
      + '.pied{margin-top:26px;font-size:11px;color:#A8A3BE;text-align:center;line-height:1.7}'
      + '@page{margin:1.4cm}'
      + '@media print{.barre,.aide{display:none}body{padding:0;max-width:none}'
        + '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}'
      + '</style></head><body>'
      + '<div class="barre">'
        + '<button class="fermer" onclick="window.close();'
          + "setTimeout(function(){document.getElementById('aide').hidden=false},600)"
          + '">&#8592; Fermer</button>'
        + '<button class="imprimer" onclick="window.print()">Imprimer / PDF</button>'
      + '</div>'
      + '<div class="aide" id="aide" hidden>Votre navigateur n\'a pas pu fermer cette page. '
        + 'Fermez cet onglet pour revenir à l\'application.</div>'
      + '<h1>Mes dates de congés ' + b.annee + '</h1>'
      + '<div class="sur">' + (parAM ? esc(parAM) + ', assistante maternelle agréée' : '') + '</div>'
      + '<p>Madame, Monsieur,</p>'
      + '<p>Je vous communique par écrit les dates de mes congés pour l’année ' + b.annee
        + ', afin que vous puissiez organiser la garde de votre enfant.</p>'
      + '<table>' + lignes + '</table>'
      + '<div class="cadre">Les dates de congés sont fixées d’un commun accord entre'
        + ' l’assistante maternelle et l’employeur, au plus tard le 1ᵉʳ mars de chaque année.'
        + ' À défaut d’accord, l’assistante maternelle qui a plusieurs employeurs fixe elle-même'
        + ' ses dates : quatre semaines entre le 1ᵉʳ mai et le 31 octobre, et une semaine en'
        + ' hiver.</div>'
      + (familles.length
        ? '<p style="font-size:12.5px;color:#8C86A8">Note remise à : '
          + esc(familles.join(', ')) + '.</p>'
        : '')
      + '<div class="sig">Fait le ' + esc(this._dateDuJourFr()) + '.<br><br>'
        + (parAM ? esc(parAM) : '') + '<br><br><br></div>'
      + '<div class="pied">Un exemplaire est remis à chaque employeur.</div>'
      + '</body></html>';
  },

  // ---------- bilan ----------
  /**
   * Où en est la planification d'une année.
   *
   * Les droits acquis viennent de la période de référence qui s'achève le
   * 31 mai de cette année — c'est celle dont les congés se prennent ensuite.
   */
  planningConges(annee) {
    const a = annee != null ? annee : this.anneeConges();
    const periodes = this.periodesConges(a);
    const miennes = periodes.filter((p) => p.type === 'am');
    const familles = periodes.filter((p) => p.type === 'famille');
    const ouvrables = miennes.reduce((s, p) => s + this.joursOuvrablesPeriode(p), 0);
    const ete = miennes.filter((p) => this.dansFenetreEte(p));
    const ouvrablesEte = ete.reduce((s, p) => s + this.joursOuvrablesPeriode(p), 0);

    // Droits acquis : la période de référence close au 31 mai de cette année.
    const cg = this.congesData(a);
    const acquisMax = cg.rows.reduce((m, r) => Math.max(m, r.jours), 0);

    // L'échéance du 1ᵉʳ mars de cette année.
    const echeance = new Date(a, ECHEANCE_MOIS - 1, ECHEANCE_JOUR);
    const auj = new Date();
    const zero = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
    const joursAvantEcheance = Math.round((echeance - zero) / 86400000);

    return {
      annee: a,
      periodes,
      miennes,
      familles,
      ouvrables,
      ouvrablesEte,
      // Quatre semaines en été = 24 jours ouvrables ; une en hiver = 6.
      quatreSemainesEte: ouvrablesEte >= 24,
      acquisMax,
      // On ne parle de dépassement que si des droits sont connus.
      depasse: acquisMax > 0 && ouvrables > acquisMax,
      reste: acquisMax > 0 ? Math.max(0, acquisMax - ouvrables) : null,
      echeance,
      joursAvantEcheance,
      echeancePassee: joursAvantEcheance < 0,
      // Tout est-il communiqué par écrit ?
      toutCommunique: miennes.length > 0 && miennes.every((p) => p.communique),
      nbCommunique: miennes.filter((p) => p.communique).length,
      plusieursEmployeurs: (this.state.enfants || []).length > 1,
    };
  },
};
