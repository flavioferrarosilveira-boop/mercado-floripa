"""Lê a planilha semanal da ANP e guarda os preços de Florianópolis em data/combustiveis.json."""
import io, json, re, sys, urllib.request, zipfile
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta
from pathlib import Path
ARQ = Path(__file__).resolve().parent.parent / 'data' / 'combustiveis.json'
PAG = 'https://www.gov.br/anp/pt-br/assuntos/precos-e-defesa-da-concorrencia/precos/levantamento-de-precos-de-combustiveis-ultimas-semanas-pesquisadas'
PROD = {'GASOLINA COMUM': 'gasolina', 'GASOLINA ADITIVADA': 'aditivada', 'ETANOL HIDRATADO': 'etanol', 'OLEO DIESEL S10': 'diesel', 'GNV': 'gnv', 'GLP': 'gas'}
def baixa(u): return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'viver-em-floripa/1.0 (painel de custo de vida, sem fins comerciais)'}), timeout=60).read()
def linhas(b):
    z = zipfile.ZipFile(io.BytesIO(b)); N = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
    ss = [''.join(t.text or '' for t in si.iter(N + 't')) for si in ET.fromstring(z.read('xl/sharedStrings.xml'))] if 'xl/sharedStrings.xml' in z.namelist() else []
    for f in sorted(n for n in z.namelist() if re.match(r'xl/worksheets/sheet\d+\.xml', n)):
        for r in ET.fromstring(z.read(f)).iter(N + 'row'):
            o = {}
            for c in r.iter(N + 'c'):
                v = c.find(N + 'v'); t = c.get('t'); col = re.match('[A-Z]+', c.get('r') or 'A').group()
                o[col] = ss[int(v.text)] if t == 's' and v is not None else ''.join(x.text or '' for x in c.iter(N + 't')) if t == 'inlineStr' else (v.text if v is not None else '')
            yield list(o.values())
def data(x):
    try: return datetime(1899, 12, 30) + timedelta(days=float(x))
    except ValueError: return datetime.strptime(x[:10], '%d/%m/%Y' if '/' in x else '%Y-%m-%d')
html = baixa(PAG).decode('utf8', 'ignore')
links = [l for l in re.findall(r'href="([^"]+\.xlsx)"', html) if 'resumo_semanal' in l]
if not links: sys.exit('A página da ANP mudou: não achei a planilha semanal.')
print('Planilha:', links[0])
cab = None; achou = {}
for l in linhas(baixa(links[0])):
    up = [str(x).strip().upper() for x in l]
    if 'MUNICÍPIO' in up or 'MUNICIPIO' in up: cab = up
    elif cab and 'FLORIANOPOLIS' in [u.replace('Ó', 'O') for u in up]:
        d = dict(zip(cab, l)); p = PROD.get(next((str(v) for k, v in d.items() if 'PRODUTO' in k), '').strip().upper().replace('Ó', 'O'))
        if not p: continue
        g = lambda *t: next(v for k, v in d.items() if all(x in k for x in t))
        i, f = data(g('DATA', 'INICIAL')), data(g('DATA', 'FINAL')); m = float(g('MÉDIO', 'REVENDA'))
        ref = f"{i:%d/%m} a {f:%d/%m/%Y}"
        if 2 < m < 400: achou[p] = {'m': round(m, 2), 'min': round(float(g('MÍNIMO', 'REVENDA')), 2), 'max': round(float(g('MÁXIMO', 'REVENDA')), 2), 'n': int(float(g('NÚMERO'))), 'ref': ref}
ger = {'sc': {}, 'br': {}}; cab = None
for l in linhas(baixa(links[0])):
    up = [str(x).strip().upper().replace('Ó', 'O').replace('Í', 'I') for x in l]
    if any('PRODUTO' == u for u in up): cab = up; continue
    if not cab or 'MUNICIPIO' in cab: continue
    d = dict(zip(cab, l)); p = PROD.get(str(d.get('PRODUTO', '')).strip().upper().replace('Ó', 'O'))
    v = next((x for k, x in d.items() if 'DIO REVENDA' in k), '')
    onde = 'sc' if 'SANTA CATARINA' in up else 'br' if 'BRASIL' in cab or 'BRASIL' in up else None
    if p and onde and v: ger[onde][p] = round(float(v), 2)
print(json.dumps(achou, ensure_ascii=False)); print(ger)
if 'gasolina' not in achou: sys.exit('Florianópolis não apareceu na planilha: mantive os preços anteriores.')
velho = json.loads(ARQ.read_text()) if ARQ.exists() else {'itens': {}, 'hist': []}
velho['itens'].update(achou); velho['geral'] = {k: {**velho.get('geral', {}).get(k, {}), **v} for k, v in ger.items()}; velho['ref'] = achou['gasolina']['ref']
velho['hist'] = [h for h in velho['hist'] if h['ref'] != velho['ref']] + [{'ref': velho['ref'], **{k: v['m'] for k, v in achou.items()}}]
ARQ.write_text(json.dumps(velho, ensure_ascii=False))
