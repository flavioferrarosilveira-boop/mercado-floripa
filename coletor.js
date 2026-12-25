/* Coletor de preços — roda igual no navegador (botão "Atualizar preços") e no robô do GitHub.
   Consulta só o catálogo público que as próprias lojas virtuais usam, com a região de São José/Florianópolis. */
export const FONTES = {
  giassi: {
    nome: 'Giassi', host: 'www.giassi.com.br', regiao: 'v2.ABCBB60D0ACAFE91572B611D519E9FB8',
    deptos: ['mercearia', 'hortifruti', 'carnes-e-aves', 'frios-e-laticinios', 'bebidas-nao-alcoolicas', 'bebidas-alcoolicas', 'padaria-e-confeitaria', 'congelados', 'peixaria']
  },
  bistek: {
    nome: 'Bistek', host: 'www.bistek.com.br', regiao: 'v2.471E6D82FC2AF1E3546612023788DC31',
    deptos: ['mercearia', 'hortifruti', 'carnes', 'frios-e-laticinios', 'bebidas']
  },
  atacadao: {
    nome: 'Atacadão', host: 'www.atacadao.com.br', regiao: 'v2.79BC68DC5041066AC6E80554AD2AE09E',
    deptos: ['mercearia', 'hortifruti', 'frios-e-congelados', 'bebidas', 'padaria-e-matinais'],
    buscas: ['bovino quilo', 'bovina quilo']
  }
};

/* Frescos não têm código de barras comum: casam pelo nome e viram preço por kg. */
export const FRESCOS = {
  'batata': [/^batata (inglesa kg|lavada)/i], 'cebola': [/^cebola (branca kg|\d+g aprox)/i, /^cebola quilo/i], 'cebola-roxa': [/^cebola roxa/i],
  'cenoura': [/^cenoura (quilo|kg|\d+g aprox)/i], 'batata-doce': [/^batata doce (kg|quilo|1kg)/i], 'batata-salsa': [/^batata salsa/i],
  'tomate': [/^tomate (longa vida|salada)/i], 'tomate-italiano': [/^tomate italiano (kg|quilo|500g)/i], 'alho': [/^alho a granel/i],
  'beterraba': [/^beterraba/i], 'abobrinha': [/^(abobrinha|abóbora) italiana/i], 'berinjela': [/^ber[ie]n[jg]ela/i],
  'pepino-japones': [/^pepino japonês/i], 'pepino': [/^pepino salada/i], 'pimentao-verde': [/^pimentão verde/i], 'pimentao-vermelho': [/^pimentão vermelho/i],
  'vagem': [/^vagem/i], 'moranga': [/^moranga cabotiá fatiada/i], 'chuchu': [/^chuchu/i], 'couve': [/^couve (folha|manteiga)/i],
  'alface-americana': [/^alface americana (devile|un)/i], 'brocolis': [/^br[oó]colis (chines ninja|japonês)/i], 'couve-flor': [/^couve.flor un/i],
  'repolho': [/^repolho verde/i], 'cheiro-verde': [/cheiro.verde/i], 'banana-branca': [/^banana branca (kg|embalagem)/i], 'banana-caturra': [/^banana caturra/i],
  'maca-fuji': [/^maçã (nacional )?fuji/i], 'maca-gala': [/^maçã (nacional )?gala/i], 'laranja-pera': [/^laranja pera/i], 'laranja-umbigo': [/^laranja umbigo/i],
  'laranja-lima': [/^laranja lima/i], 'limao': [/^limão.ta(h)?iti/i], 'manga-palmer': [/^manga palmer/i], 'manga-tommy': [/^manga tom(iati|my) (kg|quilo)/i],
  'goiaba': [/^goiaba vermelha/i], 'abacate': [/^abacate (kg|quilo)/i], 'avocado': [/^abacate avocado/i], 'kiwi': [/^kiwi (importado|green)/i],
  'mamao-papaia': [/^mamão papa[iy]a/i], 'mamao-formosa': [/^mamão formosa kg/i], 'abacaxi': [/^abacaxi/i], 'melancia': [/^melancia fatiada/i],
  'melao': [/^melão amarelo kg/i], 'uva-vitoria': [/^uva vitória/i], 'uva-thompson': [/^uva thomps/i], 'morango': [/^morango bandeja/i], 'maracuja': [/^maracujá azedo/i],
  'pera': [/^pera pac/i], 'ovos-30': [/^ovos vermelhos .*30 unid/i], 'ovos-20-branco': [/^ovo branco grande.*20 un/i], 'ovos-20-caipira': [/^ovos? caipira (?!org).*20 un/i],
  'ovos-20-vermelho': [/^ovos becker vermelho/i, /^ovos linha golda/i], 'ovos-codorna': [/^ovo de codorna 30/i],
  'acem': [/^acém bovino resfriado sem osso/i, /acém porc friboi/i], 'fraldinha': [/^fraldinha bovina resfriada/i, /fraldinha friboi/i],
  'musculo': [/^músculo mole bovino/i, /bovina músculo reserva/i], 'patinho': [/^patinho bovino/i, /bovina patinho sem osso/i],
  'coxao-mole': [/^coxão mole bovino/i, /bovina coxão mole/i], 'coxao-duro': [/^coxão de fora bovino/i, /bovina coxão duro/i],
  'alcatra': [/^coração da alcatra/i, /bovina miolo da alcatra/i], 'moida-patinho': [/^carne moída.*patinho/i, /moída de patinho/i], 'moida-musculo': [/^carne moída.*músculo/i, /moída de músculo/i],
  'picanha': [/bovina picanha bordon/i], 'maminha': [/bovina maminha friboi/i], 'cupim': [/bovina cupim/i], 'contrafile': [/bovina contrafilé/i], 'pao-frances': [/^pão francês giassi/i], 'costela-suina': [/^costela suina sadia/i]
};
const POR_KG_FIXO = new Set(['uva-vitoria', 'uva-thompson']);
const r2 = n => Math.round(n * 100) / 100;

