/**
 * Fabrication du XML des formats Office (OOXML), sans bibliothèque externe.
 *  - `sheetXml` : une feuille de calcul Excel à partir de lignes de cellules
 *    `{ t:'n'|'s', v }` ;
 *  - `wpara` : un paragraphe Word (`<w:p>`) avec gras / couleur / fond.
 */

// ---- Excel (.xlsx) export, no external libs ----
export function xmlEsc(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }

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
