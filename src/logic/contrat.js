/**
 * Projet de contrat de travail, engendré depuis la fiche de l'enfant.
 *
 * La fiche contenait déjà presque tout ce qu'un contrat exige : horaires,
 * mensualisation, type d'année, tarifs, dates. Le reconstituer à la main dans
 * un traitement de texte, contrat après contrat, était du travail que
 * l'application peut faire.
 *
 * ⚠️ **C'est un PROJET, et le document le dit sur toutes ses pages.**
 * L'application ne peut pas garantir qu'un contrat est complet et adapté à une
 * situation : elle assemble ce qu'elle sait, laisse en blanc ce qu'elle ignore,
 * et liste en tête ce qui reste à vérifier. Ne pas adoucir ces mentions — un
 * contrat présenté comme définitif alors qu'il omet une clause causerait un
 * tort réel, et c'est l'utilisatrice qui le porterait.
 *
 * ⚠️ **Les mentions obligatoires ne s'enlèvent pas.** La convention collective
 * de la branche des particuliers employeurs et de l'emploi à domicile
 * (IDCC 3239) et le code de l'action sociale imposent : identité et adresse des
 * deux parties, numéro d'agrément, identité et date de naissance de l'enfant,
 * numéro Pajemploi de l'employeur, dates du contrat, horaires habituels,
 * rémunération et mensualisation, indemnités, congés et leurs modalités de
 * paiement, jours fériés, période d'essai si elle est appliquée, et les pièces
 * annexes — copie de l'agrément, copie de l'assurance.
 *
 * `contratManquants(en)` liste ce qui manque **avant** d'imprimer : produire un
 * contrat troué sans le dire serait le pire des services.
 */

import { fmtEur, fmtH, JOURS_FULL } from '../lib/format.js';

const esc = (s) => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Un blanc à compléter à la main, quand l'application ne sait pas. */
const blanc = (n = 30) => '.'.repeat(n);
const ou = (v, n) => (String(v || '').trim() || blanc(n));

