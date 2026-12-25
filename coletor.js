/* Coletor de preços — roda igual no navegador (botão "Atualizar preços") e no robô do GitHub.
   Consulta só o catálogo público que as próprias lojas virtuais usam, com a região de São José/Florianópolis. */
export const FONTES = {
  giassi: {
    nome: 'Giassi', host: 'www.giassi.com.br', regiao: 'v2.ABCBB60D0ACAFE91572B611D519E9FB8',
    deptos: ['mercearia', 'hortifruti', 'carnes-e-aves', 'frios-e-laticinios', 'bebidas-nao-alcoolicas', 'bebidas-alcoolicas', 'padaria-e-confeitaria', 'congelados', 'peixaria']
  },
  bistek: {
    nome: 'Bistek', host: 'www.bistek.com.br', regiao: 'v2.471E6D82FC2AF1E3546612023788DC31',
    deptos: ['mercearia', 'hortifruti', 'carnes', 'frios-e-laticinios', 'bebidas', 'padaria'],
    buscas: ['pao frances'], gerais: ['patinho'] // gerais: preço geral do site, para o que a loja da região não lista
  },
  atacadao: {
    nome: 'Atacadão', host: 'www.atacadao.com.br', regiao: 'v2.79BC68DC5041066AC6E80554AD2AE09E',
    deptos: ['mercearia', 'hortifruti', 'frios-e-congelados', 'bebidas', 'padaria-e-matinais'],
    buscas: ['bovino quilo', 'bovina quilo']
  },
  angeloni: { // sem região: o site já abre na loja Beira Mar, em Florianópolis
    nome: 'Angeloni', host: 'super.angeloni.com.br', regiao: null,
    deptos: ['hortifruti', 'mercearia', 'carnes-aves-e-peixes', 'frios-e-laticinios', 'padaria', 'congelados', 'bebidas', 'bebidas-alcoolicas'],
    buscas: ['patinho bovino', 'pao angeloni frances', 'arroz 1kg', 'feijao preto', 'acucar refinado', 'oleo de soja', 'cafe 500g', 'leite integral 1l', 'manteiga 200g', 'farinha de trigo 1kg']
  }
};

