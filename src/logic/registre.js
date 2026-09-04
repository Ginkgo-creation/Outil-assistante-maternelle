/**
 * Registre des médicaments — obligation du décret n° 2021-1131.
 *
 * Chaque soin ou médicament administré doit être **inscrit immédiatement** dans
 * un registre mentionnant l'identité de l'enfant, la date et l'heure de l'acte,
 * le médicament et son dosage, et l'identité du professionnel qui l'a donné.
 * L'autorisation « soins » (§5.2 duodecies) l'annonce aux parents : sans le
 * registre, l'application promettait ce qu'elle ne tenait pas.
 *
 * Forme des données — un **tableau plat**, pas un arbre par enfant :
 *
 *   state.registreSoins = [
 *     { id, idEnfant, date: 'AAAA-MM-JJ', heure: 'HH:MM',
 *       medicament, dosage, motif, par, ordonnance }
 *   ]
 *
 * ⚠️ **Un seul registre pour tous les enfants**, parce que c'est ce que dit le
 * décret : le registre porte l'identité de l'enfant, il n'y en a pas un par
 * enfant. C'est aussi ce qui se présente à un contrôle. Un arbre par enfant
 * obligerait à tout réassembler pour l'imprimer dans l'ordre.
 *
 * ⚠️ **L'heure est locale**, comme les transmissions (§5.2 undecies) : un
 * médicament donné à 23 h se rangerait au mauvais jour avec `toISOString()`.
 *
 * ⚠️ **Rien n'est jamais modifié en place.** Un registre se tient, il ne se
 * réécrit pas : une entrée fausse se supprime et se ressaisit, et la
 * suppression demande confirmation. C'est aussi pour cela que l'ordonnance est
 * une case à cocher et non un texte libre — elle constate une condition
 * légale, elle ne la commente pas.
 */

import { MONTHS_FULL } from '../lib/format.js';

/** Un identifiant d'entrée, sans dépendance externe. */
function nouvelIdEntree() {
  return 'soin-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
}

