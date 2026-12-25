// Robô diário: confere os preços, inclui produtos novos e grava data/precos.json
import { readFile, writeFile } from 'node:fs/promises';
import { coletar } from '../coletor.js';
const arq = new URL('../data/precos.json', import.meta.url);
const banco = JSON.parse(await readFile(arq, 'utf8'));
const r = await coletar(banco, { pausa: 600, paginas: 20, aviso: t => console.log(t) });
console.table(r.relatorio);
console.log(`${r.total} preços conferidos, ${r.novos} produtos novos.`);
if (!r.total) { console.error('Nenhuma loja respondeu: mantive o arquivo como estava.'); process.exit(1); }
await writeFile(arq, JSON.stringify(r.banco));