/* Frescos não têm código de barras comum: casam pelo nome e viram preço por kg. */
export const FRESCOS = {
  'batata': [/^batata (inglesa kg|lavada)/i], 'cebola': [/^cebola kg$/i, /^cebola (branca kg|\d+g aprox)/i, /^cebola quilo/i], 'cebola-roxa': [/^cebola roxa/i],
  'cenoura': [/^cenoura (quilo|kg|\d+g aprox)/i], 'batata-doce': [/^batata doce (kg|quilo|1kg)/i], 'batata-salsa': [/^batata salsa/i],
  'tomate': [/^tomate kg$/i, /^tomate (longa vida|salada)/i], 'tomate-italiano': [/^tomate italiano (kg|quilo|500g)/i], 'alho': [/^alho kg$/i, /^alho a granel/i],
  'beterraba': [/^beterraba/i], 'abobrinha': [/^(abobrinha|abóbora) italiana/i], 'berinjela': [/^ber[ie]n[jg]ela/i],
  'pepino-japones': [/^pepino japonês/i], 'pepino': [/^pepino salada/i], 'pimentao-verde': [/^pimentão verde/i], 'pimentao-vermelho': [/^pimentão vermelho/i],
  'vagem': [/^vagem/i], 'moranga': [/^moranga [ck]aboti[áa] kg$/i, /^moranga cabotiá fatiada/i], 'chuchu': [/^chuchu/i], 'couve': [/^couve (folha|manteiga)/i],
  'alface-americana': [/^alface americana (devile|un)/i], 'brocolis': [/^br[oó]colis (chines ninja|japonês)/i], 'couve-flor': [/^couve.flor un/i],
  'repolho': [/^repolho verde/i], 'cheiro-verde': [/cheiro.verde/i], 'banana-branca': [/^banana branca (kg|embalagem)/i], 'banana-caturra': [/^banana caturra/i],
  'maca-fuji': [/^maçã (nacional )?fuji/i], 'maca-gala': [/^maçã (nacional )?gala/i], 'laranja-pera': [/^laranja pera/i], 'laranja-umbigo': [/^laranja umbigo/i],
  'laranja-lima': [/^laranja lima/i], 'limao': [/^limão.ta(h)?it[iy]/i], 'manga-palmer': [/^manga palmer/i], 'manga-tommy': [/^manga tom(iati|my) (kg|quilo)/i],
  'goiaba': [/^goiaba vermelha/i], 'abacate': [/^abacate (kg|quilo)/i], 'avocado': [/^avocado kg$/i, /^abacate avocado/i], 'kiwi': [/^kiwi (importado|green)/i],
  'mamao-papaia': [/^mamão papa[iy]a/i], 'mamao-formosa': [/^mamão formosa kg/i], 'abacaxi': [/^abacaxi/i], 'melancia': [/^melancia fatiada/i],
  'melao': [/^melão amarelo kg/i], 'uva-vitoria': [/^uva vitória/i], 'uva-thompson': [/^uva thomps/i], 'morango': [/^morango bandeja/i], 'maracuja': [/^maracujá azedo/i],
  'pera': [/^pera pac/i], 'ovos-30': [/^ovos vermelhos .*30 unid/i], 'ovos-20-branco': [/^ovo branco grande.*20 un/i], 'ovos-20-caipira': [/^ovos? caipira (?!org).*20 un/i],
  'ovos-20-vermelho': [/^ovos becker vermelho/i, /^ovos linha golda/i], 'ovos-codorna': [/^ovo de codorna 30/i],
  'acem': [/^acém bovino best beef (pedaço|resfriado) kg$/i, /^acém bovino resfriado sem osso/i, /acém porc friboi/i], 'fraldinha': [/^fraldinha \d/i, /^fraldinha bovina resfriada/i, /fraldinha friboi/i],
  'musculo': [/^músculo bovino best beef (pedaço|resfriado) kg$/i, /^músculo mole bovino/i, /bovina músculo reserva/i], 'patinho': [/^patinho \d/i, /^patinho bovino(?!.*(bife|mo[íi]d|tiras|cubos))/i, /bovina patinho sem osso/i],
  'coxao-mole': [/^coxão mole bovino best beef (pedaço|resfriado) kg$/i, /^coxão mole bovino/i, /bovina coxão mole/i], 'coxao-duro': [/^coxão de fora bovino/i, /bovina coxão duro/i],
  'alcatra': [/^coração da alcatra/i, /bovina miolo da alcatra/i], 'moida-patinho': [/^carne moída.*patinho/i, /moída de patinho/i], 'moida-musculo': [/^carne moída.*músculo/i, /moída de músculo/i],
  'picanha': [/bovina picanha bordon/i], 'maminha': [/^maminha \d/i, /bovina maminha friboi/i], 'cupim': [/bovina cupim/i], 'contrafile': [/^contra.?fil[eé] \d/i, /bovina contrafilé/i], 'pao-frances': [/^pão angeloni francês kg$/i, /^pão francês giassi/i, /^p[ãa]o franc[eê]s( \d+ ?g| kg| quilo)?$/i], 'costela-suina': [/^costela suina sadia/i]
};
const r2 = n => Math.round(n * 100) / 100;

