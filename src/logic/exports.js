/**
 * Exports : Excel (.xlsx), Word (.docx) et récapitulatif Pajemploi imprimable.
 *
 * Aucune bibliothèque externe : les fichiers Office sont des ZIP de XML
 * fabriqués à la main (voir lib/zip.js et lib/ooxml.js). C'est volontaire —
 * l'application doit rester un lot de fichiers statiques, sans dépendance.
 */

import { fmtEur, fmtH, MONTHS_FULL, fmtProrata } from '../lib/format.js';
import { makeZip } from '../lib/zip.js';
import { xmlEsc, sheetXml, wpara } from '../lib/ooxml.js';
import { REPERES } from '../data/reperes.js';

export default {
  printPaje() {
    const mk = this.state.pajeMonth || this.state.selMonth;
    const monthLabel = this.monthFull(mk);
    const esc = (s) => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    let tHr=0, tJp=0, tSal=0, tEnt=0, tRep=0, tKm=0, tInd=0, tTot=0;
    let rowsHtml = '';
    this.state.enfants.forEach(c => {
      if (!this.monthHasData(c.id, mk)) return;
      const b = this.monthBreakdown(c, mk);
      tHr+=b.hr; tJp+=b.jp; tSal+=b.salaire; tEnt+=b.entretien; tRep+=b.repas; tKm+=b.km; tInd+=b.indemn; tTot+=b.total;
      rowsHtml +=
        '<div class="card">'+
          '<div class="cardhead">'+esc(c.prenom+' '+c.nom)+'</div>'+
          '<div class="meta">'+fmtH(b.hr)+' déclarées · '+b.jp+' jour'+(b.jp>1?'s':'')+" d'activité</div>"+
          '<div class="salbox"><div class="sallbl">Salaire net à déclarer sur Pajemploi</div><div class="salval">'+fmtEur(b.salaire)+'</div><div class="salsub">'+fmtH(b.hr)+' au taux de '+fmtEur(b.taux)+'/h</div></div>'+
          // Mois incomplet : la note part chez les parents avec le récapitulatif,
          // sans quoi le montant réduit passerait pour une erreur de l'assistante.
          (fmtProrata(b.prorata) ? '<div class="prorata">' + esc(fmtProrata(b.prorata).long) + '</div>' : '') +
          '<table class="lines">'+
            '<tr><td>Indemnité d\'entretien</td><td>'+fmtEur(b.entretien)+'</td></tr>'+
            '<tr><td>Repas &amp; goûters</td><td>'+fmtEur(b.repas)+'</td></tr>'+
            '<tr><td>Frais kilométriques</td><td>'+fmtEur(b.km)+'</td></tr>'+
            '<tr class="sub"><td>Total indemnités (non salariales)</td><td>'+fmtEur(b.indemn)+'</td></tr>'+
          '</table>'+
          '<div class="totline"><span>Total à verser</span><span>'+fmtEur(b.total)+'</span></div>'+
        '</div>';
    });
    if (!rowsHtml) { window.alert("Aucune heure saisie pour ce mois. Saisissez des heures avant d'imprimer le récapitulatif."); return; }
    const totalHtml =
      '<div class="grandtotal">'+
        '<div class="gtrow"><span>Salaire net total à déclarer</span><span>'+fmtEur(tSal)+'</span></div>'+
        '<div class="gtrow small"><span>Total indemnités</span><span>'+fmtEur(tInd)+'</span></div>'+
        '<div class="gtrow big"><span>Total à verser — tous enfants</span><span>'+fmtEur(tTot)+'</span></div>'+
        '<div class="gtmeta">'+fmtH(tHr)+' au total · '+tJp+' jours d\'activité cumulés</div>'+
      '</div>';
    const today = new Date();
    const todayLabel = today.getDate()+' '+MONTHS_FULL[today.getMonth()].toLowerCase()+' '+today.getFullYear();
    const doc =
'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
'<title>Récapitulatif '+esc(monthLabel)+'</title>'+
'<style>'+
'*{box-sizing:border-box;margin:0;padding:0;}'+
'body{font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2A2540;background:#fff;padding:28px 22px 60px;line-height:1.5;}'+
'h1{font-size:22px;color:#5A4F9E;margin-bottom:2px;}'+
'.sub{color:#8C86A8;font-size:13px;font-weight:600;}'+
'.prorata{background:#FCF1D8;color:#6B4405;border-radius:9px;padding:9px 11px;font-size:12px;font-weight:700;line-height:1.45;margin-top:10px;}'+
'.note{margin:16px 0 22px;background:#F1EFFA;border-left:4px solid #9D7CDB;border-radius:8px;padding:12px 14px;font-size:12.5px;color:#5A5280;}'+
'.note b{color:#4A3F8A;}'+
'.card{border:1px solid #E6E2F3;border-radius:14px;padding:16px 18px;margin-bottom:16px;page-break-inside:avoid;}'+
'.cardhead{font-size:17px;font-weight:700;color:#3A3550;}'+
'.meta{font-size:12.5px;color:#8C86A8;font-weight:600;margin-top:2px;}'+
'.salbox{margin:12px 0;background:linear-gradient(150deg,#7C83DB,#9D7CDB);border-radius:12px;padding:14px 16px;color:#fff;}'+
'.sallbl{font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;opacity:.92;}'+
'.salval{font-size:28px;font-weight:800;line-height:1.1;margin-top:3px;}'+
'.salsub{font-size:12px;opacity:.9;margin-top:3px;}'+
'table.lines{width:100%;border-collapse:collapse;font-size:13.5px;}'+
'table.lines td{padding:6px 0;border-bottom:1px solid #F0EEF8;}'+
'table.lines td:last-child{text-align:right;font-weight:700;color:#3A3550;white-space:nowrap;}'+
'table.lines tr.sub td{font-weight:700;color:#6E6884;border-bottom:none;padding-top:8px;}'+
'.totline{display:flex;justify-content:space-between;align-items:center;margin-top:10px;padding-top:10px;border-top:2px solid #EDEAF6;font-family:inherit;font-size:16px;font-weight:800;color:#5A4F9E;}'+
'.grandtotal{border:2px solid #9D7CDB;border-radius:14px;padding:16px 18px;margin-top:6px;}'+
'.gtrow{display:flex;justify-content:space-between;font-size:14px;font-weight:700;color:#3A3550;padding:3px 0;}'+
'.gtrow.small{color:#8C86A8;font-size:13px;}'+
'.gtrow.big{font-size:18px;font-weight:800;color:#5A4F9E;border-top:1px solid #EDEAF6;margin-top:6px;padding-top:10px;}'+
'.gtmeta{font-size:12px;color:#8C86A8;font-weight:600;margin-top:6px;}'+
'.foot{margin-top:24px;font-size:11px;color:#A8A3BE;}'+
// Barre collante : sans bouton « Fermer », la page s'ouvrant dans une nouvelle
// fenêtre, il n'y a aucun moyen de revenir à l'application quand le navigateur
// n'affiche pas sa propre barre (téléphone, mode « écran d'accueil »).
'.barre{position:sticky;top:0;z-index:10;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 0 14px;background:#fff;}'+
'.barre button{border:none;border-radius:10px;padding:11px 17px;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;}'+
'.fermer{background:#F1EFF8;color:#5A5280;}'+
'.printbtn{background:#7C83DB;color:#fff;box-shadow:0 6px 16px -6px rgba(124,131,219,.7);}'+
'.aide{margin:0 0 14px;background:#FAEEDA;border-radius:10px;padding:10px 13px;font-size:12.5px;color:#633806;}'+
'@media print{.barre,.aide{display:none;}body{padding:0;}}'+
'</style></head><body>'+
'<div class="barre">'+
  // window.close() ne fonctionne que sur une fenêtre ouverte par script — c'est
  // notre cas. Si le navigateur le refuse, on affiche la marche à suivre.
  '<button class="fermer" onclick="window.close();setTimeout(function(){document.getElementById(\'aide\').hidden=false},600)">&#8592; Fermer</button>'+
  '<button class="printbtn" onclick="window.print()">Imprimer / PDF</button>'+
'</div>'+
'<div class="aide" id="aide" hidden>Votre navigateur n\'a pas pu fermer cette page. Fermez cet onglet pour revenir à l\'application.</div>'+
'<h1>Récapitulatif mensuel</h1>'+
'<div class="sub">'+esc(monthLabel)+' · édité le '+esc(todayLabel)+'</div>'+
'<div class="note"><b>À reporter sur Pajemploi :</b> le <b>salaire net</b> et le <b>nombre d\'heures</b> de chaque enfant. Les <b>indemnités</b> (entretien, repas, frais kilométriques) ne sont pas du salaire et ne se déclarent pas comme tel — elles s\'ajoutent au montant versé.</div>'+
rowsHtml+
totalHtml+
'<div class="foot">Document généré par l\'outil de gestion de l\'assistante maternelle. Montants indicatifs à vérifier avec votre contrat.</div>'+
'</body></html>';
    const w = window.open('', '_blank');
    if (!w) { window.alert("Veuillez autoriser l'ouverture des fenêtres pour imprimer le récapitulatif."); return; }
    w.document.open(); w.document.write(doc); w.document.close();
  },

  exportExcel() {
    const enc=new TextEncoder(); const year=this.state.recapYear;
    const children=this.state.enfants; const rg=this.state.reglages;
    const round=(n)=>Math.round((n||0)*100)/100;
    const S=(v)=>({t:'s',v:v}); const N=(v)=>({t:'n',v:round(v)});
    const OPT=(v)=>(v==null||v==='')?S(''):N(v);
    const rd=this.recapData(year);

    const s1=[];
    s1.push([S('RÉCAPITULATIF ANNUEL '+year)]);
    s1.push([S('Mois'), ...children.map(c=>S(c.prenom+' (dû)')), S('Total dû'), S('Déjà payé'), S('Reste à payer')]);
    rd.months.forEach(mo => {
      s1.push([S(MONTHS_FULL[mo.m-1]), ...children.map(c=>N(mo.hasData?mo.per[c.id]:0)), N(mo.hasData?mo.due:0), N(mo.paid), N(mo.reste)]);
    });
    s1.push([S('TOTAL '+year), ...children.map(c=>N(rd.perChildTotals[c.id])), N(rd.tDue), N(rd.tPaid), N(rd.tReste)]);

    const s2=[];
    s2.push([S('FICHES ENFANTS')]);
    s2.push(['Prénom','Nom','Date de naissance','Âge','Parent(s)','Téléphone','Email','Allergies / régime','Infos médicales / PAI','Jours & horaires','Début contrat','Fin contrat','Type année','Semaines/an','Heures/sem','Jours/sem','Taux perso (€)','Major. perso (%)','Entretien perso (€)','Repas midi perso (€)','Goûter perso (€)','Km perso (€)','Salaire mensualisé (€)'].map(S));
    children.forEach(c => {
      const pv=(k)=>(c.paie&&c.paie[k]!=null&&c.paie[k]!=='')?c.paie[k]:'';
      s2.push([
        S(c.prenom), S(c.nom), S(c.dateNaissance||''), S(this.ageFromDOB(c.dateNaissance)||''),
        S(this.libelleParents(c)), S(c.tel||''), S(c.email||''), S(c.allergies||''), S(c.infosMedicales||''),
        S(c.horaires||''), S(c.debutContrat||''), S(c.finContrat||'en cours'), S(c.typeAnnee||''),
        N(c.semaines||0), N(c.heuresSem||0), N(c.joursSem||0),
        OPT(pv('taux')), OPT(pv('major')), OPT(pv('entretien')), OPT(pv('midi')), OPT(pv('gouter')), OPT(pv('km')),
        N(this.salaireMensu(c)),
      ]);
    });

    const s3=[];
    s3.push([S('HEURES DÉTAILLÉES '+year)]);
    s3.push(['Enfant','Mois','Semaine','Lun','Mar','Mer','Jeu','Ven','Sam','Dim','Total semaine','Repas midi','Goûters','Km'].map(S));
    children.forEach(c => {
      for (let m=1;m<=12;m++) {
        const mk=year+'-'+String(m).padStart(2,'0');
        if (!this.monthHasData(c.id, mk)) continue;
        this.getWeeks(c.id, mk).forEach(w => {
          s3.push([S(c.prenom), S(MONTHS_FULL[m-1]), S(w.label), ...w.days.map(d=>N(d)), N(this.weekTotal(w)), N(w.midi), N(w.gouter), N(w.km)]);
        });
      }
    });

    const s4=[];
    s4.push([S('PAIEMENTS '+year)]);
    s4.push(['Enfant','Mois','Total dû (€)','Déjà payé (€)','Reste à payer (€)'].map(S));
    children.forEach(c => {
      for (let m=1;m<=12;m++) {
        const mk=year+'-'+String(m).padStart(2,'0');
        const paid=this.paidAmount(c.id, mk);
        if (!this.monthHasData(c.id, mk) && !(paid>0)) continue;
        const due=this.monthTotal(c, mk);
        s4.push([S(c.prenom), S(MONTHS_FULL[m-1]), N(due), N(paid), N(Math.max(0, due-paid))]);
      }
    });

    const s5=[];
    s5.push([S('RÉGLAGES PAR DÉFAUT')]);
    s5.push([S('Paramètre'), S('Valeur')]);
    s5.push([S('Taux horaire net / h'), N(rg.taux)]);
    s5.push([S('Majoration > 45 h/sem (%)'), N(rg.major)]);
    s5.push([S('Entretien / jour (€)'), N(rg.entretien)]);
    s5.push([S('Repas — midi (€)'), N(rg.midi)]);
    s5.push([S('Repas — goûter (€)'), N(rg.gouter)]);
    s5.push([S('Indemnité / km (€)'), N(rg.km)]);

    const sheets=[
      { name:'Récap annuel', rows:s1 },
      { name:'Fiches enfants', rows:s2 },
      { name:'Heures détaillées', rows:s3 },
      { name:'Paiements', rows:s4 },
      { name:'Réglages', rows:s5 },
    ].map((s,i) => ({ name:s.name.slice(0,31), id:i+1, rid:'rId'+(i+1), file:'xl/worksheets/sheet'+(i+1)+'.xml', xml:sheetXml(s.rows) }));

    const ctOverrides = sheets.map(s=>'<Override PartName="/'+s.file+'" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('');
    const wbSheets = sheets.map(s=>'<sheet name="'+xmlEsc(s.name)+'" sheetId="'+s.id+'" r:id="'+s.rid+'"/>').join('');
    const wbRels = sheets.map(s=>'<Relationship Id="'+s.rid+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+s.id+'.xml"/>').join('');

    const files=[
      { name:'[Content_Types].xml', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+ctOverrides+'</Types>') },
      { name:'_rels/.rels', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') },
      { name:'xl/workbook.xml', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+wbSheets+'</sheets></workbook>') },
      { name:'xl/_rels/workbook.xml.rels', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+wbRels+'</Relationships>') },
      ...sheets.map(s=>({ name:s.file, data:enc.encode(s.xml) })),
    ];
    const bytes=makeZip(files);
    const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download='Recap_assistante_maternelle_'+year+'.xlsx';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  },

  exportWord() {
    const enc=new TextEncoder();
    const en=this.getEn(this.state.selChild); if(!en) return;
    const list=this.obsList(en.id);
    const statusLabel = { acquis:'Acquis', encours:'En cours', nonobs:'Non observé', '':'—' };
    const catMap = { autonomie:{label:'Autonomie',color:'#085041'}, dev:{label:'Développement',color:'#3C3489'}, langage:{label:'Langage',color:'#712B13'} };
    let body='';
    body += wpara('Suivi du développement — ' + (en.prenom+' '+en.nom).trim(), { bold:true, size:36, after:60 });
    const ageReel=this.ageLabelMonths(this.chronoMonths(en.dateNaissance));
    const ageCorr=(en.premature && (+en.semainesAmenorrhee)>0) ? (' · âge corrigé : '+this.ageLabelMonths(this.correctedMonths(en))) : '';
    body += wpara('Né(e) le ' + (en.dateNaissance||'—') + ' · âge réel : ' + ageReel + ageCorr, { color:'#6E6884', size:20, after:40 });
    body += wpara('Langue(s) : ' + (en.langues||'—') + ' · Suivis en cours : ' + (en.suivis||'—'), { color:'#6E6884', size:20, after:120 });
    body += wpara('Repères indicatifs, jamais une norme : chaque enfant avance à son rythme.', { color:'#9892AE', size:18, after:160 });

    if (!list.length) {
      body += wpara("Aucune observation enregistrée pour cet enfant.", { color:'#6E6884', size:22 });
    }
    list.forEach((o, idx) => {
      if (idx>0) body += wpara('', { after:60 });
      body += wpara('Observation du ' + this.fmtObsDate(o.date), { bold:true, size:28, shade:'#E6F0E7', before:160, after:60 });
      body += wpara('Tranche de repères : ' + (o.range? o.range.replace('-',' à ')+' mois' : '—') + ' · âge : ' + this.ageLabelMonths(o.ageMonths), { color:'#6E6884', size:20, after:80 });
      const reps=REPERES[o.range]||{};
      ['autonomie','dev','langage'].forEach(catKey => {
        const cat=catMap[catKey]; const items=reps[catKey]||[];
        if (!items.length) return;
        body += wpara(cat.label, { bold:true, color:cat.color, size:24, before:120, after:40 });
        items.forEach((txt, i) => {
          const rk=catKey+'-'+i; const stt=o.statuses[rk]||'';
          body += wpara([{ t:'• '+txt+'  ' }, { t:'['+statusLabel[stt]+']', bold:true, color:(stt==='acquis'?'#27500A':stt==='encours'?'#633806':'#444441') }], { size:21, after:20 });
          const cm=(o.comments[rk]||'').trim();
          if (cm) body += wpara('    ↳ ' + cm, { color:'#5C5685', size:20, after:30 });
        });
      });
      const syn=(o.synthese||'').trim();
      body += wpara('Synthèse de l\'observation', { bold:true, size:24, before:120, after:40 });
      body += wpara(syn || '(non renseignée)', { color: syn?'#3A3550':'#9892AE', size:21, after:60 });
    });

    const docXml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>';
    const files=[
      { name:'[Content_Types].xml', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>') },
      { name:'_rels/.rels', data:enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>') },
      { name:'word/document.xml', data:enc.encode(docXml) },
    ];
    const bytes=makeZip(files);
    const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
    const url=URL.createObjectURL(blob);
    const safe=(en.prenom+'_'+en.nom).trim().replace(/[^a-zA-Z0-9_-]/g,'_') || 'enfant';
    const a=document.createElement('a'); a.href=url; a.download='Suivi_'+safe+'.docx';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  },
};
