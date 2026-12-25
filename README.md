# Viver em Floripa

Painel do custo de vida de uma pessoa em Florianópolis, com os últimos cinco anos e comparação com Santa Catarina e Brasil: aluguel por bairro, condomínio, IPTU, IPVA, escola, luz (Celesc), água (Casan), gás, combustíveis, carro elétrico, ônibus, Uber, táxi e supermercado.

**Abrir:** https://flavioferrarosilveira-boop.github.io/mercado-floripa/

## O que se atualiza sozinho

- **Supermercado:** todo dia, por `robo/atualizar.mjs`. O resumo da cesta vai para `data/historico.json`.
- **Combustíveis e botijão:** segunda e quarta, por `robo/combustiveis.py`, com a planilha semanal da ANP.
- **Últimos cinco anos:** `robo/historico_anp.py` (combustíveis) e `robo/ipca5.mjs` (cada item do IPCA), junto com os combustíveis.
- **IPCA e salário mínimo:** por `robo/indices.mjs`, com dados do IBGE e do Banco Central.

## O que é atualizado à mão

Tudo o que está em `data/custos.json`: aluguel, condomínio, tarifas de luz, água, ônibus, táxi e eletroposto, IPTU, IPVA, seguro, escola e almoço fora. A série de cinco anos fica em `hist`: ao virar o ano, acrescente o novo ano no fim de cada lista e tire o mais antigo. A lista de fontes e datas fica no mesmo arquivo. Os dados do Dieese ficam em `BASE.dieese`, em `robo/indices.mjs`.

## Arquivos

- `calc.js`: as contas
- `painel.js` e `painel.css`: a tela
- `cesta.js`: a cesta básica

Ao mudar `painel.js`, `painel.css` ou `calc.js`, aumente o número `?v=` em `index.html` e na primeira linha de `painel.js`. Sem isso, quem já visitou o painel continua vendo o código antigo.
