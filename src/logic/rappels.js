/**
 * Ce qui demande de l'attention — échéances et rappels.
 *
 * Traite ensemble les constats 15 et 17 de l'audit, parce qu'ils sont le même
 * sujet : les échéances de l'agrément, de l'assurance et des formations sont
 * précisément ce qu'un rappel doit annoncer, aux côtés des fins de contrat, des
 * anniversaires, de la sauvegarde et de la régularisation de mai.
 *
 * Ce module ne détient presque aucune donnée : il **interroge les autres** —
 * agrément, contrats, veille, planning, régularisation, entretien,
 * rémunération — et rend une liste unique, triée par urgence. C'est le seul
 * endroit de l'application qui regarde tout à la fois.
 *
 * ⚠️ **Un rappel n'invente jamais une échéance.** Sans date renseignée, il n'y
 * a pas de rappel : une alerte fondée sur une date devinée apprendrait à
 * ignorer les alertes. Même règle que la capacité d'agrément (§5.2 quaterdecies)
 * et que le rappel de sauvegarde (§5.2 bis).
 *
 * ⚠️ **Aucun rappel ne modifie quoi que ce soit.** Chacun porte au mieux un
 * chemin vers l'écran où agir.
 *
 * Les échéances libres — formation continue, secourisme, visite médicale — sont
 * saisies par l'utilisatrice :
 *
 *   state.echeances = [{ id, libelle, date: 'JJ/MM/AAAA', fait }]
 */

import { fmtEur } from '../lib/format.js';

/** Seuils de vigilance, en jours. */
export const SEUIL_URGENT = 15;
export const SEUIL_BIENTOT = 90;
/** Une fin de contrat se prépare deux mois à l'avance. */
export const SEUIL_CONTRAT = 60;
/** Un anniversaire se voit venir deux semaines avant. */
export const SEUIL_ANNIVERSAIRE = 14;

/** Échéances proposées à qui n'en a aucune : celles que le métier impose. */
export const ECHEANCES_SUGGEREES = [
  'Renouvellement de l’agrément',
  'Formation continue',
  'Recyclage secourisme (PSC1 / SST)',
  'Visite médicale',
];

function nouvelIdEcheance() {
  return 'ech-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
}

