/**
 * Horaires d'accueil hebdomadaires et cycles pluri-hebdomadaires.
 *
 * Un enfant a soit une grille unique de 7 jours (`horairesJours`), soit un
 * cycle de 2 à 4 semaines (`horairesCycle = { nb, semaines[] }`) qui tourne en
 * boucle à partir du lundi du début de contrat (`cycleAnchor`). Si le début de
 * contrat n'est pas renseigné, le repère est le premier mois saisi.
 */

import { fmtH } from '../lib/format.js';

export default {
  timeOptions() { if(this._timeOpts) return this._timeOpts; const o=[]; for(let h=6;h<=20;h++){ for(let m=0;m<60;m+=15){ o.push(String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')); } } o.push('20:00'); this._timeOpts=o; return o; },

  horairesJours(en) {
    if (en && Array.isArray(en.horairesJours) && en.horairesJours.length === 7) return en.horairesJours;
    const def = [];
    for (let i=0;i<7;i++) def.push({ on: i<5, debut:'08:30', fin:'17:00' });
    return def;
  },

  hMinutes(t){ const m=String(t||'').match(/(\d{1,2}):(\d{2})/); return m ? (+m[1]*60 + +m[2]) : 0; },

  hDuree(d){ if(!d.on) return 0; const v=(this.hMinutes(d.fin)-this.hMinutes(d.debut))/60; return v>0?v:0; },

  // ---- cycle d'horaires sur plusieurs semaines (rétrocompatible) ----
  cycleOn(en) { const c = en && en.horairesCycle; return !!(c && +c.nb > 1); },

  cycleNb(en) { const c = en && en.horairesCycle; return this.cycleOn(en) ? Math.min(4, Math.max(2, +c.nb)) : 1; },

  cycleWeeks(en) {
    const nb = this.cycleNb(en);
    const base = this.horairesJours(en);
    const src = (en && en.horairesCycle && Array.isArray(en.horairesCycle.semaines)) ? en.horairesCycle.semaines : [];
    const out = [];
    for (let i=0;i<nb;i++) {
      const w = src[i];
      out.push((Array.isArray(w) && w.length === 7) ? w.map(d=>({ on:!!d.on, debut:d.debut||'08:30', fin:d.fin||'17:00' })) : base.map(d=>({ ...d })));
    }
    return out;
  },

  cycleSelIdx(en) { return Math.min(Math.max(0, +this.state.cycleSel || 0), this.cycleNb(en)-1); },

  // grille affichée / éditée dans la fiche
  joursActifs(en) { return this.cycleOn(en) ? this.cycleWeeks(en)[this.cycleSelIdx(en)] : this.horairesJours(en); },

  setCycleActif(id, on) {
    const en = this.state.enfants.find(e=>e.id===id); if(!en) return;
    if (!on) {
      // Retour à une grille unique : la référence redevient `horairesJours`.
      const sync = this.horairesRenseignes(en) ? this.contratDepuisHoraires(en, [this.horairesJours(en)]) : null;
      this.setEnfant(id, { horairesCycle: { ...(en.horairesCycle||{}), nb: 1 }, ...sync });
      this.setState({ cycleSel: 0 });
      return;
    }
    const nb = (en.horairesCycle && +en.horairesCycle.nb > 1) ? +en.horairesCycle.nb : 2;
    this.setCycleNb(id, nb);
  },

  setCycleNb(id, nb) {
    const en = this.state.enfants.find(e=>e.id===id); if(!en) return;
    nb = Math.min(4, Math.max(2, +nb || 2));
    const src = (en.horairesCycle && Array.isArray(en.horairesCycle.semaines)) ? en.horairesCycle.semaines : [];
    const base = this.horairesJours(en);
    const sem = [];
    for (let i=0;i<nb;i++) {
      const w = src[i];
      sem.push((Array.isArray(w) && w.length === 7) ? w.map(d=>({ on:!!d.on, debut:d.debut||'08:30', fin:d.fin||'17:00' })) : base.map(d=>({ ...d })));
    }
    // On ne répercute sur le contrat que si les horaires étaient DÉJÀ saisis :
    // sinon les semaines du cycle viennent d'être recopiées depuis la grille par
    // défaut, et on écrirait un total inventé par-dessus le vrai contrat.
    const sync = this.horairesRenseignes(en) ? this.contratDepuisHoraires(en, sem) : null;
    this.setEnfant(id, { horairesCycle: { nb, semaines: sem }, ...sync });
    this.setState({ cycleSel: Math.min(this.state.cycleSel||0, nb-1) });
  },

  heuresSemGrille(w) { return (w||[]).reduce((s,d)=>s+this.hDuree(d), 0); },

  // heures hebdo de référence : moyenne du cycle si cycle actif
  heuresSemRef(en) {
    if (!this.cycleOn(en)) return +en.heuresSem || 0;
    const ws = this.cycleWeeks(en);
    const moy = ws.reduce((s,w)=>s+this.heuresSemGrille(w), 0) / ws.length;
    return moy > 0 ? moy : (+en.heuresSem || 0);
  },

  cycleAnchor(en) {
    const dc = this.parseDateFR(en && en.debutContrat);
    if (dc) return { d: this.mondayOf(dc), auto: false };
    const c = (this.state.saisie || {})[en && en.id];
    const keys = c ? Object.keys(c).sort() : [];
    const key = keys[0] || this.state.selMonth;
    return { d: this.firstMondayOfMonth(key), auto: true };
  },

  cycleIndexFor(en, monthKey, i) {
    if (!this.cycleOn(en)) return 0;
    const nb = this.cycleNb(en);
    const a = this.cycleAnchor(en);
    const diff = Math.round((this.weekMonday(monthKey, i) - a.d) / (7*86400000));
    return ((diff % nb) + nb) % nb;
  },

  // heures prévues pour une semaine réelle donnée
  heuresPrevuesSemaine(en, monthKey, i) {
    if (!this.cycleOn(en)) return +en.heuresSem || 0;
    const w = this.cycleWeeks(en)[this.cycleIndexFor(en, monthKey, i)];
    const h = this.heuresSemGrille(w);
    return h > 0 ? h : (+en.heuresSem || 0);
  },

  // Les horaires ont-ils été réellement saisis, ou affiche-t-on la grille par
  // défaut de `horairesJours()` ? La distinction compte : sans cette vérification
  // l'écran annonçait « 5 jours · 42h30/sem. » à un enfant dont le contrat est à
  // 35 h, en présentant un défaut codé en dur comme une donnée.
  horairesRenseignes(en) {
    if (!en) return false;
    if (this.cycleOn(en)) {
      const sem = en.horairesCycle && en.horairesCycle.semaines;
      return Array.isArray(sem) && sem.length > 0;
    }
    return Array.isArray(en.horairesJours) && en.horairesJours.length === 7;
  },

  // Heures et jours hebdomadaires déduits des horaires : moyenne sur les
  // semaines du cycle s'il y en a un, sinon la grille unique. Renvoie null si
  // les horaires ne sont pas renseignés ou ne totalisent aucune heure — on ne
  // remplace jamais un contrat par des zéros.
  contratDepuisHoraires(en, semainesOverride) {
    if (!en) return null;
    const semaines = semainesOverride
      || (this.cycleOn(en) ? this.cycleWeeks(en) : [this.horairesJours(en)]);
    if (!semaines.length) return null;
    const arrondi = (n) => Math.round(n * 100) / 100;
    const heures = semaines.reduce((s, w) => s + this.heuresSemGrille(w), 0) / semaines.length;
    const jours = semaines.reduce((s, w) => s + (w || []).filter(d => d && d.on).length, 0) / semaines.length;
    if (!(heures > 0)) return null;
    return { heuresSem: arrondi(heures), joursSem: arrondi(jours) };
  },

  // Modifie un jour d'accueil, et répercute dans le même geste les heures et
  // jours par semaine du contrat (section « Type d'année »), qui commandent la
  // mensualisation. Un seul setEnfant : deux appels consécutifs liraient un
  // `this.state` pas encore rafraîchi et la première modification serait perdue.
  setHoraireJour(id, idx, patch) {
    const en = this.state.enfants.find(e=>e.id===id); if(!en) return;
    if (this.cycleOn(en)) {
      const sel = this.cycleSelIdx(en);
      const sem = this.cycleWeeks(en).map((w,wi)=> wi===sel ? w.map((d,i)=> i===idx ? { ...d, ...patch } : { ...d }) : w);
      this.setEnfant(id, { horairesCycle: { nb: this.cycleNb(en), semaines: sem }, ...this.contratDepuisHoraires(en, sem) });
      return;
    }
    const arr = this.horairesJours(en).map((d,i)=> i===idx ? { ...d, ...patch } : { ...d });
    this.setEnfant(id, { horairesJours: arr, ...this.contratDepuisHoraires(en, [arr]) });
  },

  // Reprise manuelle depuis le bouton de la fiche, quand l'utilisatrice a saisi
  // une valeur différente des horaires et veut revenir à celle du planning.
  reprendreHoraires(id) {
    const en = this.state.enfants.find(e=>e.id===id); if(!en) return;
    const c = this.contratDepuisHoraires(en);
    if (c) this.setEnfant(id, c);
  },

  resumeHoraires(en) {
    if (!this.horairesRenseignes(en)) {
      const h = +(en && en.heuresSem) || 0;
      return h > 0
        ? 'Horaires non renseignés — le salaire se base sur les ' + fmtH(h) + '/sem. du contrat'
        : 'Horaires non renseignés';
    }
    const arr = this.joursActifs(en);
    const on = arr.map((d,i)=>({d,i})).filter(x=>x.d.on);
    if(!on.length) return 'Aucun jour d\'accueil défini';
    const totH = on.reduce((s,x)=>s+this.hDuree(x.d),0);
    return on.length + ' jour' + (on.length>1?'s':'') + ' · ' + fmtH(totH) + '/sem. prévues';
  },
};
