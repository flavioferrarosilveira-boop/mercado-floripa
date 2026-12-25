// Contas do painel. Nada aqui mexe na tela.
export const PADRAO = { bairro: '', m2: 100, pessoas: 1, escola: '', modo: 'onibus', km: 20, dias: 22, kwh: 120, m3: 5, gas: 0.4, mercado: 'dieese', almoco: 'completa', kml: 12, vcarro: 80000, vmoto: 18000, cc: 'ate200' };
export const CAT = [['aluguel', 'Aluguel', '#1B5E9E'], ['predio', 'Condomínio e IPTU', '#D97A1E'], ['comida', 'Alimentação', '#12876F'], ['transporte', 'Transporte', '#7A5CC0'], ['contas', 'Luz, água e gás', '#C0395B'], ['escola', 'Escola', '#0C7FA6']];
export const ALMOCO = [['', 'Leva comida de casa'], ['quilo', 'Prato por quilo, sem bebida'], ['completa', 'Refeição completa, média']];
export const almoco = (c, s, preco) => s.almoco === 'completa' ? (preco ?? c.almoco.completa) * s.dias : s.almoco === 'quilo' ? c.almoco.quilo * s.dias : 0;
export const FAIXAS = [[100, 'De 50 a 100 m²'], [150, 'De 110 a 150 m²'], [200, 'De 160 a 200 m²'], [250, 'Mais de 200 m²']];
export const MODOS = [['onibus', 'Ônibus'], ['gasolina', 'Carro a gasolina'], ['etanol', 'Carro a etanol'], ['diesel', 'Carro a diesel'], ['gnv', 'Carro a GNV'], ['eletrico', 'Elétrico, carregando em casa'], ['eletroposto', 'Elétrico, no eletroposto'], ['moto', 'Moto'], ['app', 'Uber ou 99'], ['taxi', 'Táxi']];
export const REDES = { dieese: 'Média da cidade (Dieese)', giassi: 'Giassi', atacadao: 'Atacadão', angeloni: 'Angeloni', bistek: 'Bistek' };

