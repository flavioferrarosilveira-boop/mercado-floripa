# Viver em Floripa

Painel do custo de vida de uma pessoa em Florianópolis: aluguel por bairro, condomínio, luz (Celesc), água (Casan), gás, combustíveis, carro elétrico, ônibus, Uber, táxi e supermercado.

**Abrir:** https://flavioferrarosilveira-boop.github.io/mercado-floripa/

## O que se atualiza sozinho

- **Supermercado:** todo dia, por `robo/atualizar.mjs`. O resumo da cesta vai para `data/historico.json`.
- **Combustíveis e botijão:** segunda e quarta, por `robo/combustiveis.py`, com a planilha semanal da ANP.
- **IPCA e salário mínimo:** por `robo/indices.mjs`, com dados do IBGE e do Banco Central.

## O que é atualizado à mão

Tudo o que está em `data/custos.json`: aluguel, condomínio, tarifas de luz, água, ônibus, táxi e eletroposto. A lista de fontes e datas fica no mesmo arquivo. Os dados do Dieese ficam em `BASE.dieese`, em `robo/indices.mjs`.

## Arquivos

- `calc.js`: as contas
- `painel.js` e `painel.css`: a tela
- `cesta.js`: a cesta básica
