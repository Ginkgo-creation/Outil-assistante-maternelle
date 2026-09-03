/**
 * Transmissions quotidiennes — le geste du soir.
 *
 * C'était le manque fonctionnel le plus visible : le cahier de vie raconte les
 * beaux moments, il ne remplace pas la fiche du jour que chaque parent attend.
 *
 * Forme des données :
 *
 *   state.transmissions[idEnfant]['2026-09-03'] = {
 *     siestes: [{ debut: '13:00', fin: '15:00' }],
 *     midi, gouter,          // codes de data/transmissions.js
 *     biberons,              // nombre, pour les bébés
 *     propreteMode,          // 'couches' ou 'pot'
 *     pipis, selles,         // nombres
 *     humeur,                // code
 *     temperature,           // texte libre : « 37,8 »
 *     mot,                   // mot libre du soir
 *   }
 *
 * ⚠️ **Volontairement séparé de `state.activites` et de `state.observations`.**
 * Les trois répondent à des questions différentes — comment s'est passée la
 * journée, qu'a-t-on fait de beau, où en est le développement — et se
 * consultent sur des rythmes différents. Les mélanger obligerait à filtrer
 * partout.
 *
 * ⚠️ **La date est au format `AAAA-MM-JJ`, en heure LOCALE.** `toISOString()`
 * donnerait la veille en début de nuit l'été, et une transmission saisie à
 * 23 h se rangerait au mauvais jour. Passer par `aujourdhuiISO()`.
 *
 * Rien ici ne touche à la paie : les heures de garde restent dans `saisie`.
 */

import { fmtH, JOURS_FULL, MONTHS_FULL } from '../lib/format.js';
import { APPETITS, HUMEURS, optionInfo } from '../data/transmissions.js';

