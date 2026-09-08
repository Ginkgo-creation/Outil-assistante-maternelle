/**
 * Saisie des heures : mutations de `state.saisie`.
 *
 * Forme des données : `saisie[idEnfant][cléDeMois] = [ semaine, ... ]` avec
 * `semaine = { label, days:[7], nature?:[7], midi, gouter, km }`.
 *
 * Toutes les mutations passent par `clone()` (copie profonde JSON) puis
 * `materialize()` qui crée le mois à la demande — un mois n'existe dans les
 * données que s'il a été ouvert, ce qui permet de distinguer « pas de données »
 * de « zéro heure » (`monthHasData`).
 *
 * `prefillSemaine` / `remplirSemaineHoraires` posent la semaine d’un appui depuis
 * les horaires du contrat. Ce raccourci écrit dans ce qui commande les montants
 * déclarés : lire §5.13 avant d’y toucher.
 */

import { JOURS_FULL } from '../lib/format.js';

export default {
  // ---- mutations ----
  clone() { return JSON.parse(JSON.stringify(this.state.saisie)); },

  curWeek() { const ws=this.getWeeks(this.state.selChild, this.state.selMonth); return Math.max(0, Math.min(this.state.selWeek, ws.length-1)); },

  materialize(s, id, mk) { if (!s[id]) s[id] = {}; if (!s[id][mk]) s[id][mk] = this.genWeeks(mk); return s; },

  // Les trois écrivains « une valeur à la fois » ne se photographient pas :
  // une frappe se retape. Ils OUBLIENT la pile, sans quoi une annulation faite
  // ensuite les effacerait (§5.2 octodecies).
  setDay(i, val) { this.oublierAnnulation(); const s=this.clone(); const id=this.state.selChild, mk=this.state.selMonth; this.materialize(s,id,mk); const w=this.curWeek(); if (this.isNatureSansTravail(this.dayNatureCode(s[id][mk][w], i))) return; s[id][mk][w].days[i] = (val===''?0:parseFloat(val))||0; this.setState({ saisie: s }); },

  /**
   * Les heures d'un enfant à une DATE, et non sur la semaine affichée.
   *
   * `setDay` travaille sur ce que l'écran Saisie a sous les yeux — un enfant,
   * un mois, une semaine. Celui-ci travaille sur une date, ce qui permet de
   * saisir les trois enfants d'un même mardi sans changer d'écran ni d'enfant :
   * c'est le geste du soir (§5.2 quindecies bis).
   *
   * ⚠️ **Même frontière que `setDay`** : un jour verrouillé par une nature sans
   * travail (absence, congé AM, férié chômé) n'est pas modifiable. Sans cette
   * garde, la vue journée pourrait écrire des heures sur un jour que l'écran
   * Saisie affiche à zéro et verrouillé — deux écrans en désaccord sur les
   * mêmes données.
   *
   * ⚠️ **Le repérage passe par `repereDuJour`** (logic/journee.js), qui suppose
   * que les semaines pavent les mois sans trou ni recouvrement. Une semaine à
   * cheval sur deux mois appartient au mois de son LUNDI : c'est ce qui fait
   * qu'une date n'a qu'une seule cellule possible.
   */
  setHeuresLe(idEnfant, dateISO, val) {
    this.oublierAnnulation();
    const r = this.repereDuJour(dateISO);
    if (!r || r.semaineIdx < 0) return;
    const s = this.clone();
    this.materialize(s, idEnfant, r.monthKey);
    // ⚠️ Un mois enregistré peut être plus COURT que le calendrier : les données
    // d'exemple ont un juin 2026 à quatre semaines quand il en compte cinq, et
    // une sauvegarde ancienne peut être dans le même cas. L'écran Saisie borne
    // sa navigation à ce qui existe (`curWeek`) et n'atteint donc jamais ces
    // jours-là ; la vue journée, elle, part d'une date et peut tomber dessus.
    // On complète depuis `genWeeks` plutôt que de perdre la frappe en silence.
    const mois = s[idEnfant][r.monthKey];
    if (r.semaineIdx >= mois.length) {
      const canon = this.genWeeks(r.monthKey);
      for (let i = mois.length; i < canon.length; i++) mois.push(canon[i]);
    }
    const wk = mois[r.semaineIdx];
    if (!wk) return;
    if (this.isNatureSansTravail(this.dayNatureCode(wk, r.jourIdx))) return;
    wk.days[r.jourIdx] = (val === '' ? 0 : parseFloat(val)) || 0;
    this.setState({ saisie: s });
  },

  setExtra(key, val) { this.oublierAnnulation(); const s=this.clone(); const id=this.state.selChild, mk=this.state.selMonth; this.materialize(s,id,mk); const w=this.curWeek(); s[id][mk][w][key] = (val===''?0:parseFloat(val))||0; this.setState({ saisie: s }); },

  // Natures « globales » (accueil fermé pour tout le monde ce jour-là)
  isNatureGlobale(code) { return code === 'congeAM' || code === 'ferieC'; },

  // Natures qui forcent les heures à 0 et verrouillent le champ
  isNatureSansTravail(code) { return code === 'congeAM' || code === 'ferieC' || code === 'absE'; },

  setDayNature(i, code) {
    // ⚠️ C'est l'action qui a le plus besoin d'être annulable : une nature
    // globale s'applique à TOUS les enfants et met leurs heures à zéro. La
    // photo est prise avant toute écriture (§5.2 octodecies).
    this.memoriserPourAnnuler(
      code
        ? JOURS_FULL[i] + ' marqué « ' + this.natureInfo(code).short + ' »'
        : JOURS_FULL[i] + ' repassé en présence',
      ['saisie'], 'saisie');
    const s = this.clone();
    const mk = this.state.selMonth, w = this.curWeek(), curId = this.state.selChild;
    this.materialize(s, curId, mk);
    const prev = (Array.isArray(s[curId][mk][w].nature) ? s[curId][mk][w].nature[i] : '') || '';
    // Portée : congé AM / férié chômé → tous les enfants ; sinon seulement l'enfant courant.
    // (on étend aussi à tous quand on QUITTE un type global, pour rester cohérent)
    const allScope = this.isNatureGlobale(code) || this.isNatureGlobale(prev);
    const ids = allScope ? this.state.enfants.map(e => e.id) : [curId];
    ids.forEach(id => {
      this.materialize(s, id, mk);
      const wk = s[id][mk][w];
      if (!wk) return;
      if (!Array.isArray(wk.nature)) wk.nature = ['','','','','','',''];
      // Retour en présence d'un jour global : ne nettoyer que les enfants qui partageaient ce même
      // marquage global — on ne touche pas à l'absence personnelle éventuelle d'un autre enfant.
      if (code === '' && id !== curId && (wk.nature[i] || '') !== prev) return;
      wk.nature[i] = code || '';
      if (this.isNatureSansTravail(code)) wk.days[i] = 0; // heures forcées à 0 (l'enfant n'est pas gardé)
    });
    this.setState({ saisie: s, natureSheetOpen: false });
  },

  /**
   * Ce qu'il reste à poser sur la semaine affichée, d'après les horaires du
   * contrat : la liste des jours encore vides et le total d'heures à écrire.
   *
   * Remplir un mois à la main, c'est trois enfants × cinq jours × quatre
   * semaines et demie de frappes au clavier numérique, pour des durées que
   * l'application connaît déjà. D'où ce raccourci — mais il est encadré.
   *
   * ⚠️ **Rien n'est jamais écrasé.** Sont laissés tels quels : un jour déjà
   * saisi, un jour verrouillé par une nature sans travail (absence, congé AM,
   * férié chômé), et un jour hors des dates du contrat. Le pré-remplissage
   * complète, il ne corrige pas : une heure tapée à la main est toujours la
   * bonne, c'est l'utilisatrice qui était là.
   *
   * ⚠️ **Les horaires doivent avoir été RÉELLEMENT saisis**
   * (`horairesRenseignes`, §5.1 bis). Sans cette garde on proposerait la grille
   * PAR DÉFAUT — cinq jours de 8h30 à 17h00, soit 42h30 — à un enfant dont le
   * contrat est à 35 h : exactement le défaut que §5.1 bis a corrigé sur le
   * résumé de la fiche, mais cette fois écrit dans les données.
   *
   * ⚠️ La semaine du cycle est celle qui tombe sur CETTE semaine du calendrier
   * (`cycleIndexFor`), et non celle que la fiche a sous les yeux — même piège
   * que `creneauPrevu` (§5.2 quindecies).
   */
  prefillSemaine(en, monthKey, i) {
    const out = { jours: [], heures: 0, prevues: 0 };
    if (!en || !this.horairesRenseignes(en)) return out;
    const wk = this.getWeeks(en.id, monthKey)[i];
    if (!wk) return out;
    const grille = this.cycleOn(en)
      ? this.cycleWeeks(en)[this.cycleIndexFor(en, monthKey, i)]
      : this.horairesJours(en);
    const lundi = this.weekMonday(monthKey, i);
    (grille || []).forEach((d, j) => {
      const h = this.hDuree(d);
      if (!(h > 0)) return;
      out.prevues += h;
      if ((+wk.days[j] || 0) > 0) return;
      if (this.isNatureSansTravail(this.dayNatureCode(wk, j))) return;
      const jour = new Date(lundi.getFullYear(), lundi.getMonth(), lundi.getDate() + j);
      const iso = jour.getFullYear()
        + '-' + String(jour.getMonth() + 1).padStart(2, '0')
        + '-' + String(jour.getDate()).padStart(2, '0');
      if (!this.contratCourt(en, iso)) return;
      out.jours.push({ i: j, h });
      out.heures += h;
    });
    return out;
  },

  /**
   * Pose les heures prévues sur les jours encore vides de la semaine affichée.
   * Un seul `setState`, comme toutes les mutations de ce fichier.
   */
  remplirSemaineHoraires() {
    const id = this.state.selChild, mk = this.state.selMonth, w = this.curWeek();
    const en = this.state.enfants.find((e) => e.id === id);
    const p = this.prefillSemaine(en, mk, w);
    if (!p.jours.length) return;
    this.memoriserPourAnnuler(
      p.jours.length + ' jour' + (p.jours.length > 1 ? 's' : '') + ' pré-rempli'
      + (p.jours.length > 1 ? 's' : ''), ['saisie'], 'saisie');
    const s = this.clone();
    this.materialize(s, id, mk);
    p.jours.forEach((j) => { s[id][mk][w].days[j.i] = j.h; });
    // Le tampon de saisie numérique (§5.4) retient le texte des champs en cours
    // d'édition et prime sur l'état à l'affichage : sans ce nettoyage, un champ
    // tout juste quitté continuerait de montrer son ancienne frappe par-dessus
    // l'heure qu'on vient de poser.
    this._numEdit = {};
    this.setState({ saisie: s });
  },

  setOptionJour(key, val) { this.setState({ optionsJours: { ...(this.state.optionsJours||{}), [key]: val } }); },

  pickWeek(monthKey, idx) { this.setState({ selMonth: monthKey, selWeek: idx, pickerOpen: false }); },

  setPaid(childId, monthKey, val) { const v = val === '' ? 0 : (parseFloat(val)||0); const paye = JSON.parse(JSON.stringify(this.state.paye||{})); if (!paye[childId]) paye[childId] = {}; paye[childId][monthKey] = v; this.setState({ paye }); },

  setReglage(key, val) { this.setState({ reglages: { ...this.state.reglages, [key]: (val===''?0:parseFloat(val))||0 } }); },
};
