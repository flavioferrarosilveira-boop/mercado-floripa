// Índice de cada gasto no IPCA (Brasil), dezembro de 2021 = 100 -> data/ipca5.json
import { writeFile } from 'node:fs/promises';
const U = 'https://servicodados.ibge.gov.br/api/v3/agregados/7060/periodos';
const Q = { geral: /^Índice geral$/, comida: /^Alimentação no domicílio$/, refeicao: /^Refeição$/, lanche: /^Lanche$/, aluguel: /^Aluguel residencial$/, condominio: /^Condomínio$/, agua: /^Taxa de água e esgoto$/, luz: /^Energia elétrica residencial$/, gas: /^Gás de botijão$/, onibus: /^Ônibus urbano$/, taxi: /^Táxi$/, app: /^Transporte por aplicativo$/, gasolina: /^Gasolina$/, etanol: /^Etanol$/, diesel: /^Óleo diesel$/, gnv: /^Gás veicular$/, licenca: /^Emplacamento e licença$/, seguro: /^Seguro voluntário de veículo$/, conserto: /^Conserto de automóvel$/, carro_novo: /^Automóvel novo$/, carro_usado: /^Automóvel usado$/, moto: /^Motocicleta$/, creche: /^Creche$/, infantil: /^(Pré-escola|Educação infantil)$/, fundamental: /^Ensino fundamental$/, medio: /^Ensino médio$/ };
const j = async u => { const r = await fetch(u); if (!r.ok) throw new Error(r.status + ' ' + u); return r.json(); };
const cat = r => Object.entries(r.classificacoes[0].categoria)[0], nome = r => cat(r)[1].replace(/^[\d.]+/, '').trim();
const todos = (await j(`${U}/-1/variaveis/63?localidades=N1[all]&classificacao=315[all]`))[0].resultados;
const ids = {}; for (const [k, re] of Object.entries(Q)) { const x = todos.find(r => re.test(nome(r))); if (x) ids[k] = cat(x)[0]; else console.log('não achei', k); }
const s = (await j(`${U}/202112-209912/variaveis/63?localidades=N1[all]&classificacao=315[${Object.values(ids).join(',')}]`))[0].resultados, out = {};
for (const [k, id] of Object.entries(ids)) { const ser = s.find(r => cat(r)[0] === id).series[0].serie, a = {}; let v = 100; for (const m of Object.keys(ser).sort()) { if (m > '202112' && isFinite(ser[m])) v *= 1 + ser[m] / 100; a[m.slice(0, 4)] = Math.round(v * 100) / 100; } out[k] = a; }
out.ate = Object.keys(s[0].series[0].serie).sort().at(-1).replace(/(\d{4})(\d\d)/, '$1-$2');
await writeFile(new URL('../data/ipca5.json', import.meta.url), JSON.stringify(out)); console.log(JSON.stringify(out));
