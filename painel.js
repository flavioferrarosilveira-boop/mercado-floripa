import { PADRAO, CAT, MODOS, REDES, conta, dados, transporte, porKm, luz, agua, kwhMais, comb, corridaApp, corridaTaxi, cestas, mercado, kmPorUn } from './calc.js';
const $ = (q, r = document) => r.querySelector(q);
const brl = (v, c = 0) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: c, maximumFractionDigits: c });
const n1 = v => Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const sin = v => `<span class="${v > 0 ? 'sobe' : v < 0 ? 'cai' : ''}">${v > 0 ? '+' : v < 0 ? '−' : ''}${n1(v)}%</span>`;
const pc = v => (v > 0 && v < .01 ? '<1' : Math.round(v * 100)) + '%';
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesTxt = m => `${MES[+m.slice(5, 7) - 1]} de ${m.slice(0, 4)}`, dt = d => d.split('-').reverse().join('/');
const hm = m => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
let C, IX, H, s = { ...PADRAO }, pontos;
try { const g = JSON.parse(localStorage.getItem('viver.perfil')); if (g) s = { ...PADRAO, ...g }; } catch { }
const guardar = () => { try { localStorage.setItem('viver.perfil', JSON.stringify(s)); } catch { } };
const local = () => s.bairro || 'Florianópolis, média', modo = k => MODOS.find(m => m[0] === k)[1];
const mudo = () => JSON.stringify(s) !== JSON.stringify(PADRAO);
const salario = () => new Date().toLocaleDateString('sv') >= C.salario.proxDe ? C.salario.prox : C.salario.v;
const bairros = () => [...C.aluguel.bairros].sort((a, b) => b[1] - a[1]);

/* uma barra: [rótulo, partes [[valor, cor?]], texto, sub, data-atributo, ligado] */
function barras(L, max) {
  const mx = max || Math.max(...L.map(l => l.p.reduce((a, x) => a + x[0], 0)));
  return `<div class="bs">${L.map(l => { const T = l.ac ? 'button' : 'div'; return `<${T} class="b"${l.ac ? ` type="button" data-${l.ac[0]}="${l.ac[1]}" aria-pressed="${!!l.on}"` : ''}><span>${l.r}</span><span class="t">${l.p.map(x => `<i style="width:${(x[0] / mx * 100).toFixed(2)}%${x[1] ? `;background:${x[1]}` : ''}"${x[2] ? ` data-dica="${x[2]}"` : ''}></i>`).join('')}</span><span class="v">${l.v}${l.s ? `<small>${l.s}</small>` : ''}</span></${T}>`; }).join('')}</div>`;
}
const quadro = (cls, tit, nota, corpo, pe = '') => `<section class="q ${cls}"><h2>${tit}</h2>${nota ? `<p class="nota">${nota}</p>` : ''}${corpo}${pe ? `<p class="pe">${pe}</p>` : ''}</section>`;
const kpis = L => `<dl class="q kp">${L.map(([a, b, c]) => `<div><dt>${a}</dt><dd>${b}</dd>${c ? `<dd>${c}</dd>` : ''}</div>`).join('')}</dl>`;

