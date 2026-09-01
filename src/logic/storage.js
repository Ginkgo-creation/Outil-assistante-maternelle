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
        if (data.obsTab !== 'activites') data.obsTab = 'reperes';
        if (data.selAct === undefined) data.selAct = null;
        if (!data.obsOpen) data.obsOpen = { autonomie:true, dev:true, langage:true };
        if (data.selObs === undefined) data.selObs = null;
        if (!data.optionsJours || typeof data.optionsJours !== 'object') data.optionsJours = { deduireAbsences:false, majoFerieTrav:0 };
        else { if (data.optionsJours.deduireAbsences == null) data.optionsJours.deduireAbsences = false; if (data.optionsJours.majoFerieTrav == null) data.optionsJours.majoFerieTrav = 0; }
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
        // merge any new identity/contract fields onto stored children
        if (Array.isArray(data.enfants)) {
          data.enfants = data.enfants.map(e => {
            const def = seedEnfants.find(x => x.id === e.id);
            return def ? { ...def, ...e } : e;
          });
        }
        this.setState(data);
      }
    } catch (e) {}
  },

  // Appelé à chaque mise à jour depuis App.componentDidUpdate. On n’écrit que si
  // l’état a réellement changé (un simple forceUpdate ne déclenche rien).
  // try/catch : le stockage peut être indisponible (navigation privée, quota).
  saveToStorage(prevState) {
    if (prevState === this.state) return;
    // L'état de l'écran d'accueil du lancement est purement transitoire : on ne
    // l'enregistre pas, sinon il encombrerait le fichier de sauvegarde `.json`
    // que l'utilisatrice télécharge, et le message tiré au sort provoquerait une
    // écriture à chaque ouverture même sans rien faire.
    const { splash, splashLeaving, splashMsg, ...aEnregistrer } = this.state;
    try { localStorage.setItem('am_outil_v3', JSON.stringify(aEnregistrer)); } catch (e) {}
  },

  reset() { try { localStorage.removeItem('am_outil_v3'); } catch(e){} location.reload(); },

  doBackup() {
    let data = '';
    try { data = localStorage.getItem('am_outil_v3') || JSON.stringify(this.state); } catch(e) { data = JSON.stringify(this.state); }
    const now = new Date();
    const stamp = now.getFullYear() + '-' + String(now.getMonth()+1).padStart(2,'0') + '-' + String(now.getDate()).padStart(2,'0');
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'sauvegarde-assistante-maternelle-' + stamp + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  },

  triggerRestore() { if (this._restoreInput) this._restoreInput.click(); },

  onRestoreFile(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let parsed;
      try { parsed = JSON.parse(reader.result); }
      catch (err) { window.alert("Ce fichier n'est pas une sauvegarde valide (JSON illisible). Aucune donnée n'a été modifiée."); e.target.value = ''; return; }
      if (!parsed || typeof parsed !== 'object') { window.alert("Ce fichier ne contient pas de sauvegarde valide. Aucune donnée n'a été modifiée."); e.target.value = ''; return; }
      if (!window.confirm("Restaurer cette sauvegarde ? Les données actuellement enregistrées sur cet appareil seront remplacées.")) { e.target.value = ''; return; }
      try { localStorage.setItem('am_outil_v3', JSON.stringify(parsed)); } catch (err) { window.alert("La restauration a échoué (stockage indisponible)."); e.target.value = ''; return; }
      location.reload();
    };
    reader.onerror = () => { window.alert("Impossible de lire ce fichier."); e.target.value = ''; };
    reader.readAsText(file);
  },
};
