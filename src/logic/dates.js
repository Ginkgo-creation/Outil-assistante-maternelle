/**
 * Dates, mois, semaines et âges.
 *
 * Conventions du projet :
 *  - une « clé de mois » est la chaîne `'2026-06'` (AAAA-MM) ;
 *  - une semaine commence le lundi (`(getDay()+6)%7 === 0`) ;
 *  - les dates saisies par l'utilisatrice sont au format français JJ/MM/AAAA.
 */

import { MONTHS_FULL, MONTHS_SHORT } from '../lib/format.js';

export default {
  monthFull(key) { const [y,m] = key.split('-').map(Number); return MONTHS_FULL[m-1] + ' ' + y; },

  shiftMonth(key, delta) { const [y,m] = key.split('-').map(Number); const d = new Date(y, m-1+delta, 1); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0'); },

  genWeeks(key) {
    const [y,m] = key.split('-').map(Number);
    const weeks = []; const d = new Date(y, m-1, 1);
    while (((d.getDay()+6)%7) !== 0) d.setDate(d.getDate()+1);
    while (d.getMonth() === m-1) {
      weeks.push({ label:'Sem. du ' + d.getDate() + ' ' + MONTHS_SHORT[m-1], days:[0,0,0,0,0,0,0], midi:0, gouter:0, km:0 });
      d.setDate(d.getDate()+7);
    }
    return weeks.length ? weeks : [{ label:'Semaine 1', days:[0,0,0,0,0,0,0], midi:0, gouter:0, km:0 }];
  },

  getWeeks(childId, monthKey) { const c = this.state.saisie[childId]; return (c && c[monthKey]) ? c[monthKey] : this.genWeeks(monthKey); },

  monthHasData(childId, monthKey) { const c = this.state.saisie[childId]; return !!(c && c[monthKey]); },

  ageFromDOB(dob) {
    if (!dob) return '';
    const m = String(dob).match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
    if (!m) return '';
    const d = new Date(+m[3], +m[2]-1, +m[1]);
    if (isNaN(d.getTime())) return '';
    const now = new Date();
    let months = (now.getFullYear()-d.getFullYear())*12 + (now.getMonth()-d.getMonth());
    if (now.getDate() < d.getDate()) months--;
    if (months < 0) return '';
    const y = Math.floor(months/12), mo = months%12;
    if (y === 0) return mo + ' mois';
    if (mo === 0) return y + (y>1 ? ' ans' : ' an');
    return y + (y>1 ? ' ans ' : ' an ') + mo + ' mois';
  },

  parseDOB(dob) {
    if (!dob) return null;
    const m = String(dob).match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/);
    if (!m) return null;
    const d = new Date(+m[3], +m[2]-1, +m[1]);
    return isNaN(d.getTime()) ? null : d;
  },

  chronoMonths(dob) {
    const d = this.parseDOB(dob); if (!d) return null;
    const now = new Date();
    let months = (now.getFullYear()-d.getFullYear())*12 + (now.getMonth()-d.getMonth());
    if (now.getDate() < d.getDate()) months--;
    return Math.max(0, months);
  },

  correctedMonths(en) {
    let m = this.chronoMonths(en.dateNaissance); if (m == null) return null;
    if (en.premature && (+en.semainesAmenorrhee) > 0) {
      const corrW = Math.max(0, 40 - (+en.semainesAmenorrhee || 0));
      m = Math.max(0, Math.round(m - corrW/4.345));
    }
    return m;
  },

  ageLabelMonths(m) {
    if (m == null) return '—';
    const y = Math.floor(m/12), mo = m%12;
    if (y === 0) return mo + ' mois';
    if (mo === 0) return y + (y>1 ? ' ans' : ' an');
    return y + (y>1 ? ' ans ' : ' an ') + mo + ' mois';
  },

  rangeFromMonths(m) {
    if (m == null) return null;
    const b = [[0,3],[3,6],[6,9],[9,12],[12,18],[18,24],[24,30],[30,36]];
    for (const [a,c] of b) { if (m < c) return a+'-'+c; }
    return '30-36';
  },

  // ---- rotation du cycle sur le calendrier réel ----
  parseDateFR(s) { const m = String(s||'').match(/(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})/); if(!m) return null; const d = new Date(+m[3], +m[2]-1, +m[1]); return isNaN(d.getTime()) ? null : d; },

  mondayOf(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay()+6)%7)); return x; },

  firstMondayOfMonth(key) { const [y,m] = String(key).split('-').map(Number); const d = new Date(y, m-1, 1); while (((d.getDay()+6)%7) !== 0) d.setDate(d.getDate()+1); return d; },

  weekMonday(monthKey, i) { const d = this.firstMondayOfMonth(monthKey); d.setDate(d.getDate() + 7*i); return d; },

  fmtObsDate(iso) {
    const m = String(iso).match(/(\d{4})-(\d{2})-(\d{2})/); if (!m) return iso;
    return (+m[3]) + ' ' + MONTHS_SHORT[(+m[2])-1] + ' ' + m[1];
  },
};