export default {
  // ---------- échéances libres ----------
  echeancesLibres() {
    return [...(this.state.echeances || [])]
      .sort((a, b) => {
        const ja = this.joursAvant(a.date);
        const jb = this.joursAvant(b.date);
        if (ja === null) return 1;
        if (jb === null) return -1;
        return ja - jb;
      });
  },

  ajouterEcheance(libelle) {
    this.setState({
      echeances: [...(this.state.echeances || []),
        { id: nouvelIdEcheance(), libelle: libelle || '', date: '', fait: false }],
    });
  },

  setEcheance(id, champ, valeur) {
    this.setState({
      echeances: (this.state.echeances || [])
        .map((e) => (e.id === id ? { ...e, [champ]: valeur } : e)),
    });
  },

  basculerEcheanceFaite(id) {
    const e = (this.state.echeances || []).find((x) => x.id === id);
    if (e) this.setEcheance(id, 'fait', !e.fait);
  },

  retirerEcheance(id) {
    if (!window.confirm('Retirer cette échéance ?')) return;
    this.setState({ echeances: (this.state.echeances || []).filter((e) => e.id !== id) });
  },

  // ---------- la liste des rappels ----------
  /**
   * Le niveau d'un rappel à partir d'un nombre de jours restants.
   * `null` en entrée ne donne rien : pas de date, pas de rappel.
   */
  niveauEcheance(jours, seuilBientot = SEUIL_BIENTOT) {
    if (jours === null) return null;
    if (jours < 0) return 'depasse';
    if (jours <= SEUIL_URGENT) return 'urgent';
    if (jours <= seuilBientot) return 'bientot';
    return null;
  },

  /**
   * Un rappel, sous une forme uniforme.
   *
   * `etat` est posé en même temps que l'écran quand on suit le rappel : c'est
   * ce qui permet d'atterrir sur le bon enfant et le bon mois plutôt que sur
   * l'écran en général. Rien d'autre n'est modifié — un rappel reste une
   * lecture.
   */
  _rappel(cle, niveau, titre, detail, ecran, jours, etat) {
    return {
      cle, niveau, titre, detail,
      ecran: ecran || null,
      jours: jours == null ? null : jours,
      etat: etat || null,
    };
  },

  /**
   * Tout ce qui demande de l'attention, du plus urgent au moins pressé.
   *
   * L'ordre est celui de la conséquence : ce qui expose l'utilisatrice — un
   * agrément périmé, une assurance échue, un stockage en panne — passe avant ce
   * qui l'embête.
   */
  rappels() {
    const out = [];
    const ag = this.agrement();
    const asr = this.assurance();

    // 1. le stockage : le seul qui peut coûter un mois de travail.
    if (this.stockageEnPanne()) {
      out.push(this._rappel('stockage', 'depasse',
        'Cet appareil refuse d’enregistrer vos données',
        'Téléchargez une sauvegarde tout de suite.', 'reglages', null, { ancre: 'reglages-sauvegarde' }));
    }

    // 2. l'agrément : sans lui, plus d'activité.
    const jAg = this.joursAvant(ag.validiteFin);
    const nAg = this.niveauEcheance(jAg);
    if (nAg) {
      out.push(this._rappel('agrement', nAg,
        jAg < 0 ? 'Votre agrément est arrivé à échéance' : 'Renouvellement de l’agrément',
        'Valable jusqu’au ' + ag.validiteFin + '. Le renouvellement se demande plusieurs'
        + ' mois à l’avance auprès du service de PMI.', 'reglages', jAg, { ancre: 'reglages-identite' }));
    }

    // 3. l'assurance responsabilité civile professionnelle.
    const jAs = this.joursAvant(asr.validiteFin);
    const nAs = this.niveauEcheance(jAs);
    if (nAs) {
      out.push(this._rappel('assurance', nAs,
        jAs < 0 ? 'Votre assurance professionnelle a expiré' : 'Assurance professionnelle à renouveler',
        'Valable jusqu’au ' + asr.validiteFin
        + (asr.compagnie ? ' — ' + asr.compagnie : '') + '.', 'reglages', jAs, { ancre: 'reglages-identite' }));
    }

    // 4. la capacité d'agrément, aujourd'hui.
    const cap = this.bilanCapacite();
    if (cap.depassee) {
      out.push(this._rappel('capacite', 'depasse',
        'Capacité d’agrément dépassée',
        cap.enCours + ' contrats en cours pour ' + cap.capacite + ' enfants autorisés.',
        'journee', null));
    }

    // 5. les mois non soldés (logic/impayes.js).
    //
    // ⚠️ Ne se déclenche que pour un enfant dont des encaissements sont notés,
    // et jamais sur le mois qui vient de s'achever tant que le jour de paiement
    // convenu n'est pas passé — sans jour convenu, on ne réclame pas. Les
    // libellés rappellent que l'application ne sait pas si l'argent est arrivé,
    // seulement ce qui a été noté.
    this.impayes().forEach((x) => {
      const en = x.enfant;
      const prenom = en.prenom || 'enfant';
      const noms = x.mois.map((m) => m.libelle);
      const liste = noms.length > 3
        ? noms.slice(0, 3).join(', ') + ' et ' + (noms.length - 3) + ' autre'
          + (noms.length - 3 > 1 ? 's' : '')
        : noms.join(', ');
      // Deux mois de retard ou plus : ce n'est plus un décalage de calendrier.
      const vieux = x.mois.some((m) => m.recul >= 2);
      out.push(this._rappel('impaye-' + en.id, vieux ? 'depasse' : 'urgent',
        (x.nb > 1 ? x.nb + ' mois non soldés' : 'Mois non soldé') + ' — ' + prenom,
        liste + ' · ' + fmtEur(x.reste) + ' restants. Notez l’encaissement s’il a été'
        + ' reçu, sinon relancez les parents.',
        'fiche', null,
        { selChild: en.id, payMonth: x.premier.mk, ancre: 'suiviPaiement' }));
    });

    // 5. les échéances libres non faites.
    this.echeancesLibres().forEach((e) => {
      if (e.fait) return;
      const j = this.joursAvant(e.date);
      const n = this.niveauEcheance(j);
      if (!n) return;
      out.push(this._rappel('ech-' + e.id, n,
        (e.libelle || 'Échéance').trim(),
        // Elles se modifient sur cet écran même : pas de renvoi ailleurs.
        j < 0 ? 'Échue depuis le ' + e.date + '.' : 'Le ' + e.date + '.', null, j));
    });

    // 6. les fins de contrat qui approchent.
    (this.state.enfants || []).forEach((en) => {
      const j = this.joursAvant(en.finContrat);
      const n = this.niveauEcheance(j, SEUIL_CONTRAT);
      if (!n) return;
      out.push(this._rappel('fin-' + en.id, n === 'bientot' ? 'bientot' : n,
        'Fin de contrat — ' + (en.prenom || 'enfant'),
        j < 0 ? 'Terminé le ' + en.finContrat + '. La régularisation est due.'
          : 'Le ' + en.finContrat + '. Préavis, régularisation et solde à préparer.',
        'regularisation', j));
    });

    // 7. l'échéance du 1ᵉʳ mars, si des congés restent à communiquer.
    const pl = this.planningConges();
    if (pl.miennes.length && !pl.toutCommunique) {
      const n = this.niveauEcheance(pl.joursAvantEcheance, SEUIL_CONTRAT);
      if (n) {
        out.push(this._rappel('conges', n,
          'Dates de congés à communiquer par écrit',
          pl.echeancePassee
            ? 'L’échéance du 1ᵉʳ mars ' + pl.annee + ' est passée.'
            : 'Au plus tard le 1ᵉʳ mars ' + pl.annee + '.',
          'planning', pl.joursAvantEcheance));
      }
    }

    // 8. la sauvegarde, si elle remonte à trop loin.
    if (this.rappelerSauvegarde()) {
      out.push(this._rappel('sauvegarde', 'bientot',
        'Télécharger une sauvegarde',
        this.libelleDerniereSauvegarde(), 'reglages', null, { ancre: 'reglages-sauvegarde' }));
    }

    // 9. les tarifs sous les minimums : de l'information, pas une urgence.
    const sousEntretien = this.enfantsEntretienSousMini();
    if (sousEntretien.length) {
      out.push(this._rappel('entretien', 'bientot',
        'Indemnité d’entretien sous le minimum',
        sousEntretien.map((e) => e.prenom).join(', ') + '. À revoir avec les parents.',
        'reglages', null, { ancre: 'reglages-indemnites' }));
    }
    const sousTaux = this.enfantsTauxSousMini();
    if (sousTaux.length) {
      out.push(this._rappel('taux', 'bientot',
        'Taux horaire sous le minimum',
        sousTaux.map((e) => e.prenom).join(', ') + '. À revoir avec les parents.',
        'reglages', null, { ancre: 'reglages-remuneration' }));
    }
    // Les deux rappels ci-dessus se fient aux barèmes : s'ils ont manqué une
    // revalorisation, leur silence ne prouve rien, et il faut le dire.
    // Rien en démo : aucun vrai tarif n'y est en jeu.
    if (!this.state.isDemo && this.etatBaremes().perime) {
      out.push(this._rappel('baremes', 'bientot',
        'Minimums légaux peut-être dépassés',
        'Ceux de l’application datent du ' + this.etatBaremes().libelle
          + ', et ils sont revalorisés chaque 1ᵉʳ janvier. Vérifiez sur pajemploi.urssaf.fr.',
        'baremes', null, { baremesRetour: 'rappels' }));
    }

    // 10. les anniversaires : le seul rappel qui fait plaisir.
    //
    // ⚠️ Rien en mode démo, comme les mois non soldés (impayes.js). Les
    // enfants d'exemple ont de vraies dates de naissance (12 février,
    // 5 décembre, 20 juin) : six semaines par an, la démo s'ouvrait donc sur un
    // rappel, contre la règle « une base livrée ne produit aucun rappel » — et
    // la suite 23 échouait selon le jour où elle tournait.
    if (!this.state.isDemo) (this.state.enfants || []).forEach((en) => {
      const j = this.joursAvantAnniversaire(en);
      if (j === null || j > SEUIL_ANNIVERSAIRE) return;
      out.push(this._rappel('anniv-' + en.id, 'info',
        'Anniversaire de ' + (en.prenom || 'l’enfant'),
        j === 0 ? 'C’est aujourd’hui !' : 'Dans ' + j + ' jour' + (j > 1 ? 's' : '') + '.',
        'fiche', j));
    });

    const rang = { depasse: 0, urgent: 1, bientot: 2, info: 3 };
    return out.sort((a, b) => {
      if (rang[a.niveau] !== rang[b.niveau]) return rang[a.niveau] - rang[b.niveau];
      if (a.jours === null) return 1;
      if (b.jours === null) return -1;
      return a.jours - b.jours;
    });
  },

  /**
   * Jours avant le prochain anniversaire d'un enfant.
   * `null` sans date de naissance exploitable.
   */
  joursAvantAnniversaire(en) {
    const d = this.parseDOB(en && en.dateNaissance);
    if (!d) return null;
    const auj = new Date();
    const zero = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
    let prochain = new Date(zero.getFullYear(), d.getMonth(), d.getDate());
    if (prochain < zero) prochain = new Date(zero.getFullYear() + 1, d.getMonth(), d.getDate());
    return Math.round((prochain - zero) / 86400000);
  },

  /** Combien de rappels, et le plus urgent — pour la pastille de l'accueil. */
  bilanRappels() {
    const r = this.rappels();
    const graves = r.filter((x) => x.niveau === 'depasse' || x.niveau === 'urgent');
    return {
      tous: r,
      nb: r.length,
      nbGraves: graves.length,
      premier: r[0] || null,
      // On n'attire l'œil que s'il y a une raison.
      alerte: graves.length > 0,
    };
  },
};
