/**
 * Fabrication du XML des formats Office (OOXML), sans bibliothèque externe.
 *  - `sheetXml` : une feuille de calcul Excel à partir de lignes de cellules
 *    `{ t:'n'|'s', v }` ;
 *  - `wpara` : un paragraphe Word (`<w:p>`) avec gras / couleur / fond.
 */

// ---- Excel (.xlsx) export, no external libs ----
/**
 * Échappement du texte destiné au XML.
 *
 * ⚠️ **Les caractères de contrôle sont RETIRÉS, et c'est le point important.**
 * XML 1.0 les interdit — sauf la tabulation, le saut de ligne et le retour
 * chariot. Un seul d'entre eux rend le document impossible à analyser, et Excel
 * comme Word refusent alors le fichier, sans dire pourquoi. Ils n'arrivent pas
 * au clavier, mais un copier-coller depuis un PDF ou un courriel en produit.
 *
 * Le trou a été trouvé en écrivant la suite 28 : ce module n'avait aucun test
 * (§5.7), et une fiche enfant contenant un caractère collé suffisait à rendre
 * l'export inouvrable.
 *
 * L'apostrophe n'est PAS échappée, et n'a pas à l'être : tous les attributs
 * produits ici sont délimités par des guillemets droits.
 */
export function xmlEsc(s) {
  return String(s)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function colLetter(i) { let s=''; i++; while(i>0){ const m=(i-1)%26; s=String.fromCharCode(65+m)+s; i=Math.floor((i-1)/26);} return s; }

export function sheetXml(rows) {
  let sd='';
  rows.forEach((cells,ri) => {
    const r=ri+1; let rowXml='<row r="'+r+'">';
    cells.forEach((cell,ci) => {
      const ref=colLetter(ci)+r;
      const isNum = cell.t==='n' && cell.v!=='' && cell.v!=null && !isNaN(cell.v);
      if (isNum) rowXml+='<c r="'+ref+'"><v>'+cell.v+'</v></c>';
      else rowXml+='<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xmlEsc(cell.v==null?'':cell.v)+'</t></is></c>';
    });
    rowXml+='</row>'; sd+=rowXml;
  });
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+sd+'</sheetData></worksheet>';
}

// ---- Word (.docx) export of Suivi (observations) ----
export function wpara(text, opts) {
  opts = opts || {};
  const sz = opts.size || 22; // half-points
  const runs = (Array.isArray(text) ? text : [{ t:text }]).map(r => {
    const props = [];
    if (opts.bold || r.bold) props.push('<w:b/>');
    if (opts.color || r.color) props.push('<w:color w:val="'+((opts.color||r.color)).replace('#','')+'"/>');
    props.push('<w:sz w:val="'+sz+'"/>');
    props.push('<w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/>');
    return '<w:r><w:rPr>'+props.join('')+'</w:rPr><w:t xml:space="preserve">'+xmlEsc(r.t)+'</w:t></w:r>';
  }).join('');
  const pPr = [];
  if (opts.shade) pPr.push('<w:shd w:val="clear" w:fill="'+opts.shade.replace('#','')+'"/>');
  pPr.push('<w:spacing w:before="'+(opts.before||40)+'" w:after="'+(opts.after||40)+'"/>');
  if (opts.heading) pPr.push('<w:outlineLvl w:val="'+opts.heading+'"/>');
  return '<w:p><w:pPr>'+pPr.join('')+'</w:pPr>'+runs+'</w:p>';
}
