const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'word' });

const functionWords = new Set([
  '的',
  '了',
  '是',
  '在',
  '和',
  '与',
  '及',
  '或',
  '而',
  '为',
  '以',
  '于',
  '对',
  '将',
  '把',
  '被',
  '这',
  '那',
  '其',
  '之',
  '从',
  '由',
  '等',
  '个',
  '种',
  '些',
  '上',
  '下',
  '中',
  '里',
]);

const genericTerms = new Set([
  '中国',
  '法律',
  '历史',
  '研究',
  '基础',
  '社会',
  '规定',
  '国家',
  '人民',
  '行政',
  '中华',
  '时期',
  '年月',
  '年月日',
  '发展',
  '政府',
  '通过',
  '主要',
  '内容',
  '制定',
  '经济',
  '中央',
  '基本',
  '方面',
  '地方',
  '特别',
  '全国',
  '包括',
  '关系',
  '实施',
  '作为',
  '政治',
  '年版',
  '年版第',
  '年版第页',
  '国民',
  '对于',
  '香港',
  '民主',
  '第一',
  '第二',
  '第三',
  '进行',
  '管理',
  '组织',
  '关于',
  '机关',
  '行为',
  '我国',
  '颁布',
  '代表',
  '政权',
  '规范',
  '共和国',
  '体系',
  '第页',
  '以及',
  '建立',
  '适用',
  '出版社',
  '建设',
  '活动',
  '同时',
  '具有',
  '统一',
  '形成',
  '会议',
  '提出',
  '程序',
  '认为',
  '社会主义',
  '改革',
  '问题',
  '记载',
  '文化',
  '根据',
  '可以',
  '成为',
  '必须',
  '影响',
  '民族',
  '工作',
  '委员',
  '革命',
  '中的',
  '需要',
  '一个',
  '南京',
  '主张',
  '作用',
  '维护',
  '不得',
  '体现',
  '草案',
  '二十',
  '方式',
  '实行',
  '不同',
  '其他',
  '临时',
  '保障',
  '一般',
  '形式',
  '以后',
  '一些',
  '执行',
  '其中',
  '当时',
  '成立',
  '最高',
  '公布',
  '具体',
  '特点',
  '负责',
  '近代',
  '设立',
  '地位',
  '确立',
  '开始',
  '一种',
  '实际',
  '行使',
  '以下',
  '直接',
  '大会',
  '要求',
  '产生',
  '各级',
  '治理',
  '人大',
  '审理',
  '总统',
  '理论',
  '地区',
  '处理',
  '相关',
  '部分',
  '明确',
  '实践',
  '这些',
  '以上',
  '独立',
  '生活',
  '修改',
  '不能',
  '分为',
  '没有',
  '范围',
  '阶级',
  '有权',
  '依据',
  '恢复',
  '利益',
  '等级',
  '决定',
  '政策',
  '体制',
  '一定',
  '因此',
  '情况',
  '完善',
  '家庭',
  '一百',
  '不断',
  '为了',
  '之间',
  '实现',
  '随着',
  '涉及',
  '坚持',
  '正式',
  '过程',
  '西方',
  '适应',
  '构成',
  '特色',
  '领导',
  '市场',
  '战争',
  '有关',
  '确定',
  '称为',
  '责任',
  '重大',
  '买卖',
  '解释',
  '变化',
  '自己',
  '这种',
  '重视',
  '逐渐',
  '大学',
  '以来',
  '所有',
  '也是',
  '例如',
  '及其',
  '发生',
  '结合',
  '限制',
  '传统',
  '共同',
  '维持',
  '强调',
]);

const domainTwoCharacterTerms = new Set([
  '夏朝',
  '商朝',
  '周朝',
  '秦朝',
  '汉朝',
  '唐朝',
  '宋朝',
  '元朝',
  '明朝',
  '清朝',
  '民国',
  '大清',
  '西周',
  '东周',
  '儒家',
  '法家',
  '道家',
  '墨家',
  '宗法',
  '礼制',
  '礼治',
  '礼法',
  '法治',
  '法制',
  '法典',
  '律令',
  '律例',
  '刑律',
  '刑罚',
  '死刑',
  '刑部',
  '司法',
  '立法',
  '行政',
  '审判',
  '法院',
  '诉讼',
  '约法',
  '民法',
  '刑法',
  '宪法',
  '法规',
  '法令',
  '权利',
  '义务',
  '婚姻',
  '契约',
  '物权',
  '主权',
  '罪名',
  '刑种',
]);

