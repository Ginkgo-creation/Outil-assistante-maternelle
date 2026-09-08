/**
 * Fiches enfants : création, suppression, mise à jour, pastilles d'avatar.
 *
 * `getEn(id)` ne renvoie jamais `undefined` : à défaut d'enfant il renvoie
 * `emptyEnfant()`, ce qui évite de faire planter le modèle de vue quand la base
 * est vide (les écrans concernés sont masqués par `hasChildren`).
 */

export default {
  // Enfant « stub » utilisé quand aucun enfant n'existe (après reset / base vierge),
  // pour que renderVals ne plante pas : les écrans concernés sont masqués via hasChildren.
  emptyEnfant() {
    return { id:null, prenom:'', nom:'', animal:'🐣', colors:['#C8C3D6','#9892AE'], dateNaissance:'',
      premature:false, semainesAmenorrhee:'', langues:'', structureFamiliale:'', personnesAutorisees:'',
      parents:'', nomPapa:'', nomMaman:'', adresseParents:'', numeroPajemploi:'',
      periodeEssai:'', congesModalite:'mensuel', ferieTravailles:false, jourPaiement:'',
      tel:'', email:'', allergies:'', traitements:'', sante:'', suivis:'', medical:'',
      sommeil:'', repas:'', proprete:'', activites:'', heuresSem:0, joursSem:0, semaines:0,
      typeAnnee:'Incomplète', salaireFixe:'', heuresMensuPrevues:'', heuresAnneePrevues:'', paie:{}, horaires:null };
  },

  getEn(id) { return this.state.enfants.find(e => e.id === id) || this.state.enfants[0] || this.emptyEnfant(); },

  // ---- helpers ----
  childGlyph(c){ return (c && c.animal) ? c.animal : ((c && c.prenom && c.prenom[0]) || '?'); },

  childInits(c){ if(!c) return '?'; const p=(c.prenom||'').trim(), n=(c.nom||'').trim(); const a=p?p[0].toUpperCase():''; const b=n?n[0].toUpperCase():''; return (a+b)||'?'; },

  setEnfant(id, patch) { this.setState({ enfants: this.state.enfants.map(e => e.id===id ? { ...e, ...patch } : e) }); },

  addChild() {
    const palettes = [['#F2856D','#EBB84D'],['#7C83DB','#9D7CDB'],['#3FA37B','#6BB7D8'],['#E2729C','#F2A1BE'],['#5BA8C9','#7CD0DB'],['#D98C5F','#EBC07D']];
    const colors = palettes[this.state.enfants.length % palettes.length];
    const id = 'enf' + Date.now();
    const animals=['🐰','🦉','🐥','🦔','🐢','🐱','🐧','🐹','🐮','🦁'];
    const animal=animals[this.state.enfants.length % animals.length];
    const nv = { id, animal, prenom:'Nouvel', nom:'enfant', colors, dateNaissance:'', parents:'', nomPapa:'', nomMaman:'', adresseParents:'', numeroPajemploi:'', periodeEssai:'', congesModalite:'mensuel', ferieTravailles:false, jourPaiement:'', tel:'', email:'', allergies:'', infosMedicales:'', horaires:'', debutContrat:'', finContrat:'', typeAnnee:'Complète', semaines:52, heuresSem:40, joursSem:5, paie:{ taux:null } };
    this.setState({ enfants: [...this.state.enfants, nv], selChild: id, screen: 'fiche' });
  },

  deleteChild(id) {
    this.oublierAnnulation();
    const en = this.state.enfants.find(e => e.id === id);
    const nom = en ? (en.prenom + ' ' + en.nom).trim() : 'cet enfant';
    if (!window.confirm('Supprimer ' + nom + ' et toutes ses données (heures, paiements) ? Cette action est définitive.')) return;
    const enfants = this.state.enfants.filter(e => e.id !== id);
    const saisie = { ...this.state.saisie }; delete saisie[id];
    const paye = { ...this.state.paye }; delete paye[id];
    const patch = { enfants, saisie, paye };
    if (this.state.selChild === id) { patch.selChild = enfants[0] ? enfants[0].id : null; patch.screen = 'enfants'; }
    this.setState(patch);
  },

  setPaieKey(id, key, val) { const v = val === '' ? null : parseFloat(val); this.setState({ enfants: this.state.enfants.map(e => e.id===id ? { ...e, paie: { ...(e.paie||{}), [key]: (isNaN(v) ? null : v) } } : e) }); },

  // ---- onboarding / démarrage ----
  // Choix « Découvrir avec des exemples » : on garde les données démo déjà présentes.
  startDemo() { this.setState({ onboarded: true, isDemo: true, screen: 'dashboard' }); },

  // Choix « Démarrer à vide » : aucune donnée d'exemple, prêt pour une vraie utilisation.
  startEmpty() {
    this.oublierAnnulation();
    this.setState({
      onboarded: true, isDemo: false,
      enfants: [], saisie: {}, paye: {}, observations: {},
      selChild: null, screen: 'enfants',
    });
  },

  // « Effacer les exemples et repartir de zéro » (Réglages) : remise à vide définitive, pas de démo.
  repartirZero() {
    this.oublierAnnulation();
    if (!window.confirm("Effacer TOUTES les données (enfants, heures, paiements, observations) et repartir sur une base vierge ? Cette action est définitive. Pensez à télécharger une sauvegarde avant si besoin.")) return;
    this.setState({
      onboarded: true, isDemo: false,
      enfants: [], saisie: {}, paye: {}, observations: {},
      selChild: null, screen: 'enfants',
    });
  },
};
