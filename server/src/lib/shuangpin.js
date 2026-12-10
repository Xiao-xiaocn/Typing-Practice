/**
 * 小鹤双拼编码生成器
 * 规则：声母 zh -> v / ch -> i / sh -> u，其余声母取原字母；
 * 韵母按小鹤方案映射，零声母音节 = 韵母首字母 + 韵母键。
 */
const INITIAL_MAP = {
  zh: 'v',
  ch: 'i',
  sh: 'u',
};

const FINAL_MAP = {
  a: 'a', o: 'o', e: 'e', i: 'i', u: 'u', v: 'v',
  ai: 'd', ei: 'w', ui: 'v', ao: 'c', ou: 'z', iu: 'q',
  ie: 'p', ue: 't', ve: 't', er: 'r',
  an: 'j', en: 'f', in: 'b', un: 'y', vn: 'y',
  ang: 'h', eng: 'g', ing: 'k', ong: 's',
  ian: 'm', uan: 'r', van: 'r', uang: 'l', iang: 'l', iong: 's',
  ua: 'x', ia: 'x', uo: 'o', uai: 'k', iao: 'n',
};

const INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l',
  'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];

/** 去声调、统一 ü 写法，返回纯拼音 */
export function normalizePinyin(raw) {
  if (!raw) return '';
  return String(raw)
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[0-9]/g, '')
    .replace(/ü/g, 'v')
    .replace(/u:/g, 'v');
}

/** 单音节拼音 -> 小鹤双拼编码（两码） */
export function toShuangpin(raw) {
  const pinyin = normalizePinyin(raw);
  if (!pinyin) return '';

  if (!/^[a-z]+$/.test(pinyin)) return pinyin;

  // 单韵母
  if (pinyin.length === 1) {
    return pinyin + pinyin;
  }

  const startsWithVowel = /^[aoe]/.test(pinyin);
  if (startsWithVowel) {
    // 零声母：韵母首字母 + 韵母键
    return pinyin[0] + (FINAL_MAP[pinyin] || pinyin.slice(-1));
  }

  let initial = '';
  let final = '';
  const two = pinyin.slice(0, 2);
  if (INITIAL_MAP[two]) {
    initial = INITIAL_MAP[two];
    final = pinyin.slice(2);
  } else if (INITIALS.includes(pinyin[0])) {
    initial = pinyin[0];
    final = pinyin.slice(1);
  } else {
    return pinyin.slice(0, 2);
  }

  // j / q / x / y 后的 u 实为 ü
  if (final === 'u' && ['j', 'q', 'x', 'y'].includes(pinyin[0])) {
    final = 'v';
  }
  if (final === 'ue' && ['j', 'q', 'x', 'y'].includes(pinyin[0])) {
    final = 've';
  }

  if (!final) return initial + initial;
  const key = FINAL_MAP[final];
  if (key) return initial + key;

  // 兜底：取韵母末字母
  return initial + final.slice(-1);
}

/** 中文句子 + 拼音数组 -> 双拼 token 列表 */
export function buildShuangpinTokens(chars, pinyins) {
  const list = Array.from(String(chars || '').replace(/\s+/g, ''));
  return list.map((char, i) => ({
    char,
    pinyin: pinyins?.[i] || '',
    code: toShuangpin(pinyins?.[i] || ''),
  }));
}
