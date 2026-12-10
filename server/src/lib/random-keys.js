/**
 * 随机键位关卡：每次加载服务器时生成一组新的练习字符
 */
const RANDOM_KEY_SETS = {
  'keys-random-home': 'asdfjkl;',
  'keys-random-alpha': 'abcdefghijklmnopqrstuvwxyz',
  'keys-random-mixed': 'abcdefghijklmnopqrstuvwxyz0123456789;,.=-/',
};

function randomGroup(chars, size) {
  let group = '';
  let prev = '';
  for (let i = 0; i < size; i += 1) {
    let ch = chars[Math.floor(Math.random() * chars.length)];
    if (ch === prev && chars.length > 1) {
      ch = chars[(chars.indexOf(ch) + 1) % chars.length];
    }
    group += ch;
    prev = ch;
  }
  return group;
}

export function buildRandomKeyText(levelId) {
  const chars = RANDOM_KEY_SETS[levelId];
  if (!chars) return '';
  const groupSize = levelId === 'keys-random-mixed' ? 6 : 5;
  const groups = [];
  for (let i = 0; i < 11; i += 1) {
    groups.push(randomGroup(chars, groupSize));
  }
  return groups.join(' ');
}

export function isRandomKeyLevel(levelId) {
  return Boolean(RANDOM_KEY_SETS[levelId]);
}
