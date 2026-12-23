export const KBELIA_ACRONYMS = new Set([
  'SSM',
  'MARA',
  'TEKUN',
  'B2B',
  'B2C',
  'F&B',
  'PDF',
  'QR',
  'FPX',
  'KPI',
  'SOP',
  'SME',
  'ICT',
  'UMK',
  'KBELIA',
  'K-BELIA',
  'PKP',
  'URL',
  'POS',
  'ROI',
  'SST',
  'FAQ',
  'MYR',
  'ATM',
  'JPN',
  'JKM',
  'PUNB',
  'MDEC',
  'MPKB',
  'PDPA',
  'SSL',
  'CVV',
  'CSV',
  'XLSX',
  'PNG',
  'JPG',
  'API',
  'LHDN',
  'KWSP',
  'MYKAD',
  'PBT',
  'JBSN',
  'KBS',
  'PKS',
  'PMKS',
  'OK',
  'BM',
  'EN'
]);

const ACRONYM_SPLIT_REGEX = /(\b(?:K-BELIA|F&B|B2B|B2C|[A-Z0-9]{2,8})\b)/g;

/**
 * Splits prose into plain text and recognized official acronyms so
 * <AcronymText /> can render acronyms with authentic small-caps styling.
 */
export function splitAcronymTokens(input: string): Array<{ text: string; isAcronym: boolean }> {
  if (!input) return [];
  const curly = toCurlyQuotes(input);
  const parts = curly.split(ACRONYM_SPLIT_REGEX);
  const result: Array<{ text: string; isAcronym: boolean }> = [];

  for (const part of parts) {
    if (!part) continue;
    if (KBELIA_ACRONYMS.has(part)) {
      result.push({ text: part, isAcronym: true });
    } else {
      result.push({ text: part, isAcronym: false });
    }
  }
  return result;
}

/**
 * Splits a filename into stem and extension (e.g. "Perjanjian_Sewaan.pdf" ->
 * { name: "Perjanjian_Sewaan", ext: ".pdf" }) so CSS flex truncation keeps
 * the extension permanently visible while truncating the stem.
 */
export function splitFileNameParts(fileName: string): { name: string; ext: string } {
  if (!fileName) return { name: '', ext: '' };
  const trimmed = fileName.trim();
  const lastDot = trimmed.lastIndexOf('.');
  if (lastDot <= 0 || lastDot === trimmed.length - 1) {
    return { name: trimmed, ext: '' };
  }
  const ext = trimmed.slice(lastDot);
  if (ext.length > 8 || /\s/.test(ext)) {
    return { name: trimmed, ext: '' };
  }
  return {
    name: trimmed.slice(0, lastDot),
    ext
  };
}

/**
 * Middle-truncates long reference codes, SSM numbers, and filenames while keeping
 * both the identifying prefix and unique trailing characters intact.
 */
export function middleTruncate(
  value: string,
  startChars = 10,
  endChars = 6
): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (trimmed.length <= startChars + endChars + 3) {
    return trimmed;
  }
  return `${trimmed.slice(0, startChars)}…${trimmed.slice(-endChars)}`;
}

/**
 * Converts all straight ASCII quotes and apostrophes into typographic curly quotes
 * and apostrophes (“ ” ‘ ’).
 */
export function toCurlyQuotes(input: string): string {
  if (!input) return '';
  return input
    .replace(/(^|[\s(\[{—–-])"([^\s"])/g, '$1“$2')
    .replace(/"/g, '”')
    .replace(/(^|[\s(\[{—–-])'([^\s'])/g, '$1‘$2')
    .replace(/'/g, '’');
}
