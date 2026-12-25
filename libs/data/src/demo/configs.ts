// Hand-written lookup configs: pages read names, precision and logos from these,
// so random values would not do.

const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" ${body}</svg>`)}`;

export const logo = (text: string, color: string) =>
  svg(
    `viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="${color}"/><text x="32" y="40" font-family="sans-serif" font-size="22" text-anchor="middle" fill="#fff">${text.slice(0, 3)}</text>`
  );

export const placeholderImage = svg(
  'viewBox="0 0 640 360"><rect width="640" height="360" fill="#dfe3e8"/><text x="320" y="190" font-family="sans-serif" font-size="32" text-anchor="middle" fill="#637381">Demo image</text>'
);

// code, english, persian, precision, color, unit, grams, karat
const CURRENCY_ROWS: [string, string, string, string, string, string | null, string | null, number | null][] = [
  ['IRR', 'Iranian Rial', 'ریال', '1', '#00a76f', null, null, null],
  ['GOLD18', 'Gold 18K', 'طلای ۱۸ عیار', '0.001', '#d4a017', 'gram', '1', 18],
  ['GOLD24', 'Gold 24K', 'طلای ۲۴ عیار', '0.001', '#e6b800', 'gram', '1', 24],
  ['XAUT', 'Tether Gold', 'تتر گلد', '0.0001', '#c9a227', null, null, null],
  ['SILVER999', 'Silver 999', 'نقره ۹۹۹', '0.01', '#9ea7ad', 'gram', '1', null],
  ['COIN_EMAMI', 'Emami Coin', 'سکه امامی', '1', '#c58f00', 'piece', '8.133', 22],
  ['COIN_HALF', 'Half Coin', 'نیم سکه', '1', '#b8860b', 'piece', '4.066', 22],
  ['COIN_QUARTER', 'Quarter Coin', 'ربع سکه', '1', '#a67c00', 'piece', '2.033', 22],
  ['USDT', 'Tether', 'تتر', '0.01', '#26a17b', null, null, null],
];

export const CURRENCY_CODES = CURRENCY_ROWS.map(([code]) => code);

export const currencies = Object.fromEntries(
  CURRENCY_ROWS.map(([code, english_name, persian_name, precision, color, unit, grams, karat]) => [
    code,
    {
      code,
      english_name,
      persian_name,
      precision,
      can_be_quote_currency: code === 'IRR',
      unit,
      unit_in_grams: grams,
      karat,
      logo_url: logo(code.replace('COIN_', '').replace('GOLD', 'G').replace('SILVER', 'S'), color),
    },
  ])
);

const BANK_ROWS = [
  ['MELLAT', 'Mellat', 'بانک ملت', '610433', '012', '#d11f2f'],
  ['MELLI', 'Melli', 'بانک ملی', '603799', '017', '#1c4f9c'],
  ['SADERAT', 'Saderat', 'بانک صادرات', '603769', '019', '#233a7d'],
  ['SAMAN', 'Saman', 'بانک سامان', '621986', '056', '#0089cf'],
  ['PASARGAD', 'Pasargad', 'بانک پاسارگاد', '502229', '057', '#c99700'],
  ['TEJARAT', 'Tejarat', 'بانک تجارت', '627353', '018', '#1f6fb2'],
];

export const banks = Object.fromEntries(
  BANK_ROWS.map(([code, english_name, persian_name, prefix, sheba, color]) => [
    code,
    {
      english_name,
      persian_name,
      card_prefix: [prefix],
      sheba_code: [sheba],
      logo_url: logo(code, color),
    },
  ])
);

const rejection = (rows: [string, string, string][]) =>
  Object.fromEntries(
    rows.map(([code, english_label, persian_label]) => [
      code,
      {
        code,
        english_label,
        persian_label,
        english_description: english_label,
        persian_description: persian_label,
      },
    ])
  );

export const rejectionTypes = rejection([
  ['BLURRY_IMAGE', 'Blurry image', 'تصویر ناخوانا است'],
  ['EXPIRED_DOCUMENT', 'Expired document', 'مدرک منقضی شده است'],
  ['MISMATCH', 'Information mismatch', 'اطلاعات مطابقت ندارد'],
]);

export const BRAND = { short: 'NG', color: '#c9a227' };

// Rough rial prices (gold and silver per gram, coins per piece), so tables
// and charts look like a real market.
export const PRICE_IRR: Record<string, number> = {
  IRR: 1,
  USDT: 1_100_000,
  XAUT: 2_700 * 1_100_000,
  PAXG: 2_700 * 1_100_000,
  GOLD18: 82_000_000,
  GOLD24: 109_000_000,
  GOLD_USED: 79_000_000,
  GOLD_MESGHAL: 355_000_000,
  SILVER999: 1_450_000,
  SILVER925: 1_340_000,
  COIN_EMAMI: 905_000_000,
  COIN_BAHAR_AZADI: 860_000_000,
  COIN_HALF: 480_000_000,
  COIN_QUARTER: 270_000_000,
  COIN_GRAMI: 140_000_000,
};