const domainCharacters = new Set('法律典礼刑讼判罪权令例约狱制检鞫谳勘审'.split(''));

const domainSuffixes = [
  '法律制度',
  '法律思想',
  '法律体系',
  '司法制度',
  '司法机构',
  '立法思想',
  '立法活动',
  '法律文献',
  '律疏议',
  '鞫谳分司',
  '翻异别勘制度',
  '翻异别勘',
  '鞫谳分司制度',
  '三司会审',
  '三司推事',
  '九卿会审',
  '奏谳',
  '读鞫',
  '乞鞫',
  '鞫狱',
  '分司',
  '别勘',
  '会审',
  '推事',
  '约法',
  '法典',
  '律例',
  '律令',
  '刑律',
  '刑罚',
  '罪名',
  '刑种',
  '制度',
  '思想',
  '原则',
  '主义',
  '学派',
  '体系',
  '机构',
  '程序',
  '诉讼',
  '审判',
  '司法',
  '立法',
  '变法',
  '法学',
  '法治',
  '法理',
  '宪法',
  '刑法',
  '民法',
  '行政法',
  '诉讼法',
  '法院',
  '法庭',
  '监狱',
  '宗法',
  '礼制',
  '礼治',
  '权利',
  '义务',
  '契约',
  '婚姻',
  '继承',
  '物权',
  '债权',
  '所有权',
  '条例',
];

const domainMarkers = [
  '法律',
  '司法',
  '立法',
  '刑法',
  '民法',
  '宪法',
  '诉讼',
  '审判',
  '刑罚',
  '宗法',
  '礼法',
  '鞫',
  '谳',
  '翻异',
  '别勘',
  '分司',
  '推事',
  '会审',
];

const lowSignalWords = new Set([
  '研究',
  '重要',
  '强调',
  '共同',
  '维持',
  '体现',
  '包括',
  '成为',
  '产生',
  '形成',
  '具有',
  '确立',
  '规定',
  '实行',
  '进行',
  '发展',
  '维护',
  '保障',
  '需要',
  '认为',
  '提出',
  '决定',
  '出现',
  '存在',
  '采用',
  '通过',
  '适用',
  '统一',
  '建立',
  '建设',
  '改革',
  '处理',
  '实现',
  '完成',
  '促进',
  '推动',
  '加强',
  '保持',
  '达到',
  '发生',
  '影响',
]);

const hanOnly = /^\p{Script=Han}+$/u;

function addCount(map, term, amount = 1) {
  map.set(term, (map.get(term) ?? 0) + amount);
}

function isOcrArtifact(term) {
  return /年版|出版|第页|页$/.test(term);
}

function isLowValueTerm(term) {
  if (genericTerms.has(term) || isOcrArtifact(term)) {
    return true;
  }
  if (/[的了是在和与为中及或而将于对被把等]$/.test(term)) {
    return true;
  }
  if (term.length === 2) {
    return !domainTwoCharacterTerms.has(term) && !domainCharacters.has(term.at(-1));
  }
  return false;
}

function scoreTerm(term, count, emphasisBonus) {
  const lengthFactor =
    term.length === 2 ? 0.1 :
    term.length === 3 ? 0.5 :
    term.length === 4 ? 0.8 :
    term.length === 5 ? 1.0 :
    1.2;
  const suffixBonus = domainSuffixes.some((suffix) => term.endsWith(suffix)) ? 300 : 0;
  const markerBonus = term.length >= 3 && domainMarkers.some((marker) => term.includes(marker)) ? 300 : 0;
  const dynastyBonus = /^(夏|商|周|秦|汉|魏晋|隋|唐|宋|元|明|清|民国|中华民国).*(律|法|典|制|例|令|思想|制度)$/.test(term) ? 150 : 0;
  return count * 10 * lengthFactor + emphasisBonus + suffixBonus + markerBonus + dynastyBonus;
}

function compareCandidates(left, right) {
  if (right.score !== left.score) {
    return right.score - left.score;
  }
  if (right.count !== left.count) {
    return right.count - left.count;
  }
  return left.term < right.term ? -1 : left.term > right.term ? 1 : 0;
}

