// Índices oficiais (IBGE e Banco Central) e histórico diário da cesta. Roda depois de atualizar.mjs.
import { readFile, writeFile } from 'node:fs/promises';
import { basica } from '../cesta.js';
const arq = n => new URL(`../data/${n}.json`, import.meta.url);
const ler = async (n, p) => { try { return JSON.parse(await readFile(arq(n), 'utf8')); } catch { return p; } };
const pega = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${new URL(u).host} respondeu ${r.status}`); return r.json(); };
const IBGE = 'https://servicodados.ibge.gov.br/api/v3/agregados/7060/periodos';
const BASE = {
  // vigência, valor (decretos federais)
  salario: [['2020-01', 1039], ['2020-02', 1045], ['2021-01', 1100], ['2022-01', 1212], ['2023-01', 1302], ['2023-05', 1320], ['2024-01', 1412], ['2025-01', 1518], ['2026-01', 1621], ['2027-01', 1743]],
  // Dieese, Florianópolis, novembro de cada ano: valor, % do mínimo líquido, minutos de trabalho. 2020 calculado a partir da nota de dezembro/2020.
  dieese: { mes: '2026-11', ano12: 24.70, necessario: 8556.34, serie: [[2020, 617.00, 63.83, 7794], [2021, 710.53, 69.83, 8527], [2022, 776.14, 69.23, 8453], [2023, 747.59, 61.23, 7476], [2024, 799.62, 61.22, 7475], [2025, 800.68, 57.02, 6962], [2026, 998.47, 66.59, 8131]] }
};
const ALIM = [[/^Arroz$/, 'Arroz'], [/^Feijão - preto$/, 'Feijão preto'], [/^Carnes$/, 'Carnes'], [/^Leite longa vida$/, 'Leite'], [/^Pão francês$/, 'Pão francês'], [/^Café moído$/, 'Café'], [/^Açúcar refinado$/, 'Açúcar'], [/^Óleo de soja$/, 'Óleo de soja'], [/^Manteiga$/, 'Manteiga'], [/^Farinha de trigo$/, 'Farinha de trigo'], [/^Batata-inglesa$/, 'Batata'], [/^Tomate$/, 'Tomate'], [/^Banana.*(água|caturra)/, 'Banana caturra'], [/^Banana - prata$/, 'Banana branca'], [/^Ovo de galinha$/, 'Ovos'], [/^Frango em pedaços$/, 'Frango em pedaços'], [/^Queijo$/, 'Queijo'], [/^Cebola$/, 'Cebola'], [/^Cenoura$/, 'Cenoura'], [/^Azeite de oliva$/, 'Azeite'], [/^Macarrão$/, 'Macarrão'], [/^Maçã$/, 'Maçã'], [/^Chocolate em barra e bombom$/, 'Chocolate'], [/^Cerveja$/, 'Cerveja'], [/^Refrigerante e água mineral$/, 'Refrigerante e água']];
const ind = { ...(await ler('indices', {})), ...BASE };
try {
  const j = (await pega(`${IBGE}/202001-209912/variaveis/63?localidades=N1[all]&classificacao=315[7169,7171]`))[0].resultados;
  const s = c => j.find(r => c in r.classificacoes[0].categoria).series[0].serie;
  const g = s('7169'), a = s('7171');
  ind.ipca = Object.keys(g).filter(m => isFinite(g[m]) && isFinite(a[m])).sort().map(m => [m.slice(0, 4) + '-' + m.slice(4), +g[m], +a[m]]);
  const t = (await pega(`${IBGE}/-1/variaveis/2265?localidades=N1[all]&classificacao=315[all]`))[0].resultados;
  const nome = r => Object.values(r.classificacoes[0].categoria)[0].replace(/^[\d.]+/, '').trim();
  const val = r => +Object.values(r.series[0].serie)[0];
  ind.itens = ALIM.map(([r, n]) => { const x = t.find(y => r.test(nome(y))); return x && isFinite(val(x)) ? [n, val(x)] : null; }).filter(Boolean);
  ind.itensMes = Object.keys(t[0].series[0].serie)[0].replace(/(\d{4})(\d\d)/, '$1-$2');
  ind.ano12 = { geral: val(t.find(y => nome(y) === 'Índice geral')), casa: val(t.find(y => nome(y) === 'Alimentação no domicílio')) };
  console.log(`IBGE: ${ind.ipca.length} meses, ${ind.itens.length} alimentos, até ${ind.itensMes}`);
} catch (e) { console.log('IBGE não respondeu, mantive o que havia:', e.message); }
try {
  const b = await pega('https://api.bcb.gov.br/dados/serie/bcdata.sgs.1619/dados/ultimos/3?formato=json');
  for (const x of b) { const m = x.data.slice(6) + '-' + x.data.slice(3, 5), v = +x.valor, ult = ind.salario.filter(s => s[0] <= m).at(-1); if (v > 1000 && v !== ult[1]) ind.salario.push([m, v]); }
  ind.salario.sort((x, y) => x[0] < y[0] ? -1 : 1);
} catch (e) { console.log('Banco Central não respondeu:', e.message); }
await writeFile(arq('indices'), JSON.stringify(ind));

const banco = await ler('precos'), hoje = new Date(banco.atualizado).toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' });
const c = basica(banco), h = (await ler('historico', [])).filter(x => x.d !== hoje);
h.push({ d: hoje, c: Object.fromEntries(c.linhas.map(l => [l.nome, Object.fromEntries(Object.entries(l.em).map(([k, e]) => [k, Math.round(e.v * 100) / 100]))])) });
await writeFile(arq('historico'), JSON.stringify(h));
console.log(`Histórico da cesta: ${h.length} dia(s).`, c.tot);