export default {
  /** Toutes les entrées, de la plus récente à la plus ancienne. */
  registreSoins() {
    return [...(this.state.registreSoins || [])]
      .sort((a, b) => (b.date + b.heure).localeCompare(a.date + a.heure));
  },

  /** Les entrées d'un enfant pour un jour donné. */
  soinsDuJour(idEnfant, jour) {
    return this.registreSoins()
      .filter((s) => s.idEnfant === idEnfant && s.date === jour)
      .sort((a, b) => a.heure.localeCompare(b.heure));
  },

  /** Les entrées d'un enfant, toutes dates. */
  soinsDeLEnfant(idEnfant) {
    return this.registreSoins().filter((s) => s.idEnfant === idEnfant);
  },

  /** L'heure courante en `HH:MM`, locale. */
  heureCourante() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  },

  /** Le brouillon de saisie, hors registre tant qu'il n'est pas validé. */
  brouillonSoin() {
    return this.state.soinBrouillon || null;
  },

  /**
   * Ouvre le formulaire, pré-rempli à l'instant même : le décret demande une
   * inscription immédiate, la date et l'heure du moment sont donc le bon
   * défaut. Le professionnel est l'assistante maternelle par défaut.
   */
  ouvrirSoin() {
    if (!this.state.selChild) return;
    this.setState({
      soinBrouillon: {
        idEnfant: this.state.selChild,
        date: this.jourTrans(),
        heure: this.heureCourante(),
        medicament: '',
        dosage: '',
        motif: '',
        par: (this.state.amNom || '').trim(),
        ordonnance: false,
      },
    });
  },

  fermerSoin() { this.setState({ soinBrouillon: null }); },

  setSoinChamp(champ, valeur) {
    const b = this.brouillonSoin();
    if (!b) return;
    this.setState({ soinBrouillon: { ...b, [champ]: valeur } });
  },

  basculerOrdonnanceSoin() {
    const b = this.brouillonSoin();
    if (!b) return;
    this.setState({ soinBrouillon: { ...b, ordonnance: !b.ordonnance } });
  },

  /** Le brouillon est-il suffisant pour être inscrit ? */
  soinValide() {
    const b = this.brouillonSoin();
    return !!b && !!String(b.medicament || '').trim() && !!String(b.heure || '').trim();
  },

  /** Inscrit le brouillon au registre. */
  inscrireSoin() {
    const b = this.brouillonSoin();
    if (!b) return;
    if (!this.soinValide()) {
      window.alert('Indiquez au moins le médicament et l’heure.');
      return;
    }
    const entree = {
      id: nouvelIdEntree(),
      idEnfant: b.idEnfant,
      date: b.date,
      heure: b.heure,
      medicament: String(b.medicament || '').trim(),
      dosage: String(b.dosage || '').trim(),
      motif: String(b.motif || '').trim(),
      par: String(b.par || '').trim(),
      ordonnance: !!b.ordonnance,
    };
    this.setState({
      registreSoins: [...(this.state.registreSoins || []), entree],
      soinBrouillon: null,
    });
  },

  /**
   * Supprime une entrée. Un registre ne se corrige pas en place : une entrée
   * fausse se retire et se ressaisit, et la suppression est confirmée.
   */
  retirerSoin(id) {
    if (!window.confirm('Retirer cette inscription du registre ? Cette action est définitive.')) return;
    this.setState({ registreSoins: (this.state.registreSoins || []).filter((s) => s.id !== id) });
  },

  // ---------- registre imprimable ----------
  /**
   * Le registre complet, tous enfants, dans l'ordre chronologique.
   *
   * ⚠️ **Ordre croissant**, contrairement à la liste de l'écran : un registre
   * se lit du début à la fin, et c'est sous cette forme qu'il se présente à un
   * contrôle. Regrouper par mois évite une page illisible au bout d'un an.
   *
   * Même mécanique que les autres impressions : le navigateur fabrique le PDF.
   */
  imprimerRegistre() {
    const entrees = [...(this.state.registreSoins || [])]
      .sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure));
    if (!entrees.length) {
      window.alert('Le registre est vide. Inscrivez un médicament avant de l’imprimer.');
      return;
    }
    const w = window.open('', '_blank');
    if (!w) {
      window.alert("Veuillez autoriser l'ouverture des fenêtres pour imprimer le registre.");
      return;
    }
    w.document.open();
    w.document.write(this._pageRegistre(entrees));
    w.document.close();
  },

  /** La page imprimée du registre. */
  _pageRegistre(entrees) {
    const esc = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const nomEnfant = (id) => {
      const en = (this.state.enfants || []).find((e) => e.id === id);
      return en ? ((en.prenom || '') + ' ' + (en.nom || '')).trim() : 'Enfant retiré';
    };
    const dateFr = (iso) => {
      const m = String(iso).match(/(\d{4})-(\d{2})-(\d{2})/);
      return m ? m[3] + '/' + m[2] + '/' + m[1] : String(iso);
    };
    const parAM = (this.state.amNom || '').trim();

    // Regroupement par mois : un registre d'un an tient alors en pages lisibles.
    const parMois = {};
    entrees.forEach((s) => {
      const mk = String(s.date).slice(0, 7);
      (parMois[mk] = parMois[mk] || []).push(s);
    });
    const blocs = Object.keys(parMois).sort().map((mk) => {
      const [y, m] = mk.split('-').map(Number);
      const lignes = parMois[mk].map((s) => '<tr>'
        + '<td>' + esc(dateFr(s.date)) + '</td>'
        + '<td>' + esc(s.heure) + '</td>'
        + '<td>' + esc(nomEnfant(s.idEnfant)) + '</td>'
        + '<td><b>' + esc(s.medicament) + '</b>'
        + (s.dosage ? '<br><span class="d">' + esc(s.dosage) + '</span>' : '')
        + (s.motif ? '<br><span class="d">' + esc(s.motif) + '</span>' : '') + '</td>'
        + '<td class="c">' + (s.ordonnance ? 'oui' : '<span class="ko">non</span>') + '</td>'
        + '<td>' + esc(s.par || '—') + '</td>'
        + '</tr>').join('');
      return '<h2>' + esc(MONTHS_FULL[m - 1] + ' ' + y) + '</h2>'
        + '<table><thead><tr><th>Date</th><th>Heure</th><th>Enfant</th>'
        + '<th>Médicament et dosage</th><th class="c">Ordonnance</th><th>Donné par</th>'
        + '</tr></thead><tbody>' + lignes + '</tbody></table>';
    }).join('');

    const sansOrdonnance = entrees.filter((s) => !s.ordonnance).length;

    return '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>Registre des médicaments</title><style>'
      + '*{box-sizing:border-box;margin:0;padding:0}'
      + 'body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2A2540;'
        + 'background:#fff;padding:22px 20px 60px;line-height:1.5;max-width:900px;margin:0 auto}'
      + '.barre{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;'
        + 'align-items:center;gap:10px;padding:10px 0 14px;background:#fff}'
      + '.barre button{border:none;border-radius:10px;padding:11px 17px;font-size:14px;'
        + 'font-weight:700;cursor:pointer;font-family:inherit}'
      + '.fermer{background:#F1EFF8;color:#5A5280}'
      + '.imprimer{background:#48806A;color:#fff;box-shadow:0 6px 16px -6px rgba(95,169,140,.7)}'
      + '.aide{margin:0 0 14px;background:#FAEEDA;border-radius:10px;padding:10px 13px;'
        + 'font-size:12.5px;color:#633806}'
      + 'h1{font-size:20px;text-transform:uppercase;letter-spacing:.04em;text-align:center}'
      + '.sur{text-align:center;font-size:12.5px;color:#6B6580;margin-top:5px}'
      + '.cadre{margin-top:16px;background:#F6F4FB;border-left:4px solid #9D7CDB;border-radius:8px;'
        + 'padding:12px 14px;font-size:12px;color:#5A5280}'
      + 'h2{font-size:14px;margin-top:22px;color:#5A5280;text-transform:capitalize}'
      + 'table{width:100%;border-collapse:collapse;margin-top:8px;font-size:12.5px}'
      + 'th{text-align:left;background:#F1EFF8;color:#5A5280;font-size:11px;text-transform:uppercase;'
        + 'letter-spacing:.04em;padding:7px 8px;border-bottom:1px solid #E0DCF0}'
      + 'td{padding:8px;border-bottom:1px solid #EDEAF6;vertical-align:top}'
      + 'td.c,th.c{text-align:center}'
      + '.d{color:#6B6580;font-size:11.5px}'
      + '.ko{color:#A8362A;font-weight:800}'
      + '.pied{margin-top:26px;font-size:11px;color:#A8A3BE;text-align:center;line-height:1.7}'
      + '@page{margin:1cm}'
      + '@media print{.barre,.aide{display:none}body{padding:0;max-width:none}'
        + 'table{page-break-inside:auto}tr{page-break-inside:avoid}'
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
      + '<h1>Registre des médicaments</h1>'
      + '<div class="sur">' + (parAM ? esc(parAM) + ', assistante maternelle agréée · ' : '')
        + entrees.length + ' inscription' + (entrees.length > 1 ? 's' : '') + '</div>'
      + '<div class="cadre">Registre tenu en application du décret n° 2021-1131 du 30 août 2021. '
        + 'Chaque soin ou médicament administré y est inscrit immédiatement, avec l\'identité de '
        + 'l\'enfant, la date et l\'heure de l\'acte, le médicament et l\'identité du professionnel. '
        + 'Un médicament ne peut être donné que sur ordonnance, avec l\'autorisation écrite des '
        + 'titulaires de l\'autorité parentale, et avec le produit qu\'ils ont fourni.'
        + (sansOrdonnance
          ? ' <b>' + sansOrdonnance + ' inscription' + (sansOrdonnance > 1 ? 's' : '')
            + ' sans ordonnance présentée : à régulariser.</b>'
          : '')
      + '</div>'
      + blocs
      + '<div class="pied">Document à conserver et à présenter sur demande.<br>'
        + 'Édité le ' + esc(dateFr(this.aujourdhuiISO())) + '.</div>'
      + '</body></html>';
  },

  /**
   * L'autorisation « soins » est-elle recueillie pour cet enfant ?
   *
   * Le décret la pose comme condition : sans elle, l'administration n'est pas
   * autorisée. On ne bloque pas la saisie — le registre doit refléter ce qui
   * s'est passé, même si l'autorisation manque — mais on l'affiche.
   */
  soinsAutorises(en) {
    const c = this.consentementDe(en, 'soins');
    const nb = (c.signatures || []).filter(Boolean).length;
    return !!(c.papier && c.papier.signe) || nb >= 1;
  },
};
