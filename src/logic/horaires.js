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
    if (!on) { this.setEnfant(id, { horairesCycle: { ...(en.horairesCycle||{}), nb: 1 } }); this.setState({ cycleSel: 0 }); return; }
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
    this.setEnfant(id, { horairesCycle: { nb, semaines: sem } });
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

  setHoraireJour(id, idx, patch) {
    const en = this.state.enfants.find(e=>e.id===id); if(!en) return;
    if (this.cycleOn(en)) {
      const sel = this.cycleSelIdx(en);
      const sem = this.cycleWeeks(en).map((w,wi)=> wi===sel ? w.map((d,i)=> i===idx ? { ...d, ...patch } : { ...d }) : w);
      this.setEnfant(id, { horairesCycle: { nb: this.cycleNb(en), semaines: sem } });
      return;
    }
    const arr = this.horairesJours(en).map((d,i)=> i===idx ? { ...d, ...patch } : { ...d });
    this.setEnfant(id, { horairesJours: arr });
  },

  resumeHoraires(en) {
    const arr = this.joursActifs(en);
    const on = arr.map((d,i)=>({d,i})).filter(x=>x.d.on);
    if(!on.length) return 'Aucun jour d\'accueil défini';
    const totH = on.reduce((s,x)=>s+this.hDuree(x.d),0);
    return on.length + ' jour' + (on.length>1?'s':'') + ' · ' + fmtH(totH) + '/sem. prévues';
  },
};
