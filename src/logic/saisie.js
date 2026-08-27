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
 */

export default {
  // ---- mutations ----
  clone() { return JSON.parse(JSON.stringify(this.state.saisie)); },

  curWeek() { const ws=this.getWeeks(this.state.selChild, this.state.selMonth); return Math.max(0, Math.min(this.state.selWeek, ws.length-1)); },

  materialize(s, id, mk) { if (!s[id]) s[id] = {}; if (!s[id][mk]) s[id][mk] = this.genWeeks(mk); return s; },

  setDay(i, val) { const s=this.clone(); const id=this.state.selChild, mk=this.state.selMonth; this.materialize(s,id,mk); const w=this.curWeek(); if (this.isNatureSansTravail(this.dayNatureCode(s[id][mk][w], i))) return; s[id][mk][w].days[i] = (val===''?0:parseFloat(val))||0; this.setState({ saisie: s }); },

  setExtra(key, val) { const s=this.clone(); const id=this.state.selChild, mk=this.state.selMonth; this.materialize(s,id,mk); const w=this.curWeek(); s[id][mk][w][key] = (val===''?0:parseFloat(val))||0; this.setState({ saisie: s }); },

  // Natures « globales » (accueil fermé pour tout le monde ce jour-là)
  isNatureGlobale(code) { return code === 'congeAM' || code === 'ferieC'; },

  // Natures qui forcent les heures à 0 et verrouillent le champ
  isNatureSansTravail(code) { return code === 'congeAM' || code === 'ferieC' || code === 'absE'; },

  setDayNature(i, code) {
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

  setOptionJour(key, val) { this.setState({ optionsJours: { ...(this.state.optionsJours||{}), [key]: val } }); },

  pickWeek(monthKey, idx) { this.setState({ selMonth: monthKey, selWeek: idx, pickerOpen: false }); },

  setPaid(childId, monthKey, val) { const v = val === '' ? 0 : (parseFloat(val)||0); const paye = JSON.parse(JSON.stringify(this.state.paye||{})); if (!paye[childId]) paye[childId] = {}; paye[childId][monthKey] = v; this.setState({ paye }); },

  setReglage(key, val) { this.setState({ reglages: { ...this.state.reglages, [key]: (val===''?0:parseFloat(val))||0 } }); },
};