export function pesoKg(nome) {
  if (/\b(kg|quilo)\b/i.test(nome) && !/\d\s*kg/i.test(nome)) return 1;
  const m = nome.match(/(\d+(?:[.,]\d+)?)\s*(kg|g)\b/i);
  if (!m) return null;
  const v = parseFloat(m[1].replace(',', '.'));
  return m[2].toLowerCase() === 'kg' ? v : v / 1000;
}
export function acharFresco(nome, catalogo) {
  for (const [id, rs] of Object.entries(FRESCOS)) if (rs.some(r => r.test(nome))) return catalogo.get(id) || null;
  return null;
}
export function categoria(c, nome) {
  const t = (c || []).join(' ').toLowerCase() + ' ' + nome.toLowerCase();
  const regras = [
    [/chocolate|bombom|bomboniere|bala |doces\//, 'chocolates'], [/biscoito|salgadinho|snack|torrada/, 'biscoitos'],
    [/peixaria|pescado|tilápia|camarão|salmão|peixe/, 'peixes'], [/alco[oó]lic(?!.*não)|cerveja|vinho|espumante|destilad|vodka|whisky|\bgin /, 'alcoolicas'],
    [/bebida|refrigerante|suco|água|energético|chá pronto/, 'bebidas'], [/carnes|\baves|bovin|suín|frango|linguiça/, 'carnes'],
    [/congelad|pizza|empanado|hambúrguer|sorvete/, 'congelados'], [/presunto|mortadela|salame|salsicha|bacon|peito de peru/, 'frios'],
    [/leite|queijo|iogurte|manteiga|requeijão|laticín|margarina/, 'laticinios'], [/padaria|pão|pães|bolo/, 'padaria'], [/frutas/, 'frutas'], [/(^|[\s/])ovos?\b/, 'ovos'], [/hortifr/, 'hortifruti']
  ];
  if (/bebidas não alco|bebidas nao alco/.test(t)) return 'bebidas';
  return (regras.find(([r]) => r.test(t)) || [0, 'mercearia'])[1];
}

const CAMPOS = 'p:products{n:productName c:categories i:items{e:ean s:sellers{o:commertialOffer{v:Price l:ListPrice}}}}';
export function montarUrl(f, { texto, depto, de = 0, ate = 49 }) {
  const facetas = (depto ? `{key:"c",value:"${depto}"},` : '') + `{key:"region-id",value:"${f.regiao}"}`;
  const q = `{r:productSearch(${texto ? `fullText:"${texto}",` : ''}from:${de},to:${ate},orderBy:"OrderByTopSaleDESC",hideUnavailableItems:true,selectedFacets:[${facetas}])@context(provider:"vtex.search-graphql"){${CAMPOS}}}`;
  return `https://${f.host}/_v/segment/graphql/v1?query=${encodeURIComponent(q)}`;
}
async function consultar(f, opc, fetchFn) {
  const r = await fetchFn(montarUrl(f, opc));
  if (!r.ok) throw new Error(`${f.host} respondeu ${r.status}`);
  const j = await r.json();
  if (!j.data || !j.data.r) throw new Error(`${f.host} mudou o formato da resposta`);
  return j.data.r.p.map(p => {
    const it = p.i[0] || {}, o = it.s && it.s[0] && it.s[0].o;
    return { nome: p.n.trim(), cats: p.c, ean: it.e, v: o ? o.v : 0, de: o ? o.l : 0 };
  }).filter(p => p.v > 0);
}

/* Devolve uma cópia atualizada do banco + relatório por rede. Uma rede que falha mantém o preço antigo, com a data antiga. */
export async function coletar(banco, { fetchFn = fetch, hoje, redes = Object.keys(FONTES), novos = true, pausa = 250, aviso = () => {} } = {}) {
  hoje = hoje || new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' });
  const out = JSON.parse(JSON.stringify(banco));
  const cat = new Map(out.produtos.map(p => [p.id, p]));
  const relatorio = {}, candidatos = new Map();
  const dormir = ms => new Promise(r => setTimeout(r, ms));
  for (const k of redes) {
    const f = FONTES[k], rel = relatorio[k] = { nome: f.nome, conferidos: 0, mudaram: 0, erro: null };
    const vistos = new Set();
    const gravar = (p, v, de) => {
      if (vistos.has(p.id)) return; vistos.add(p.id);
      const velho = p.p[k];
      if (velho && (v > velho.v * 4 || v < velho.v / 4)) return; // salto absurdo: quase sempre é troca de embalagem
      const novo = { v: r2(v), d: hoje };
      if (de > v * 1.005) novo.de = r2(de);
      if (velho && velho.v !== novo.v) { novo.ant = velho.v; novo.antd = velho.d; rel.mudaram++; }
      else if (velho && velho.ant) { novo.ant = velho.ant; novo.antd = velho.antd; }
      p.p[k] = novo; rel.conferidos++;
    };
    const receber = lista => {
      for (const x of lista) {
        if (cat.has(x.ean)) { gravar(cat.get(x.ean), x.v, x.de); continue; }
        const fr = acharFresco(x.nome, cat);
        if (fr) {
          const div = fr.un === 'kg' ? pesoKg(x.nome) : 1;
          if (div) gravar(fr, x.v / div, x.de / div);
        } else if (novos && /^\d{12,13}$/.test(x.ean || '') && !/^(2|3000)/.test(x.ean)) {
          const c = candidatos.get(x.ean) || { id: x.ean, ean: x.ean, nome: x.nome.replace(/\bPacote |\bCaixa |\bGarrafa /g, ''), cat: categoria(x.cats, x.nome), un: 'un', desde: hoje, p: {} };
          c.p[k] = { v: r2(x.v), d: hoje, ...(x.de > x.v * 1.005 ? { de: r2(x.de) } : {}) };
          candidatos.set(x.ean, c);
        }
      }
    };
    try {
      const eans = [...cat.values()].filter(p => p.ean).map(p => p.ean);
      for (let i = 0; i < eans.length; i += 45) {
        aviso(`${f.nome}: conferindo ${Math.min(i + 45, eans.length)} de ${eans.length} produtos`);
        receber(await consultar(f, { texto: 'sku.ean:' + eans.slice(i, i + 45).join(';') }, fetchFn)); await dormir(pausa);
      }
      for (const d of f.deptos) {
        aviso(`${f.nome}: ${d.replace(/-/g, ' ')}`);
        for (const de of [0, 50, 100]) { const l = await consultar(f, { depto: d, de, ate: de + 49 }, fetchFn); receber(l); await dormir(pausa); if (l.length < 50) break; }
      }
      for (const b of f.buscas || []) { receber(await consultar(f, { texto: b }, fetchFn)); await dormir(pausa); }
    } catch (e) { rel.erro = String(e.message || e); }
  }
  // produto novo só entra se der para comparar: vendido em pelo menos duas redes
  const entraram = [...candidatos.values()].filter(c => Object.keys(c.p).length > 1);
  out.produtos.push(...entraram);
  // preço que ninguém confirma há 21 dias sai da página
  const limite = new Date(new Date(hoje).getTime() - 21 * 864e5).toISOString().slice(0, 10);
  for (const p of out.produtos) for (const k of Object.keys(p.p)) if (p.p[k].d < limite) delete p.p[k];
  out.produtos = out.produtos.filter(p => Object.keys(p.p).length);
  const total = Object.values(relatorio).reduce((s, r) => s + r.conferidos, 0);
  if (total) out.atualizado = new Date().toISOString();
  return { banco: out, relatorio, novos: entraram.length, total };
}
