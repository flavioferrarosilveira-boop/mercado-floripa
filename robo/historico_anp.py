"""Média anual dos combustíveis em Florianópolis, Santa Catarina e Brasil, das séries mensais da ANP -> data/anp_anual.json"""
import io, json, re, sys, zipfile, urllib.request, unicodedata
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta
from pathlib import Path
from collections import defaultdict
ARQ = Path(__file__).resolve().parent.parent / 'data' / 'anp_anual.json'
B = 'https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/'
PAGS = [B + 'precos-revenda-e-de-distribuicao-combustiveis/serie-historica-do-levantamento-de-precos']
PROD = {'GASOLINA COMUM': 'gasolina', 'GASOLINA ADITIVADA': 'aditivada', 'ETANOL HIDRATADO': 'etanol', 'OLEO DIESEL S10': 'diesel', 'GNV': 'gnv', 'GLP': 'gas'}
sa = lambda s: ''.join(c for c in unicodedata.normalize('NFD', str(s)) if unicodedata.category(c) != 'Mn').strip().upper()
def baixa(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'viver-em-floripa/1.0 (painel de custo de vida, sem fins comerciais)'}), timeout=180).read()
def linhas(b):
    z = zipfile.ZipFile(io.BytesIO(b)); N = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'; ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')): ss.append(''.join(t.text or '' for t in si.iter(N + 't')))
    for f in sorted(n for n in z.namelist() if re.match(r'xl/worksheets/sheet\d+\.xml', n)):
        for _, r in ET.iterparse(z.open(f)):
            if r.tag != N + 'row': continue
            o = {}
            for c in r.iter(N + 'c'):
                v = c.find(N + 'v'); t = c.get('t'); k = re.match('[A-Z]+', c.get('r') or 'A').group()
                o[k] = ss[int(v.text)] if t == 's' and v is not None else ''.join(x.text or '' for x in c.iter(N + 't')) if t == 'inlineStr' else (v.text if v is not None else '')
            r.clear(); yield o
def ano(x):
    try: return (datetime(1899, 12, 30) + timedelta(days=float(x))).year
    except ValueError:
        m = re.search(r'(20\d\d)', x); return int(m.group(1)) if m else 0
links = []
for p in PAGS:
    h = baixa(p).decode('utf8', 'ignore'); links += re.findall(r'href="([^"]+\.xlsx?)"', h)
links = list(dict.fromkeys(links)); print(len(links), 'planilhas:'); [print(' ', l) for l in links if 'mensal' in l.lower()]
soma = defaultdict(list)
for onde, pad in (('fln', 'munic'), ('sc', 'estado'), ('br', 'brasil')):
    for l in [x for x in links if 'mensal' in x.lower() and pad in x.lower() and x.endswith('xlsx')]:
        try: dados = baixa(l)
        except Exception as e: print('falhou', l, e); continue
        cab = None; n = 0
        for o in linhas(dados):
            vals = {k: sa(v) for k, v in o.items()}
            if cab is None:
                if 'PRODUTO' in vals.values(): cab = {v: k for k, v in vals.items()}
                continue
            g = lambda *t: next((o.get(k, '') for v, k in cab.items() if all(x in v for x in t)), '')
            if onde == 'fln' and sa(g('MUNICIPIO')) != 'FLORIANOPOLIS': continue
            if onde == 'sc' and sa(g('ESTADO')) != 'SANTA CATARINA': continue
            p = PROD.get(sa(g('PRODUTO'))); a = ano(g('MES'))
            try: v = float(str(g('PRECO', 'MEDIO', 'REVENDA')).replace(',', '.'))
            except ValueError: continue
            if p and a >= 2020 and v > 1: soma[onde, p, a].append(v); n += 1
        print(onde, l.split('/')[-1], n)
out = defaultdict(lambda: defaultdict(dict))
for (o, p, a), v in soma.items(): out[o][p][a] = [round(sum(v) / len(v), 2), len(v)]
print(json.dumps(out)[:3000])
if 'fln' not in out: sys.exit('Sem dados de Florianópolis.')
ARQ.write_text(json.dumps(out))
