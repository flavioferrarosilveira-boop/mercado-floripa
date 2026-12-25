const ROBO = 'https://github.com/flavioferrarosilveira-boop/mercado-floripa/actions/workflows/precos.yml';
const REDES = { giassi: 'Giassi', bistek: 'Bistek', atacadao: 'Atacadão', angeloni: 'Angeloni', hippo: 'Hippo', prado: 'Prado', fort: 'Fort', koch: 'SuperKoch' };
const EXATAS = ['giassi', 'bistek', 'atacadao']; // têm código de barras: comparação sem erro
const temPreco = k => banco.produtos.some(p => p.p[k]);
const LOJA_REDE = { 'Giassi': 'giassi', 'Bistek': 'bistek', 'Atacadão': 'atacadao', 'Angeloni': 'angeloni', 'Hippo': 'hippo', 'Prado': 'prado', 'Fort Atacadista': 'fort', 'SuperKoch': 'koch' };
const OUTRAS = ['Fort Atacadista', 'Brasil Atacadista', 'Imperatriz', 'Komprão', 'SuperKoch', 'Super A Atacadista', 'Combo Atacadista', 'Hippo', 'HiperBom', 'Prado', 'Outro mercado'];
const SITE = { giassi: 'https://www.giassi.com.br', bistek: 'https://www.bistek.com.br', atacadao: 'https://www.atacadao.com.br', angeloni: 'https://super.angeloni.com.br' };
const CATS = { hortifruti: 'Verduras e legumes', frutas: 'Frutas', ovos: 'Ovos', carnes: 'Carnes e aves', peixes: 'Peixes', mercearia: 'Mercearia', laticinios: 'Laticínios', frios: 'Frios e embutidos', padaria: 'Padaria', biscoitos: 'Biscoitos', chocolates: 'Chocolates', congelados: 'Congelados', bebidas: 'Bebidas', alcoolicas: 'Cervejas e vinhos' };

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const semAc = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const brl = n => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pct = n => Math.round(n) + '%';
const dia = d => d.slice(8, 10) + '/' + d.slice(5, 7);
const guarda = { ler(k, p) { try { return JSON.parse(localStorage.getItem('taquanto.' + k)) ?? p; } catch { return p; } }, por(k, v) { try { localStorage.setItem('taquanto.' + k, JSON.stringify(v)); } catch { } } };
const cartela = v => { const [a, b] = v.toFixed(2).split('.'); return `<span class="valor" aria-label="${brl(v)}"><small>R$</small>${Number(a).toLocaleString('pt-BR')}<sup>,${b}</sup></span>`; };

let banco, lojas, municipios, mapa, marcas;
let lista = guarda.ler('lista', {}), alvos = guarda.ler('alvos', {}), anotados = guarda.ler('anotados', {});
const f = { q: '', cat: '', redes: [], ordem: 'economia', comparar: false, n: 40 };

/* ---------- contas ---------- */
const nomeRede = k => REDES[k] || k;
function precos(p) { // [{k, v, d, de, meu}] do menor para o maior
  const a = Object.entries(p.p).map(([k, x]) => ({ k, ...x }));
  for (const [k, x] of Object.entries(anotados[p.id] || {})) a.push({ k, ...x, meu: true });
  return a.sort((x, y) => x.v - y.v);
}
const dif = ps => ps.length > 1 ? (ps.at(-1).v / ps[0].v - 1) * 100 : 0;
// mesmo código, preço 3 vezes maior: quase sempre uma loja vende a unidade e a outra a caixa
const duvida = p => { const v = Object.values(p.p).map(x => x.v); return Math.max(...v) / Math.min(...v) > 3; };
const un = p => p.un === 'kg' ? ' /kg' : '';

/* Cesta básica: os 13 alimentos do Dieese, nas quantidades mensais de um adulto na região de SC (Decreto-Lei 399/1938).
   Em cada rede vale a opção mais barata daquele alimento, sempre do mesmo tipo e tamanho. */
