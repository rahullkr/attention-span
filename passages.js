(function (root) {
  const ranges = { short: [80, 180], medium: [180, 350], long: [350, 650] };
  function count(text) { return (text.match(/\b[\w’'-]+\b/g) || []).length; }
  function complexity(text) {
    const words = text.match(/[a-z]+(?:'[a-z]+)?/gi) || [];
    if (!words.length) return 1;
    const sentences = Math.max(1, (text.match(/[.!?]+(?:\s|$)/g) || []).length);
    const longWords = words.filter(w => w.length >= 8).length / words.length;
    return Math.max(1, Math.min(10, Math.round((words.length / sentences - 6) / 3 + longWords * 12)));
  }
  function select(text, length, difficulty) {
    const [min, max] = ranges[length] || ranges.medium;
    const blocks = text.replace(/\r\n/g, '\n').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim());
    const candidates = [];
    for (let i = 0; i < blocks.length; i++) {
      let group = [];
      for (let j = i; j < Math.min(blocks.length, i + 25); j++) {
        const p = blocks[j];
        if (p.length < 30 || /^(chapter|contents|illustration|page\s+\d+)\b/i.test(p)) break;
        group.push(p);
        const words = count(group.join(' '));
        if (words > max) break;
        if (words >= min && /[.!?][”’"']?$/.test(p)) {
          const excerpt = group.join('\n\n');
          candidates.push({ text: excerpt, paragraphs: [...group], wordCount: words, estimatedDifficulty: complexity(excerpt) });
          break;
        }
      }
    }
    if (!candidates.length) return null;
    candidates.sort((a, b) => Math.abs(a.estimatedDifficulty - difficulty) - Math.abs(b.estimatedDifficulty - difficulty));
    return candidates[Math.floor(Math.random() * Math.min(5, candidates.length))];
  }
  const api = { ranges, count, complexity, select };
  if (typeof module !== 'undefined') module.exports = api;
  else root.PassageTools = api;
})(globalThis);
