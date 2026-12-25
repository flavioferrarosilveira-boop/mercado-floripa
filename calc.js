// Contas do painel. Nada aqui mexe na tela.
export const PADRAO = { bairro: '', m2: 50, pessoas: 1, modo: 'onibus', km: 20, dias: 22, kwh: 120, m3: 5, gas: 0.4, mercado: 'dieese', kml: 12 };
export const CAT = [['aluguel', 'Aluguel', '#1B5E9E'], ['condominio', 'Condomínio', '#D97A1E'], ['mercado', 'Supermercado', '#12876F'], ['transporte', 'Transporte', '#7A5CC0'], ['contas', 'Luz, água e gás', '#C0395B']];
export const MODOS = [['onibus', 'Ônibus'], ['gasolina', 'Carro a gasolina'], ['etanol', 'Carro a etanol'], ['diesel', 'Carro a diesel'], ['gnv', 'Carro a GNV'], ['eletrico', 'Elétrico, carregando em casa'], ['eletroposto', 'Elétrico, no eletroposto'], ['app', 'Uber ou 99'], ['taxi', 'Táxi']];
export const REDES = { dieese: 'Média da cidade (Dieese)', giassi: 'Giassi', atacadao: 'Atacadão', angeloni: 'Angeloni', bistek: 'Bistek' };

export const luz = (c, k) => { const L = c.luz, t = L.tarifa + L.bandeira, q = Math.max(L.minimo, k), p = i => t / ((1 - i) * (1 - L.pis)); return Math.min(q, 150) * p(L.icms1) + Math.max(0, q - 150) * p(L.icms2); };
export const kwhMais = c => (c.luz.tarifa + c.luz.bandeira) / ((1 - c.luz.icms2) * (1 - c.luz.pis)); // cada kWh a mais, acima de 150
export const agua = (c, m) => { let v = c.agua.fixa, de = 0; for (const [ate, p] of c.agua.faixas) { if (m > de) v += (Math.min(m, ate) - de) * p; de = ate; } return v; };
export const comb = (c, k) => c.combustivel.itens[k][1];
export const kmPorUn = s => ({ gasolina: s.kml, etanol: s.kml * .7, diesel: s.kml * .95, gnv: s.kml * 1.1, eletrico: 6.5, eletroposto: 6.5 });
export function porKm(c, s, modo) {
  const r = kmPorUn(s)[modo];
  if (modo === 'eletrico') return kwhMais(c) / r;
  if (modo === 'eletroposto') return c.eletrico.semi / r;
  return comb(c, modo) / r;
}
export const corridaApp = (c, km) => [c.app.min, c.app.max].map(([b, k]) => b + k * km);
export const corridaTaxi = (c, km, b = 'b1') => c.taxi.bandeirada + c.taxi[b] * km;
export function transporte(c, s, modo = s.modo) {
  const v = s.dias * 2, ida = s.km / 2;
  if (modo === 'onibus') return v * c.onibus.cartao;
  if (modo === 'app') { const [a, b] = corridaApp(c, ida); return v * (a + b) / 2; }
  if (modo === 'taxi') return v * corridaTaxi(c, ida);
  return s.km * s.dias * porKm(c, s, modo);
}
export const dados = (c, n) => { const b = c.aluguel.bairros.find(x => x[0] === n); return b ? { m2: b[1], cond: b[3] ?? c.condominio.m2, semCond: b[3] == null } : { m2: c.aluguel.media, cond: c.condominio.m2 }; };

/* Cesta de cada rede. Alimento que a rede não mostra entra pela média das outras. */
export function cestas(hist) {
  const u = hist?.at(-1); if (!u) return {}; const itens = Object.values(u.c), ks = [...new Set(itens.flatMap(Object.keys))], r = {};
  for (const k of ks) { let v = 0, est = []; for (const [n, e] of Object.entries(u.c)) { if (e[k]) v += e[k]; else { const o = Object.values(e); v += o.reduce((a, b) => a + b, 0) / o.length; est.push(n); } } r[k] = { v, est }; }
  return r;
}
export function mercado(ix, hist, k) { const c = cestas(hist); return k === 'dieese' || !c[k] ? ix.dieese.serie.at(-1)[1] : c[k].v; }
export function conta(c, ix, hist, s) {
  const b = dados(c, s.bairro), p = s.pessoas;
  const r = { aluguel: b.m2 * s.m2 / p, condominio: b.cond * s.m2 / p, mercado: mercado(ix, hist, s.mercado), transporte: transporte(c, s), luz: luz(c, s.kwh) / p, agua: agua(c, s.m3) * 2 / p, gas: comb(c, 'gas') * s.gas / p };
  r.contas = r.luz + r.agua + r.gas; r.total = r.aluguel + r.condominio + r.mercado + r.transporte + r.contas; return r;
}