const BASICA = [
  { nome: 'Arroz', qtd: '3 kg', x: 3, tipo: 'pacote de 1 kg, branco ou parboilizado', r: /^arroz (?!.*(integral|arb|japon|cateto|negro|vermelho|risoto|pérola|org[âa]n|sushi)).* 1 ?kg$/i },
  { nome: 'Feijão', qtd: '4,5 kg', x: 4.5, tipo: 'preto, pacote de 1 kg', r: /^feijão preto (?!.*org[âa]n).* 1 ?kg$/i },
  { nome: 'Carne', qtd: '6,6 kg', x: 6.6, tipo: 'patinho', id: 'patinho' },
  { nome: 'Leite', qtd: '7,5 litros', x: 7.5, tipo: 'integral, caixa de 1 litro', r: /^leite (uht )?integral (?!.*(lactose|kids|org[âa]n|a2)).*1 ?l$/i },
  { nome: 'Pão francês', qtd: '6 kg', x: 6, tipo: 'por quilo', id: 'pao-frances' },
  { nome: 'Café', qtd: '600 g', x: 1.2, tipo: 'em pó, pacote de 500 g', r: /^café (?!.*(sol[úu]vel|descaf|c[áa]psula|gr[ãa]os|org[âa]n|leite)).*500 ?g/i },
  { nome: 'Açúcar', qtd: '3 kg', x: 3, tipo: 'refinado, pacote de 1 kg', r: /^açúcar refinado (?!.*org[âa]n).* 1 ?kg$/i },
  { nome: 'Óleo de soja', qtd: '1 garrafa', x: 1, tipo: '900 ml', r: /^óleo de soja .*900 ?ml/i },
  { nome: 'Manteiga', qtd: '750 g', x: 3.75, tipo: 'pote ou tablete de 200 g', r: /^manteiga (?!.*(lactose|vegetal|ghee|org[âa]n|garrafa)).*200 ?g/i },
  { nome: 'Farinha de trigo', qtd: '1,5 kg', x: 1.5, tipo: 'pacote de 1 kg', r: /^farinha de trigo (?!.*(integral|org[âa]n)).* 1 ?kg$/i },
  { nome: 'Batata', qtd: '6 kg', x: 6, tipo: 'lavada, por quilo', id: 'batata' },
  { nome: 'Tomate', qtd: '9 kg', x: 9, tipo: 'salada, por quilo', id: 'tomate' },
  { nome: 'Banana', qtd: '90 unidades', x: 11, tipo: 'caturra, por quilo (90 unidades, cerca de 11 kg)', id: 'banana-caturra' }
];
function basica() {
  const redes = EXATAS.filter(temPreco);
  const linhas = BASICA.map(b => {
    const ops = banco.produtos.filter(p => b.id ? p.id === b.id : p.ean && b.r.test(p.nome)), em = {};
    for (const k of redes) for (const p of ops) if (p.p[k] && (!em[k] || p.p[k].v < em[k].u)) em[k] = { p, u: p.p[k].v, v: p.p[k].v * b.x };
    return { ...b, em, soma: redes.every(k => em[k]) };
  });
  const val = linhas.filter(l => l.soma), tot = redes.map(k => ({ k, v: val.reduce((s, l) => s + l.em[k].v, 0) })).sort((a, b) => a.v - b.v);
  return { redes, linhas, val, tot };
}
/* Só código de barras igual e só redes com cobertura de verdade: é a única soma justa. */
function cesta() {
  const cont = {}; banco.produtos.forEach(p => p.ean && Object.keys(p.p).forEach(k => cont[k] = (cont[k] || 0) + 1));
  const redes = Object.keys(cont).filter(k => EXATAS.includes(k) && cont[k] >= 60);
  const itens = banco.produtos.filter(p => p.ean && p.cat !== 'alcoolicas' && !duvida(p) && redes.every(k => p.p[k]));
  const tot = redes.map(k => ({ k, v: itens.reduce((s, p) => s + p.p[k].v, 0) })).sort((a, b) => a.v - b.v);
  return { redes, itens, tot };
}
/* Demais redes contra a mais barata da cesta, só nos itens que as duas vendem. */
function contra(ref) {
  return Object.keys(REDES).filter(k => !EXATAS.includes(k)).map(k => {
    const its = banco.produtos.filter(p => p.p[k] && p.p[ref]); if (its.length < 8) return null;
    const a = its.reduce((s, p) => s + p.p[k].v, 0), b = its.reduce((s, p) => s + p.p[ref].v, 0);
    return { k, n: its.length, a, b, d: (a / b - 1) * 100 };
  }).filter(Boolean).sort((x, y) => x.d - y.d);
}
function porCategoria(redes) {
  return Object.keys(CATS).map(c => {
    const its = banco.produtos.filter(p => p.cat === c && p.ean && !duvida(p) && redes.every(k => p.p[k]));
    if (its.length < 3) return null;
    const v = Object.fromEntries(redes.map(k => [k, its.reduce((s, p) => s + p.p[k].v, 0)]));
    return { c, n: its.length, v };
  }).filter(Boolean);
}
function vitorias() {
  const r = {};
  for (const p of banco.produtos) {
    const ps = Object.entries(p.p).map(([k, x]) => ({ k, v: x.v })).sort((a, b) => a.v - b.v);
    if (ps.length < 2) continue;
    ps.forEach(x => { r[x.k] ??= { g: 0, n: 0 }; r[x.k].n++; if (x.v === ps[0].v) r[x.k].g++; });
  }
  return Object.entries(r).map(([k, x]) => ({ k, ...x })).sort((a, b) => b.g / b.n - a.g / a.n);
}
const barras = (rows, txt, obs) => {
  const mx = Math.max(...rows.map(r => r.v)), mn = Math.min(...rows.map(r => r.v));
  return `<div class="barras">${rows.map(r => `<div class="ln${r.v === mn ? ' mel' : ''}"><span class="nm">${esc(nomeRede(r.k))}</span><span><span class="br" style="width:${(r.v / mx * 100).toFixed(1)}%"></span></span><span class="vl">${txt(r)}</span>${obs ? `<span class="ob">${obs(r, mn)}</span>` : ''}</div>`).join('')}</div>`;
};