const T = {
  resumo() {
    const r = conta(C, IX, H, s), sm = salario(), maior = [...CAT].sort((a, b) => r[b[0]] - r[a[0]])[0], pg = { aluguel: 'moradia', condominio: 'moradia', mercado: 'mercado', transporte: 'transporte', contas: 'contas' };
    const bs = bairros().map(b => ({ b: b[0], r: conta(C, IX, H, { ...s, bairro: b[0] }) })).sort((a, b) => b.r.total - a.r.total);
    return `<section class="q total m5"><h1>${s.pessoas > 1 ? `Sua parte, dividindo a casa em ${s.pessoas}` : 'Uma pessoa gasta por mês, morando sozinha'}</h1><strong>${brl(r.total)}</strong><p>${local()}, ${s.m2} m², ${modo(s.modo).toLowerCase()}.</p></section>
    ${quadro('m7', 'Para onde vai o dinheiro', '', `<div class="pilha">${CAT.map(([k, n, c]) => `<i style="width:${r[k] / r.total * 100}%;background:${c}" data-dica="${n}: ${brl(r[k])}"></i>`).join('')}</div><ul class="lg">${CAT.map(([k, n, c]) => `<li><a href="#${pg[k]}"><i style="background:${c}"></i><b>${n}</b><span>${brl(r[k])}</span><em>${pc(r[k] / r.total)}</em></a></li>`).join('')}</ul>`)}
    ${kpis([['Por ano', brl(r.total * 12)], ['Em salários mínimos', n1(r.total / sm), `mínimo de ${brl(sm)}`], ['Maior gasto', maior[1], `${pc(r[maior[0]] / r.total)} do total`]])}
    ${quadro('m7', 'O mesmo estilo de vida em cada bairro', 'Total do mês com o seu perfil. Toque em um bairro para usar no painel todo.', `<div class="chave" style="margin-bottom:8px">${CAT.map(c => `<span><i style="background:${c[2]};height:10px;width:10px"></i>${c[1]}</span>`).join('')}</div>` + barras(bs.map(x => ({ r: x.b, p: CAT.map(([k, n, c]) => [x.r[k], c, `${n}: ${brl(x.r[k])}`]), v: brl(x.r.total), ac: ['bairro', x.b], on: s.bairro === x.b }))))}
    ${quadro('m5', 'Preços de hoje', 'O que cada coisa custa na cidade.', `<div class="tab"><table><tbody>${[['Aluguel, por m²', brl(C.aluguel.media, 2)], ['Gasolina, litro', brl(comb(C, 'gasolina'), 2)], ['Etanol, litro', brl(comb(C, 'etanol'), 2)], ['Diesel S10, litro', brl(comb(C, 'diesel'), 2)], ['Recarga elétrica no posto, kWh', brl(C.eletrico.semi, 2)], ['Luz em casa, kWh com imposto', brl(luz(C, 150) / 150, 2)], ['Água e esgoto, 5 m³', brl(agua(C, 5) * 2, 2)], ['Botijão de gás', brl(comb(C, 'gas'), 2)], ['Ônibus, com Cartão Cidadão', brl(C.onibus.cartao, 2)], ['Táxi, corrida de 5 km', brl(corridaTaxi(C, 5), 2)], ['Cesta básica (Dieese)', brl(IX.dieese.serie.at(-1)[1], 2)]].map(x => `<tr><td>${x[0]}</td><td><b>${x[1]}</b></td></tr>`).join('')}</tbody></table></div>`)}
    ${quadro('', 'O que não entra na conta', '', '<p>Internet, celular, saúde, escola, lazer, IPTU, roupas, limpeza e higiene. Para quem tem carro, entra só o combustível: seguro, IPVA e manutenção ficam de fora.</p>')}`;
  },
  moradia() {
    const L = bairros(), p = s.pessoas, d = dados(C, s.bairro), med = C.aluguel.media * s.m2;
    return `${kpis([[`Aluguel, ${s.m2} m²`, brl(d.m2 * s.m2), `${local()}, ${brl(d.m2, 2)} por m²`], ['Condomínio', brl(d.cond * s.m2), d.semCond ? 'pela média da cidade' : 'estimado pelo tamanho'], [p > 1 ? 'Sua parte' : 'Os dois juntos', brl((d.m2 + d.cond) * s.m2 / p), p > 1 ? `dividindo em ${p}` : 'por mês']])}
    ${quadro('m7', `Aluguel de ${s.m2} m² em cada bairro`, `A média da cidade é ${brl(med)}. Toque em um bairro para usar no painel.`, barras(L.map(b => ({ r: b[0] + (b[4] === 'a' ? '<sup>*</sup>' : ''), p: [[b[1]]], v: brl(b[1] * s.m2), s: `${brl(b[1], 2)}/m²`, ac: ['bairro', b[0]], on: s.bairro === b[0] })).map(x => (x.p[0][0] *= s.m2, x))), '<sup>*</sup> Estes cinco bairros não estão no índice FipeZAP. O valor vem de um apartamento típico anunciado em setembro, então é menos preciso.')}
    <div class="m5" style="display:grid;gap:14px;align-content:start">
    ${quadro('', 'Quanto o aluguel mudou em um ano', `Na cidade toda, ${sin(C.aluguel.ano12)} até ${C.aluguel.ref}.`, `<div class="tab"><table><tbody>${L.filter(b => b[2] != null).sort((a, b) => b[2] - a[2]).map(b => `<tr><td>${b[0]}</td><td>${sin(b[2])}</td></tr>`).join('')}</tbody></table></div>`)}
    ${quadro('', `Condomínio de ${s.m2} m²`, 'Estimativa pelo valor por m² dos anúncios.', barras(L.filter(b => b[3]).sort((a, b) => b[3] - a[3]).map(b => ({ r: b[0], p: [[b[3] * s.m2]], v: brl(b[3] * s.m2), ac: ['bairro', b[0]], on: s.bairro === b[0] }))), `O condomínio médio anunciado na cidade é ${brl(C.condominio.media)}, mas em imóveis bem maiores. Prédio com piscina e portaria 24 horas custa mais.`)}</div>
    ${quadro('', 'Antes de comparar', '', '<p>São preços de anúncio, não de contrato fechado. Apartamento pequeno costuma custar mais por m² do que a média, então um estúdio pode sair acima do valor mostrado aqui.</p>')}`;
  },
  contas() {
    const l = luz(C, s.kwh), a = agua(C, s.m3), g = comb(C, 'gas') * s.gas, p = s.pessoas, K = [50, 100, 150, 200, 300, 400], M = [0, 5, 10, 15, 20, 30], F = C.agua.faixas;
    return `${kpis([['Luz, Celesc', brl(l, 2), `${s.kwh} kWh`], ['Água e esgoto, Casan', brl(a * 2, 2), `${s.m3} m³`], ['Gás', brl(g, 2), `botijão a ${brl(comb(C, 'gas'), 2)}`]])}
    ${p > 1 ? quadro('', `Sua parte: ${brl((l + a * 2 + g) / p, 2)}`, '', `<p>A casa gasta ${brl(l + a * 2 + g, 2)} e você divide em ${p}.</p>`) : ''}
    ${quadro('m6', 'Quanto dá a conta de luz', 'Já com ICMS, PIS e Cofins. Toque para usar o consumo no painel.', barras(K.map(k => ({ r: `${k} kWh`, p: [[luz(C, k)]], v: brl(luz(C, k)), ac: ['kwh', k], on: s.kwh === k }))), 'A bandeira está verde em dezembro e janeiro, sem cobrança extra. A taxa de iluminação pública da Prefeitura não está incluída.')}
    ${quadro('m6', 'Quanto dá a conta de água', 'Com esgoto, que custa o mesmo que a água. Toque para usar no painel.', barras(M.map(m => ({ r: m ? `${m} m³` : 'Sem consumo', p: [[agua(C, m) * 2]], v: brl(agua(C, m) * 2), ac: m ? ['m3', m] : null, on: s.m3 === m }))), 'Mesmo sem gastar água, a tarifa fixa é cobrada. Em muitos prédios a água já vem no condomínio: nesse caso, ela está contada duas vezes aqui.')}
    ${quadro('m6', 'Como a Casan cobra', '', `<div class="tab"><table><thead><tr><th>Consumo no mês</th><th>Água</th><th>Com esgoto</th></tr></thead><tbody><tr><td>Tarifa fixa</td><td>${brl(C.agua.fixa, 2)}</td><td>${brl(C.agua.fixa * 2, 2)}</td></tr>${F.map((f, i) => `<tr><td>${f[0] > 999 ? 'Acima de 50 m³' : `De ${i ? F[i - 1][0] + 1 : 1} a ${f[0]} m³`}</td><td>${brl(f[1], 2)}/m³</td><td>${brl(f[1] * 2, 2)}/m³</td></tr>`).join('')}</tbody></table></div>`)}
    ${quadro('m6', 'Para entender o consumo', '', `<dl class="termos"><dt>120 kWh</dt><dd>Uma pessoa com geladeira, chuveiro elétrico, máquina de lavar e pouco ar-condicionado.</dd><dt>5 m³ de água</dt><dd>São 5 mil litros por mês, cerca de 165 litros por dia.</dd><dt>0,4 botijão</dt><dd>Um botijão de 13 kg durando dois meses e meio.</dd></dl>`, 'São referências para começar. Os números da sua fatura dão um resultado melhor.')}`;
  },
  transporte() {
    const I = C.combustivel.itens, ord = ['gasolina', 'aditivada', 'etanol', 'diesel', 'gnv'], mn = 4, mx = 8, pos = v => (v - mn) / (mx - mn) * 100, rel = I.etanol[1] / I.gasolina[1], ida = s.km / 2;
    const cem = [['gasolina', 'Gasolina'], ['etanol', 'Etanol'], ['diesel', 'Diesel'], ['gnv', 'GNV'], ['eletrico', 'Elétrico, em casa'], ['eletroposto', 'Elétrico, no posto']].map(([k, n]) => ({ k, n, v: porKm(C, s, k) * 100 })).sort((a, b) => a.v - b.v), ku = kmPorUn(s), md = MODOS.map(m => ({ k: m[0], n: m[1], v: transporte(C, s, m[0]) })).sort((a, b) => a.v - b.v), kms = [3, 5, 10, 20];
    return `${kpis([['Seu transporte no mês', brl(transporte(C, s)), modo(s.modo)], ['Passagem de ônibus', brl(C.onibus.cartao, 2), 'com Cartão Cidadão'], ['Gasolina comum', brl(I.gasolina[1], 2), `${I.gasolina[5]} postos, ${C.combustivel.ref}`]])}
    ${quadro('m6', 'Quanto custa ir e voltar todo mês', `${s.km} km por dia, ${s.dias} dias. Toque para escolher o seu.`, barras(md.map(m => ({ r: m.n, p: [[m.v]], v: brl(m.v), ac: ['modo', m.k], on: s.modo === m.k }))), 'No carro, entra só o combustível ou a recarga. O ônibus custa igual para qualquer distância dentro da cidade.')}
    ${quadro('m6', 'Preço nos postos', 'O ponto é a média. A linha vai do mais barato ao mais caro.', `<div>${ord.map(k => `<div class="faixa"><span>${I[k][0]}${C.combustivel.refs?.[k] ? `<small>${C.combustivel.refs[k]}</small>` : ''}</span><span class="r"><u style="left:${pos(I[k][2])}%;width:${pos(I[k][3]) - pos(I[k][2])}%"></u><i style="left:${pos(I[k][1])}%" data-dica="${brl(I[k][2], 2)} a ${brl(I[k][3], 2)}"></i></span><strong>${brl(I[k][1], 2)}<small>${k === 'gnv' ? 'm³' : 'litro'}</small></strong></div>`).join('')}</div>
      <p class="dest"><b>${rel < .7 ? 'O etanol compensa.' : 'A gasolina compensa mais que o etanol.'}</b> O etanol custa ${pc(rel)} do preço da gasolina, e só vale a pena abaixo de 70%.</p>`, `Pesquisa da ANP em Florianópolis, ${C.combustivel.ref}.`)}
    ${quadro('m6', 'Custo para rodar 100 km', `Carro que faz ${n1(s.kml)} km por litro de gasolina.`, `<div class="campo" style="margin-bottom:10px"><label for="kml">Consumo do carro <output>${n1(s.kml)} km/l</output></label><input type="range" id="kml" data-f="kml" min="6" max="18" step="0.5" value="${s.kml}"></div>` + barras(cem.map(x => ({ r: x.n, p: [[x.v]], v: brl(x.v, 2) }))), `Considera etanol rendendo 70% da gasolina, diesel 95%, GNV 110% e elétrico 6,5 km por kWh.`)}
    ${quadro('m6', 'Carregar o carro elétrico', 'Carga de 40 kWh, cerca de 260 km.', `<div class="tab"><table><thead><tr><th>Onde</th><th>Por kWh</th><th>Carga</th></tr></thead><tbody>${[['Em casa', kwhMais(C)], ['Eletroposto Celesc semirrápido', C.eletrico.semi], ['Eletroposto Celesc rápido', C.eletrico.rapido]].map(x => `<tr><td>${x[0]}</td><td>${brl(x[1], 2)}</td><td><b>${brl(x[1] * 40, 2)}</b></td></tr>`).join('')}</tbody></table></div>`, 'O eletroposto pode cobrar também taxa de desbloqueio e de tempo parado depois da carga.')}
    ${quadro('m6', 'Uber, 99 e táxi por corrida', '', `<div class="tab"><table><thead><tr><th>Distância</th><th>Uber ou 99</th><th>Táxi, dia</th><th>Táxi, noite</th></tr></thead><tbody>${kms.map(k => { const a = corridaApp(C, k); return `<tr><td>${k} km</td><td>${brl(a[0])} a ${brl(a[1])}</td><td>${brl(corridaTaxi(C, k), 2)}</td><td>${brl(corridaTaxi(C, k, 'b2'), 2)}</td></tr>`; }).join('')}</tbody></table></div>`, `O táxi tem tabela da Prefeitura: bandeirada de ${brl(C.taxi.bandeirada, 2)} e ${brl(C.taxi.b1, 2)} por km de dia. O preço de aplicativo é estimativa e sobe com chuva, pico e verão.`)}
    ${quadro('m6', 'Ônibus: qual passagem você paga', '', `<div class="tab"><table><thead><tr><th>Forma de pagamento</th><th>Passagem</th><th>${s.dias * 2} viagens</th></tr></thead><tbody>${[['Cartão Cidadão', 'cartao'], ['Pix, QR Code ou dinheiro', 'pix'], ['Vale-transporte e turista', 'vt'], ['Cartão Cidadão Social', 'social'], ['Estudante', 'estudante'], ['Executivo', 'executivo']].map(([n, k]) => `<tr><td>${n}</td><td>${brl(C.onibus[k], 2)}</td><td>${brl(C.onibus[k] * s.dias * 2, 2)}</td></tr>`).join('')}</tbody></table></div>`, 'A tarifa costuma mudar em 1º de janeiro. Quando sair o valor de 2027, ele entra aqui.')}`;
  },
  mercado() {
    const c = cestas(H), L = Object.entries(c).sort((a, b) => a[1].v - b[1].v), D = IX.dieese.serie.at(-1), a = L[0], z = L.at(-1), u = H?.at(-1), est = [...new Set(L.flatMap(x => x[1].est.map(e => `${e.toLowerCase()} do ${REDES[x[0]]}`)))];
    if (!L.length) return quadro('', 'Supermercado', '', '<p>Os preços não carregaram. Recarregue a página.</p>');
    const v = H.length > 1 ? L.map(([k]) => { let x = 0, y = 0; for (const n in u.c) { const p = H[0].c[n]?.[k], q = u.c[n][k]; if (p && q) { x += p; y += q; } } return [k, x ? (y / x - 1) * 100 : null]; }).filter(x => x[1] != null) : [];
    return `${kpis([['Rede mais barata', REDES[a[0]], brl(a[1].v, 2)], ['Rede mais cara', REDES[z[0]], brl(z[1].v, 2)], ['Diferença no mês', brl(z[1].v - a[1].v), `${n1((z[1].v / a[1].v - 1) * 100)}% a mais`]])}
    ${quadro('m7', 'A cesta básica em cada rede', 'Os 13 alimentos do Dieese, na quantidade que um adulto come em um mês. Toque para usar no painel.', barras([...L.map(([k, x]) => ({ r: REDES[k], p: [[x.v]], v: brl(x.v), ac: ['mercado', k], on: s.mercado === k })), { r: 'Média da cidade (Dieese)', p: [[D[1]]], v: brl(D[1]), ac: ['mercado', 'dieese'], on: s.mercado === 'dieese' }]), `Preços das lojas online em ${dt(u.d)}, sempre com a marca mais barata. O Dieese faz a média de várias lojas, por isso o valor é diferente.${est.length ? ` Estimado pela média das outras redes: ${est.join(', ')}.` : ''}`)}
    ${quadro('m5', 'O que tem na cesta', 'Preço médio das redes para o mês.', `<div class="tab"><table><tbody>${Object.entries(u.c).map(([n, e]) => { const o = Object.values(e); return [n, o.reduce((x, y) => x + y, 0) / o.length]; }).sort((x, y) => y[1] - x[1]).map(x => `<tr><td>${x[0]}</td><td><b>${brl(x[1], 2)}</b></td></tr>`).join('')}</tbody></table></div>`)}
    ${quadro('', 'Índice do supermercado', 'Quanto a cesta de cada rede mudou desde a primeira leitura do painel.', v.length ? `<div class="tab"><table><thead><tr><th>Rede</th><th>De ${dt(H[0].d)} a ${dt(u.d)}</th></tr></thead><tbody>${v.map(x => `<tr><td>${REDES[x[0]]}</td><td>${sin(x[1])}</td></tr>`).join('')}</tbody></table></div>` : `<p>A contagem começou em ${dt(H[0].d)}. A variação aparece na próxima leitura, que acontece todo dia de manhã.</p>`)}`;
  },
  indices() {
    const D = IX.dieese, S = IX.salario, em = m => S.filter(x => x[0] <= m).at(-1)[1], a = em(`${+D.mes.slice(0, 4) - 1}${D.mes.slice(4)}`), dS = (em(D.mes) / a - 1) * 100, X = [['Cesta básica de Florianópolis', D.ano12], ['Comida em casa, Brasil', IX.ano12?.casa], ['Salário mínimo', dS], ['Inflação geral, Brasil', IX.ano12?.geral], ['Aluguel em Florianópolis', C.aluguel.ano12]].filter(x => x[1] != null).sort((x, y) => y[1] - x[1]), u = D.serie.at(-1), it = [...(IX.itens || [])].sort((x, y) => y[1] - x[1]), mI = Math.max(1, ...it.map(x => Math.abs(x[1])));
    let g = '';
    if (IX.ipca?.length) { let q = 100, w = 100; const G = [100], A = [100], R = [IX.ipca[0][0]], P = [100], s0 = em(R[0]); for (const [m, x, y] of IX.ipca.slice(1)) { q *= 1 + x / 100; w *= 1 + y / 100; G.push(q); A.push(w); R.push(m); P.push(em(m) / s0 * 100); } g = quadro('m7', A.at(-1) > P.at(-1) ? 'Desde 2020, a comida subiu mais que o salário' : 'Desde 2020, o salário subiu mais que a comida', 'Tudo começa em 100. Passe o dedo ou o mouse para ver cada mês.', `<div class="g">${linhas([['Comida em casa', '#C0395B', A], ['Salário mínimo', '#1B5E9E', P], ['Inflação geral', '#8A7A00', G]], R)}</div>`); }
    return `${kpis([['Cesta no salário mínimo', pc(u[2] / 100), 'do mínimo líquido'], ['Trabalho para pagar a cesta', hm(u[3]), `eram ${hm(D.serie.at(-2)[3])} um ano antes`], ['Mínimo necessário', brl(D.necessario), 'família de quatro, pelo Dieese']])}
    ${quadro('m5', 'Quanto subiu em 12 meses', `Até ${mesTxt(D.mes)}. O aluguel vai até ${C.aluguel.ref}.`, barras(X.map(x => ({ r: x[0], p: [[x[1]]], v: `+${n1(x[1])}%` }))))}
    ${g}
    ${quadro('m5', 'Horas de trabalho para pagar a cesta', 'Quem ganha salário mínimo, em novembro de cada ano.', barras(D.serie.map(x => ({ r: String(x[0]), p: [[x[3]]], v: hm(x[3]), s: brl(x[1]) }))))}
    ${quadro('m7', 'O que mais mudou no mercado', `Média do Brasil em 12 meses, até ${mesTxt(IX.itensMes || D.mes)}.`, barras([...it.slice(0, 7), ...it.filter(x => x[1] < 0).slice(-6)].map(x => ({ r: x[0], p: [[Math.abs(x[1]), x[1] > 0 ? '#C0395B' : '#12876F']], v: sin(x[1]) })), mI))}
    ${quadro('', 'O que é cada índice', '', `<dl class="termos"><dt>IPCA, a inflação geral</dt><dd>Mede quanto subiu tudo o que as famílias compram: comida, aluguel, transporte, remédio. É calculado pelo IBGE para o Brasil. Florianópolis não tem um só dela.</dd><dt>Comida em casa</dt><dd>A parte do IPCA que olha só a comida comprada no mercado.</dd><dt>Cesta básica</dt><dd>Preço de 13 alimentos, na quantidade de um adulto por mês. O Dieese pesquisa em Florianópolis.</dd><dt>Mínimo necessário</dt><dd>Quanto o Dieese calcula que o salário deveria ser para manter uma família de quatro pessoas.</dd></dl>`)}`;
  },
  fontes() {
    const q = { '@comb': C.combustivel.ref, '@cesta': H?.length ? dt(H.at(-1).d) : '', '@ipca': IX.itensMes ? mesTxt(IX.itensMes) : '' };
    return `${quadro('', 'De onde vem cada número', '', `<div class="tab"><table class="esq"><thead><tr><th>Gasto</th><th>Fonte</th><th>Data</th></tr></thead><tbody>${C.fontes.map(f => `<tr><td>${f[0]}</td><td>${f[3] ? `<a href="${f[3]}" target="_blank" rel="noopener">${f[1]}</a>` : f[1]}</td><td>${q[f[2]] ?? f[2]}</td></tr>`).join('')}</tbody></table></div>`)}
    ${quadro('m6', 'O que se atualiza sozinho', '', '<p>A cesta dos supermercados, todo dia. Os combustíveis e o botijão, toda semana. A inflação e o salário mínimo, quando saem. Aluguel, condomínio, água, luz, ônibus, táxi e Dieese são conferidos à mão.</p>')}
    ${quadro('m6', 'Como a conta é feita', '', '<p>O painel soma o gasto de uma pessoa com o perfil escolhido. Ao dividir a casa, aluguel, condomínio, luz, água e gás são repartidos. Supermercado e transporte continuam inteiros. É uma estimativa para planejar, não um orçamento.</p>')}`;
  }
};
function linhas(L, R, W = innerWidth < 780 ? 350 : 640, Hh = innerWidth < 780 ? 230 : 270) {
  const l = 34, d = 44, t = 12, b = 24, td = L.flatMap(x => x[2]), mn = Math.floor(Math.min(...td) / 20) * 20, mx = Math.ceil(Math.max(...td) / 20) * 20, n = R.length, x = i => l + i / (n - 1) * (W - l - d), y = v => t + (mx - v) / (mx - mn) * (Hh - t - b), gr = []; for (let v = mn; v <= mx; v += 20) gr.push(v);
  pontos = { L, R, x, W, l, d }; const f = L.map(z => ({ v: z[2].at(-1), y: y(z[2].at(-1)) })).sort((p, q) => p.y - q.y); f.forEach((p, i) => { if (i && p.y - f[i - 1].y < 15) p.y = f[i - 1].y + 15; });
  return `<div class="chave">${L.map(z => `<span><i style="background:${z[1]}"></i>${z[0]}</span>`).join('')}</div><p class="leit" id="leit"></p><svg id="graf" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${L.map(z => `${z[0]}: de 100 para ${Math.round(z[2].at(-1))}`).join('; ')}">${gr.map(v => `<line x1="${l}" x2="${W - d}" y1="${y(v)}" y2="${y(v)}" stroke="#DDE5E8"/><text x="${l - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${R.map((r, i) => r.endsWith('-01') ? `<text x="${x(i)}" y="${Hh - 5}" text-anchor="middle">${r.slice(0, 4)}</text>` : '').join('')}${L.map(z => `<polyline fill="none" stroke="${z[1]}" stroke-width="2.2" stroke-linejoin="round" points="${z[2].map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')}"/>`).join('')}${f.map(p => `<text class="fim" x="${W - d + 8}" y="${p.y + 5}">${Math.round(p.v)}</text>`).join('')}<line id="cur" y1="${t}" y2="${Hh - b}" stroke="#10303F" stroke-dasharray="3 3" visibility="hidden"/></svg>`;
}
function filtros() {
  if (!C) return;
  const ab = $('#filtros details')?.open ?? innerWidth > 780, op = (L, v) => L.map(([k, n]) => `<option value="${k}"${String(k) === String(v) ? ' selected' : ''}>${n}</option>`).join('');
  const fx = (id, n, un, mn, mx, st, f = v => v) => `<div class="campo"><label for="f-${id}">${n} <output>${f(s[id])} ${un}</output></label><input type="range" id="f-${id}" data-f="${id}" min="${mn}" max="${mx}" step="${st}" value="${s[id]}"></div>`;
  $('#filtros').innerHTML = `<details${ab ? ' open' : ''}><summary>Seu perfil<small>${local()}, ${s.m2} m², ${s.pessoas > 1 ? `dividindo em ${s.pessoas}` : 'sozinho'}, ${modo(s.modo).toLowerCase()}</small></summary><div class="campos">
  <div class="campo"><label for="f-bairro">Bairro</label><select id="f-bairro" data-f="bairro">${op([['', 'Média da cidade'], ...C.aluguel.bairros.map(b => [b[0], b[0]]).sort((a, b) => a[0].localeCompare(b[0]))], s.bairro)}</select></div>
  ${fx('m2', 'Tamanho do imóvel', 'm²', 25, 120, 5)}
  <div class="campo"><span>Pessoas dividindo a casa</span><div class="seg" role="group" aria-label="Pessoas dividindo a casa">${[1, 2, 3, 4].map(n => `<button type="button" data-pessoas="${n}" aria-pressed="${s.pessoas === n}">${n}</button>`).join('')}</div></div>
  <div class="campo"><label for="f-modo">Como você anda</label><select id="f-modo" data-f="modo">${op(MODOS, s.modo)}</select></div>
  ${fx('km', 'Distância, ida e volta', 'km por dia', 2, 80, 2)}${fx('dias', 'Dias por mês', 'dias', 4, 30, 1)}
  <div class="campo"><label for="f-mercado">Supermercado</label><select id="f-mercado" data-f="mercado">${op(Object.entries(REDES), s.mercado)}</select></div>
  ${fx('kwh', 'Luz da casa', 'kWh', 30, 500, 10)}${fx('m3', 'Água da casa', 'm³', 1, 40, 1)}${fx('gas', 'Botijões por mês', '', 0, 2, .1, n1)}
  ${mudo() ? '<button class="zera" type="button" data-zera>Voltar ao perfil padrão</button>' : ''}</div></details>`;
}
const pag = () => T[location.hash.slice(1)] ? location.hash.slice(1) : 'resumo';
function tela() { if (!C) return; const p = pag(); document.querySelectorAll('#abas a').forEach(a => { if (a.hash === '#' + p) { a.setAttribute('aria-current', 'page'); a.scrollIntoView?.({ block: 'nearest', inline: 'center' }); } else a.removeAttribute('aria-current'); }); $('#tela').innerHTML = T[p](); }
function muda(k, v) { s[k] = typeof PADRAO[k] === 'number' ? +v : v; guardar(); filtros(); tela(); }
document.addEventListener('click', e => {
  if (e.target.closest('[data-zera]')) { s = { ...PADRAO }; guardar(); filtros(); return tela(); }
  for (const k of ['bairro', 'modo', 'mercado', 'kwh', 'm3', 'pessoas']) { const b = e.target.closest(`button[data-${k}]`); if (b) { const v = b.dataset[k]; muda(k, k === 'bairro' && s.bairro === v ? '' : v); return $(`button[data-${k}="${CSS.escape(v)}"]`)?.focus({ preventScroll: true }); } }
});
document.addEventListener('input', e => { const k = e.target.dataset?.f; if (!k) return; if (e.target.type !== 'range') return muda(k, e.target.value); s[k] = +e.target.value; const id = e.target.id; guardar(); const o = e.target.closest('.campo').querySelector('output'); if (id === 'kml') { o.textContent = `${n1(s.kml)} km/l`; return; } o.textContent = o.textContent.replace(/^[\d,]+/, k === 'gas' ? n1(s[k]) : s[k]); tela(); });
document.addEventListener('change', e => { if (e.target.type === 'range') { const id = e.target.id; filtros(); tela(); $('#' + id)?.focus({ preventScroll: true }); } });
let dica; const some = () => { dica?.remove(); dica = null; };
document.addEventListener('pointermove', e => {
  const g = e.target.closest?.('#graf'); if (g && pontos) { const P = pontos, r = g.getBoundingClientRect(), i = Math.max(0, Math.min(P.R.length - 1, Math.round(((e.clientX - r.left) / r.width * P.W - P.l) / (P.W - P.l - P.d) * (P.R.length - 1)))), c = $('#cur'); c.setAttribute('x1', P.x(i)); c.setAttribute('x2', P.x(i)); c.setAttribute('visibility', 'visible'); $('#leit').innerHTML = `<b>${mesTxt(P.R[i])}</b>: ${P.L.map(z => `${z[0].toLowerCase()} ${n1(z[2][i])}`).join(', ')}`; }
  const d = e.target.closest?.('[data-dica]'); if (!d) return some(); if (!dica) { dica = document.createElement('div'); dica.className = 'dica'; document.body.append(dica); } dica.textContent = d.dataset.dica; dica.style.left = Math.min(innerWidth - dica.offsetWidth - 8, e.clientX + 12) + 'px'; dica.style.top = e.clientY - 40 + 'px';
});
addEventListener('scroll', some, { passive: true });
addEventListener('hashchange', () => { some(); scrollTo(0, 0); tela(); });
(async () => {
  try {
    const p = n => fetch(`data/${n}.json`, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(n); return r.json(); });
    let cb; [C, IX, H, cb] = await Promise.all([p('custos'), p('indices'), p('historico').catch(() => []), p('combustiveis').catch(() => null)]);
    if (cb?.itens) { for (const [k, x] of Object.entries(cb.itens)) if (C.combustivel.itens[k]) { C.combustivel.itens[k] = [C.combustivel.itens[k][0], x.m, x.min, x.max, C.combustivel.itens[k][4], x.n]; if (x.ref === cb.ref) delete C.combustivel.refs[k]; else (C.combustivel.refs ??= {})[k] = x.ref; } C.combustivel.ref = cb.ref; }
    if (s.bairro && !C.aluguel.bairros.some(b => b[0] === s.bairro)) s.bairro = '';
    filtros(); tela();
  } catch (e) { console.error(e); $('#tela').innerHTML = '<section class="q"><p>O painel não carregou. Recarregue a página.</p></section>'; }
})();
