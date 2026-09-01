/**
 * Autorisation photo : texte signé, signatures des parents, exemplaire papier.
 *
 * Voir data/consentement.js pour la portée juridique. En résumé : la signature
 * à l'écran est un complément, le papier reste obligatoire — et l'interface le
 * dit clairement.
 *
 * Forme des données, sur l'enfant :
 *   enfant.consentement = {
 *     version,                 // version du texte au moment de la signature
 *     texte,                   // le texte EXACTEMENT tel que signé, figé
 *     signatures: [ { nom, date, photoId } ],   // 0, 1 ou 2
 *     papier: { signe: bool, date },
 *   }
 *
 * Le texte est recopié dans les données de l'enfant à la première signature :
 * si le modèle des Réglages change ensuite, ce qui a été signé reste vérifiable.
 */

import { VERSION_TEXTE, TEXTE_CONSENTEMENT_DEFAUT, remplirTexte, MENTION_PAPIER } from '../data/consentement.js';
import { supprimerPhoto, lirePhoto } from '../lib/photostore.js';

const auj = () => new Date().toISOString();

export default {
  /** Le modèle de texte en vigueur (modifiable dans les Réglages). */
  modeleConsentement() {
    const t = (this.state.consentementTexte || '').trim();
    return t || TEXTE_CONSENTEMENT_DEFAUT;
  },

  /** Texte à afficher pour un enfant, repères remplacés. */
  texteConsentement(en) {
    const c = this.consentementDe(en);
    const brut = c.texte || this.modeleConsentement();
    return remplirTexte(brut, {
      parents: c.parents,
      enfant: ((en && en.prenom) || '') + ' ' + ((en && en.nom) || ''),
      naissance: (en && en.dateNaissance) || '',
      am: this.state.amNom || '',
    });
  },

  consentementDe(en) {
    const c = (en && en.consentement) || {};
    return {
      version: c.version || VERSION_TEXTE,
      texte: c.texte || '',
      // Noms des titulaires de l'autorité parentale, saisis dans la fiche :
      // ils alimentent le « Je soussigné(e) » du texte et pré-remplissent la
      // feuille de signature.
      parents: this._deuxEmplacements(c.parents).map((n) => (typeof n === 'string' ? n : '')),
      signatures: this._deuxEmplacements(c.signatures),
      papier: c.papier || { signe: false, date: null },
    };
  },

  /** Saisie du nom d'un titulaire de l'autorité parentale (emplacement 0 ou 1). */
  setParentConsentement(idEnfant, index, nom) {
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant); if (!en) return;
    const c = JSON.parse(JSON.stringify(this.consentementDe(en)));
    c.parents = this._deuxEmplacements(c.parents).map((n) => (typeof n === 'string' ? n : ''));
    c.parents[index] = nom;
    this.setEnfant(idEnfant, { consentement: c });
  },

  /**
   * Deux emplacements fixes, un par titulaire de l'autorité parentale.
   * On garde toujours un tableau de longueur 2, cases vides à `null` : un
   * tableau creux se sérialiserait en `null` de façon implicite, et surtout
   * l'indice DOIT rester stable — l'emplacement 1 est le parent 1.
   */
  _deuxEmplacements(signatures) {
    const s = Array.isArray(signatures) ? signatures : [];
    return [s[0] || null, s[1] || null];
  },

  /** Enregistre une signature à l'emplacement demandé (0 ou 1). */
  enregistrerConsentement(idEnfant, index, { nom, photoId }) {
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant); if (!en) return;
    const c = JSON.parse(JSON.stringify(this.consentementDe(en)));
    // Le texte est figé à la première signature : c'est lui qui fait foi.
    if (!c.texte) { c.texte = this.modeleConsentement(); c.version = VERSION_TEXTE; }
    c.signatures = this._deuxEmplacements(c.signatures);
    const ancienne = c.signatures[index];
    c.signatures[index] = { nom, date: auj(), photoId };
    this.setEnfant(idEnfant, { consentement: c });
    if (ancienne && ancienne.photoId) {
      this._oublierPhoto(ancienne.photoId);
      supprimerPhoto(ancienne.photoId).catch(() => {});
    }
  },

  retirerSignature(idEnfant, index) {
    if (!window.confirm('Retirer cette signature ? Cette action est définitive.')) return;
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant); if (!en) return;
    const c = JSON.parse(JSON.stringify(this.consentementDe(en)));
    c.signatures = this._deuxEmplacements(c.signatures);
    const sig = c.signatures[index];
    // On VIDE l'emplacement, on ne le retire pas de la liste : sinon la
    // signature du parent 2 remonterait à la place du parent 1, et se
    // retrouverait attribuée à la mauvaise personne.
    c.signatures[index] = null;
    this.setEnfant(idEnfant, { consentement: c });
    if (sig && sig.photoId) {
      this._oublierPhoto(sig.photoId);
      supprimerPhoto(sig.photoId).catch(() => {}).then(() => this.rafraichirStatsPhotos());
    }
  },

  /** Coche « exemplaire papier signé et conservé ». */
  basculerPapier(idEnfant) {
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant); if (!en) return;
    const c = JSON.parse(JSON.stringify(this.consentementDe(en)));
    const signe = !(c.papier && c.papier.signe);
    c.papier = { signe, date: signe ? auj() : null };
    if (!c.texte) { c.texte = this.modeleConsentement(); c.version = VERSION_TEXTE; }
    this.setEnfant(idEnfant, { consentement: c });
  },

  /** Identifiants d'image des signatures : à conserver au ménage et à sauvegarder. */
  signaturesReferencees() {
    const out = [];
    (this.state.enfants || []).forEach((e) => {
      ((e.consentement && e.consentement.signatures) || []).forEach((s) => { if (s && s.photoId) out.push(s.photoId); });
    });
    return out;
  },

  // ---------- version imprimable ----------
  // Même mécanique que le cahier de vie : la fenêtre est ouverte AVANT le
  // travail asynchrone, sinon le navigateur la bloque (le geste est consommé).
  async imprimerAutorisation(idEnfant) {
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant) || this.getEn(this.state.selChild);
    if (!en || !en.id) return;
    const w = window.open('', '_blank');
    if (!w) { window.alert("Veuillez autoriser l'ouverture des fenêtres pour imprimer l'autorisation."); return; }
    w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Autorisation photo</title>'
      + '</head><body style="font:15px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;color:#6E6884;padding:40px;'
      + 'text-align:center">Préparation du document…</body></html>');
    try {
      await this._ecrireAutorisation(w, en);
    } catch (e) {
      w.document.open();
      w.document.write('<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;padding:32px">'
        + '<p>La préparation du document a échoué.</p></body>');
      w.document.close();
    }
  },

  async _ecrireAutorisation(w, en) {
    const esc = (s) => String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const c = this.consentementDe(en);
    const texte = this.texteConsentement(en);
    const nomEnfant = ((en.prenom || '') + ' ' + (en.nom || '')).trim();

    // Les signatures déjà recueillies sont reproduites ; les emplacements
    // manquants restent des lignes vierges à signer à la main.
    const urls = {};
    for (const s of (c.signatures || [])) {
      if (!s || !s.photoId) continue;
      try {
        const p = await lirePhoto(s.photoId);
        if (p && p.blob) urls[s.photoId] = URL.createObjectURL(p.blob);
      } catch (e) { /* signature illisible : la ligne restera vierge */ }
    }
    const dateFr = (iso) => {
      const d = new Date(iso);
      return isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR');
    };
    const cases = [0, 1].map((i) => {
      const s = (c.signatures || [])[i];
      const img = s && urls[s.photoId]
        ? '<img src="' + urls[s.photoId] + '" alt="">'
        : '<div class="vide"></div>';
      return '<div class="sig">'
        + '<div class="sigt">Titulaire de l\'autorité parentale ' + (i + 1) + '</div>'
        + '<div class="nom">' + (s ? esc(s.nom) : 'Nom : ..........................................') + '</div>'
        + img
        + '<div class="sigd">' + (s ? 'Signé le ' + esc(dateFr(s.date)) : 'Date et signature :') + '</div>'
        + '</div>';
    }).join('');

    const doc = '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>Autorisation photo — ' + esc(nomEnfant) + '</title><style>'
      + '*{box-sizing:border-box;margin:0;padding:0}'
      + 'body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2A2540;'
        + 'background:#fff;padding:22px 22px 60px;line-height:1.55;max-width:780px;margin:0 auto}'
      + '.barre{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;'
        + 'align-items:center;gap:10px;padding:12px 0 14px;background:#fff}'
      + '.barre button{border:none;border-radius:10px;padding:11px 17px;font-size:14px;'
        + 'font-weight:700;cursor:pointer;font-family:inherit}'
      + '.fermer{background:#F1EFF8;color:#5A5280}'
      + '.imprimer{background:#5FA98C;color:#fff;box-shadow:0 6px 16px -6px rgba(95,169,140,.7)}'
      + '.aide{margin:0 0 14px;background:#FAEEDA;border-radius:10px;padding:10px 13px;font-size:12.5px;color:#633806}'
      + 'h1{font-size:19px;color:#3A3550;text-align:center;text-transform:uppercase;letter-spacing:.04em}'
      + '.enfant{text-align:center;font-size:13px;color:#8C86A8;margin-top:6px}'
      + '.texte{margin-top:20px;font-size:14px;white-space:pre-line}'
      + '.papier{margin-top:18px;background:#F6F4FB;border-left:4px solid #9D7CDB;border-radius:8px;'
        + 'padding:12px 14px;font-size:12.5px;color:#5A5280}'
      + '.sigs{display:flex;gap:16px;margin-top:26px;flex-wrap:wrap}'
      + '.sig{flex:1;min-width:240px;border:1px solid #E6E2F3;border-radius:12px;padding:12px 14px;'
        + 'break-inside:avoid;page-break-inside:avoid}'
      + '.sigt{font-size:10.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:#9892AE}'
      + '.nom{font-size:13.5px;font-weight:700;margin-top:6px}'
      + '.sig img{display:block;width:100%;max-height:120px;object-fit:contain;margin-top:8px}'
      + '.vide{height:120px;border-bottom:1px solid #C8C3D6;margin-top:8px}'
      + '.sigd{font-size:11.5px;color:#8C86A8;margin-top:6px}'
      + '.pied{margin-top:26px;font-size:11px;color:#A8A3BE;text-align:center}'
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
      + '<h1>Autorisation de photographier</h1>'
      + '<div class="enfant">' + esc(nomEnfant) + (en.dateNaissance ? ' · né(e) le ' + esc(en.dateNaissance) : '') + '</div>'
      + '<div class="texte">' + esc(texte) + '</div>'
      + '<div class="papier">' + esc(MENTION_PAPIER) + '</div>'
      + '<div class="sigs">' + cases + '</div>'
      + '<div class="pied">Document établi par ' + esc(this.state.amNom || "l'assistante maternelle")
        + ' — un exemplaire est remis aux parents, un exemplaire signé est conservé.</div>'
      + '</body></html>';

    w.document.open();
    w.document.write(doc);
    w.document.close();
  },
};