export function pesoKg(nome) {
  if (/\b(kg|quilo)\b/i.test(nome) && !/\d\s*kg/i.test(nome)) return 1;
  const m = nome.match(/(\d+(?:[.,]\d+)?)\s*(kg|g)\b/i);
  if (!m) return null;
  const v = parseFloat(m[1].replace(',', '.'));
  return m[2].toLowerCase() === 'kg' ? v : v / 1000;
}
// versão orgânica, cortada, cozida ou mini não se compara com a comum
const FRESCO_OUTRO = /org[âa]nic|ralad|cozid|picad|cubo|palito|higieniz|process|desidrat|baby|\bmini\b|\bconserva|congelad|temperad|\bao molho|tiras|spaghetti|espaguete/i;
export function acharFresco(nome, catalogo) {
  if (FRESCO_OUTRO.test(nome)) return null;
  for (const [id, rs] of Object.entries(FRESCOS)) if (rs.some(r => r.test(nome))) return catalogo.get(id) || null;
  return null;
}
// fresco que custa mais que o dobro (ou menos da metade) do que cobram as outras redes: quase sempre é outro produto
export function limparFrescos(b) {
  for (const p of b.produtos) if (FRESCOS[p.id]) for (const k of Object.keys(p.p)) {
    const o = Object.entries(p.p).filter(([x]) => x !== k).map(([, x]) => x.v).sort((x, y) => x - y); if (o.length < 2) continue;
    const m = (o[(o.length - 1) >> 1] + o[o.length >> 1]) / 2; if (p.p[k].v > m * 2 || p.p[k].v < m / 2) delete p.p[k];
  }
}
const CORREDOR = [
  ['mercearia', /^(vinagre|óleo|azeite|azeitona|palmito|macarr|massa |massa$|farinha|farofa|arroz|feijão|lentilha|grão|ervilha (?!cong)|milho (verde (em|lata|bon|od|fug|quero|sach)|para|de pip)|molho|extrato|polpa de tomate|passata|catchup|ketchup|mostarda|maionese|sal |açúcar|adoçante|café|cappuccino|chá |tempero|caldo|sopa|atum|sardinha|leite (de coco|em pó|condensado)|creme de leite|doce de|mel |geleia|gelatina|pudim|fermento|mistura|aveia|granola|cereal|achocolatado|tapioca|amido|coco ralado|pimenta|orégano|alho (tritur|granul|frito)|ovos? (de codorna )?em conserva|ovos de codorna em|pepino em conserva|batata palha|composto|alimento|fórmula|proteína|pasta de amendoim|creme de avel|leite pó)/],
  ['alcoolicas', /^(cerveja|chopp|vinho|espumante|champagne|vodka|gin |whisky|cacha[çc]a|licor|rum |tequila|aperitivo|bebida mista|sidra|conhaque|vermouth|frisante|prosecco|filtrado)/],
  ['bebidas', /^(água|refrigerante|coca|sprite|guaraná|pepsi|suco|néctar|néct|energético|isotônico|refresco|bebida (?!l[áa]ctea)|xarope|chá (preto|mate|verde|branco) .*(l|ml)$|kombucha|limonada)/],
  ['laticinios', /^(leite|queijo|iogurte|requeij|manteiga|margarina|nata|bebida l[áa]ctea|cream cheese|ricota|petit suisse|sobremesa|coalhada|burrata|mussarela|muçarela|creme (de ricota|vegetal)|danette|kefir|chantilly|parmes)/],
  ['frios', /^(presunto|mortadela|salame|salsich|bacon|peito de peru|apresuntado|copa |blanquet|pat[êe]|lombo (defum|canad)|salaminho|pepperoni)/],
  ['peixes', /^(filé (de )?(til|merl|pang|salm|ling|peix|pesc|abad|cong|atum)|til[áa]pia|salmão|camar|bacalh|peixe|lula|polvo|mexilh|marisco|posta|petisco de til|empanado fil[ée] de (til|ling|peix)|kani|cação|pescad|frutos do mar|sardinha cong)/],
  ['congelados', /^(pizza|lasanha|hamb[úu]rguer|empanado|nuggets|steak|pão de (queijo|alho)|sorvete|picol[ée]|açaí|polpa de fruta|batata (pré|palito|cong|corte|noisette|smile)|escondidinho|empad|feijoada|prato|waffle|torta (cong|de fr)|almôndega|kibe|quibe|mandioca (pal|cong)|aipim .*cong|fettuccine ao|yakisoba|legumes cong|ervilha cong|brócolis cong|coxinha (?!da)|salgad(o|inhos) (cong|sort)|mini (pizza|chicken))/],
  ['carnes', /^(osso ?buco|língua|panceta|medalhão|carr[ée]|ancho|gran ave|strogonoff|cordão|guanciale|marreco|recheio de marreco|bovino|t-?bone|chorizo|chuleta|rabo|bucho|kafta|carne|frango|filé|filezinho|peito|coxa|sobrecoxa|coxinha da|asa|lingu|costel|picanha|alcatra|maminha|fraldinha|patinho|ac[ée]m|m[úu]sculo|cupim|contra|bisteca|pernil|lombo|suín|cordeiro|carneiro|coração|moela|fígado|peru|chester|ave |tender|pato|codorna|galeto|galinha|coxão|lagarto|paleta|paletinha|capa de|bife|charque|toucinho|pé suíno|orelha|matambre)/],
  ['ovos', /^ovos? (?!de (choc|páscoa)|kinder)/],
  ['chocolates', /^(chocolate|bombom|barra de choc|kit ?kat|bis |wafer (branco|dark|recheio e cobertura|lacta|kit)|bala|chiclete|goma|pirulito|drops|marshmallow|paçoca|kinder|caixa de (bombom|variedades)|trufa|ovo (de choc|kinder)|pastilha|confeito|fondue de choc|baton|barra de cereal|pão de mel|bala de)/],
  ['biscoitos', /^(biscoito|bolacha|wafer|salgadinho|torrada|cookie|snack|rosquinha|batata (chips|frita|pringles|ondul|lisa|ruffles)|amendoim|castanha|pipoca (?!para)|club social|palitinho|mix de)/],
  ['padaria', /^(pão|bolo|panet|chocot|colomba|bisnag|sonho|croissant|rap10|tortilha|baguete|torta|farinha de rosca)/]
];
export function categoria(c, nome) {
  const n = nome.toLowerCase(), m = CORREDOR.find(([, r]) => r.test(n)); if (m) return m[0];
  const t = String((c || [])[0] || '').toLowerCase().split('/').filter(Boolean).slice(-2).join(' ');
  const r = [[/chocolate|bombom|bala/, 'chocolates'], [/biscoito|salgadinho|snack/, 'biscoitos'], [/bovin|suín|cordeiro|frango|\baves?\b(?!.*peix.*\/)/, 'carnes'], [/pescad|frutos do mar|peixaria|bacalhau|(^|[^e] )peixes?$/, 'peixes'], [/cerveja|vinho|espumante|destilad/, 'alcoolicas'], [/refrigerante|suco|água|energ/, 'bebidas'], [/bovin|suín|frango|aves|linguiça/, 'carnes'], [/queijo|leite|iogurte|manteiga/, 'laticinios'], [/salsicha|presunto|embutid/, 'frios'], [/congelad|prontos/, 'congelados'], [/pães|bolos|padaria/, 'padaria'], [/frutas/, 'frutas'], [/legume|verdura|hortali|hortifr/, 'hortifruti']].find(([x]) => x.test(t));
  return r ? r[1] : 'mercearia';
}