/* ---------- telas ---------- */
const telas = {
  geral() {
    const { redes, itens, tot } = cesta(), cats = porCategoria(redes), vit = vitorias();
    const a = tot[0], comp = banco.produtos.filter(p => precos(p).length > 1);
    const topo = comp.filter(p => p.ean && !duvida(p)).map(p => ({ p, ps: precos(p) })).sort((x, y) => dif(y.ps) - dif(x.ps)).slice(0, 6);
    const cb = basica(), ba = cb.tot[0], bz = cb.tot.at(-1), fora = cb.linhas.filter(l => !l.soma);
    const nReais = v => v.toFixed(2).replace('.', ',');
    return `<section class="cartaz"><h1>${cb.tot[1].v / ba.v < 1.03 ? `${esc(nomeRede(ba.k))} e ${esc(nomeRede(cb.tot[1].k))} quase empatados na cesta básica` : `Cesta básica mais barata: ${esc(nomeRede(ba.k))}`}</h1>
      <p>A compra do mês de um adulto${fora.length ? `, sem ${fora.map(l => l.nome.toLowerCase()).join(' e ')},` : ''} dá <strong>${brl(ba.v)}</strong> no ${esc(nomeRede(ba.k))}. No ${esc(nomeRede(bz.k))}, que é o mais caro, dá <strong>${brl(bz.v)}</strong>: ${pct((bz.v / ba.v - 1) * 100)} a mais.</p></section>
    <h2>Cesta básica</h2><p class="exp">São os 13 alimentos da cesta do Dieese, nas quantidades para Santa Catarina.${fora.length ? ` Hoje a soma tem ${cb.val.length}: ${fora.map(l => l.nome.toLowerCase()).join(' e ')} ${fora.length > 1 ? 'ficaram' : 'ficou'} de fora porque nem toda rede mostra o preço.` : ''}</p>
    ${barras(cb.tot, r => brl(r.v), (r, m) => r.v === m ? 'mais barato' : `${brl(r.v - m)} a mais`)}
    <h3>O que entra na conta</h3><p class="exp">Em cada rede vale a marca mais barata, então ela pode mudar. Toque em um alimento para ver qual é.</p>
    <div class="cb"><div class="cb-l cb-t"><span>Quantidade do mês</span>${cb.redes.map(k => `<span>${nomeRede(k)}</span>`).join('')}</div>
    ${cb.linhas.map(l => { const vs = cb.redes.map(k => l.em[k]?.v).filter(Boolean), mn = Math.min(...vs), mx = Math.max(...vs); return `<details${l.soma ? '' : ' class="fora"'}><summary class="cb-l"><span><b>${l.nome}</b><small>${l.qtd}${l.soma ? '' : ', fora da soma'}</small></span>${cb.redes.map(k => { const e = l.em[k]; return `<span class="${!e || !l.soma ? '' : e.v === mn ? 'mel' : e.v === mx ? 'pior' : ''}">${e ? nReais(e.v) : 'não achei'}</span>`; }).join('')}</summary>
      <div class="cb-d"><p>Tipo comparado: ${l.tipo}.</p><ul>${cb.redes.map(k => l.em[k] ? `<li><b>${nomeRede(k)}:</b> <button class="lk" data-p="${esc(l.em[k].p.id)}">${esc(l.em[k].p.nome)}</button>, ${brl(l.em[k].u)}${l.id ? ' o quilo' : ''}</li>` : `<li><b>${nomeRede(k)}:</b> não achei no site</li>`).join('')}</ul></div></details>`; }).join('')}
    <div class="cb-l cb-s"><span><b>Total</b><small>${cb.val.length} alimentos</small></span>${cb.redes.map(k => { const v = cb.tot.find(t => t.k === k).v; return `<span class="${v === ba.v ? 'mel' : v === bz.v ? 'pior' : ''}">${nReais(v)}</span>`; }).join('')}</div></div>
    <h2>${itens.length} produtos iguais</h2><p class="exp">Aqui a marca, o tamanho e o código de barras são os mesmos nas ${redes.length} redes, um de cada. Tem de leite a chocolate, sem bebida alcoólica. Mostra quem cobra menos pelo mesmo produto.</p>
    ${barras(tot, r => brl(r.v), (r, m) => r.v === m ? 'mais barato' : `${brl(r.v - m)} a mais`)}
    ${contra(a.k).length ? `<h2>As outras redes contra o ${nomeRede(a.k)}</h2><p class="exp">Soma dos itens que as duas vendem, pelo preço geral do site.</p>
    <div class="rolar"><table><thead><tr><th>Rede</th><th>Nela</th><th>No ${nomeRede(a.k)}</th><th>Diferença</th></tr></thead><tbody>${contra(a.k).map(x => `<tr><td>${nomeRede(x.k)} <small>(${x.n} itens)</small></td><td>${x.a.toFixed(2).replace('.', ',')}</td><td>${x.b.toFixed(2).replace('.', ',')}</td><td class="${x.d < 0 ? 'mel' : 'pior'}">${x.d < 0 ? '−' : '+'}${pct(Math.abs(x.d))}</td></tr>`).join('')}</tbody></table></div>` : ''}
    <h2>Quem ganha em cada corredor</h2><p class="exp">Soma em reais dos itens iguais, por tipo de produto. Toque no corredor para ver os preços.</p>
    <div class="rolar"><table><thead><tr><th>Corredor</th>${redes.map(k => `<th>${nomeRede(k)}</th>`).join('')}</tr></thead><tbody>${cats.map(c => { const vs = Object.values(c.v), mn = Math.min(...vs), mx = Math.max(...vs); return `<tr><td><button class="cat" data-ircat="${c.c}">${CATS[c.c]}</button> <small>(${c.n})</small></td>${redes.map(k => `<td class="${c.v[k] === mn ? 'mel' : c.v[k] === mx ? 'pior' : ''}">${c.v[k].toFixed(2).replace('.', ',')}</td>`).join('')}</tr>`; }).join('')}</tbody></table></div>
    <p class="exp" style="margin-top:8px">Verde é o menor total da linha, vermelho é o maior.</p>
    <h2>Quantas vezes cada rede tem o menor preço</h2><p class="exp">Conta tudo que dá para comparar, incluindo frutas, verduras e carnes por quilo.</p>
    <div class="rolar"><table><thead><tr><th>Rede</th><th>Menor preço em</th><th>Itens comparados</th></tr></thead><tbody>${vit.map(x => `<tr><td>${nomeRede(x.k)}${x.n < 60 ? ' <small>(amostra pequena)</small>' : ''}</td><td>${x.g} (${pct(x.g / x.n * 100)})</td><td>${x.n}</td></tr>`).join('')}</tbody></table></div>
    <h2>Onde pesquisar vale mais</h2><p class="exp">O mesmo produto, com as maiores diferenças de preço.</p>${avisos(topo)}`;
  },
  precos() {
    return `<input class="busca" id="q" type="search" placeholder="Procure: café, leite, picanha…" aria-label="Procurar produto" value="${esc(f.q)}">
    <div class="fita" id="cats"><button class="ch" data-cat="" aria-pressed="${!f.cat}">Tudo</button>${Object.entries(CATS).map(([k, n]) => `<button class="ch" data-cat="${k}" aria-pressed="${f.cat === k}">${n}</button>`).join('')}</div>
    <div class="fita" id="reds">${Object.entries(REDES).filter(([k]) => temPreco(k)).map(([k, n]) => `<button class="ch" data-rede="${k}" aria-pressed="${f.redes.includes(k)}">${n}</button>`).join('')}</div>
    <div class="linha-f"><label>Ordem <select id="ordem">${[['economia', 'maior diferença'], ['menor', 'menor preço'], ['maior', 'maior preço'], ['nome', 'nome']].map(([v, t]) => `<option value="${v}"${f.ordem === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label><label><input type="checkbox" id="comp"${f.comparar ? ' checked' : ''}> Só o que dá para comparar</label></div>
    <p class="exp" id="conta"></p><div class="gondola" id="gondola"></div><div id="mais"></div>`;
  },
  alertas() {
    const todos = banco.produtos.map(p => ({ p, ps: precos(p) })).filter(x => x.ps.length);
    const meus = todos.filter(x => alvos[x.p.id]);
    const bateu = meus.filter(x => x.ps[0].v <= alvos[x.p.id]), espera = meus.filter(x => x.ps[0].v > alvos[x.p.id]);
    const mud = []; todos.forEach(({ p, ps }) => ps.forEach(x => x.ant && x.ant !== x.v && mud.push({ p, x, r: (x.v / x.ant - 1) * 100 })));
    const sob = mud.filter(m => m.r > 1).sort((a, b) => b.r - a.r).slice(0, 12), des = mud.filter(m => m.r < -1).sort((a, b) => a.r - b.r).slice(0, 12);
    const promo = []; todos.forEach(({ p, ps }) => ps.forEach(x => x.de && promo.push({ p, x, r: (1 - x.v / x.de) * 100 }))); promo.sort((a, b) => b.r - a.r);
    const caro = todos.filter(x => x.ps.length > 1 && !duvida(x.p) && dif(x.ps) >= 35).sort((a, b) => dif(b.ps) - dif(a.ps)).slice(0, 15);
    const li = (p, g, t) => `<li data-p="${esc(p.id)}" tabindex="0"><b>${esc(p.nome)}</b><span class="g">${g}</span><small>${t}</small></li>`;
    return `<h2 style="margin-top:8px">Seus avisos</h2>${meus.length ? '' : `<p class="exp">Abra um produto e diga quanto quer pagar. Quando alguma rede chegar nesse preço, ele aparece aqui.</p>`}
      ${bateu.length ? `<ul class="av bom">${bateu.map(x => li(x.p, brl(x.ps[0].v), `Chegou no preço que você queria (${brl(alvos[x.p.id])}), no ${esc(nomeRede(x.ps[0].k))}`)).join('')}</ul>` : ''}
      ${espera.length ? `<ul class="av" style="border-left-color:#8d8980;margin-top:10px">${espera.map(x => li(x.p, brl(x.ps[0].v), `Você quer pagar ${brl(alvos[x.p.id])}. Ainda falta baixar ${brl(x.ps[0].v - alvos[x.p.id])}`)).join('')}</ul>` : ''}
      <h2>Subiu e desceu</h2>${mud.length ? '' : `<p class="exp">Esta é a primeira coleta (${dia(banco.produtos[0].desde)}). As mudanças de preço aparecem a partir da próxima atualização.</p>`}
      ${des.length ? `<ul class="av bom">${des.map(m => li(m.p, '−' + pct(-m.r), `${esc(nomeRede(m.x.k))}: de ${brl(m.x.ant)} para ${brl(m.x.v)}`)).join('')}</ul>` : ''}
      ${sob.length ? `<ul class="av" style="margin-top:10px">${sob.map(m => li(m.p, '+' + pct(m.r), `${esc(nomeRede(m.x.k))}: de ${brl(m.x.ant)} para ${brl(m.x.v)}`)).join('')}</ul>` : ''}
      <h2>Cuidado, diferença grande</h2><p class="exp">Comprar no lugar errado custa pelo menos 35% a mais. Carnes comparam o mesmo corte, mas a linha da loja pode ser outra.</p>${avisos(caro)}
      <h2>Promoções de hoje</h2><p class="exp">Desconto que a própria loja anuncia. Repare se outra rede não vende mais barato sem promoção.</p>
      <ul class="av bom">${promo.slice(0, 15).map(m => { const mn = precos(m.p)[0]; return li(m.p, '−' + pct(m.r), `${esc(nomeRede(m.x.k))}: de ${brl(m.x.de)} por ${brl(m.x.v)}${un(m.p)}${mn.v < m.x.v ? `. Mais barato no ${esc(nomeRede(mn.k))}: ${brl(mn.v)}` : ''}`); }).join('')}</ul>`;
  },
  mapa() {
    const rs = [...new Set(lojas.map(l => l.rede))], cs = [...new Set(lojas.map(l => l.cid))].sort((a, b) => a.localeCompare(b));
    return `<div class="linha-f" style="margin-top:0"><label><select id="m-rede" aria-label="Rede"><option value="">Todas as redes (${lojas.length} lojas)</option>${rs.map(r => `<option value="${esc(r)}">${esc(r)} (${lojas.filter(l => l.rede === r).length})</option>`).join('')}</select></label>
      <label><select id="m-cid" aria-label="Cidade"><option value="">Todas as cidades</option>${cs.map(c => `<option>${esc(c)}</option>`).join('')}</select></label><button class="mini" id="perto">Perto de mim</button></div>
      <div id="mapa-c"></div><div class="leg"><span><i class="pino cp"></i>rede com preços na página</span><span><i class="pino sp"></i>rede sem preço online aberto</span></div>
      <p class="exp" id="m-msg"></p><ul class="lojas" id="lojas"></ul>`;
  },
  lista() {
    const its = Object.entries(lista).map(([id, q]) => ({ p: banco.produtos.find(p => p.id === id), q })).filter(x => x.p);
    if (!its.length) return `<div class="vazio"><h2 style="margin-top:0">Sua lista está vazia</h2><p>Em Preços, toque em “Pôr na lista”. A página soma tudo e mostra em qual rede a sua compra sai mais barata.</p><p style="margin-top:14px"><button class="mini" data-ir="precos">Ver preços</button></p></div>`;
    const ks = Object.keys(REDES).map(k => { const tem = its.filter(x => x.p.p[k]); return { k, n: tem.length, v: tem.reduce((s, x) => s + x.p.p[k].v * x.q, 0) }; }).filter(x => x.n);
    const comuns = ks.filter(x => x.n === its.length).sort((a, b) => a.v - b.v), parc = ks.filter(x => x.n < its.length).sort((a, b) => b.n - a.n);
    const melhor = its.reduce((s, x) => s + precos(x.p)[0].v * x.q, 0);
    return `<h2 style="margin-top:8px">Sua compra em cada rede</h2>
      ${comuns.length ? barras(comuns, r => brl(r.v), (r, m) => r.v === m ? (comuns.length > 1 ? 'mais barato para a sua lista' : 'única rede com a lista completa') : `${brl(r.v - m)} a mais`) : '<p class="exp">Nenhuma rede tem a lista inteira.</p>'}
      ${parc.length ? `<p class="exp" style="margin-top:10px">Com itens faltando: ${parc.map(x => `${nomeRede(x.k)} tem ${x.n} de ${its.length} (${brl(x.v)})`).join('; ')}.</p>` : ''}
      <p class="exp">Comprando cada item onde é mais barato: <strong>${brl(melhor)}</strong>.</p>
      <h2>Itens</h2>${its.map(({ p, q }) => { const m = precos(p)[0]; return `<div class="it"><div><b>${esc(p.nome)}</b><br><small>${brl(m.v)}${un(p)} no ${esc(nomeRede(m.k))}</small></div><div class="qt"><button data-menos="${esc(p.id)}" aria-label="Tirar um">−</button><span>${q}</span><button data-mais="${esc(p.id)}" aria-label="Pôr mais um">+</button></div></div>`; }).join('')}
      <p style="margin-top:14px"><button class="mini" id="limpar">Esvaziar lista</button></p>`;
  }
};
const avisos = l => `<ul class="av">${l.map(({ p, ps }) => `<li data-p="${esc(p.id)}" tabindex="0"><b>${esc(p.nome)}</b><span class="g">+${pct(dif(ps))}</span><small>${esc(nomeRede(ps[0].k))} ${brl(ps[0].v)}, ${esc(nomeRede(ps.at(-1).k))} ${brl(ps.at(-1).v)}${un(p)}</small></li>`).join('')}</ul>`;

function etiqueta(p) {
  const ps = precos(p).filter(x => !f.redes.length || f.redes.includes(x.k)), m = ps[0], na = !!lista[p.id], todos = precos(p);
  const cai = m.ant && m.ant !== m.v ? `<span class="sel${m.v < m.ant ? ' desce' : ''}">${m.v < m.ant ? 'baixou' : 'subiu'} ${brl(Math.abs(m.v - m.ant))}</span>` : m.de ? `<span class="sel">era ${brl(m.de)}</span>` : `<span>visto em ${dia(m.d)}</span>`;
  const falta = f.redes.length ? [] : EXATAS.filter(k => !p.p[k]);
  return `<article class="etq" data-p="${esc(p.id)}"><button class="n">${esc(p.nome)}</button><div class="pr">${cartela(m.v)}<span class="o">${un(p) ? 'o quilo, ' : ''}${esc(nomeRede(m.k))}</span></div>
  ${ps.length > 1 ? `<ul>${ps.slice(1).map(x => `<li><span>${esc(nomeRede(x.k))}</span><span>${brl(x.v)} <i>+${pct((x.v / m.v - 1) * 100)}</i></span></li>`).join('')}</ul>` : f.redes.length === 1 && todos[0].v < m.v ? `<ul><li><span>Mais barato no ${esc(nomeRede(todos[0].k))}</span><span>${brl(todos[0].v)}</span></li></ul>` : ''}
  ${duvida(p) ? '<p class="falta">Diferença grande demais: uma loja pode estar vendendo a caixa.</p>' : ''}
  ${falta.length ? `<p class="falta">Não achei no ${falta.map(nomeRede).join(' nem no ')}</p>` : ''}
  <div class="rod">${cai}<button class="mini${na ? ' on' : ''}" data-add="${esc(p.id)}">${na ? 'Na lista' : 'Pôr na lista'}</button></div></article>`;
}
function filtrar() {
  const termos = semAc(f.q).split(/\s+/).filter(Boolean);
  let r = banco.produtos.filter(p => {
    if (f.cat && p.cat !== f.cat) return false;
    const n = semAc(p.nome + ' ' + CATS[p.cat]); if (!termos.every(t => n.includes(t))) return false;
    const ps = precos(p); if (f.redes.length && !f.redes.some(k => p.p[k])) return false;
    return !f.comparar || ps.length > 1;
  });
  const v = p => precos(p).filter(x => !f.redes.length || f.redes.includes(x.k))[0]?.v ?? 0;
  const chave = f.ordem === 'economia' ? new Map(r.map(p => [p.id, duvida(p) ? .5 : dif(precos(p))])) : null;
  const o = { economia: (a, b) => chave.get(b.id) - chave.get(a.id), menor: (a, b) => v(a) - v(b), maior: (a, b) => v(b) - v(a), nome: (a, b) => a.nome.localeCompare(b.nome) }[f.ordem];
  r = r.sort(o);
  // quem procura "leite" quer leite, não café com leite
  if (termos.length && f.ordem === 'economia') { const c = p => semAc(p.nome).startsWith(termos[0]) ? 0 : 1; r = r.sort((a, b) => c(a) - c(b)); }
  $('#conta').textContent = r.length ? `${r.length} ${r.length > 1 ? 'produtos' : 'produto'}` : '';
  $('#gondola').innerHTML = r.slice(0, f.n).map(etiqueta).join('') || `<div class="vazio">Nada encontrado com esses filtros. ${f.comparar ? 'Desmarque “Só o que dá para comparar” para ver produtos que só uma rede tem.' : 'Tente outra palavra ou outro corredor.'}</div>`;
  $('#mais').innerHTML = r.length > f.n ? `<button class="mini mais" id="vermais">Ver mais ${Math.min(40, r.length - f.n)}</button>` : '';
}

/* ---------- ficha ---------- */
function abrir(id) {
  const p = banco.produtos.find(x => x.id === id); if (!p) return;
  const ps = precos(p), d = $('#ficha');
  d.innerHTML = `<button class="fechar" data-fechar aria-label="Fechar">×</button><div class="fx"><h2>${esc(p.nome)}</h2><p class="exp" style="margin:0">${CATS[p.cat]}${p.ean ? `, código ${p.ean}` : p.un === 'kg' ? ', preço convertido para 1 kg' : ''}</p>
   ${barras(ps, r => brl(r.v), (r, m) => (r.v === m && ps.length > 1 ? 'mais barato' : r.v === m ? '' : `${brl(r.v - m)} a mais`) + (r.meu ? ' (anotado por você)' : '') + ` · ${dia(r.d)}`)}
   <h3>Conferir na loja virtual</h3><p>${ps.filter(x => x.u || SITE[x.k]).map(x => x.u ? `<a href="${esc(x.u)}" target="_blank" rel="noopener">${nomeRede(x.k)}</a>` : `<a href="${SITE[x.k]}/${x.k === 'angeloni' ? 's?q=' + encodeURIComponent(p.nome) : x.k === 'atacadao' ? 's?q=' + (p.ean || encodeURIComponent(p.nome)) : (p.ean || encodeURIComponent(p.nome)) + '?_q=' + (p.ean || encodeURIComponent(p.nome)) + '&map=ft'}" target="_blank" rel="noopener">${nomeRede(x.k)}</a>`).join(' · ')}</p>
   <h3>Me avise quando chegar em</h3><form class="camp" data-alvo="${esc(id)}"><input inputmode="decimal" name="v" placeholder="Ex.: ${(ps[0].v * .9).toFixed(2).replace('.', ',')}" aria-label="Preço desejado" value="${alvos[id] ? alvos[id].toFixed(2).replace('.', ',') : ''}"><button class="mini">Salvar aviso</button></form>
   <h3>Viu este produto em outro mercado?</h3><p class="exp">Anote o preço para entrar na comparação. Fica só neste aparelho.</p><form class="camp" data-anota="${esc(id)}"><select name="k" aria-label="Mercado">${OUTRAS.concat('Angeloni').map(o => `<option>${o}</option>`).join('')}</select><input inputmode="decimal" name="v" placeholder="Preço" aria-label="Preço visto" required><button class="mini">Anotar</button></form>
   <p style="margin-top:20px"><button class="mini${lista[id] ? ' on' : ''}" data-add="${esc(id)}">${lista[id] ? 'Na lista' : 'Pôr na lista'}</button></p></div>`;
  if (!d.open) d.showModal();
}

/* ---------- mapa ---------- */
function montarMapa() {
  mapa = L.map('mapa-c', { scrollWheelZoom: false, zoomSnap: .25, zoomAnimation: false, fadeAnimation: false, zoomControl: true, attributionControl: true }).setView([-27.6, -48.58], 10);
  mapa.attributionControl.setPrefix('');
  const base = L.geoJSON(municipios, { style: { color: '#8d8980', weight: 1.2, fillColor: '#F7F5EF', fillOpacity: 1 }, onEachFeature: (x, l) => l.bindTooltip(x.properties.n, { permanent: true, direction: 'center', className: 'nm-cid' }) }).addTo(mapa);
  // ruas do OpenStreetMap por cima do desenho quando a internet deixa; sem elas o mapa continua funcionando
  const ruas = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' });
  ruas.once('tileload', () => { base.setStyle({ fillOpacity: 0, opacity: .5 }); base.eachLayer(l => l.closeTooltip()); }); if (!window.__SEM_RUAS__) ruas.addTo(mapa);
  marcas = L.layerGroup().addTo(mapa);
  const tam = () => $('#mapa-c')?.classList.toggle('pq', mapa.getZoom() < 10.6); mapa.on('zoomend', tam); tam();
}
function pintarMapa(perto) {
  const r = $('#m-rede').value, c = $('#m-cid').value;
  let l = lojas.map((x, i) => ({ ...x, i })).filter(x => (!r || x.rede === r) && (!c || x.cid === c));
  if (perto) { l.forEach(x => x.km = mapa.distance(perto, [x.lat, x.lng]) / 1000); l.sort((a, b) => a.km - b.km); l = l.slice(0, 15); }
  marcas.clearLayers();
  l.forEach(x => { x.m = L.marker([x.lat, x.lng], { title: x.nome, zIndexOffset: temPreco(LOJA_REDE[x.rede]) ? 1000 : 0, icon: L.divIcon({ className: 'pino ' + (temPreco(LOJA_REDE[x.rede]) ? 'cp' : 'sp'), iconSize: [15, 15] }) }).bindPopup(`<b>${esc(x.nome)}</b><br>${esc(x.end)}<br><a href="${gmaps(x)}" target="_blank" rel="noopener">Abrir no Google Maps</a>`).addTo(marcas); });
  if (l.length) mapa.fitBounds(L.latLngBounds(l.map(x => [x.lat, x.lng])).pad(.08), { maxZoom: 14 });
  $('#lojas').innerHTML = l.map(x => `<li><b>${esc(x.nome)}</b>${esc(x.end)}${x.km ? ` · ${x.km.toFixed(1).replace('.', ',')} km` : ''}<br><button class="ir" data-loja="${x.i}">Ver no mapa</button><a href="${gmaps(x)}" target="_blank" rel="noopener">Como chegar</a></li>`).join('');
  pintarMapa.atual = l;
}
const gmaps = x => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.nome + ', ' + x.end)}&query_place_id=${x.gid}`;

/* ---------- atualizar ---------- */
function status(t) { $('#status').textContent = t || `Preços de ${new Date(banco.atualizado).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).replace(',', ' às')}. ${banco.produtos.length} produtos, ${lojas.length} lojas no mapa.`; }
async function atualizar() {
  const b = $('#atualizar'), antes = banco.atualizado; b.disabled = true; b.textContent = 'Atualizando…'; let msg;
  try {
    const r = await fetch('data/precos.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0;
    const n = await r.json();
    if (new Date(n.atualizado) > new Date(antes)) { const era = banco.produtos.length; banco = n; msg = `Pronto, preços novos carregados.${n.produtos.length > era ? ` Entraram ${n.produtos.length - era} produtos.` : ''}`; }
    else msg = 'Você já está com os preços mais novos. O robô confere todos os dias de manhã.';
  } catch { msg = 'Não deu para atualizar agora. Verifique a internet e tente de novo.'; }
  b.disabled = false; b.textContent = 'Atualizar preços'; mostrar();
  $('#status').innerHTML = `${msg} <a href="${ROBO}" target="_blank" rel="noopener">Mandar o robô conferir as lojas agora</a>`;
}

/* ---------- navegação ---------- */
const aba = () => (location.hash.slice(1) in telas ? location.hash.slice(1) : 'geral');
function mostrar() {
  const t = aba();
  document.querySelectorAll('#abas a').forEach(a => a.hash === '#' + t ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (mapa) { mapa.stop(); mapa.remove(); mapa = null; }
  $('#tela').innerHTML = telas[t]();
  if (t === 'precos') filtrar();
  if (t === 'mapa') { montarMapa(); pintarMapa(); }
  contar();
}
const contar = () => $('#n-lista').textContent = Object.keys(lista).length || '';
const ir = t => { if (location.hash === '#' + t) mostrar(); else location.hash = t; };
const num = s => { const v = parseFloat(String(s).replace(/[^\d,.]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); return v > 0 ? v : null; };
const muda = (id, d) => { lista[id] = (lista[id] || 0) + d; if (lista[id] <= 0) delete lista[id]; guarda.por('lista', lista); contar(); };

document.addEventListener('click', e => {
  const t = s => e.target.closest(s); let x;
  if (t('[data-fechar]') || e.target.id === 'ficha') return $('#ficha').close();
  if (x = t('[data-add]')) { const id = x.dataset.add; if (lista[id]) delete lista[id]; else lista[id] = 1; guarda.por('lista', lista); contar(); document.querySelectorAll('[data-add]').forEach(b => { if (b.dataset.add === id) { b.classList.toggle('on', !!lista[id]); b.textContent = lista[id] ? 'Na lista' : 'Pôr na lista'; } }); return; }
  if (x = t('[data-ircat]')) { f.cat = x.dataset.ircat; f.q = ''; f.redes = []; f.n = 40; scrollTo(0, 0); return ir('precos'); }
  if (x = t('[data-ir]')) return ir(x.dataset.ir);
  if (x = t('[data-cat]')) { f.cat = x.dataset.cat; f.n = 40; document.querySelectorAll('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b === x)); return filtrar(); }
  if (x = t('[data-rede]')) { const k = x.dataset.rede, on = !f.redes.includes(k); f.redes = on ? [...f.redes, k] : f.redes.filter(y => y !== k); f.n = 40; x.setAttribute('aria-pressed', on); return filtrar(); }
  if (t('#vermais')) { f.n += 40; return filtrar(); }
  if (x = t('[data-mais]')) { muda(x.dataset.mais, 1); return mostrar(); }
  if (x = t('[data-menos]')) { muda(x.dataset.menos, -1); return mostrar(); }
  if (t('#limpar')) { lista = {}; guarda.por('lista', lista); return mostrar(); }
  if (t('#atualizar')) return atualizar();
  if (x = t('[data-loja]')) { const l = pintarMapa.atual.find(y => y.i == x.dataset.loja); mapa.setView([l.lat, l.lng], 14); l.m.openPopup(); return $('#mapa-c').scrollIntoView({ block: 'center' }); }
  if (t('#perto')) { const m = $('#m-msg'); if (!navigator.geolocation) return m.textContent = 'Este navegador não informa a localização.'; m.textContent = 'Localizando…'; return navigator.geolocation.getCurrentPosition(p => { m.textContent = 'As 15 lojas mais próximas de você, em linha reta.'; pintarMapa([p.coords.latitude, p.coords.longitude]); }, () => m.textContent = 'Sem acesso à sua localização. Libere no navegador ou filtre pela cidade.'); }
  if ((x = t('[data-p]')) && !t('a')) abrir(x.dataset.p);
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('li[data-p]')) abrir(e.target.dataset.p); });
document.addEventListener('input', e => { if (e.target.id === 'q') { f.q = e.target.value; f.n = 40; filtrar(); } });
document.addEventListener('change', e => {
  if (e.target.id === 'ordem') { f.ordem = e.target.value; filtrar(); }
  if (e.target.id === 'comp') { f.comparar = e.target.checked; filtrar(); }
  if (e.target.id === 'm-rede' || e.target.id === 'm-cid') { $('#m-msg').textContent = ''; pintarMapa(); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const F = e.target, v = num(F.elements.v.value);
  if (F.dataset.alvo) { if (v) alvos[F.dataset.alvo] = v; else delete alvos[F.dataset.alvo]; guarda.por('alvos', alvos); $('button', F).textContent = v ? 'Aviso salvo' : 'Aviso removido'; }
  if (F.dataset.anota && v) { const k = F.elements.k.value; (anotados[F.dataset.anota] ??= {})[k] = { v, d: new Date().toLocaleDateString('sv') }; guarda.por('anotados', anotados); abrir(F.dataset.anota); }
});
$('#ficha').addEventListener('close', () => { if (aba() !== 'mapa') { const y = scrollY; mostrar(); scrollTo(0, y); } });
addEventListener('hashchange', () => { scrollTo(0, 0); mostrar(); });

(async () => {
  try {
    const p = n => window.__DADOS__ ? window.__DADOS__[n] : fetch(`data/${n}.json`, { cache: 'no-cache' }).then(r => r.json());
    [banco, lojas, municipios] = await Promise.all([p('precos'), p('lojas'), p('municipios')]);
    try { localStorage.removeItem('taquanto.banco'); } catch { }
    status(); mostrar();
  } catch (e) { console.error(e); $('#tela').innerHTML = '<div class="vazio">Os preços não carregaram. Recarregue a página.</div>'; }
})();
