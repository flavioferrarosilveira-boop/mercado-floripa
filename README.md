# Tá Quanto?

Compara o preço dos alimentos nos supermercados da Grande Florianópolis.

- **Preços automáticos:** Giassi, Bistek e Atacadão (catálogo público das lojas virtuais, região de São José/Florianópolis).
- **Hippo, Prado, Fort e SuperKoch:** o robô lê a página de cada produto (liberada no robots.txt) e casa por nome, marca e tamanho. Fort e SuperKoch mostram a loja padrão do site, em Balneário Camboriú e Camboriú.
- **Angeloni:** itens copiados à mão da vitrine em 24 e 25/12/2026. O robô não atualiza; saem sozinhos após 21 dias.
- **Só no mapa:** as demais redes não mostram preço online aberto. Dá para anotar o preço visto, que fica no aparelho.

## Publicar
1. Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
2. Actions → **Atualizar preços** → *Run workflow* (depois roda sozinho todo dia às 6h37).

O botão “Atualizar preços” busca a última coleta do robô e tenta consultar as lojas direto do navegador.
