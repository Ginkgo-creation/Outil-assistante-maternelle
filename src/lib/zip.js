/**
 * Écriture d'une archive ZIP en mémoire, sans bibliothèque externe.
 *
 * Utilisé par les exports Excel (.xlsx) et Word (.docx) : ces formats sont des
 * ZIP contenant du XML. Les fichiers sont stockés SANS compression (méthode 0),
 * ce qui suffit largement pour quelques kilo-octets de XML et évite d'embarquer
 * un compresseur.
 *
 * Repris à l'identique de l'application d'origine.
 */

// Table CRC-32 construite une seule fois, à la première utilisation.
let crcTable = null;

export function crc32(buf) {
  if (!crcTable) {
    crcTable = [];
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ crcTable[(crc ^ buf[i]) & 0xFF];
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

/**
 * @param {{ name: string, data: Uint8Array }[]} files
 * @returns {Uint8Array} l'archive ZIP complète
 */
export function makeZip(files) {
  const enc = new TextEncoder(); const chunks = []; const central = []; let offset = 0;
  const u16 = (n) => [n & 0xFF, (n >> 8) & 0xFF];
  const u32 = (n) => [n & 0xFF, (n >> 8) & 0xFF, (n >> 16) & 0xFF, (n >>> 24) & 0xFF];
  files.forEach(f => {
    const nameBytes = enc.encode(f.name); const data = f.data; const crc = crc32(data); const size = data.length;
    const local = [].concat(u32(0x04034b50), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(size), u32(size), u16(nameBytes.length), u16(0));
    chunks.push(new Uint8Array(local), nameBytes, data);
    const cd = [].concat(u32(0x02014b50), u16(20), u16(20), u16(0), u16(0), u16(0), u16(0), u32(crc), u32(size), u32(size), u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset));
    central.push(new Uint8Array(cd), nameBytes);
    offset += local.length + nameBytes.length + size;
  });
  let cdSize = 0; central.forEach(c => cdSize += c.length);
  const eocd = [].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cdSize), u32(offset), u16(0));
  const all = [...chunks, ...central, new Uint8Array(eocd)];
  let total = 0; all.forEach(a => total += a.length);
  const out = new Uint8Array(total); let p = 0; all.forEach(a => { out.set(a, p); p += a.length; });
  return out;
}