export default {
  /** La date du jour en `AAAA-MM-JJ`, fuseau local. */
  aujourdhuiISO() {
    const d = new Date();
    return d.getFullYear()
      + '-' + String(d.getMonth() + 1).padStart(2, '0')
      + '-' + String(d.getDate()).padStart(2, '0');
  },

  /** Le jour affiché dans l'onglet Journée. Aujourd'hui par défaut. */
  jourTrans() { return this.state.transJour || this.aujourdhuiISO(); },

  /** Décale le jour affiché de `n` jours. */
  decalerJourTrans(n) {
    const [y, m, j] = this.jourTrans().split('-').map(Number);
    const d = new Date(y, m - 1, j + n);
    this.setState({
      transJour: d.getFullYear()
        + '-' + String(d.getMonth() + 1).padStart(2, '0')
        + '-' + String(d.getDate()).padStart(2, '0'),
    });
  },

  revenirAujourdhui() { this.setState({ transJour: this.aujourdhuiISO() }); },

  /** Une transmission vide, pour qu'aucun affichage n'ait à tester `undefined`. */
  transVide() {
    return {
      siestes: [], midi: '', gouter: '', biberons: 0,
      propreteMode: '', pipis: 0, selles: 0,
      humeur: '', temperature: '', mot: '',
    };
  },

  /** La transmission d'un enfant pour un jour, vide si rien n'a été saisi. */
  transDe(idEnfant, jour) {
    const parEnfant = (this.state.transmissions || {})[idEnfant] || {};
    return { ...this.transVide(), ...(parEnfant[jour || this.jourTrans()] || {}) };
  },

  /** La transmission courante : enfant sélectionné, jour affiché. */
  transCourante() { return this.transDe(this.state.selChild, this.jourTrans()); },

  /** Quelque chose a-t-il été saisi ? Sert à distinguer « rien » de « journée calme ». */
  transRenseignee(t) {
    if (!t) return false;
    return (t.siestes || []).length > 0
      || !!t.midi || !!t.gouter || !!t.humeur
      || (+t.biberons || 0) > 0 || (+t.pipis || 0) > 0 || (+t.selles || 0) > 0
      || !!String(t.temperature || '').trim()
      || !!String(t.mot || '').trim();
  },

  /**
   * Écrit un champ de la transmission courante.
   *
   * ⚠️ On clone l'arbre entier plutôt que de muter : `state.transmissions` est
   * imbriqué sur deux niveaux, et une mutation en place ne déclencherait pas
   * l'enregistrement (`saveToStorage` compare les références, §5.2).
   */
  setTrans(champ, valeur) {
    const id = this.state.selChild;
    if (!id) return;
    const jour = this.jourTrans();
    const tout = JSON.parse(JSON.stringify(this.state.transmissions || {}));
    tout[id] = tout[id] || {};
    tout[id][jour] = { ...this.transVide(), ...(tout[id][jour] || {}), [champ]: valeur };
    this.setState({ transmissions: tout });
  },

  /** Choisit une option, ou l'annule si elle était déjà retenue. */
  basculerTrans(champ, code) {
    this.setTrans(champ, this.transCourante()[champ] === code ? '' : code);
  },

  /** Incrémente un compteur, jamais en dessous de zéro. */
  compterTrans(champ, delta) {
    const v = Math.max(0, (+this.transCourante()[champ] || 0) + delta);
    this.setTrans(champ, v);
  },

  // ---------- siestes ----------
  ajouterSieste() {
    const s = [...(this.transCourante().siestes || [])];
    // Une sieste par défaut plutôt qu'un champ vide : dans la majorité des cas
    // il n'y a qu'à ajuster, et rien n'oblige à ouvrir deux sélecteurs.
    s.push({ debut: s.length ? '15:30' : '13:00', fin: s.length ? '16:00' : '15:00' });
    this.setTrans('siestes', s);
  },

  setSieste(index, champ, valeur) {
    const s = (this.transCourante().siestes || []).map((x, i) => (
      i === index ? { ...x, [champ]: valeur } : x));
    this.setTrans('siestes', s);
  },

  retirerSieste(index) {
    this.setTrans('siestes', (this.transCourante().siestes || []).filter((_, i) => i !== index));
  },

  /** Durée totale de sommeil, en heures décimales. */
  dureeSiestes(t) {
    return (t.siestes || []).reduce((total, s) => {
      const d = this.hDuree({ debut: s.debut, fin: s.fin, on: true });
      return total + (d > 0 ? d : 0);
    }, 0);
  },

  // ---------- feuille imprimable ----------
  /**
   * Imprime la journée AFFICHÉE, pas une autre.
   *
   * Même principe que le cahier de vie (§5.2 nonies) : le navigateur fabrique
   * le PDF, l'application n'embarque aucune bibliothèque. Pas de photo ici,
   * donc pas de travail asynchrone — la fenêtre peut être écrite d'un trait.
   */
  imprimerJournee() {
    const en = this.getEn(this.state.selChild);
    const jour = this.jourTrans();
    const t = this.transDe(this.state.selChild, jour);
    if (!en || !en.id || !this.transRenseignee(t)) {
      window.alert('Rien de noté pour cette journée. Renseignez-la avant de l’imprimer.');
      return;
    }
    const w = window.open('', '_blank');
    if (!w) {
      window.alert("Veuillez autoriser l'ouverture des fenêtres pour imprimer la journée.");
      return;
    }
    w.document.open();
    w.document.write(this._pageJournee(en, jour, t));
    w.document.close();
  },

  /**
   * La page imprimée d'une journée.
   *
   * ⚠️ Tout texte saisi passe par `esc()` : le mot du soir et la température
   * sont libres, et cette page est ouverte dans une fenêtre de l'application.
   */
  _pageJournee(en, jour, t) {
    const esc = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const [y, m, j] = String(jour).split('-').map(Number);
    const d = new Date(y, m - 1, j);
    const jourLong = JOURS_FULL[(d.getDay() + 6) % 7].toLowerCase()
      + ' ' + j + ' ' + MONTHS_FULL[m - 1].toLowerCase() + ' ' + y;
    const prenom = (en.prenom || '').trim() || 'Enfant';
    const parAM = (this.state.amNom || '').trim();

    const info = (liste, code) => optionInfo(liste, code);
    const lignes = [];
    const sommeil = this.dureeSiestes(t);
    if ((t.siestes || []).length) {
      lignes.push({
        titre: 'Sommeil',
        valeur: (t.siestes || [])
          .map((s) => (s.debut || '?') + ' → ' + (s.fin || '?'))
          .join(', '),
        appoint: sommeil > 0 ? fmtH(sommeil) + ' au total' : '',
      });
    }
    const midi = info(APPETITS, t.midi);
    if (midi && t.midi !== 'napas') lignes.push({ titre: 'Repas du midi', valeur: midi.label, emoji: midi.emoji });
    const gouter = info(APPETITS, t.gouter);
    if (gouter && t.gouter !== 'napas') lignes.push({ titre: 'Goûter', valeur: gouter.label, emoji: gouter.emoji });
    if ((+t.biberons || 0) > 0) {
      lignes.push({ titre: 'Biberons', valeur: t.biberons + ' biberon' + (t.biberons > 1 ? 's' : '') });
    }
    const pipis = +t.pipis || 0;
    const selles = +t.selles || 0;
    if (pipis || selles || t.propreteMode) {
      const bouts = [];
      if (pipis) bouts.push(pipis + ' pipi' + (pipis > 1 ? 's' : ''));
      if (selles) bouts.push(selles + ' selle' + (selles > 1 ? 's' : ''));
      lignes.push({
        titre: t.propreteMode === 'pot' ? 'Au pot' : 'Change',
        valeur: bouts.length ? bouts.join(' · ') : 'Rien à signaler',
      });
    }
    const humeur = info(HUMEURS, t.humeur);
    if (humeur) lignes.push({ titre: 'Humeur', valeur: humeur.label, emoji: humeur.emoji });
    if (String(t.temperature || '').trim()) {
      lignes.push({ titre: 'Température', valeur: String(t.temperature).trim() + ' °C' });
    }

    const table = lignes.map((l) => '<tr>'
      + '<td class="k">' + esc(l.titre) + '</td>'
      + '<td class="v">' + (l.emoji ? esc(l.emoji) + ' ' : '') + esc(l.valeur)
      + (l.appoint ? '<span class="app"> · ' + esc(l.appoint) + '</span>' : '')
      + '</td></tr>').join('');

    const mot = String(t.mot || '').trim();

    return '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>Journée de ' + esc(prenom) + ' — ' + esc(jourLong) + '</title><style>'
      + '*{box-sizing:border-box;margin:0;padding:0}'
      + 'body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#3A3550;'
        + 'background:#fff;padding:24px 22px 60px;line-height:1.55;max-width:640px;margin:0 auto}'
      + '.barre{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;'
        + 'align-items:center;gap:10px;padding:10px 0 14px;background:#fff}'
      + '.barre button{border:none;border-radius:10px;padding:11px 17px;font-size:14px;'
        + 'font-weight:700;cursor:pointer;font-family:inherit}'
      + '.fermer{background:#F1EFF8;color:#5A5280}'
      + '.imprimer{background:#5FA98C;color:#fff;box-shadow:0 6px 16px -6px rgba(95,169,140,.7)}'
      + '.aide{margin:0 0 14px;background:#FAEEDA;border-radius:10px;padding:10px 13px;'
        + 'font-size:12.5px;color:#633806}'
      + '.entete{border-radius:16px;padding:20px 22px;color:#fff;'
        + 'background:linear-gradient(150deg,' + esc(en.colors[0]) + ',' + esc(en.colors[1]) + ')}'
      + '.entete .sur{font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.9}'
      + '.entete h1{font-size:25px;line-height:1.15;margin-top:4px}'
      + '.entete .meta{font-size:13px;margin-top:6px;opacity:.94;font-weight:600}'
      + 'table{width:100%;border-collapse:collapse;margin-top:18px}'
      + 'td{padding:11px 2px;border-bottom:1px solid #EDEAF6;vertical-align:top}'
      + 'td.k{width:42%;color:#8C86A8;font-size:13px;font-weight:700}'
      + 'td.v{font-size:14.5px;font-weight:700}'
      + '.app{color:#8C86A8;font-weight:600;font-size:13px}'
      + '.mot{margin-top:20px;background:#F4F1FB;border-left:4px solid #9D7CDB;border-radius:8px;'
        + 'padding:13px 15px;font-size:14px;color:#4A4463;white-space:pre-line}'
      + '.mot .t{font-size:11px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;'
        + 'color:#7C77A0;margin-bottom:5px}'
      + '.pied{margin-top:26px;font-size:11.5px;color:#A8A3BE;text-align:center;line-height:1.6}'
      + '@page{margin:1.2cm}'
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
      + '<div class="entete">'
        + '<div class="sur">Journée de</div>'
        + '<h1>' + esc(prenom) + '</h1>'
        + '<div class="meta">' + esc(jourLong) + '</div>'
      + '</div>'
      + (table ? '<table>' + table + '</table>' : '')
      + (mot ? '<div class="mot"><div class="t">Le mot du soir</div>' + esc(mot) + '</div>' : '')
      + '<div class="pied">'
        + (parAM ? esc(parAM) + ', assistante maternelle<br>' : '')
        + 'Transmissions du jour — document remis aux parents.</div>'
      + '</body></html>';
  },

  /** Les jours renseignés pour un enfant, du plus récent au plus ancien. */
  joursRenseignes(idEnfant) {
    const parEnfant = (this.state.transmissions || {})[idEnfant] || {};
    return Object.keys(parEnfant)
      .filter((j) => this.transRenseignee(parEnfant[j]))
      .sort((a, b) => b.localeCompare(a));
  },
};