export const luz = (c, k) => { const L = c.luz, t = L.tarifa + L.bandeira, q = Math.max(L.minimo, k), p = i => t / ((1 - i) * (1 - L.pis)); return Math.min(q, 150) * p(L.icms1) + Math.max(0, q - 150) * p(L.icms2); };
export const kwhMais = c => (c.luz.tarifa + c.luz.bandeira) / ((1 - c.luz.icms2) * (1 - c.luz.pis)); // cada kWh a mais, acima de 150
export const agua = (c, m) => { let v = c.agua.fixa, de = 0; for (const [ate, p] of c.agua.faixas) { if (m > de) v += (Math.min(m, ate) - de) * p; de = ate; } return v; };
export const comb = (c, k) => c.combustivel.itens[k][1];
export const kmPorUn = s => ({ gasolina: s.kml, etanol: s.kml * .7, diesel: s.kml * .95, gnv: s.kml * 1.1, eletrico: 6.5, eletroposto: 6.5, moto: 35 });
export function porKm(c, s, modo) {
  const r = kmPorUn(s)[modo];
  if (modo === 'eletrico') return kwhMais(c) / r;
  if (modo === 'eletroposto') return c.eletrico.semi / r;
  return comb(c, modo === 'moto' ? 'gasolina' : modo) / r;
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

/* Custos do veículo que não dependem de rodar, por ano: [IPVA, licenciamento, seguro] */
export const temVeiculo = m => !['onibus', 'app', 'taxi'].includes(m);
export function fixos(c, s, modo = s.modo) {
  const V = c.veiculo; if (!temVeiculo(modo)) return [0, 0, 0];
  if (modo === 'moto') return [s.cc === 'ate200' ? 0 : s.vmoto * V.ipvaMoto, V.licenca, 0];
  return [s.vcarro * V.ipva, V.licenca, (V.seguroH + V.seguroM) / 2];
}
export const aliqIptu = (c, m2) => c.iptu.faixas.find(f => m2 <= f[0])[1];
export const serieEscola = (c, k) => c.escola.series.find(x => x[0] === k);
export function conta(c, ix, hist, s) {
  const b = dados(c, s.bairro), p = s.pessoas, f = fixos(c, s), e = serieEscola(c, s.escola);
  const i = { aluguel: b.m2 * s.m2 / p, condominio: b.cond * s.m2 / p, iptu: c.iptu.m2 * s.m2 / p, lixo: c.iptu.lixo / p, mercado: mercado(ix, hist, s.mercado), almoco: almoco(c, s), rodar: transporte(c, s), ipva: f[0] / 12, licenca: f[1] / 12, seguro: f[2] / 12, luz: luz(c, s.kwh) / p, agua: agua(c, s.m3) * 2 / p, gas: comb(c, 'gas') * s.gas / p, escola: e ? e[4] : 0 };
  return somar(i);
}
function somar(i) {
  const r = { i, aluguel: i.aluguel, predio: i.condominio + i.iptu + i.lixo, comida: i.mercado + i.almoco, transporte: i.rodar + i.ipva + i.licenca + i.seguro, contas: i.luz + i.agua + i.gas, escola: i.escola };
  r.total = CAT.reduce((a, [k]) => a + r[k], 0); return r;
}

/* Quanto cada gasto valia em um ano, em relação a hoje. Usa Florianópolis quando existe e IBGE (Brasil) quando não. */
export function fator(c, X, k, ano, s) {
  const h = c.hist, n = h.anos.indexOf(ano), u = h.anos.length - 1, r = L => L[n] / L[u], ib = q => X.ipca5[q][ano] / X.ipca5[q][h.anos[u]], anp = q => X.anp.fln[q][ano][0] / X.anp.fln[q][h.anos[u]][0], ag = v => v[0] + 5 * v[1], tx = v => v[0] + s.km / 2 * v[1];
  switch (k) {
    case 'aluguel': case 'iptu': case 'luz': return r(h[k]);
    case 'lixo': return ib('geral');
    case 'condominio': return ib('condominio');
    case 'mercado': { const D = X.ix.dieese.serie, q = a => D.find(x => x[0] === a)[1]; return q(ano) / q(h.anos[u]); }
    case 'almoco': return s.almoco === 'quilo' ? ib('refeicao') : r(h.refeicao);
    case 'agua': return ag(h.agua[n]) / ag(h.agua[u]);
    case 'gas': return anp('gas');
    case 'ipva': return ib(s.modo === 'moto' ? 'moto' : 'carro_usado');
    case 'licenca': case 'seguro': return ib(k);
    case 'escola': return ib(serieEscola(c, s.escola)?.[2] || 'fundamental');
    case 'rodar': return s.modo === 'onibus' ? r(h.onibus) : s.modo === 'taxi' ? tx(h.taxi[n]) / tx(h.taxi[u]) : s.modo === 'app' ? ib('app') : s.modo.startsWith('eletr') ? r(h.luz) : anp(s.modo === 'moto' ? 'gasolina' : s.modo);
  }
}
export function contaAno(c, X, hist, s, ano) { const a = conta(c, X.ix, hist, s).i, o = {}; for (const k in a) o[k] = a[k] ? a[k] * fator(c, X, k, ano, s) : 0; return somar(o); }

/* O mesmo padrão de vida em três lugares. Só entra o que tem pesquisa comparável nos três. */
export function comparar(c, X, s, onde) {
  const p = s.pessoas, q = c.comparar[onde], g = X.geral?.[onde], cd = onde === 'fln' ? c : { ...c, luz: { ...c.luz, tarifa: q.luz ?? c.luz.tarifa }, onibus: { ...c.onibus, cartao: q.onibus }, combustivel: { ...c.combustivel, itens: Object.fromEntries(Object.entries(c.combustivel.itens).map(([k, v]) => [k, [v[0], g?.[k] ?? v[1]]])) } };
  const r = { aluguel: (q?.aluguel ?? c.aluguel.media) * s.m2 / p, mercado: q?.mercado ?? X.ix.dieese.serie.at(-1)[1], almoco: almoco(c, s, onde === 'fln' ? undefined : c.almoco[onde]), transporte: transporte(cd, s), contas: (luz(cd, s.kwh) + (q?.agua ? q.agua * Math.max(10, s.m3) : agua(c, s.m3) * 2) + comb(cd, 'gas') * s.gas) / p };
  r.comida = r.mercado + r.almoco; r.total = r.aluguel + r.comida + r.transporte + r.contas; return r;
}