export default {
  /**
   * Ce qui manque pour un contrat complet, en clair.
   *
   * L'ordre suit celui du document : l'utilisatrice sait ainsi où aller. Chaque
   * entrée dit **où** renseigner la donnée, pas seulement qu'elle manque.
   */
  contratManquants(en) {
    const m = [];
    const ag = this.agrement();
    const as = this.assurance();
    if (!(this.state.amNomFamille || '').trim()) m.push('Votre nom de famille — Réglages');
    if (!(this.state.amAdresse || '').trim()) m.push('Votre adresse — Réglages');
    if (!ag.numero) m.push('Votre numéro d’agrément — Réglages');
    if (!as.compagnie || !as.police) m.push('Votre assurance responsabilité civile — Réglages');
    if (!this.aNomsParents(en)) m.push('Le nom des parents — fiche, Contexte familial');
    if (!(en.adresseParents || '').trim()) m.push('L’adresse des parents — fiche, Contrat');
    if (!(en.numeroPajemploi || '').trim()) m.push('Le numéro Pajemploi de l’employeur — fiche, Contrat');
    if (!(en.dateNaissance || '').trim()) m.push('La date de naissance de l’enfant — fiche, État civil');
    if (!(en.debutContrat || '').trim()) m.push('La date de début du contrat — fiche, Contrat');
    if (!this.horairesRenseignes(en)) m.push('Les horaires d’accueil — fiche, Contrat');
    return m;
  },

  /** Le projet est-il complet ? */
  contratComplet(en) { return this.contratManquants(en).length === 0; },

  /**
   * Ouvre le projet de contrat dans une nouvelle fenêtre.
   *
   * Pas de travail asynchrone ici — aucune image à lire — donc la fenêtre peut
   * être écrite d'un trait, contrairement au cahier de vie (§5.2 nonies).
   */
  imprimerContrat(idEnfant) {
    const en = (this.state.enfants || []).find((e) => e.id === idEnfant) || this.getEn(this.state.selChild);
    if (!en || !en.id) return;
    const w = window.open('', '_blank');
    if (!w) {
      window.alert("Veuillez autoriser l'ouverture des fenêtres pour imprimer le projet de contrat.");
      return;
    }
    w.document.open();
    w.document.write(this._pageContrat(en));
    w.document.close();
  },

  /** Les horaires, une ligne par jour travaillé. */
  _lignesHoraires(en) {
    return this.joursActifs(en)
      .map((d, i) => (d.on
        ? '<tr><td class="k">' + esc(JOURS_FULL[i]) + '</td><td class="v">'
          + esc(d.debut || '') + ' → ' + esc(d.fin || '')
          + ' <span class="d">(' + esc(fmtH(this.hDuree(d))) + ')</span></td></tr>'
        : ''))
      .filter(Boolean)
      .join('');
  },

  _pageContrat(en) {
    const ag = this.agrement();
    const as = this.assurance();
    const manquants = this.contratManquants(en);
    const nomEnfant = ((en.prenom || '') + ' ' + (en.nom || '')).trim();
    const complete = en.typeAnnee === 'Complète';
    const semaines = complete ? 52 : (+en.semaines || 0);
    const heuresSem = this.heuresSemRef(en);
    const feries = en.ferieTravailles ? 'travaillés et rémunérés' : 'non travaillés';
    const congesMod = en.congesModalite === 'prise'
      ? 'versée au moment de la prise des congés'
      : 'versée chaque mois, en même temps que le salaire';

    const ligne = (k, v) => '<tr><td class="k">' + esc(k) + '</td><td class="v">' + v + '</td></tr>';

    // ---- les parties ----
    const parties = '<h2>1. Les parties</h2><table>'
      + ligne('Employeur', '<b>' + esc(ou(this.libelleParents(en), 34)) + '</b>'
        + '<br><span class="d">Titulaire(s) de l’autorité parentale</span>')
      + ligne('Adresse de l’employeur', esc(ou(en.adresseParents, 40)).replace(/\n/g, '<br>'))
      + ligne('Téléphone, courriel', esc(ou(en.tel, 16)) + ' · ' + esc(ou(en.email, 22)))
      + ligne('N° Pajemploi', esc(ou(en.numeroPajemploi, 18)))
      + ligne('Salariée', '<b>' + esc(ou(this.amNomComplet(), 30)) + '</b>'
        + '<br><span class="d">Assistante maternelle agréée</span>')
      + ligne('Adresse de la salariée', esc(ou(this.state.amAdresse, 40)).replace(/\n/g, '<br>'))
      + ligne('Téléphone, courriel',
        esc(ou(this.state.amTelephone, 16)) + ' · ' + esc(ou(this.state.amEmail, 22)))
      + ligne('N° d’agrément', esc(ou(ag.numero, 20))
        + (ag.delivrePar ? '<br><span class="d">Délivré par ' + esc(ag.delivrePar) + '</span>' : '')
        + (ag.validiteFin ? '<br><span class="d">Valable jusqu’au ' + esc(ag.validiteFin) + '</span>' : ''))
      + ligne('Assurance responsabilité civile professionnelle',
        esc(ou(as.compagnie, 22)) + (as.police ? ' — police ' + esc(as.police) : '')
        + (as.validiteFin ? '<br><span class="d">Valable jusqu’au ' + esc(as.validiteFin) + '</span>' : ''))
      + '</table>';

    // ---- l'enfant ----
    const enfantBloc = '<h2>2. L’enfant accueilli</h2><table>'
      + ligne('Nom et prénom', '<b>' + esc(ou(nomEnfant, 26)) + '</b>')
      + ligne('Date de naissance', esc(ou(en.dateNaissance, 12)))
      + ligne('Personnes autorisées à venir le chercher',
        esc(ou(en.personnesAutorisees, 40)))
      + ligne('Allergies, régime, informations médicales',
        esc(ou([en.allergies, en.infosMedicales].filter((x) => x && x !== '—').join(' · '), 40)))
      + '</table>';

    // ---- durée et horaires ----
    const horaires = this._lignesHoraires(en);
    const dureeBloc = '<h2>3. Durée du contrat et horaires d’accueil</h2><table>'
      + ligne('Date de début', esc(ou(en.debutContrat, 12)))
      + ligne('Date de fin', en.finContrat ? esc(en.finContrat)
        : '<span class="d">contrat à durée indéterminée</span>')
      + ligne('Période d’essai', esc(ou(en.periodeEssai, 16))
        + '<br><span class="d">Deux mois au maximum. À défaut de mention, aucune période'
        + ' d’essai ne s’applique.</span>')
      + ligne('Type d’accueil', complete
        ? 'Année complète — 52 semaines'
        : 'Année incomplète — ' + esc(String(semaines)) + ' semaines d’accueil par an')
      + ligne('Durée hebdomadaire', esc(fmtH(heuresSem)) + ' par semaine, sur '
        + esc(String(+en.joursSem || 0)) + ' jour(s)')
      + '</table>'
      + (horaires
        ? '<table class="hor"><thead><tr><th>Jour</th><th>Horaires habituels</th></tr></thead>'
          + '<tbody>' + horaires + '</tbody></table>'
        : '<p class="vide">Horaires à compléter : ' + blanc(50) + '</p>');

    // ---- rémunération ----
    const remun = '<h2>4. Rémunération</h2><table>'
      + ligne('Salaire horaire net', esc(fmtEur(this.taux(en))) + ' par heure et par enfant')
      + ligne('Salaire mensualisé net', '<b>' + esc(fmtEur(this.salaireFixe(en))) + ' par mois</b>'
        + '<br><span class="d">' + esc(fmtH(this.heuresMensu(en)))
        + ' mensualisées, versées à l’identique chaque mois</span>')
      + ligne('Heures au-delà de la durée prévue',
        'Payées au salaire horaire, majorées de ' + esc(String(this.p(en, 'major')))
        + ' % au-delà de 45 heures par semaine')
      + ligne('Date de paiement', esc(ou(en.jourPaiement, 18))
        + '<br><span class="d">La déclaration est faite chaque mois sur Pajemploi.</span>')
      + '</table>';

    // ---- indemnités ----
    const indem = '<h2>5. Indemnités</h2><table>'
      + ligne('Entretien', esc(fmtEur(this.p(en, 'entretien'))) + ' par journée d’accueil'
        + '<br><span class="d">Couvre les matériels, jeux et consommables. Elle n’est pas'
        + ' un salaire et ne se déclare pas comme tel.</span>')
      + ligne('Repas du midi', esc(fmtEur(this.p(en, 'midi'))) + ' par repas fourni')
      + ligne('Goûter', esc(fmtEur(this.p(en, 'gouter'))) + ' par goûter fourni')
      + ligne('Frais kilométriques', esc(fmtEur(this.p(en, 'km'))) + ' par kilomètre'
        + '<br><span class="d">Sur déplacement demandé par l’employeur.</span>')
      + '</table>';

    // ---- congés et absences ----
    const conges = '<h2>6. Congés payés, jours fériés et absences</h2><table>'
      + ligne('Congés payés', '2,5 jours ouvrables par période de quatre semaines de travail,'
        + ' dans la limite de 30 jours ouvrables'
        + '<br><span class="d">Période de référence : 1ᵉʳ juin au 31 mai.</span>')
      + ligne('Indemnité de congés payés', esc(congesMod)
        + '<br><span class="d">Le plus favorable entre le dixième de la rémunération et le'
        + ' maintien de salaire.</span>')
      + ligne('Dates des congés', 'Les congés de la salariée et ceux de l’employeur sont fixés'
        + ' d’un commun accord, au plus tard le 1ᵉʳ mars : ' + blanc(34))
      + ligne('Jours fériés', 'Les jours fériés sont ' + esc(feries)
        + '<br><span class="d">Le 1ᵉʳ mai travaillé est payé double.</span>')
      + ligne('Absences de l’enfant', 'Les absences non prévues au contrat sont rémunérées,'
        + ' sauf accord contraire écrit et cas prévus par la convention collective.')
      + '</table>';

    // ---- autorisations ----
    const auto = '<h2>7. Autorisations</h2>'
      + '<p>Les autorisations parentales — photographies, sorties, transport en véhicule,'
      + ' soins et médicaments, jeux d’eau — font l’objet de documents distincts, signés'
      + ' et annexés au présent contrat.</p>';

    // ---- rupture ----
    const rupture = '<h2>8. Fin du contrat</h2>'
      + '<p>Chaque partie peut mettre fin au contrat en respectant le préavis et les'
      + ' indemnités prévus par la convention collective, selon l’ancienneté. Le retrait'
      + ' de l’agrément met fin au contrat de plein droit. La régularisation du salaire'
      + ' est effectuée à la fin du contrat.</p>';

    // ---- annexes et signatures ----
    const annexes = '<h2>9. Pièces annexées</h2><ul>'
      + '<li>Copie de l’agrément de la salariée</li>'
      + '<li>Copie de l’attestation d’assurance responsabilité civile professionnelle</li>'
      + '<li>Copie de l’attestation d’assurance automobile, en cas de transport</li>'
      + '<li>Autorisations parentales signées</li>'
      + '<li>Planning d’accueil, le cas échéant</li>'
      + '</ul>';

    const signatures = '<div class="sigs">'
      + '<div class="sig"><div class="sigt">L’employeur</div>'
      + '<div class="nom">' + esc(ou(this.libelleParents(en), 28)) + '</div>'
      + '<div class="vide"></div><div class="sigd">Fait à ' + blanc(14)
      + ', le ' + blanc(12) + '<br>Signature précédée de « lu et approuvé »</div></div>'
      + '<div class="sig"><div class="sigt">La salariée</div>'
      + '<div class="nom">' + esc(ou(this.amNomComplet(), 28)) + '</div>'
      + '<div class="vide"></div><div class="sigd">Fait à ' + blanc(14)
      + ', le ' + blanc(12) + '<br>Signature précédée de « lu et approuvé »</div></div>'
      + '</div>';

    const alerte = manquants.length
      ? '<div class="manque"><b>Ce projet est incomplet.</b> Les éléments suivants sont'
        + ' laissés en pointillés et doivent être renseignés :<ul>'
        + manquants.map((x) => '<li>' + esc(x) + '</li>').join('')
        + '</ul></div>'
      : '';

    return '<!doctype html><html lang="fr"><head><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width,initial-scale=1">'
      + '<title>Projet de contrat — ' + esc(nomEnfant || 'enfant') + '</title><style>'
      + '*{box-sizing:border-box;margin:0;padding:0}'
      + 'body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2A2540;'
        + 'background:#fff;padding:22px 22px 60px;line-height:1.55;max-width:820px;margin:0 auto}'
      + '.barre{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;'
        + 'align-items:center;gap:10px;padding:10px 0 14px;background:#fff}'
      + '.barre button{border:none;border-radius:10px;padding:11px 17px;font-size:14px;'
        + 'font-weight:700;cursor:pointer;font-family:inherit}'
      + '.fermer{background:#F1EFF8;color:#5A5280}'
      + '.imprimer{background:#48806A;color:#fff;box-shadow:0 6px 16px -6px rgba(95,169,140,.7)}'
      + '.aide{margin:0 0 14px;background:#FAEEDA;border-radius:10px;padding:10px 13px;'
        + 'font-size:12.5px;color:#633806}'
      + 'h1{font-size:20px;text-transform:uppercase;letter-spacing:.04em;text-align:center}'
      + '.sur{text-align:center;font-size:12.5px;color:#6B6580;margin-top:5px}'
      + '.projet{margin-top:16px;background:#FCF1D8;border-left:4px solid #E2A33C;border-radius:8px;'
        + 'padding:13px 15px;font-size:12.5px;color:#5A4405}'
      + '.manque{margin-top:12px;background:#FBE9E5;border-left:4px solid #C86A56;'
        + 'border-radius:8px;padding:13px 15px;font-size:12.5px;color:#7A2A1C}'
      + '.manque ul{margin:6px 0 0 18px}'
      + 'h2{font-size:14.5px;margin-top:24px;padding-bottom:5px;border-bottom:2px solid #ECE9F6;'
        + 'color:#3A3550}'
      + 'table{width:100%;border-collapse:collapse;margin-top:8px;font-size:13px}'
      + 'td{padding:8px 4px;border-bottom:1px solid #EDEAF6;vertical-align:top}'
      + 'td.k{width:38%;color:#6B6580;font-weight:700}'
      + 'td.v{font-weight:600}'
      + '.d{color:#6B6580;font-weight:500;font-size:12px}'
      + 'table.hor{margin-top:10px}'
      + 'table.hor th{text-align:left;background:#F4F1FB;color:#5A5280;font-size:11px;'
        + 'text-transform:uppercase;letter-spacing:.04em;padding:7px 8px}'
      + 'table.hor td{padding:7px 8px}'
      + 'p{font-size:13px;margin-top:8px}'
      + 'ul{margin:8px 0 0 20px;font-size:13px}'
      + 'li{margin-top:3px}'
      + '.vide{height:70px;border-bottom:1px solid #C8C3D6;margin-top:10px}'
      + '.sigs{display:flex;gap:18px;margin-top:30px;flex-wrap:wrap}'
      + '.sig{flex:1;min-width:240px;border:1px solid #E6E2F3;border-radius:12px;padding:13px 15px;'
        + 'break-inside:avoid;page-break-inside:avoid}'
      + '.sigt{font-size:10.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;'
        + 'color:#6B6580}'
      + '.nom{font-size:13.5px;font-weight:700;margin-top:6px}'
      + '.sigd{font-size:11.5px;color:#6B6580;margin-top:8px}'
      + '.pied{margin-top:26px;font-size:11px;color:#A8A3BE;text-align:center;line-height:1.7}'
      + '@page{margin:1.2cm}'
      + '@media print{.barre,.aide{display:none}body{padding:0;max-width:none}'
        + 'h2{page-break-after:avoid}tr{page-break-inside:avoid}'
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
      + '<h1>Projet de contrat de travail</h1>'
      + '<div class="sur">Assistante maternelle agréée · accueil de ' + esc(ou(nomEnfant, 20))
        + '</div>'
      + '<div class="projet"><b>Ce document est un projet, pas un contrat.</b> Il rassemble ce que'
        + ' l’application connaît de l’accueil. Avant signature, il doit être relu par les deux'
        + ' parties, complété, et vérifié au regard de la convention collective de la branche des'
        + ' particuliers employeurs et de l’emploi à domicile (IDCC 3239) et du code de l’action'
        + ' sociale et des familles. En cas de doute, le relais petite enfance ou le service de'
        + ' PMI renseigne gratuitement.</div>'
      + alerte
      + parties + enfantBloc + dureeBloc + remun + indem + conges + auto + rupture + annexes
      + signatures
      + '<div class="pied">Établi le ' + esc(this._dateDuJourFr())
        + ' à partir de la fiche de l’enfant.<br>Un exemplaire est remis à chaque partie.</div>'
      + '</body></html>';
  },

  /** La date du jour au format français, pour le pied du document. */
  _dateDuJourFr() {
    const d = new Date();
    return String(d.getDate()).padStart(2, '0')
      + '/' + String(d.getMonth() + 1).padStart(2, '0')
      + '/' + d.getFullYear();
  },
};
