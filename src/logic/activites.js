/**
 * Cahier de vie : activités faites avec l'enfant.
 *
 * Forme des données :
 *   state.activites[idEnfant] = [ { id, date, categorie, titre, description, photos } ]
 * la plus récente en tête (comme les observations).
 *
 * `photos` est un tableau d'identifiants, vide pour l'instant : les images
 * elles-mêmes ne seront PAS enregistrées ici. localStorage ne stocke que du
 * texte, avec un quota d'environ 5 Mo — une seule photo de téléphone le
 * saturerait, et l'échec d'écriture étant silencieux, l'utilisatrice perdrait
 * ses heures sans s'en apercevoir. Les images iront dans IndexedDB (étape 2).
 *
 * Volontairement séparé de `state.observations` : les repères de développement
 * gardent leur structure et leur indexation intactes.
 */

import { ACT_CATEGORIE_DEFAUT } from '../data/activites.js';

export default {
  actList(childId) {
    const a = (this.state.activites || {})[childId];
    return Array.isArray(a) ? a : [];
  },

  curAct() {
    return this.actList(this.state.selChild).find(a => a.id === this.state.selAct) || null;
  },

  // ---- filtre de période ----
  // Un seul filtre pilote la liste affichée ET le cahier imprimé : ce qu'on voit
  // à l'écran est exactement ce qui sort sur le papier.
  // `actPeriode` vaut 'tout', 'annee' ou 'mois' ; `actMois` ('2026-06') porte à
  // la fois le mois et l'année de référence, d'où une seule clé à conserver.

  /** Préfixe de date correspondant au filtre courant, ou null si « tout ». */
  actPrefixePeriode() {
    const mk = this.state.actMois || this.moisCourant();
    if (this.state.actPeriode === 'mois') return mk;
    if (this.state.actPeriode === 'annee') return String(mk).slice(0, 4);
    return null;
  },

  /** Activités de l'enfant, restreintes à la période choisie. */
  actListFiltree(childId) {
    const prefixe = this.actPrefixePeriode();
    const liste = this.actList(childId);
    return prefixe ? liste.filter(a => String(a.date).startsWith(prefixe)) : liste;
  },

  /** « juin 2026 », « 2026 » ou « toutes les activités ». */
  libellePeriodeAct() {
    const mk = this.state.actMois || this.moisCourant();
    if (this.state.actPeriode === 'mois') return this.monthFull(mk).toLowerCase();
    if (this.state.actPeriode === 'annee') return String(mk).slice(0, 4);
    return 'toutes les activités';
  },

  moisCourant() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  },

  setActPeriode(p) {
    this.setState({ actPeriode: p, actMois: this.state.actMois || this.moisCourant() });
  },

  /** Mois précédent/suivant, ou année précédente/suivante selon le mode. */
  decalerPeriodeAct(delta) {
    const mk = this.state.actMois || this.moisCourant();
    if (this.state.actPeriode === 'annee') {
      const [y, m] = mk.split('-');
      this.setState({ actMois: (+y + delta) + '-' + m });
      return;
    }
    this.setState({ actMois: this.shiftMonth(mk, delta) });
  },

  /**
   * Déplace le filtre pour qu'une date donnée reste visible.
   * Sans cela, créer une activité alors qu'un autre mois est affiché la ferait
   * disparaître aussitôt — « où est passée mon activité ? ».
   */
  rendreActiviteVisible(iso) {
    if (this.state.actPeriode === 'tout') return;
    const mk = String(iso).slice(0, 7);
    if (mk && mk !== this.state.actMois) this.setState({ actMois: mk });
  },

  // Bascule entre les deux sous-onglets « Repères » et « Activités ».
  // On referme l'élément en cours d'édition pour ne pas revenir sur un éditeur
  // ouvert derrière l'autre onglet.
  setObsTab(tab) {
    this.setState({ obsTab: tab, selObs: null, selAct: null });
  },

  newActivite() {
    const en = this.getEn(this.state.selChild); if (!en || !en.id) return;
    const now = new Date();
    const iso = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');
    const act = { id: 'act' + Date.now(), date: iso, categorie: ACT_CATEGORIE_DEFAUT, titre: '', description: '', photos: [] };
    const all = JSON.parse(JSON.stringify(this.state.activites || {}));
    if (!all[en.id]) all[en.id] = [];
    all[en.id].unshift(act);
    this.setState({ activites: all, selAct: act.id });
    // La nouvelle activité est datée d'aujourd'hui : on ramène le filtre dessus
    // pour qu'elle ne soit pas invisible au retour à la liste.
    this.rendreActiviteVisible(iso);
  },

  mutateAct(fn) {
    const all = JSON.parse(JSON.stringify(this.state.activites || {}));
    const list = all[this.state.selChild] || [];
    const a = list.find(x => x.id === this.state.selAct); if (!a) return;
    fn(a);
    this.setState({ activites: all });
  },

  setActCategorie(key) { this.mutateAct(a => { a.categorie = key; }); },
  setActTitre(text) { this.mutateAct(a => { a.titre = text; }); },
  setActDescription(text) { this.mutateAct(a => { a.description = text; }); },
  setActDate(iso) { this.mutateAct(a => { a.date = iso; }); },

  deleteActivite(id) {
    if (!window.confirm('Supprimer cette activité ? Cette action est définitive.')) return;
    const all = JSON.parse(JSON.stringify(this.state.activites || {}));
    all[this.state.selChild] = (all[this.state.selChild] || []).filter(a => a.id !== id);
    this.setState({ activites: all, selAct: null });
  },
};
