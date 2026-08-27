/**
 * Suivi du développement de l'enfant (observations).
 *
 * Une observation = une photo à une date donnée : tranche d'âge de repères,
 * statut par repère (acquis / en cours / non observé), commentaires, synthèse.
 * Les repères eux-mêmes sont dans data/reperes.js.
 *
 * L'âge utilisé est l'âge CORRIGÉ pour les enfants prématurés
 * (voir `correctedMonths` dans logic/dates.js).
 */

export default {
  obsList(childId) { const o = this.state.observations[childId]; return Array.isArray(o) ? o : []; },

  newObservation() {
    const en = this.getEn(this.state.selChild); if (!en) return;
    const m = this.correctedMonths(en);
    const range = this.rangeFromMonths(m) || '0-3';
    const now = new Date();
    const iso = now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
    const id = 'obs' + Date.now();
    const obs = { id, date: iso, range, ageMonths: m, statuses:{}, comments:{}, synthese:'' };
    const all = JSON.parse(JSON.stringify(this.state.observations||{}));
    if (!all[en.id]) all[en.id] = [];
    all[en.id].unshift(obs);
    this.setState({ observations: all, selObs: id, obsOpen: { autonomie:true, dev:true, langage:true } });
  },

  curObs() { const list = this.obsList(this.state.selChild); return list.find(o => o.id === this.state.selObs) || null; },

  mutateObs(fn) {
    const all = JSON.parse(JSON.stringify(this.state.observations||{}));
    const list = all[this.state.selChild] || [];
    const o = list.find(x => x.id === this.state.selObs); if (!o) return;
    fn(o); this.setState({ observations: all });
  },

  setObsStatus(key, status) { this.mutateObs(o => { o.statuses[key] = (o.statuses[key] === status ? '' : status); }); },

  setObsComment(key, text) { this.mutateObs(o => { o.comments[key] = text; }); },

  setObsSynthese(text) { this.mutateObs(o => { o.synthese = text; }); },

  deleteObs(id) {
    if (!window.confirm('Supprimer cette observation ? Cette action est définitive.')) return;
    const all = JSON.parse(JSON.stringify(this.state.observations||{}));
    all[this.state.selChild] = (all[this.state.selChild]||[]).filter(o => o.id !== id);
    this.setState({ observations: all, selObs: null });
  },
};
