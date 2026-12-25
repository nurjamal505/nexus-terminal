// Character-by-character tokenizer; nothing is ever evaluated.
export function parse(input) {
  const tokens = [];
  let current = '', quote = null, started = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (c === '\\' && quote !== "'" && ['"', "'", '\\', ' '].includes(input[i + 1])) {
      current += input[++i]; started = true;
    } else if (quote) {
      if (c === quote) quote = null; else current += c;
    } else if (c === '"' || c === "'") {
      quote = c; started = true;
    } else if (/\s/.test(c)) {
      if (started) tokens.push(current);
      current = ''; started = false;
    } else { current += c; started = true; }
  }
  if (quote) throw new Error(`Unmatched ${quote} quote. Add the closing ${quote} and try again.`);
  if (started) tokens.push(current);
  return tokens;
}
