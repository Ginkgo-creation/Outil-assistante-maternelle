/**
 * Cahier de vie imprimable, à donner aux parents ou à enregistrer en PDF.
 *
 * Même principe que le récapitulatif Pajemploi (logic/exports.js) : on écrit un
 * document HTML complet dans une nouvelle fenêtre, que l'utilisatrice imprime
 * ou enregistre en PDF depuis son navigateur. Pas de génération de PDF côté
 * application : le navigateur le fait mieux, et sans dépendance.
 *
 * Deux points d'implémentation à connaître :
 *
 *  1. La fenêtre est ouverte AVANT le travail asynchrone. `window.open` n'est
 *     autorisé que pendant le geste de l'utilisatrice ; après un `await`, ce
 *     geste est consommé et le navigateur bloquerait la fenêtre.
 *
 *  2. Les images sont passées par des URL d'objet, pas en base64. Un cahier de
 *     trente activités ferait plusieurs dizaines de Mo une fois encodé en
 *     base64 dans le document — de quoi faire tomber le navigateur d'un
 *     téléphone. La fenêtre ouverte par `window.open('')` hérite de l'origine
 *     de l'application, elle peut donc afficher les blobs créés ici.
 */

import { MONTHS_FULL } from '../lib/format.js';
import { categorieInfo } from '../data/activites.js';
import { lirePhoto } from '../lib/photostore.js';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// « 2026-06-12 » -> « 12 juin 2026 »
function dateLongue(iso) {
  const m = String(iso).match(/(\d{4})-(\d{2})-(\d{2})/);
  return m ? (+m[3]) + ' ' + MONTHS_FULL[(+m[2]) - 1].toLowerCase() + ' ' + m[1] : String(iso);
}

