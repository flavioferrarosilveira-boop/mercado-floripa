// Hippo, Prado, Fort e SuperKoch: lojas virtuais na plataforma OSuper.
// O robots.txt delas libera /produtos/ e publica um sitemap; o preço vem na própria página do produto.
// Não há código de barras, então o produto casa por nome, marca e tamanho, com trava contra preço fora do normal.
export const OSUPER = {
  hippo: { nome: 'Hippo', base: 'https://hipposupermercados.com.br' },
  prado: { nome: 'Prado', base: 'https://loja.pradosupermercados.com.br' },
  fort: { nome: 'Fort Atacadista', base: 'https://www.fortatacadista.com.br', mapa: 'https://fortatacadista.com.br/sitemap.xml' },
  koch: { nome: 'SuperKoch', base: 'https://www.superkoch.com.br' }
};
const UA = { 'User-Agent': 'ta-quanto/1.0 (comparador de precos sem fins comerciais)' };
const VAZIAS = new Set('de da do das dos com sem em e a o para p tipo pacote pct caixa cx garrafa pet frasco pote sache lata bandeja copo un und unid unidade unidades por fatiado fatiada resfriado resfriada congelado congelada iqf long neck tp cerveja refrigerante biscoito macarrao massa kg quilo tradicional original pre frita'.split(' '));
// se uma dessas palavras está só de um lado, é outro produto
const MUDA = 'zero light diet integral desnatado semidesnatado lactose acucar sal parboilizado branco preto carioca vermelho roxa roxo verde italiano caturra prata organico organica doce demerara cristal refinado gourmet suave seco tinto rose brut moscatel morango chocolate coco leite uva laranja limao maracuja pessego manga goiaba calabresa toscana frango picanha pato alho manteiga queijo mini kit pack leve malzbier ultra ultimate duplo gold black descafeinado extraforte forte soluvel capsula premium recheado recheio amargo meio crocante familia temperado temperada coxa sobrecoxa peito asa ovos fuji gala tommy palmer pera umbigo papaia papaya formosa grape cereja'.split(' ');
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/sem acucar/g, 'zero').replace(/(\d)[.,](\d)/g, '$1$2').replace(/['’´-]/g, '').replace(/[^a-z0-9]+/g, ' ');
const TAM = /^\d+(g|kg|ml|l)$/;
export function assinatura(nome) {
  const t = norm(nome.replace(/-/g, ' ')).replace(/coca cola/g, 'cocacola').replace(/kit kat/g, 'kitkat').replace(/(\d+) (g|kg|ml|l)\b/g, '$1$2').replace(/\b1000ml\b/g, '1l').replace(/\b1000g\b/g, '1kg').split(' ').filter(Boolean);
  const kg = t.includes('kg') || t.includes('quilo');
  return { tam: t.find(x => TAM.test(x)) || (kg ? 'kg' : ''), w: new Set(t.filter(x => !TAM.test(x) && !VAZIAS.has(x)).map(x => x.length > 4 ? x.replace(/s$/, '') : x)) };
}
export function nota(a, b) {
  if (a.tam !== b.tam) return 0;
  for (const m of MUDA) if (a.w.has(m) !== b.w.has(m)) return 0;
  let c = 0; for (const x of a.w) if (b.w.has(x)) c++;
  const na = c / a.w.size, nb = c / b.w.size;
  return na >= .8 && nb >= .6 ? na + nb : 0;
}
export function precoDaPagina(html) {
  const t = html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ');
  const i = t.search(/SKU \d+/); if (i < 0) return null;
  const trecho = t.slice(i, i + 400).split(/Adicionar|Indispon|Avise/i)[0];
  const ps = [...trecho.matchAll(/R\$ ?([\d.]+,\d{2})(?! ?\/)/g)].map(m => parseFloat(m[1].replace(/\./g, '').replace(',', '.'))).filter(v => v > 0);
  return ps.length ? { v: Math.min(...ps.slice(0, 2)), de: Math.max(...ps.slice(0, 2)) } : null;
}
export async function coletarOsuper(banco, { fetchFn = fetch, hoje, maximo = 450, pausa = 350, paralelo = 3, redes = Object.keys(OSUPER), log = () => {} } = {}) {
  const rel = {}, dormir = ms => new Promise(r => setTimeout(r, ms));
  for (const k of redes) {
    const f = OSUPER[k], r = rel[k] = { nome: f.nome, noSite: 0, casaram: 0, conferidos: 0, mudaram: 0, descartados: 0, erro: null };
    try {
      const resp = await fetchFn(f.mapa || f.base + '/sitemap.xml', { headers: UA });
      if (!resp.ok) throw new Error(`índice respondeu ${resp.status}`);
      const itens = [...(await resp.text()).matchAll(/<loc>\s*(https?:\/\/[^<]*?\/produtos\/\d+\/([^<\s]+))\s*<\/loc>/g)].map(m => ({ u: m[1], s: assinatura(m[2]) }));
      r.noSite = itens.length;
      const porTam = new Map(); itens.forEach(x => porTam.has(x.s.tam) ? porTam.get(x.s.tam).push(x) : porTam.set(x.s.tam, [x]));
      const alvos = [];
      for (const p of banco.produtos) {
        const a = assinatura(p.nome + (p.un === 'kg' ? ' kg' : '')); if (!a.tam || !a.w.size) continue;
        let m = null, n = 0; for (const x of porTam.get(a.tam) || []) { const y = nota(a, x.s); if (y > n) { n = y; m = x; } }
        if (m) alvos.push({ p, u: m.u, n });
      }
      r.casaram = alvos.length;
      // primeiro o que mais redes vendem; depois, o que está há mais tempo sem conferir
      alvos.sort((x, y) => (Object.keys(y.p.p).length > 1) - (Object.keys(x.p.p).length > 1) || (x.p.p[k]?.d || '').localeCompare(y.p.p[k]?.d || '') || y.n - x.n);
      const fila = alvos.slice(0, maximo); let falhas = 0;
      const operario = async () => {
        while (fila.length && falhas < 8) {
          const { p, u } = fila.shift();
          try {
            const pg = await fetchFn(u, { headers: UA }); if (!pg.ok) throw new Error('página ' + pg.status);
            const x = precoDaPagina(await pg.text()); falhas = 0;
            if (x) {
              const o = Object.entries(p.p).filter(([q]) => q !== k).map(([, z]) => z.v).sort((a, b) => a - b), med = o[o.length >> 1];
              if (med && (x.v > med * 2.2 || x.v < med / 2.2)) r.descartados++;
              else {
                const velho = p.p[k], novo = { v: x.v, d: hoje, u };
                if (x.de > x.v * 1.005) novo.de = x.de;
                if (velho && velho.v !== novo.v) { novo.ant = velho.v; novo.antd = velho.d; r.mudaram++; }
                p.p[k] = novo; r.conferidos++;
              }
            }
          } catch (e) { falhas++; if (falhas >= 8) r.erro = String(e.message || e); }
          await dormir(pausa);
        }
      };
      await Promise.all(Array.from({ length: paralelo }, operario));
    } catch (e) { r.erro = String(e.message || e); }
    log(`${f.nome}: ${r.conferidos} preços de ${r.casaram} produtos reconhecidos`);
  }
  return rel;
}
