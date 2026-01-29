// utils/filter.js

// 违禁词列表
const forbiddenWords = [
  '违禁品', '毒品', '枪支', '弹药', '爆炸物', '管制刀具',
  '假币', '假证', '盗版', '侵权', '赌博', '色情',
  '暴力', '恐怖', '反动', '敏感', '政治', '宗教',
  '诈骗', '传销', '作弊', '代考', '代写', '论文',
  '外挂', '破解', '黑客', '病毒', '木马', '钓鱼'
];

/**
 * 检查文本是否包含违禁词
 * @param {string} text - 要检查的文本
 * @returns {Object} - 检查结果
 */
export function checkForbiddenWords(text) {
  if (!text || typeof text !== 'string') {
    return { hasForbidden: false, forbiddenWords: [] };
  }

  const foundWords = [];
  for (const word of forbiddenWords) {
    if (text.includes(word)) {
      foundWords.push(word);
    }
  }

  return {
    hasForbidden: foundWords.length > 0,
    forbiddenWords: foundWords
  };
}

/**
 * 过滤文本中的违禁词
 * @param {string} text - 要过滤的文本
 * @param {string} replacement - 替换字符，默认为 *
 * @returns {string} - 过滤后的文本
 */
export function filterForbiddenWords(text, replacement = '*') {
  if (!text || typeof text !== 'string') {
    return text;
  }

  let filteredText = text;
  for (const word of forbiddenWords) {
    const regex = new RegExp(word, 'gi');
    const replacementStr = replacement.repeat(word.length);
    filteredText = filteredText.replace(regex, replacementStr);
  }

  return filteredText;
}

/**
 * 获取违禁词列表
 * @returns {Array} - 违禁词列表
 */
export function getForbiddenWords() {
  return [...forbiddenWords];
}
