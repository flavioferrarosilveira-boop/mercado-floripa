# Tá Quanto?

Compara o preço dos alimentos nos supermercados da Grande Florianópolis.

- **Preços automáticos:** Giassi, Bistek e Atacadão (catálogo público das lojas virtuais, região de São José/Florianópolis).
- **Hippo, Prado, Fort e SuperKoch:** os sites recusam (erro 403) a leitura feita pelo robô, então ficam só no mapa. `robo/osuper.mjs` não é usado.
- **Angeloni:** itens copiados à mão da vitrine em 24 e 25/12/2026. O robô não atualiza; saem sozinhos após 21 dias.
- **Só no mapa:** as demais redes não mostram preço online aberto. Dá para anotar o preço visto, que fica no aparelho.

## Publicar
1. Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
2. Actions → **Atualizar preços** → *Run workflow* (depois roda sozinho todo dia às 6h37).

O botão “Atualizar preços” carrega a última coleta do robô. As lojas não aceitam consulta direta do navegador.

## Cesta básica

Usa os 13 alimentos do Dieese nas quantidades da região 3 (Decreto-Lei 399/1938). Em cada rede entra a opção mais barata do mesmo tipo e tamanho. Alimento sem preço em alguma das três redes fica fora da soma. As regras estão em `BASICA`, no `app.js`.

## Índices

`robo/indices.mjs` lê o IPCA no IBGE e o salário mínimo no Banco Central, e guarda a cesta do dia em `data/historico.json`. Os dados do Dieese ficam em `BASE.dieese`, no mesmo arquivo, e são atualizados à mão.