export function extractTerms(text, options = {}) {
  const {
    limit = 100,
    minLength = 2,
    maxLength = 8,
    maxWordSpan = 4,
    seedTerms = [],
  } = options;

  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError('limit must be a positive integer');
  }

  const counts = new Map();
  const titleTerms = new Set();
  const emphasisBonuses = new Map();
  const seedSet = new Set(seedTerms.map((term) => term.trim()).filter(Boolean));

  for (const match of text.matchAll(/《([^》\n]{2,20})》/g)) {
    const title = match[1].trim();
    if (hanOnly.test(title) && title.length >= minLength && title.length <= maxLength) {
      titleTerms.add(title);
      emphasisBonuses.set(title, 300);
      addCount(counts, title);
    }
  }

  for (const match of text.matchAll(/["“]([^"”\n]{2,20})["”]/g)) {
    const phrase = match[1].trim();
    if (hanOnly.test(phrase) && phrase.length >= minLength && phrase.length <= maxLength) {
      emphasisBonuses.set(phrase, Math.max(emphasisBonuses.get(phrase) ?? 0, 200));
      addCount(counts, phrase);
    }
  }

  for (const rawSeed of seedTerms) {
    const seed = rawSeed.trim();
    if (!seed || !text.includes(seed)) {
      continue;
    }
    const occurrences = text.split(seed).length - 1;
    const previous = counts.get(seed) ?? 0;
    counts.set(seed, Math.max(previous, occurrences));
    emphasisBonuses.set(seed, Math.max(emphasisBonuses.get(seed) ?? 0, 1000));
  }

  const sentences = text.split(/[。！？!?；;\n]+/u);
  for (const sentence of sentences) {
    if (!sentence.trim()) {
      continue;
    }

    const words = [];
    for (const part of segmenter.segment(sentence)) {
      const value = part.segment.trim();
      if (part.isWordLike && hanOnly.test(value)) {
        words.push(value);
      }
    }

    const seen = new Set();
    for (let span = 1; span <= Math.min(maxWordSpan, words.length); span += 1) {
      for (let start = 0; start <= words.length - span; start += 1) {
        const slice = words.slice(start, start + span);
        if (slice.some((word) => functionWords.has(word) || lowSignalWords.has(word))) {
          continue;
        }

        const term = slice.join('');
        if (
          term.length < minLength ||
          term.length > maxLength ||
          isLowValueTerm(term) ||
          !hanOnly.test(term)
        ) {
          continue;
        }
        if (
          span >= 4 &&
          !domainMarkers.some((marker) => term.includes(marker)) &&
          !domainCharacters.has(term.at(-1))
        ) {
          continue;
        }
        seen.add(term);
      }
    }

    for (const term of seen) {
      addCount(counts, term);
    }
  }

  const ranked = [...counts.entries()]
    .map(([term, count]) => {
      return {
        term,
        count,
        score: scoreTerm(term, count, emphasisBonuses.get(term) ?? 0),
      };
    })
    .sort(compareCandidates);

  const dominatingCounts = new Map();
  const containingTermCounts = new Map();
  for (const candidate of ranked) {
    for (let length = 2; length < candidate.term.length; length += 1) {
      for (let start = 0; start + length <= candidate.term.length; start += 1) {
        const subterm = candidate.term.slice(start, start + length);
        const previous = dominatingCounts.get(subterm) ?? -1;
        if (candidate.count > previous) {
          dominatingCounts.set(subterm, candidate.count);
        }
        if (
          candidate.term.length >= 5 &&
          length >= 3 &&
          length <= 4 &&
          (candidate.term.startsWith(subterm) || candidate.term.endsWith(subterm))
        ) {
          containingTermCounts.set(
            subterm,
            Math.max(containingTermCounts.get(subterm) ?? 0, candidate.count),
          );
        }
      }
    }
  }

  const filtered = ranked.filter((candidate) => {
    if (seedSet.has(candidate.term)) {
      return true;
    }
    if (candidate.term.length >= 3 && candidate.term.length <= 4) {
      const longerCount = containingTermCounts.get(candidate.term) ?? 0;
      if (longerCount >= candidate.count * 0.5) {
        return false;
      }
    }
    return (dominatingCounts.get(candidate.term) ?? -1) < candidate.count;
  });

  return filtered.slice(0, limit);
}