// só alimentos e bebidas: o resto do mercado fica de fora
const NAO_ALIMENTO = /filtro de papel|filtro.*café|coador|guardanapo|papel (alum|toalha|higi|manteiga)|detergente|sabão|sabonete|shampoo|desinfet|água sanit|alvejante|amaciante|fralda|esponja|\bração\b|petisco p(ara)? c[ãa]|areia (sanit|higi)|isqueiro|fósforo|carvão|acendedor|\bvelas?\b|descartável|\bcopos? (de )?(vidro|plást)|taça|garrafa térmica|cigarro|palito de dente|saco (de|para) lixo|filme pvc|espeto de bambu|cápsula de gel|creatina|whey protein 9/i;
const DEPTO_FORA = /higiene|limpeza|pet ?shop|bazar|utens[ií]lio|descart|beb[eê]\/(higiene|fraldas)|farm[aá]cia|perfumaria|tabacaria|eletr/i;
export const ehAlimento = (nome, cats) => !NAO_ALIMENTO.test(nome) && !DEPTO_FORA.test((cats || []).join(' '));
const limpar = n => n.replace(/\b(Pacote|Caixa|Garrafa|Sachê|Frasco) (?=\d)/g, '').replace(/\s+/g, ' ').replace(/\b(\d+(?:[.,]\d+)?)\s?(KG|Kg|G|ML|Ml)\b/g, (m, a, b) => a + b.toLowerCase()).replace(/ (De|Da|Do|Com|Sem|Em|Para|E|Ao) /g, x => x.toLowerCase()).trim();

