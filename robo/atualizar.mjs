// Robô diário: confere os preços, inclui produtos novos e grava data/precos.json
import { readFile, writeFile } from 'node:fs/promises';
import { coletar } from '../coletor.js';
import { coletarOsuper } from './osuper.mjs';
const arq = new URL('../data/precos.json', import.meta.url);
const hoje = new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' });
const r = await coletar(JSON.parse(await readFile(arq, 'utf8')), { hoje, pausa: 600, paginas: 20, aviso: t => console.log(t) });
console.table(r.relatorio);
const o = await coletarOsuper(r.banco, { hoje, log: t => console.log(t) });
console.table(o);
const total = r.total + Object.values(o).reduce((s, x) => s + x.conferidos, 0);
console.log(`${total} preços conferidos, ${r.novos} produtos novos, ${r.banco.produtos.length} no total.`);
if (!total) { console.error('Nenhuma loja respondeu: mantive o arquivo como estava.'); process.exit(1); }
r.banco.atualizado = new Date().toISOString();
await writeFile(arq, JSON.stringify(r.banco));
