/* Cesta básica: os 13 alimentos do Dieese, nas quantidades mensais de um adulto na região de SC (Decreto-Lei 399/1938).
   Em cada rede vale a opção mais barata daquele alimento, sempre do mesmo tipo e tamanho. */
export const BASICA = [
  { nome: 'Arroz', qtd: '3 kg', x: 3, tipo: 'pacote de 1 kg, branco ou parboilizado', r: /^arroz (?!.*(integral|arb|japon|cateto|negro|vermelho|risoto|pérola|org[âa]n|sushi)).* 1 ?kg$/i },
  { nome: 'Feijão', qtd: '4,5 kg', x: 4.5, tipo: 'preto, pacote de 1 kg', r: /^feijão preto (?!.*org[âa]n).* 1 ?kg$/i },
  { nome: 'Carne', qtd: '6,6 kg', x: 6.6, tipo: 'patinho', id: 'patinho' },
  { nome: 'Leite', qtd: '7,5 litros', x: 7.5, tipo: 'integral, caixa de 1 litro', r: /^leite (uht )?integral (?!.*(lactose|kids|org[âa]n|a2)).*1 ?l$/i },
  { nome: 'Pão francês', qtd: '6 kg', x: 6, tipo: 'por quilo', id: 'pao-frances' },
  { nome: 'Café', qtd: '600 g', x: 1.2, tipo: 'em pó, pacote de 500 g', r: /^café (?!.*(sol[úu]vel|descaf|c[áa]psula|gr[ãa]os|org[âa]n|leite)).*500 ?g/i },
  { nome: 'Açúcar', qtd: '3 kg', x: 3, tipo: 'refinado, pacote de 1 kg', r: /^a[çc][úu]car refinado (?!.*org[âa]n).* 1 ?kg$/i },
  { nome: 'Óleo de soja', qtd: '1 garrafa', x: 1, tipo: '900 ml', r: /^[óo]leo de soja .*900 ?ml/i },
  { nome: 'Manteiga', qtd: '750 g', x: 3.75, tipo: 'pote ou tablete de 200 g', r: /^manteiga (?!.*(lactose|vegetal|ghee|org[âa]n|garrafa)).*200 ?g/i },
  { nome: 'Farinha de trigo', qtd: '1,5 kg', x: 1.5, tipo: 'pacote de 1 kg', r: /^farinha de trigo (?!.*(integral|org[âa]n)).* 1 ?kg$/i },
  { nome: 'Batata', qtd: '6 kg', x: 6, tipo: 'lavada, por quilo', id: 'batata' },
  { nome: 'Tomate', qtd: '9 kg', x: 9, tipo: 'salada, por quilo', id: 'tomate' },
  { nome: 'Banana', qtd: '90 unidades', x: 11, tipo: 'caturra, por quilo (90 unidades, cerca de 11 kg)', id: 'banana-caturra' }
];
export const EXATAS = ['giassi', 'bistek', 'atacadao', 'angeloni']; // o robô lê com código de barras
// só entra na conta a rede que o robô já leu inteira
export const redesCheias = banco => EXATAS.filter(k => banco.produtos.reduce((n, p) => n + (p.p[k] ? 1 : 0), 0) >= 800);
export function basica(banco) {
  const redes = redesCheias(banco);
  const linhas = BASICA.map(b => {
    const ops = banco.produtos.filter(p => b.id ? p.id === b.id : p.ean && b.r.test(p.nome)), em = {};
    for (const k of redes) for (const p of ops) if (p.p[k] && (!em[k] || p.p[k].v < em[k].u)) em[k] = { p, u: p.p[k].v, v: p.p[k].v * b.x };
    return { ...b, em, soma: redes.every(k => em[k]) };
  });
  const val = linhas.filter(l => l.soma), tot = redes.map(k => ({ k, v: val.reduce((s, l) => s + l.em[k].v, 0) })).sort((a, b) => a.v - b.v);
  return { redes, linhas, val, tot };
}
