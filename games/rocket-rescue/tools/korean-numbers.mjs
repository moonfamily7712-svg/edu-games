// Reads and writes Korean number text. Values are BigInt, because 조 numbers pass the safe integer limit.
const DIGIT = Object.fromEntries([...'영일이삼사오육칠팔구'].map((c, i) => [c, BigInt(i)]));
const SMALL = { 십: 10n, 백: 100n, 천: 1000n };
const BIG = { 만: 10n ** 4n, 억: 10n ** 8n, 조: 10n ** 12n };
const UNIT = /(원|개월|개|장|권|명|배|주|상자|km|m|대|그루|마리|번|병|점|kg|g|톤|자루|회|곳)$/;

export const PLACES = ['일', '십', '백', '천', '만', '십만', '백만', '천만', '억', '십억', '백억', '천억', '조', '십조', '백조', '천조'];
export const placeOf = name => PLACES.indexOf(name.trim());

/** '5억 80만', '구천팔십만' or '12345원' as a BigInt, or null when any part is not a number. */
export function parseKorean(text) {
  const s = String(text).trim().replace(UNIT, '').replace(/[\s,]/g, '');
  if (!s || !/^[0-9영일이삼사오육칠팔구십백천만억조]+$/.test(s)) return null;
  let total = 0n, group = 0n, digit = 0n, seen = false;
  for (const token of s.match(/\d+|\D/g)) {
    if (/\d/.test(token)) {
      digit = BigInt(token);
      seen = true;
    } else if (token in DIGIT) {
      digit = DIGIT[token];
      seen = true;
    } else if (token in SMALL) {
      group += (seen ? digit : 1n) * SMALL[token];
      digit = 0n;
      seen = false;
    } else {
      group += digit;
      total += (group || 1n) * BIG[token];
      group = 0n;
      digit = 0n;
      seen = false;
    }
  }
  return total + group + digit;
}

/** 1270000000000n as '1조 2700억', the way the skip-counting lesson writes it. */
export function mixedKorean(n) {
  const parts = [];
  for (const [name, size] of [['조', BIG.조], ['억', BIG.억], ['만', BIG.만], ['', 1n]]) {
    const part = n / size;
    if (part) parts.push(part + name);
    n %= size;
  }
  return parts.join(' ') || '0';
}

export const withCommas = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
