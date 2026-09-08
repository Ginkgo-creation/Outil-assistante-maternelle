import { Component } from 'react';
import { clic } from '../lib/a11y.js';

/**
 * Garde-fou de rendu.
 *
 * ⚠️ Sans lui, une donnée inattendue dans un calcul rendait l'écran blanc :
 * plus d'accès aux données, pas même pour les sauvegarder. Sur un téléphone,
 * sans console, il ne restait rien à faire.
 *
 * Ce composant est volontairement **autonome** : il n'utilise ni le modèle de
 * vue, ni les méthodes d'`App`, ni `lib/zip.js`. Quand il s'affiche, c'est que
 * quelque chose est cassé en amont — s'appuyer sur ce qui vient de tomber
 * serait le meilleur moyen de tomber aussi.
 *
 * Il télécharge donc le contenu brut du `localStorage`, en JSON. Ce n'est pas
 * l'archive `.zip` habituelle : les photos, qui vivent dans IndexedDB, n'y sont
 * pas. C'est assumé et c'est écrit à l'écran — ce qui compte ici, ce sont les
 * heures de garde et les contrats.
 *
 * Une classe, parce que `getDerivedStateFromError` et `componentDidCatch`
 * n'ont pas d'équivalent en composant de fonction.
 */
export default class GardeFou extends Component {
  constructor(props) {
    super(props);
    this.state = { erreur: null, telecharge: false };
    this.sauvegarder = this.sauvegarder.bind(this);
    this.recharger = this.recharger.bind(this);
  }

  static getDerivedStateFromError(erreur) {
    return { erreur };
  }

  componentDidCatch(erreur, info) {
    // Rien à envoyer nulle part — l'application n'a pas de serveur. La console
    // reste utile quand un téléphone est branché à un ordinateur.
    // eslint-disable-next-line no-console
    console.error('Doudou — erreur de rendu :', erreur, info);
  }

  sauvegarder() {
    let data = '';
    try { data = localStorage.getItem('am_outil_v3') || ''; } catch (e) { data = ''; }
    if (!data) { this.setState({ telecharge: 'vide' }); return; }
    try {
      const now = new Date();
      const stamp = now.getFullYear()
        + '-' + String(now.getMonth() + 1).padStart(2, '0')
        + '-' + String(now.getDate()).padStart(2, '0');
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'sauvegarde-secours-' + stamp + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
      this.setState({ telecharge: true });
    } catch (e) {
      this.setState({ telecharge: 'echec' });
    }
  }

  recharger() {
    try { location.reload(); } catch (e) { /* rien de mieux à proposer */ }
  }

  render() {
    if (!this.state.erreur) return this.props.children;

    const bouton = {
      borderRadius: '14px',
      padding: '14px 18px',
      fontFamily: "'Quicksand',sans-serif",
      fontSize: '15px',
      fontWeight: '700',
      cursor: 'pointer',
      textAlign: 'center',
      border: 'none',
      width: '100%',
    };

    return (
      <div
        style={{ minHeight: '100dvh', background: '#FBFAFE', padding: '32px 22px', display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'center', fontFamily: "'Nunito',-apple-system,sans-serif" }}
      >
        <div style={{ fontSize: '34px', textAlign: 'center' }}>🧸</div>
        <div
          style={{ fontFamily: "'Quicksand',sans-serif", fontSize: '23px', fontWeight: '700', color: '#3A3550', textAlign: 'center', lineHeight: '1.25' }}
        >
          L'application s'est arrêtée
        </div>
        <div
          style={{ fontSize: '14.5px', color: '#4A4463', fontWeight: '600', lineHeight: '1.55', textAlign: 'center' }}
        >
          <b style={{ color: '#2B745C' }}>Vos données sont intactes.</b>
          {' '}
          Rien n'a été effacé : c'est l'affichage qui a échoué, pas
          l'enregistrement. Téléchargez une sauvegarde par précaution, puis
          rouvrez l'application.
        </div>

        <button type="button" {...clic(this.sauvegarder)} style={{ ...bouton, background: '#5FA98C', color: '#fff', boxShadow: '0 10px 20px -10px rgba(95,169,140,.8)' }}>
          Télécharger une sauvegarde
        </button>

        {this.state.telecharge === true ? (
          <div style={{ fontSize: '12.5px', color: '#2B745C', fontWeight: '700', textAlign: 'center' }}>
            Sauvegarde téléchargée. Les photos n'y sont pas — elles restent sur
            l'appareil et repartiront dans la sauvegarde complète des Réglages.
          </div>
        ) : null}
        {this.state.telecharge === 'vide' ? (
          <div style={{ fontSize: '12.5px', color: '#8C2F1C', fontWeight: '700', textAlign: 'center' }}>
            Aucune donnée trouvée sur cet appareil.
          </div>
        ) : null}
        {this.state.telecharge === 'echec' ? (
          <div style={{ fontSize: '12.5px', color: '#8C2F1C', fontWeight: '700', textAlign: 'center' }}>
            Le téléchargement a échoué. Rouvrez l'application et réessayez
            depuis les Réglages.
          </div>
        ) : null}

        <button type="button" {...clic(this.recharger)} style={{ ...bouton, background: '#F1EFF8', color: '#5A5280' }}>
          Rouvrir l'application
        </button>

        <div
          style={{ fontSize: '11.5px', color: '#6B6580', fontWeight: '600', lineHeight: '1.5', textAlign: 'center', marginTop: '4px' }}
        >
          Si le problème revient à chaque ouverture, restaurez votre dernière
          sauvegarde depuis les Réglages.
        </div>
      </div>
    );
  }
}
