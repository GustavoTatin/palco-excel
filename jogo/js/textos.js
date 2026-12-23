/* Cavaleiro A1: Preenchimento Relâmpago (Ctrl + E). Descobre a regra pelos exemplos da coluna e escreve o resto como texto parado. */
(function (raiz) {
  "use strict";
  const CA1 = raiz.CA1 = raiz.CA1 || {}, Me = CA1.mesa, at = Me.at, nao = (M, t) => { M.aviso = t; return false; }, cheio = (v) => v !== null && v !== undefined && v !== "";
  const nome = (s) => s.toLowerCase().replace(/(^|[^a-zà-ú])([a-zà-ú])/g, (x, a, b) => a + b.toUpperCase()), lim = (s) => s.trim().replace(/ +/g, " ");
  const REGRAS = []; for (const sep of [" ", "-", "@", ".", ", ", "/", "x", ","]) { for (const k of [0, 1, 2]) REGRAS.push((s) => { const p = s.split(sep); return p.length > 1 ? p[k] : undefined; }); REGRAS.push((s) => { const p = s.split(sep); return p.length > 1 ? p[p.length - 1] : undefined; }); }
  REGRAS.push((s) => { const p = s.split(", "); return p.length === 2 ? p[1] + " " + p[0] : undefined; }, (s) => { const p = lim(s).split(" "); return p.length === 2 ? p[1] + ", " + p[0] : undefined; }, (s) => lim(s).split(" ").map((p) => p[0]).join("").toUpperCase(), (s) => s.replace(/\D/g, ""), lim, (s) => nome(lim(s)), (s) => lim(s).toUpperCase(), (s) => lim(s).toLowerCase(), (s) => s.toUpperCase(), (s) => s.toLowerCase());
  function relampago(M) {
    const a = at(M).a, s = Me.sel(M), c = s.ac; let o = c - 1; while (o >= 0 && a.vazia(s.ar, o) && a.vazia(Math.max(0, s.ar - 1), o)) o--; if (o < 0) return nao(M, "Não há coluna ao lado para copiar.");
    let r1 = s.ar, r2 = s.ar; while (r1 > 0 && !a.vazia(r1 - 1, o)) r1--; while (!a.vazia(r2 + 1, o)) r2++; r1++; const ex = [], falta = []; for (let r = r1; r <= r2; r++) (cheio(a.valor(r, c)) ? ex : falta).push(r);
    if (!ex.length) return nao(M, "Falta o exemplo. Escreva o primeiro e use Ctrl + E."); if (!falta.length) return nao(M, "A coluna já está completa.");
    const f = REGRAS.find((g) => ex.every((r) => String(g(String(a.valor(r, o)))) === String(a.valor(r, c)))); if (!f) return nao(M, "O Excel não achou o padrão desse exemplo."); const num = typeof a.valor(ex[0], c) === "number";
    falta.forEach((r) => { const v = f(String(a.valor(r, o))); if (v !== undefined) a.escreveValor(r, c, num ? +v : v); }); M.pasta.marcaSujo(); M.pasta.garante(); return true;
  }
  const passo = (M, p) => p === "Ctrl+E" ? relampago(M) : undefined;
  Object.assign(CA1, { textos: { passo, mostra: () => null, estado: () => [], foto: () => null, volta: () => {} } });
  if (typeof module !== "undefined") module.exports = CA1;
})(typeof window !== "undefined" ? window : globalThis);