const CAMPOS = 'p:products{n:productName c:categories i:items{e:ean s:sellers{o:commertialOffer{v:Price l:ListPrice}}}}';
export function montarUrl(f, { texto, depto, de = 0, ate = 49, geral }) {
  const facetas = (depto ? `{key:"c",value:"${depto}"},` : '') + (geral || !f.regiao ? '' : `{key:"region-id",value:"${f.regiao}"}`);
  const q = `{r:productSearch(${texto ? `fullText:"${texto}",` : ''}from:${de},to:${ate},${f.regiao ? 'orderBy:"OrderByTopSaleDESC",' : ''}hideUnavailableItems:true,selectedFacets:[${facetas}])@context(provider:"vtex.search-graphql"){${CAMPOS}}}`;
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
export async function coletar(banco, { fetchFn = fetch, hoje, redes = Object.keys(FONTES), novos = true, paginas = 3, pausa = 250, aviso = () => {} } = {}) {
  hoje = hoje || new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' });
  const out = JSON.parse(JSON.stringify(banco));
  const cat = new Map(out.produtos.map(p => [p.id, p]));
  const relatorio = {}, vistos = {};
  let entraram = 0;
  const dormir = ms => new Promise(r => setTimeout(r, ms));
  const gravar = (p, k, v, de) => {
    if (vistos[k].has(p.id)) return; vistos[k].add(p.id);
    const velho = p.p[k], rel = relatorio[k];
    if (velho && (v > velho.v * 4 || v < velho.v / 4)) return; // salto absurdo: quase sempre é troca de embalagem
    const novo = { v: r2(v), d: hoje };
    if (de > v * 1.005 && de < v * 4) novo.de = r2(de);
    if (velho && velho.v !== novo.v) { novo.ant = velho.v; novo.antd = velho.d; rel.mudaram++; }
    else if (velho && velho.ant) { novo.ant = velho.ant; novo.antd = velho.antd; }
    p.p[k] = novo; rel.conferidos++;
  };
  const receber = (k, lista) => {
    for (const x of lista) {
      if (cat.has(x.ean)) { gravar(cat.get(x.ean), k, x.v, x.de); continue; }
      const fr = acharFresco(x.nome, cat);
      if (fr) {
        const div = fr.un === 'kg' ? pesoKg(x.nome) : 1;
        if (div) gravar(fr, k, x.v / div, x.de / div);
        continue;
      }
      if (!novos || !ehAlimento(x.nome, x.cats)) continue;
      // código de barras de verdade compara entre redes; código interno (frescos, balança) vira item próprio da rede
      const barra = /^\d{8}$|^\d{12,13}$/.test(x.ean || '') && !/^(2|3000)/.test(x.ean);
      const id = barra ? x.ean : `${k}-${x.ean}`;
      let p = cat.get(id);
      if (!p) {
        p = { id, ean: barra ? x.ean : null, nome: limpar(x.nome), cat: categoria(x.cats, x.nome), un: !barra && /\b(kg|quilo)\b/i.test(x.nome) && pesoKg(x.nome) === 1 ? 'kg' : 'un', desde: hoje, p: {} };
        cat.set(id, p); out.produtos.push(p); entraram++;
      }
      gravar(p, k, x.v, x.de);
    }
  };
  // uma página com problema é pulada; quatro falhas seguidas e a rede é deixada de lado nesta rodada
  const pedir = async (k, opc) => {
    try { const l = await consultar(FONTES[k], opc, fetchFn); relatorio[k].seguidas = 0; receber(k, l); await dormir(pausa); return l.length; }
    catch (e) {
      relatorio[k].falhas++; relatorio[k].seguidas++;
      if (relatorio[k].seguidas > 3 || !relatorio[k].conferidos) { relatorio[k].erro = String(e.message || e); throw e; }
      await dormir(pausa * 3); return 0;
    }
  };
  for (const k of redes) { relatorio[k] = { nome: FONTES[k].nome, conferidos: 0, mudaram: 0, falhas: 0, seguidas: 0, erro: null }; vistos[k] = new Set(); }
  // 1ª volta: percorre os corredores de cada rede. 2ª volta: procura em cada rede tudo o que as outras têm.
  for (const k of redes) {
    const f = FONTES[k];
    try {
      for (const d of f.deptos) for (let n = 0; n < paginas; n++) {
        aviso(`${f.nome}: ${d.replace(/-/g, ' ')}, página ${n + 1}`);
        if (!await pedir(k, { depto: d, de: n * 50, ate: n * 50 + 49 })) break;
      }
      for (const b of f.buscas || []) await pedir(k, { texto: b });
      for (const b of f.gerais || []) await pedir(k, { texto: b, geral: true });
    } catch { /* já registrado em relatorio[k].erro */ }
  }
  for (const k of redes) {
    const f = FONTES[k]; if (relatorio[k].erro) continue;
    try {
      const eans = [...cat.values()].filter(p => p.ean && !vistos[k].has(p.id)).map(p => p.ean);
      for (let i = 0; i < eans.length; i += 45) {
        aviso(`${f.nome}: procurando ${Math.min(i + 45, eans.length)} de ${eans.length} produtos das outras redes`);
        await pedir(k, { texto: 'sku.ean:' + eans.slice(i, i + 45).join(';') });
      }
    } catch { /* já registrado em relatorio[k].erro */ }
  }
  limparFrescos(out);
  // preço que ninguém confirma há 21 dias sai da página
  const limite = new Date(new Date(hoje).getTime() - 21 * 864e5).toISOString().slice(0, 10);
  for (const p of out.produtos) for (const k of Object.keys(p.p)) if (p.p[k].d < limite) delete p.p[k];
  out.produtos = out.produtos.filter(p => Object.keys(p.p).length);
  const total = Object.values(relatorio).reduce((s, r) => s + r.conferidos, 0);
  if (total) out.atualizado = new Date().toISOString();
  return { banco: out, relatorio, novos: entraram, total };
}
