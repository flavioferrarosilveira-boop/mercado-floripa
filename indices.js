// Aba Índices
import { basica } from './cesta.js';
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesTxt = m => `${MES[+m.slice(5) - 1]} de ${m.slice(0, 4)}`;
const n1 = v => Math.abs(v).toFixed(1).replace('.', ',');
const sin = v => (v < 0 ? '−' : '+') + n1(v) + '%';
const hm = min => `${Math.floor(min / 60)}h${String(Math.round(min % 60)).padStart(2, '0')}`;
const COR = { casa: '#c8102e', sal: '#1d5fa8', geral: '#8a7a00' };
const salarioEm = (s, m) => s.filter(x => x[0] <= m).at(-1)[1];
const barra = (nome, v, mx, txt, cor = '', ob = '') => `<div class="ln"><span class="nm">${nome}</span><span><span class="br" style="width:${(Math.abs(v) / mx * 100).toFixed(1)}%;${cor ? `background:${cor}` : ''}"></span></span><span class="vl">${txt}</span>${ob ? `<span class="ob">${ob}</span>` : ''}</div>`;
let pontos = null;

function linhas(series, rotulos, W = 360, H = 210) { // series: [{nome, cor, v:[]}]
  const L = 30, Dr = 44, T = 10, B = 22, todos = series.flatMap(s => s.v), mn = Math.floor(Math.min(...todos) / 20) * 20, mx = Math.ceil(Math.max(...todos) / 20) * 20;
  const n = rotulos.length, x = i => L + i / Math.max(1, n - 1) * (W - L - Dr), y = v => T + (mx - v) / (mx - mn || 1) * (H - T - B);
  const fins = series.map(s => ({ s, y: y(s.v.at(-1)) })).sort((a, b) => a.y - b.y); fins.forEach((f, i) => { if (i && f.y - fins[i - 1].y < 15) f.y = fins[i - 1].y + 15; });
  const passo = (mx - mn) / 20 > 5 ? 40 : 20, gr = []; for (let v = mn; v <= mx; v += passo) gr.push(v);
  pontos = { series, rotulos, x, y, W, H, T, B, L, Dr };
  return `<div class="chave">${series.map(s => `<span><i style="background:${s.cor}"></i>${s.nome}</span>`).join('')}</div><div class="leit" id="g-leit">Passe o dedo no gráfico para ver cada mês.</div>
  <svg id="g-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${series.map(s => `${s.nome}: de 100 para ${Math.round(s.v.at(-1))}`).join('; ')}">
  ${gr.map(v => `<line x1="${L}" x2="${W - Dr}" y1="${y(v)}" y2="${y(v)}" stroke="#dcd8cc"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
  ${rotulos.map((r, i) => r.endsWith('-01') ? `<text x="${x(i)}" y="${H - 4}" text-anchor="middle">${r.slice(0, 4)}</text>` : '').join('')}
  ${series.map(s => `<polyline fill="none" stroke="${s.cor}" stroke-width="2.2" stroke-linejoin="round" points="${s.v.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/><circle cx="${x(n - 1)}" cy="${y(s.v.at(-1))}" r="4" fill="${s.cor}" stroke="#fff" stroke-width="2"/>`).join('')}
  ${fins.map(f => `<text class="fim" x="${W - Dr + 9}" y="${f.y + 5}">${Math.round(f.s.v.at(-1))}</text>`).join('')}
  <line id="g-cur" y1="${T}" y2="${H - B}" stroke="#222" stroke-dasharray="3 3" visibility="hidden"/></svg>`;
}
export function ligarGrafico() {
  const svg = document.querySelector('#g-svg'); if (!svg || !pontos) return; const P = pontos;
  const mover = e => {
    const r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * P.W, n = P.rotulos.length;
    const i = Math.max(0, Math.min(n - 1, Math.round((px - P.L) / (P.W - P.L - P.Dr) * (n - 1)))), c = document.querySelector('#g-cur');
    c.setAttribute('x1', P.x(i)); c.setAttribute('x2', P.x(i)); c.setAttribute('visibility', 'visible');
    document.querySelector('#g-leit').innerHTML = `<b>${mesTxt(P.rotulos[i])}</b><br>${P.series.map(s => `${s.curto} ${n1(s.v[i])}`).join(' · ')}`;
  };
  svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover);
}
/* Nosso índice: primeiro dia = 100. Compara só os alimentos com preço nas duas datas, rede por rede. */
function nosso(h, k) {
  const a = h[0], b = h.at(-1); let x = 0, y = 0;
  for (const n of Object.keys(b.c)) { const p = a.c[n]?.[k], q = b.c[n][k]; if (p && q) { x += p; y += q; } }
  return x ? y / x * 100 : null;
}
export function telaIndices(ix, h, banco, { nomeRede, brl }) {
  if (!ix) return '<div class="vazio">Os índices não carregaram. Recarregue a página.</div>';
  const D = ix.dieese, ult = D.serie.at(-1), ant = D.serie.at(-2), hoje = new Date().toLocaleDateString('sv').slice(0, 7), sal = salarioEm(ix.salario, hoje), prox = ix.salario.find(s => s[0] > hoje);
  const sObs = salarioEm(ix.salario, D.mes), sAnt = salarioEm(ix.salario, `${+D.mes.slice(0, 4) - 1}${D.mes.slice(4)}`), dSal = (sObs / sAnt - 1) * 100;
  const ano = [['Cesta básica em Florianópolis', D.ano12, '#c8102e'], ...(ix.ano12 ? [['Comida em casa, Brasil', ix.ano12.casa, '#c8102e'], ['Inflação geral, Brasil', ix.ano12.geral]] : []), ['Salário mínimo', dSal, COR.sal]], mA = Math.max(...ano.map(a => a[1])), mH = Math.max(...D.serie.map(s => s[3]));
  let graf = '';
  if (ix.ipca?.length) {
    let g = 100, a = 100; const G = [100], A = [100], R = [ix.ipca[0][0]], S = [100], s0 = salarioEm(ix.salario, R[0]);
    for (const [m, x, y] of ix.ipca.slice(1)) { g *= 1 + x / 100; a *= 1 + y / 100; G.push(g); A.push(a); R.push(m); S.push(salarioEm(ix.salario, m) / s0 * 100); }
    const f = A.at(-1), s = S.at(-1);
    graf = `<h2>Desde 2020</h2><p class="exp">Tudo começa em 100 em janeiro de 2020. A comida em casa chegou a ${Math.round(f)} e o salário mínimo a ${Math.round(s)}. ${f > s * 1.01 ? 'A comida subiu mais que o salário.' : s > f * 1.01 ? 'No Brasil todo, o salário mínimo subiu mais que a comida.' : 'Os dois subiram quase igual.'}</p>
    <div class="grafico">${linhas([{ nome: 'Comida em casa', curto: 'comida', cor: COR.casa, v: A }, { nome: 'Salário mínimo', curto: 'salário', cor: COR.sal, v: S }, { nome: 'Inflação geral', curto: 'inflação', cor: COR.geral, v: G }], R)}</div>`;
  }
  const it = [...(ix.itens || [])].sort((a, b) => b[1] - a[1]), sobe = it.filter(x => x[1] > 0).slice(0, 8), cai = it.filter(x => x[1] < 0).reverse().slice(0, 8), mI = Math.max(1, ...it.map(x => Math.abs(x[1])));
  const cb = basica(banco), fora = cb.linhas.filter(l => !l.soma).map(l => l.nome.toLowerCase()), nn = h?.length > 1 ? cb.redes.map(k => [k, nosso(h, k)]).filter(x => x[1]) : [];
  const dt = d => d.split('-').reverse().join('/');
  return `<section class="cartaz"><h1>A cesta básica leva ${Math.round(ult[2])}% do salário mínimo</h1>
    <p>Em ${mesTxt(D.mes)}, a cesta em Florianópolis custava <strong>${brl(ult[1])}</strong>, segundo o Dieese. A conta já desconta o INSS. Quem ganha o mínimo trabalhou <strong>${hm(ult[3])}</strong> para pagar. Um ano antes, eram ${hm(ant[3])}.</p></section>
  <h2>Quanto subiu em 12 meses</h2><p class="exp">Até ${mesTxt(D.mes)}. ${D.ano12 > dSal ? `A cesta de Florianópolis subiu ${n1(D.ano12)}% e o salário mínimo, ${n1(dSal)}%.` : 'O salário mínimo subiu mais que a cesta de Florianópolis.'}</p>
  <div class="barras grande">${ano.map(a => barra(a[0], a[1], mA, sin(a[1]), a[2])).join('')}</div>
  <h2>Horas de trabalho para pagar a cesta</h2><p class="exp">Quem ganha salário mínimo, em novembro de cada ano. Quanto menor a barra, mais o salário compra.</p>
  <div class="barras">${D.serie.map((s, i) => barra(s[0], s[3], mH, hm(s[3]), i === D.serie.length - 1 ? '#c8102e' : '', `${brl(s[1])}, ${n1(s[2])}% do mínimo líquido`)).join('')}</div>
  ${graf}
  ${it.length ? `<h2>O que mais mudou de preço</h2><p class="exp">Média do Brasil em 12 meses, até ${mesTxt(ix.itensMes)}.</p><div class="sobe"><div><h3>Subiu</h3><div class="barras">${sobe.map(x => barra(x[0], x[1], mI, sin(x[1]), '#c8102e')).join('')}</div></div>${cai.length ? `<div><h3>Caiu</h3><div class="barras">${cai.map(x => barra(x[0], x[1], mI, sin(x[1]), 'var(--vd)')).join('')}</div></div>` : ''}</div>` : ''}
  <h2>Nos supermercados hoje</h2><p class="exp">A cesta desta página em relação ao salário mínimo de ${brl(sal)}.${fora.length ? ` Sem ${fora.join(' e ')}, que nem toda rede mostra.` : ''} O valor não é igual ao do Dieese, que faz a média de várias lojas. Aqui vale a marca mais barata de cada rede.</p>
  <div class="rolar"><table><thead><tr><th>Rede</th><th>Cesta</th><th>Parte do mínimo</th>${prox ? `<th>Com ${brl(prox[1]).replace(',00', '')}</th>` : ''}</tr></thead><tbody>${cb.tot.map(t => `<tr><td>${nomeRede(t.k)}</td><td>${t.v.toFixed(2).replace('.', ',')}</td><td>${n1(t.v / sal * 100)}%</td>${prox ? `<td>${n1(t.v / prox[1] * 100)}%</td>` : ''}</tr>`).join('')}</tbody></table></div>
  ${prox ? `<p class="exp" style="margin-top:8px">O mínimo passa a ${brl(prox[1])} em ${mesTxt(prox[0])}.</p>` : ''}
  <h2>Índice Tá Quanto</h2><p class="exp">Acompanha a cesta básica dia a dia em cada rede. O primeiro dia vale 100: se der 103, a cesta ficou 3% mais cara.</p>
  ${nn.length ? `<div class="barras">${nn.map(([k, v]) => barra(nomeRede(k), v, Math.max(...nn.map(x => x[1])), n1(v), v > 100.05 ? '#c8102e' : v < 99.95 ? 'var(--vd)' : '')).join('')}</div><p class="exp" style="margin-top:8px">De ${dt(h[0].d)} a ${dt(h.at(-1).d)}.</p>` : `<p class="gl" style="padding:14px">Começou a contar em ${h?.[0] ? dt(h[0].d) : 'dezembro de 2026'}. A partir da próxima leitura do robô, a variação aparece aqui.</p>`}
  <h2>O que é cada índice</h2><div class="gl">
    <details><summary>IPCA</summary><p>É a inflação oficial do Brasil, calculada pelo IBGE. Mede quanto subiu o que as famílias compram: comida, aluguel, transporte, remédio e outros.</p></details>
    <details><summary>Alimentação no domicílio</summary><p>É a parte do IPCA que só olha a comida comprada para fazer em casa. É o índice que mais parece com a conta do supermercado.</p></details>
    <details><summary>Cesta básica do Dieese</summary><p>Preço de 13 alimentos, na quantidade que um adulto come em um mês. O Dieese pesquisa todo mês em Florianópolis.</p></details>
    <details><summary>Horas de trabalho</summary><p>Quanto tempo quem ganha salário mínimo precisa trabalhar para pagar a cesta. Mostra se o salário está ganhando ou perdendo da comida.</p></details>
    <details><summary>Salário mínimo necessário</summary><p>Quanto o Dieese calcula que o mínimo deveria ser para sustentar uma família de quatro pessoas. Em ${mesTxt(D.mes)}: ${brl(D.necessario)}.</p></details></div>
  <p class="exp" style="margin-top:16px">Fontes: IBGE (IPCA), Dieese e decretos do salário mínimo. O IBGE não calcula o IPCA de Florianópolis, por isso esses números são do Brasil. O robô atualiza o IPCA sozinho. Os dados do Dieese são colocados à mão.</p>`;
}
