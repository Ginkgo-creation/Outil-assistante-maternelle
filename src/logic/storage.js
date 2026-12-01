/**
 * Persistance des données : localStorage + sauvegarde / restauration fichier.
 *
 * ⚠️ POINT SENSIBLE. Toutes les données de l'utilisatrice vivent dans la clé
 * localStorage « am_outil_v3 » de son navigateur — il n'y a aucun serveur.
 * Conséquences à garder en tête :
 *  - `loadFromStorage()` contient les MIGRATIONS des anciens formats. Ne jamais
 *    supprimer une étape de migration : des utilisatrices ont encore des données
 *    au format correspondant.
 *  - Ne jamais renommer la clé sans écrire la migration correspondante.
 *  - `saveToStorage()` est appelé à chaque mise à jour (voir App.jsx).
 */

import { seedEnfants } from '../data/seed.js';
import { makeZip, readZip } from '../lib/zip.js';
import { VERSION_DONNEES } from './veille.js';
import { listerPhotos, enregistrerPhoto, viderPhotos } from '../lib/photostore.js';

export default {
  loadFromStorage() {
    const seedSaisie = this.state.saisie;
    const seedPaye = this.state.paye;
    try {
      const s = localStorage.getItem('am_outil_v3');
      if (s) {
        const data = JSON.parse(s);
        // Utilisateur revenant d'une version antérieure (sans onboarding) : ne pas réafficher l'accueil
        if (data.onboarded === undefined) data.onboarded = true;
        if (data.isDemo === undefined) data.isDemo = false;
        // migrate old array-shaped saisie -> month-keyed
        if (data.saisie) {
          Object.keys(data.saisie).forEach(id => {
            if (Array.isArray(data.saisie[id])) data.saisie[id] = { '2026-06': data.saisie[id] };
          });
        } else data.saisie = {};
        // fill missing demo months (never overwrite existing saisie) — uniquement en mode exemples
        if (data.isDemo !== false) {
          Object.keys(seedSaisie).forEach(id => {
            if (!data.saisie[id]) data.saisie[id] = {};
            Object.keys(seedSaisie[id]).forEach(mk => { if (!data.saisie[id][mk]) data.saisie[id][mk] = seedSaisie[id][mk]; });
          });
        }
        if (!data.paye) data.paye = {};
        if (data.isDemo !== false) {
          Object.keys(seedPaye).forEach(id => {
            if (!data.paye[id]) data.paye[id] = {};
            Object.keys(seedPaye[id]).forEach(mk => { if (data.paye[id][mk] == null) data.paye[id][mk] = seedPaye[id][mk]; });
          });
        }
        if (!data.selMonth) data.selMonth = '2026-06';
        if (!data.pajeMonth) data.pajeMonth = data.selMonth;
        if (!data.observations) data.observations = {};
        // Cahier de vie (activités) : ajouté après coup, absent des sauvegardes
        // antérieures.
        if (!data.activites || typeof data.activites !== 'object') data.activites = {};
        if (data.obsTab !== 'activites' && data.obsTab !== 'journee') data.obsTab = 'reperes';
        if (data.selAct === undefined) data.selAct = null;
        if (data.actPeriode !== 'annee' && data.actPeriode !== 'mois') data.actPeriode = 'tout';
        if (!/^\d{4}-\d{2}$/.test(data.actMois || '')) data.actMois = data.selMonth || '2026-06';
        if (!data.obsOpen) data.obsOpen = { autonomie:true, dev:true, langage:true };
        if (data.selObs === undefined) data.selObs = null;
        if (!data.optionsJours || typeof data.optionsJours !== 'object') data.optionsJours = { deduireAbsences:false, majoFerieTrav:0 };
        else { if (data.optionsJours.deduireAbsences == null) data.optionsJours.deduireAbsences = false; if (data.optionsJours.majoFerieTrav == null) data.optionsJours.majoFerieTrav = 0;
          // Mode horaire de l'indemnité d'entretien : ajouté après coup,
          // désactivé pour tout le monde — il changerait des montants.
          if (data.optionsJours.entretienHoraire == null) data.optionsJours.entretienHoraire = false; }
        // Titre professionnel et Alsace-Moselle : ajoutés après coup, à faux
        // pour tout le monde — ils décalent le minimum de rémunération.
        if (data.amTitre == null) data.amTitre = false;
        if (data.amAlsaceMoselle == null) data.amAlsaceMoselle = false;
        // Veille sur les données : ajoutés après coup. `stockageKo` n'est
        // jamais relu du stockage, il se reconstate à la première écriture.
        if (data.derniereSauvegarde === undefined) data.derniereSauvegarde = null;
        if (data.accueilExplique == null) data.accueilExplique = false;
        // Transmissions quotidiennes : ajoutées après coup.
        if (!data.transmissions || typeof data.transmissions !== 'object') data.transmissions = {};
        // Déduction fiscale : ajoutée après coup.
        if (!data.smicImpots || typeof data.smicImpots !== 'object') data.smicImpots = {};
        // Registre des médicaments : ajouté après coup.
        if (!Array.isArray(data.registreSoins)) data.registreSoins = [];
        // Planification des congés : ajoutée après coup.
        if (!Array.isArray(data.conges)) data.conges = [];
        // Échéances libres : ajoutées après coup.
        if (!Array.isArray(data.echeances)) data.echeances = [];
        if (!data.guideSections || typeof data.guideSections !== 'object') data.guideSections = {};
        if (!data.reglagesSections || typeof data.reglagesSections !== 'object') data.reglagesSections = {};
        if (typeof data.theme !== 'string' || !data.theme) data.theme = 'auto';
        // Forme de l'application (§5.15) : absente des données antérieures.
        if (typeof data.affichage !== 'string' || !data.affichage) data.affichage = 'auto';
        // Identité professionnelle : ajoutée après coup, vide par défaut.
        if (data.amNomFamille == null) data.amNomFamille = '';
        if (data.amAdresse == null) data.amAdresse = '';
        if (data.amTelephone == null) data.amTelephone = '';
        if (data.amEmail == null) data.amEmail = '';
        if (!data.amAgrement || typeof data.amAgrement !== 'object') {
          data.amAgrement = { numero: '', delivrePar: '', obtenu: '', validiteFin: '', capacite: '' };
        }
        if (!data.amAssurance || typeof data.amAssurance !== 'object') {
          data.amAssurance = { compagnie: '', police: '', validiteFin: '' };
        }
        delete data.stockageKo;
        data.natureSheetOpen = false;
        data.timeSheet = null;
        // Nom de l'assistante maternelle : ajouté après coup, valeur par défaut
        // pour les données déjà enregistrées.
        if (data.amNom === undefined || data.amNom === null) data.amNom = 'Nadia';
        // L'écran d'accueil du lancement est transitoire : on ne restaure jamais
        // l'état dans lequel la sauvegarde l'a figé (voir logic/splash.js).
        delete data.splash;
        delete data.splashLeaving;
        delete data.splashMsg;
        delete data.splashImg;
        delete data.ancre;
        delete data.signature;
        delete data.signatureNom;
        delete data.signatureVide;
        if (typeof data.consentementTexte !== 'string') data.consentementTexte = '';
        data.consentOuvert = !!data.consentOuvert;
        delete data.photoProfilCible;
        delete data.photoProfilEnCours;
        delete data.photoViewer;
        delete data.photoImport;
        // merge any new identity/contract fields onto stored children
        if (Array.isArray(data.enfants)) {
          data.enfants = data.enfants.map(e => {
            const def = seedEnfants.find(x => x.id === e.id);
            const m = def ? { ...def, ...e } : { ...e };
            // Les noms des parents étaient saisis dans le bloc d'autorisation
            // (« Parent 1 » / « Parent 2 ») ; ils vivent maintenant dans la
            // fiche. On les reprend dans l'ordre, sans rien perdre.
            // L'autorisation photo vivait seule sous `consentement` ; elle rejoint
            // `autorisations.photo` avec les quatre autres documents.
            // ⚠️ `consentement` n'est PAS supprimé : `signaturesReferencees()`
            // balaie les deux formes, ce qui met les signatures à l'abri même
            // si une sauvegarde antérieure est restaurée sans migration.
            if (!m.autorisations || typeof m.autorisations !== 'object') m.autorisations = {};
            if (!m.autorisations.photo && m.consentement) m.autorisations.photo = m.consentement;
            const anciens = (m.consentement && m.consentement.parents) || [];
            if (!m.nomPapa && typeof anciens[0] === 'string') m.nomPapa = anciens[0];
            if (!m.nomMaman && typeof anciens[1] === 'string') m.nomMaman = anciens[1];
            return m;
          });
        }
        // Une sauvegarde restaurée remplace `saisie` en entier : ce qui
        // pouvait être annulé n'a plus de sens (§5.2 octodecies).
        this.oublierAnnulation();
        this.setState(data);
      }
    } catch (e) {}
  },

  // Appelé à chaque mise à jour depuis App.componentDidUpdate. On n’écrit que si
  // l’état a réellement changé (un simple forceUpdate ne déclenche rien).
  //
  // ⚠️ L'écriture est RELUE pour vérifier qu'elle a abouti. Un `try/catch`
  // muet laissait l'utilisatrice saisir tout un mois avant de tout perdre au
  // rechargement, sans avoir rien vu (§5.2 bis).
  saveToStorage(prevState) {
    if (prevState === this.state) return;
    // L'état de l'écran d'accueil du lancement est purement transitoire : on ne
    // l'enregistre pas, sinon il encombrerait le fichier de sauvegarde `.json`
    // que l'utilisatrice télécharge, et le message tiré au sort provoquerait une
    // écriture à chaque ouverture même sans rien faire.
    const { splash, splashLeaving, splashMsg, splashImg, ancre,
      signature, signatureNom, signatureVide, stockageKo, transJour, transSieste,
      autorisationOuverte, soinBrouillon, jourVue, congesAnnee, baremesRetour,
      photoViewer, photoImport, photoProfilCible, photoProfilEnCours,
      // Le rideau : seul `codeAcces` est enregistré. Le déverrouillage ne
      // survit pas à une fermeture — sans quoi le code ne serait demandé
      // qu'une fois dans la vie de l'appareil (§5.2 novodecies).
      deverrouille, codeSaisi, codeErreur, codeNouveau, codeReglage,
      ...aEnregistrer } = this.state;
    aEnregistrer.versionDonnees = VERSION_DONNEES;
    const ok = this.ecrireEtVerifier('am_outil_v3', JSON.stringify(aEnregistrer));
    this.signalerStockage(ok);
  },

  // Remise à zéro : les photos aussi, sinon elles resteraient dans IndexedDB
  // sans plus aucune activité pour les référencer.
  reset() {
    try { localStorage.removeItem('am_outil_v3'); } catch(e){}
    viderPhotos().catch(() => {}).then(() => location.reload());
  },

  // La sauvegarde est une archive .zip : les données ET les photos, dans un
  // seul fichier. Sans cela, les photos vivant dans IndexedDB seraient perdues
  // au changement de téléphone alors que l'utilisatrice croirait tout avoir
  // sauvegardé. Une archive écrite par `makeZip` est relisible par `readZip`.
  // La date est retenue : sans elle, personne ne savait si la dernière
  // sauvegarde remontait à trois jours ou à sept mois.
  //
  // ⚠️ **Le nom du fichier porte la date ET l'heure**, dans cet ordre :
  // `sauvegarde-assistante-maternelle-2026-09-04-1830.zip`.
  //
  //  · L'ordre AAAA-MM-JJ-hhmm fait qu'un tri alphabétique du dossier
  //    Téléchargements donne l'ordre chronologique. C'est la seule chose qui
  //    compte le jour où l'on cherche la dernière sauvegarde.
  //  · **L'heure est là pour les sauvegardes du même jour.** Sans elle, le
  //    navigateur ajoutait « (1) », « (2) » à un nom identique, et l'on ne
  //    savait plus laquelle était la plus récente — or c'est justement le jour
  //    où l'on sauvegarde plusieurs fois qu'on est en train de réparer quelque
  //    chose.
  //  · Le préfixe reste en tête pour que les anciennes sauvegardes se
  //    regroupent avec les nouvelles dans la liste des fichiers.
  //
  // Le nom n'a aucune importance pour la restauration : `restoreFile`
  // reconnaît le format au CONTENU (signature « PK »), pas à l'extension. Un
  // fichier renommé à la main se restaure donc sans problème.
  /**
   * Fabrique l'archive et son nom, sans rien en faire.
   *
   * Séparée de `doBackup` pour que le partage (`partagerSauvegarde`) écrive
   * exactement le même fichier : deux façons de sortir la sauvegarde, une
   * seule façon de la construire.
   */
  async construireSauvegarde() {
    let data = '';
    try { data = localStorage.getItem('am_outil_v3') || JSON.stringify(this.state); } catch(e) { data = JSON.stringify(this.state); }
    const now = new Date();
    const d2 = (n) => String(n).padStart(2, '0');
    const stamp = now.getFullYear() + '-' + d2(now.getMonth() + 1) + '-' + d2(now.getDate())
      + '-' + d2(now.getHours()) + d2(now.getMinutes());
    const enc = new TextEncoder();
    const fichiers = [{ name: 'donnees.json', data: enc.encode(data) }];
    let photos = [];
    try { photos = await listerPhotos(); } catch (e) { photos = []; }
    for (const p of photos) {
      try {
        fichiers.push({ name: 'photos/' + p.id + '.jpg', data: new Uint8Array(await p.blob.arrayBuffer()) });
        fichiers.push({ name: 'photos/' + p.id + '-min.jpg', data: new Uint8Array(await p.vignette.arrayBuffer()) });
      } catch (e) { /* photo illisible : on sauvegarde le reste */ }
    }
    return {
      blob: new Blob([makeZip(fichiers)], { type: 'application/zip' }),
      nom: 'sauvegarde-assistante-maternelle-' + stamp + '.zip',
    };
  },

  /** Dépose l'archive dans les téléchargements. */
  async doBackup() {
    const { blob, nom } = await this.construireSauvegarde();
    this.telechargerBlob(blob, nom);
    this.noterSauvegarde();
  },

  telechargerBlob(blob, nom) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = nom;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  },

  /**
   * Cet appareil sait-il partager un FICHIER ?
   *
   * ⚠️ Il ne suffit pas que `navigator.share` existe. Plusieurs navigateurs de
   * bureau l'exposent tout en refusant les fichiers : le bouton serait alors
   * proposé et retomberait en silence sur le téléchargement, à côté du bouton
   * de téléchargement — deux boutons pour la même chose, dont un qui ment sur
   * ce qu'il fait. On interroge donc `canShare` avec un fichier témoin, de la
   * même nature que l'archive.
   *
   * L'appel est synchrone et sans effet de bord : il peut être fait à chaque
   * rendu.
   */
  partageDisponible() {
    if (typeof navigator === 'undefined'
      || typeof navigator.share !== 'function'
      || typeof navigator.canShare !== 'function') return false;
    try {
      return navigator.canShare({
        files: [new File([new Uint8Array(1)], 'temoin.zip', { type: 'application/zip' })],
      });
    } catch (e) {
      // Un navigateur qui refuse jusqu'au fichier témoin ne partagera pas
      // davantage une archive : on s'abstient.
      return false;
    }
  },

  /**
   * Envoie l'archive par la feuille de partage du système : AirDrop, iCloud,
   * Mail, Drive.
   *
   * Sur iPhone, un téléchargement n'est que le début du parcours — il faut
   * ensuite ouvrir Fichiers, retrouver l'archive et la partager. Or une
   * sauvegarde qui reste sur l'appareil ne protège de rien : c'est justement
   * la perte du téléphone dont il faut se prémunir (§5.2 bis).
   *
   * ⚠️ **Trois issues, à ne pas confondre.**
   *
   *  1. l'utilisatrice ANNULE la feuille de partage (`AbortError`) : rien n'a
   *     été envoyé, donc on ne note SURTOUT pas une sauvegarde. Le compter
   *     ferait taire le rappel des 21 jours pour une sauvegarde qui n'existe
   *     pas ;
   *  2. le partage ÉCHOUE ou n'accepte pas les fichiers : on retombe sur le
   *     téléchargement, qui marche partout. Mieux vaut une archive dans les
   *     téléchargements qu'un bouton sans effet ;
   *  3. le partage RÉUSSIT : on note la date, comme pour un téléchargement.
   *
   * ⚠️ L'archive est construite AVANT l'appel : `navigator.share` exige une
   * activation par l'utilisatrice, et un `await` la consomme sur certains
   * navigateurs — même piège que `window.open` pour le cahier imprimable
   * (§5.2 nonies). C'est précisément pourquoi l'échec retombe sur le
   * téléchargement plutôt que de ne rien faire.
   */
  async partagerSauvegarde() {
    const { blob, nom } = await this.construireSauvegarde();
    const fichier = new File([blob], nom, { type: 'application/zip' });
    if (this.partageDisponible() && navigator.canShare({ files: [fichier] })) {
      try {
        await navigator.share({ files: [fichier], title: nom });
        this.noterSauvegarde();
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return false;
      }
    }
    this.telechargerBlob(blob, nom);
    this.noterSauvegarde();
    return true;
  },

  triggerRestore() { if (this._restoreInput) this._restoreInput.click(); },

  // Accepte les deux formats : la nouvelle archive .zip (données + photos) et
  // les anciennes sauvegardes .json, que des utilisatrices ont déjà sur leur
  // téléphone. Le format est reconnu au contenu, pas à l'extension.
  async onRestoreFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const fini = () => { e.target.value = ''; };
    let octets;
    try { octets = new Uint8Array(await file.arrayBuffer()); }
    catch (err) { window.alert("Impossible de lire ce fichier."); fini(); return; }

    // « PK » : signature d'une archive ZIP.
    const estZip = octets.length > 4 && octets[0] === 0x50 && octets[1] === 0x4B;
    let texte = null;
    let photos = [];
    if (estZip) {
      let entrees;
      try { entrees = readZip(octets); }
      catch (err) { window.alert("Cette archive n'a pas pu être lue (" + err.message + "). Aucune donnée n'a été modifiée."); fini(); return; }
      const json = entrees.find((f) => f.name === 'donnees.json');
      if (!json) { window.alert("Cette archive ne contient pas de sauvegarde (fichier donnees.json absent). Aucune donnée n'a été modifiée."); fini(); return; }
      texte = new TextDecoder().decode(json.data);
      // On apparie chaque photo avec sa vignette avant d'écrire quoi que ce soit.
      const parId = {};
      for (const f of entrees) {
        const m = f.name.match(/^photos\/(.+?)(-min)?\.jpg$/);
        if (!m) continue;
        parId[m[1]] = parId[m[1]] || {};
        parId[m[1]][m[2] ? 'vignette' : 'blob'] = new Blob([f.data], { type: 'image/jpeg' });
      }
      photos = Object.entries(parId)
        .filter(([, p]) => p.blob && p.vignette)
        .map(([id, p]) => ({ id, blob: p.blob, vignette: p.vignette, w: 0, h: 0 }));
    } else {
      texte = new TextDecoder().decode(octets);
    }

    let parsed;
    try { parsed = JSON.parse(texte); }
    catch (err) { window.alert("Ce fichier n'est pas une sauvegarde valide (JSON illisible). Aucune donnée n'a été modifiée."); fini(); return; }
    if (!parsed || typeof parsed !== 'object') { window.alert("Ce fichier ne contient pas de sauvegarde valide. Aucune donnée n'a été modifiée."); fini(); return; }

    const combien = photos.length
      ? ' Elle contient ' + photos.length + ' photo' + (photos.length > 1 ? 's' : '') + '.'
      : (estZip ? ' Elle ne contient aucune photo.' : '');
    if (!window.confirm("Restaurer cette sauvegarde ?" + combien
      + " Les données et les photos actuellement enregistrées sur cet appareil seront remplacées.")) { fini(); return; }

    // Les photos d'abord : si le stockage sature, on s'arrête avant d'avoir
    // remplacé les données, et l'appareil reste dans son état d'origine.
    if (estZip) {
      try {
        await viderPhotos();
        for (const p of photos) await enregistrerPhoto(p);
      } catch (err) {
        window.alert("La restauration des photos a échoué (espace de stockage insuffisant). Aucune donnée n'a été modifiée.");
        fini(); return;
      }
    }
    try { localStorage.setItem('am_outil_v3', JSON.stringify(parsed)); }
    catch (err) { window.alert("La restauration a échoué (stockage indisponible)."); fini(); return; }
    location.reload();
  },
};
