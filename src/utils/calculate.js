// Small safe parser (no eval): + - × ÷ ^ % √ π and brackets
export function calculate(input) {
  const src = input.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/[\s,=₹$€£¥]/g, "");
  let i = 0;
  const eat = (c) => src[i] === c && ++i;
  const fail = () => { throw new Error("Check the expression"); };
  const expr = () => {
    let v = term();
    for (;;) { const sign = eat("+") ? 1 : eat("-") ? -1 : 0;
      if (!sign) return v;
      const start = i, t = term();
      // 1200 + 18% means add 18 percent of 1200
      v += sign * (/^[\d.]+%$/.test(src.slice(start, i)) ? v * t : t); }
  };
  const term = () => {
    let v = unary();
    for (;;) { if (eat("*")) v *= unary(); else if (eat("/")) v /= unary(); else return v; }
  };
  const unary = () => (eat("-") ? -unary() : eat("√") ? Math.sqrt(unary()) : power());
  const power = () => { const v = postfix(); return eat("^") ? v ** unary() : v; };
  const postfix = () => { let v = primary(); while (eat("%")) v /= 100; return v; };
  const primary = () => {
    if (eat("(")) { const v = expr(); if (!eat(")")) fail(); return v; }
    if (eat("π")) return Math.PI;
    const m = src.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
    if (!m) fail();
    i += m[0].length;
    return Number(m[0]);
  };
  const result = expr();
  if (i < src.length || !Number.isFinite(result)) fail();
  return Number(result.toPrecision(12));
}

// Value of a sheet cell: empty is 0, a wrong expression is null
export function num(text) {
  if (!String(text).trim()) return 0;
  try { return calculate(String(text)); } catch { return null; }
}