export default {
  async imprimerCahier() {
    const en = this.getEn(this.state.selChild);
    // On imprime EXACTEMENT la période affichée à l'écran : ce que
    // l'utilisatrice voit dans la liste est ce qu'elle obtient sur le papier.
    const liste = this.actListFiltree(this.state.selChild);
    if (!en || !en.id || !liste.length) {
      window.alert(this.state.actPeriode === 'tout'
        ? "Aucune activité à imprimer pour cet enfant. Ajoutez d'abord une activité."
        : 'Aucune activité en ' + this.libellePeriodeAct() + " pour cet enfant. Choisissez une autre période.");
      return;
    }

    const w = window.open('', '_blank');
    if (!w) {
      window.alert("Veuillez autoriser l'ouverture des fenêtres pour imprimer le cahier de vie.");
      return;
    }
    w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8">'
      + '<title>Cahier de vie</title></head><body style="font:15px/1.5 -apple-system,Segoe UI,Roboto,sans-serif;'
      + 'color:#6B6580;padding:40px;text-align:center">Préparation du cahier de vie…</body></html>');

    try {
      await this._ecrireCahier(w, en, liste);
    } catch (e) {
      w.document.open();
      w.document.write('<!doctype html><meta charset="utf-8"><body style="font-family:sans-serif;padding:32px">'
        + "<p>La préparation du cahier a échoué.</p><p style=\"color:#6B6580\">" + esc(e.message) + '</p></body>');
      w.document.close();
    }
  },

  async _ecrireCahier(w, en, liste) {
    // Du plus ancien au plus récent : un cahier de vie se lit dans l'ordre.
    const activites = [...liste].sort((a, b) => String(a.date).localeCompare(String(b.date)));

    // Les images sont lues une seule fois, en amont, pour ne pas laisser la
    // fenêtre à moitié écrite pendant les accès à IndexedDB.
    const urls = {};
    for (const a of activites) {
      for (const id of (a.photos || [])) {
        if (urls[id]) continue;
        try {
          const p = await lirePhoto(id);
          if (p && p.blob) urls[id] = URL.createObjectURL(p.blob);
        } catch (e) { /* photo illisible : la page se passe d'elle */ }
      }
    }

    // Portrait de l'enfant dans l'en-tete du document, s'il en a un.
    let urlPortrait = null;
    const idPortrait = this.portraitDe(en);
    if (idPortrait) {
      try {
        const p = await lirePhoto(idPortrait);
        if (p && p.blob) urlPortrait = URL.createObjectURL(p.blob);
      } catch (e) { /* sans portrait, l'en-tete reste tel quel */ }
    }

    const nbPhotos = Object.keys(urls).length;
    const prenom = (en.prenom || '').trim() || 'Enfant';
    const nomComplet = (en.prenom + ' ' + en.nom).trim() || 'Enfant';
    // Période imprimée : celle du filtre si l'utilisatrice en a choisi une,
    // sinon l'intervalle réellement couvert par les activités.
    const periode = this.state.actPeriode !== 'tout'
      ? this.libellePeriodeAct().charAt(0).toUpperCase() + this.libellePeriodeAct().slice(1)
      : (activites.length > 1
        ? 'Du ' + dateLongue(activites[0].date) + ' au ' + dateLongue(activites[activites.length - 1].date)
        : dateLongue(activites[0].date));
    const parAM = (this.state.amNom || '').trim();

    const cartes = activites.map((a) => {
      const ci = categorieInfo(a.categorie);
      const photos = (a.photos || []).filter((id) => urls[id]);
      const grille = photos.length
        ? '<div class="photos' + (photos.length === 1 ? ' seule' : '') + '">'
          + photos.map((id) => '<img src="' + urls[id] + '" alt="">').join('')
          + '</div>'
        : '';
      const texte = (a.description || '').trim();
      return '<article>'
        + '<header>'
          + '<span class="cat" style="background:' + ci.bg + ';color:' + ci.color + '">'
          + ci.emoji + ' ' + esc(ci.court) + '</span>'
          + '<span class="date">' + esc(dateLongue(a.date)) + '</span>'
        + '</header>'
        + '<h2>' + esc((a.titre || '').trim() || ci.label) + '</h2>'
        + (texte ? '<p>' + esc(texte).replace(/\n/g, '<br>') + '</p>' : '')
        + grille
        + '</article>';
    }).join('');

    const doc = '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>Cahier de vie — ' + esc(nomComplet) + '</title><style>'
      + '*{box-sizing:border-box;margin:0;padding:0}'
      + 'body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#3A3550;'
        + 'background:#fff;padding:26px 22px 60px;line-height:1.5;max-width:820px;margin:0 auto}'
      + '.entete{border-radius:16px;padding:22px 24px;color:#fff;'
        + 'background:linear-gradient(150deg,' + esc(en.colors[0]) + ',' + esc(en.colors[1]) + ')}'
      + '.entete{position:relative}'
      + '.entete .portrait{position:absolute;top:18px;right:20px;width:74px;height:74px;'
        + 'border-radius:50%;object-fit:cover;border:3px solid rgba(255,255,255,.75)}'
      + '.entete .sur{font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.9}'
      + '.entete h1{font-size:27px;line-height:1.15;margin-top:5px}'
      + '.entete .meta{font-size:13px;margin-top:8px;opacity:.94;font-weight:600}'
      + '.intro{margin:18px 0 22px;background:#F4F1FB;border-left:4px solid #9D7CDB;border-radius:8px;'
        + 'padding:12px 15px;font-size:13px;color:#5A5280}'
      + 'article{border:1px solid #ECE9F6;border-radius:14px;padding:16px 18px;margin-bottom:16px;'
        + 'break-inside:avoid;page-break-inside:avoid}'
      + 'article header{display:flex;align-items:center;gap:10px;flex-wrap:wrap}'
      + '.cat{border-radius:8px;padding:4px 10px;font-size:12px;font-weight:800}'
      + '.date{font-size:12.5px;color:#6B6580;font-weight:700}'
      + 'article h2{font-size:18px;font-weight:700;margin-top:9px}'
      + 'article p{font-size:14px;color:#4A4463;margin-top:6px;white-space:pre-line}'
      + '.photos{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-top:12px}'
      + '.photos.seule{grid-template-columns:1fr}'
      + '.photos img{width:100%;border-radius:10px;object-fit:cover;max-height:360px;display:block}'
      + '.pied{margin-top:26px;font-size:11.5px;color:#A8A3BE;text-align:center;line-height:1.6}'
      // Barre collante en haut : sans bouton « Fermer », la page s'ouvrant dans
      // une nouvelle fenêtre, il n'y a aucun moyen de revenir à l'application
      // quand le navigateur n'affiche pas sa propre barre (téléphone, mode
      // « écran d'accueil », panneau de prévisualisation).
      + '.barre{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;'
        + 'align-items:center;gap:10px;padding:12px 0 14px;background:#fff}'
      + '.barre button{border:none;border-radius:10px;padding:11px 17px;font-size:14px;'
        + 'font-weight:700;cursor:pointer;font-family:inherit}'
      + '.fermer{background:#F1EFF8;color:#5A5280}'
      + '.imprimer{background:#48806A;color:#fff;box-shadow:0 6px 16px -6px rgba(95,169,140,.7)}'
      + '.aide{margin:0 0 14px;background:#FAEEDA;border-radius:10px;padding:10px 13px;'
        + 'font-size:12.5px;color:#633806}'
      + '@page{margin:1cm}'
      + '@media print{.barre,.aide{display:none}body{padding:0;max-width:none}'
        + '*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}'
      + '</style></head><body>'
      + '<div class="barre">'
        // window.close() ne fonctionne que sur une fenêtre ouverte par script —
        // c'est notre cas. Si le navigateur le refuse malgré tout, on affiche la
        // marche à suivre plutôt que de laisser l'utilisatrice bloquée.
        + '<button class="fermer" onclick="window.close();'
          + "setTimeout(function(){document.getElementById('aide').hidden=false},600)"
          + '">&#8592; Fermer</button>'
        + '<button class="imprimer" onclick="window.print()">Imprimer / PDF</button>'
      + '</div>'
      + '<div class="aide" id="aide" hidden>Votre navigateur n\'a pas pu fermer cette page. '
        + 'Fermez cet onglet pour revenir à l\'application.</div>'
      + '<div class="entete">'
        + (urlPortrait ? '<img class="portrait" src="' + urlPortrait + '" alt="">' : '')
        + '<div class="sur">Cahier de vie</div>'
        + '<h1>' + esc(prenom) + '</h1>'
        + '<div class="meta">' + esc(periode) + ' · ' + activites.length + ' activité'
        + (activites.length > 1 ? 's' : '')
        + (nbPhotos ? ' · ' + nbPhotos + ' photo' + (nbPhotos > 1 ? 's' : '') : '')
        + '</div></div>'
      + '<div class="intro">Voici ce que nous avons fait ensemble. Ces moments sont racontés au fil des jours,'
        + ' pour que vous puissiez les partager avec ' + esc(prenom) + '.</div>'
      + cartes
      + '<div class="pied">Cahier de vie de ' + esc(nomComplet)
        + (parAM ? '<br>Tenu par ' + esc(parAM) + ', assistante maternelle' : '')
        + '<br>Document réalisé pour les parents — les photos ne sont ni publiées ni transmises à des tiers.</div>'
      + '</body></html>';

    w.document.open();
    w.document.write(doc);
    w.document.close();
  },
};
