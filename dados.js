// Dados da Nativa Alimentos (Coromandel-MG).
// Fonte: cadastro da Receita (CNPJ 24.315.928/0001-23) e a linha vendida no revendedor
// Empório da Terra (BH), lidos em 03/12/2026. O que não foi confirmado fica PENDENTE.
window.NATIVA = {
  empresa: {
    nome: "Nativa Alimentos",
    razao: "Nativa Alimentos Ltda",
    cnpj: "24.315.928/0001-23",
    desde: "2016",
    cidade: "Coromandel - MG",
    endereco: "Rua Prozolina Belarmina de Oliveira, 11 - Padre Lázaro Menezes - Coromandel/MG - CEP 38551-072",
    whatsapp: "", // PENDENTE: número de vendas confirmado com a empresa (o painel grava aqui)
    instagram: "nativa_alimentos_1", // perfil sem posts em 03/12/2026; destaque "catálogo"
    slogan: "Conservas que dão sabor ao seu negócio",
    venda: "Somente atacado · Envio para todo o Brasil"
  },
  categorias: [
    { id: "pimentas", nome: "Pimentas em conserva" },
    { id: "molhos", nome: "Molhos de pimenta" },
    { id: "cremes", nome: "Cremes e patês" },
    { id: "conservas", nome: "Conservas do cerrado" },
    { id: "oleos", nome: "Óleos e da roça" }
  ],
  // ardencia: 0 a 5, pela pimenta em geral (escala Scoville), não é medida da fábrica.
  // tipo do desenho: pote, balde, galao, frasco, bisnaga, garrafa.
  produtos: [
    { id: "biquinho", nome: "Pimenta biquinho", cat: "pimentas", ardencia: 0, cor: "#d7261e", tipo: "pote", tamanhos: ["180 g", "1,7 kg (balde)", "4,9 kg (galão)"], texto: "Doce, crocante e sem ardor. A queridinha das tábuas, saladas e petiscos." },
    { id: "biquinho-amarela", nome: "Pimenta biquinho amarela", cat: "pimentas", ardencia: 0, cor: "#f2b705", tipo: "pote", tamanhos: ["180 g"], texto: "A biquinho na versão amarela: adocicada e bonita no prato." },
    { id: "bode-vermelha", nome: "Pimenta bode vermelha", cat: "pimentas", ardencia: 3, cor: "#c8161d", tipo: "pote", tamanhos: ["180 g", "450 g"], texto: "Bolinha do cerrado goiano e mineiro, perfumada e de ardor médio. Clássica no feijão." },
    { id: "bode-amarela", nome: "Pimenta bode amarela", cat: "pimentas", ardencia: 3, cor: "#f0a500", tipo: "pote", tamanhos: ["180 g", "450 g"], texto: "Aroma frutado e ardor médio, boa com carne de panela e arroz." },
    { id: "cumari-verde", nome: "Pimenta cumari verde", cat: "pimentas", ardencia: 4, cor: "#4f8a1c", tipo: "pote", tamanhos: ["30 g", "180 g"], texto: "Miudinha e brava. A pimenta de mesa do interior, para quem gosta de ardor de verdade." },
    { id: "cumari-vermelha", nome: "Pimenta cumari vermelha", cat: "pimentas", ardencia: 4, cor: "#b3121b", tipo: "pote", tamanhos: ["30 g", "180 g"], texto: "A cumari madura: ardida, com fundo levemente adocicado." },
    { id: "malagueta-vinagre", nome: "Malagueta no vinagre", cat: "pimentas", ardencia: 4, cor: "#6c9a1f", tipo: "pote", tamanhos: ["60 g", "180 g", "450 g"], texto: "A malagueta de sempre, no vinagre. Duas gotas e o prato muda." },
    { id: "malagueta-oleo", nome: "Malagueta no óleo", cat: "pimentas", ardencia: 4, cor: "#c23a12", tipo: "pote", tamanhos: ["60 g", "180 g", "450 g"], texto: "Malagueta curtida no óleo: o óleo pega o ardor e vai direto na pizza e no churrasco." },
    { id: "dedo-de-moca", nome: "Pimenta dedo-de-moça", cat: "pimentas", ardencia: 2, cor: "#d2301f", tipo: "pote", tamanhos: ["180 g", "450 g"], texto: "Ardor moderado e sabor marcante. Vai em tudo, do molho ao tempero da carne." },
    { id: "saborosa", nome: "Pimenta saborosa", cat: "pimentas", ardencia: 1, cor: "#e2541b", tipo: "pote", tamanhos: ["180 g", "420 g", "1,7 kg (balde)"], texto: "Mais sabor que ardor: boa para quem está começando na pimenta." },
    { id: "mista", nome: "Pimenta mista", cat: "pimentas", ardencia: 3, cor: "#d8481b", tipo: "pote", tamanhos: ["80 g", "430 g"], texto: "Várias pimentas no mesmo pote: cor, aroma e ardor em camadas." },
    { id: "jalapeno", nome: "Jalapeño verde em rodelas", cat: "pimentas", ardencia: 2, cor: "#3f7d20", tipo: "pote", tamanhos: ["180 g"], texto: "Rodelas prontas para lanche, nachos e hambúrguer." },

    { id: "molho-tabasco", nome: "Molho tipo Tabasco", cat: "molhos", ardencia: 3, cor: "#b8151b", tipo: "frasco", tamanhos: ["150 ml", "900 ml"], texto: "Molho ralo e avinagrado, do jeito clássico." },
    { id: "molho-habanero", nome: "Molho mexicana habanero", cat: "molhos", ardencia: 5, cor: "#e8620c", tipo: "frasco", tamanhos: ["150 ml", "900 ml"], texto: "Habanero de aroma frutado e ardor alto." },
    { id: "molho-biquinho", nome: "Molho de biquinho cremoso", cat: "molhos", ardencia: 0, cor: "#e03a26", tipo: "frasco", tamanhos: ["900 ml", "5 L"], texto: "Cremoso e adocicado, sem ardor. Sucesso em lanchonete." },
    { id: "molho-calabresa", nome: "Molho de calabresa cremoso", cat: "molhos", ardencia: 2, cor: "#a8321a", tipo: "frasco", tamanhos: ["150 ml", "900 ml", "5 L"], texto: "Pimenta calabresa em molho cremoso, para pizza e espetinho." },
    { id: "molho-extra-forte", nome: "Molho extra forte", cat: "molhos", ardencia: 5, cor: "#7d0d12", tipo: "galao", tamanhos: ["5 L"], texto: "Para restaurante e lanchonete que servem ardor de respeito." },
    { id: "molho-scorpion", nome: "Molho Scorpion", cat: "molhos", ardencia: 5, cor: "#5e0a0e", tipo: "frasco", tamanhos: ["150 ml"], texto: "Feito com uma das pimentas mais fortes do mundo. Use com cuidado." },
    { id: "molho-reaper", nome: "Molho Carolina Reaper", cat: "molhos", ardencia: 5, cor: "#3b0709", tipo: "frasco", tamanhos: ["150 ml"], texto: "O topo da escala. Para desafio e para colecionador de pimenta." },
    { id: "molho-pequi", nome: "Molho de pequi", cat: "molhos", ardencia: 1, cor: "#e3a812", tipo: "frasco", tamanhos: ["150 ml"], texto: "O sabor do cerrado em molho: pequi com um toque de pimenta." },

    { id: "creme-alho", nome: "Creme de alho", cat: "cremes", ardencia: 0, cor: "#efe6c8", tipo: "bisnaga", tamanhos: ["150 ml", "900 ml", "5 L"], texto: "Creme de alho pronto, para pão de alho, churrasco e lanche." },
    { id: "creme-alho-verde", nome: "Creme de alho com pimenta verde", cat: "cremes", ardencia: 2, cor: "#b9cf7a", tipo: "bisnaga", tamanhos: ["150 ml"], texto: "O creme de alho com um ardor leve de pimenta verde." },
    { id: "pate-habanero", nome: "Patê de pimenta habanero", cat: "cremes", ardencia: 5, cor: "#e7741a", tipo: "pote", tamanhos: ["150 g"], texto: "Patê encorpado de habanero para torrada e petisco." },

    { id: "jurubeba", nome: "Conserva de jurubeba", cat: "conservas", ardencia: 0, cor: "#6d8b2a", tipo: "pote", tamanhos: ["310 g", "420 g"], texto: "Amarguinha típica do interior, para arroz, carne e cachaça." },
    { id: "pequi-fatiado", nome: "Pequi fatiado em conserva", cat: "conservas", ardencia: 0, cor: "#f0b30f", tipo: "pote", tamanhos: ["180 g"], texto: "Pequi sem espinho, já fatiado, pronto para o arroz com pequi." },
    { id: "cebolinha", nome: "Conserva de cebolinha", cat: "conservas", ardencia: 0, cor: "#e9dfc3", tipo: "pote", tamanhos: ["310 g"], texto: "Cebolinhas inteiras em conserva, para petisco e salada." },
    { id: "alho", nome: "Conserva de alho", cat: "conservas", ardencia: 0, cor: "#f2ead3", tipo: "pote", tamanhos: ["310 g"], texto: "Dentes de alho em conserva, macios e prontos para a mesa." },
    { id: "pepino", nome: "Pepino inteiro em conserva", cat: "conservas", ardencia: 0, cor: "#5a8a2b", tipo: "pote", tamanhos: ["540 g"], texto: "Pepino inteiro e crocante." },
    { id: "pepino-temperado", nome: "Pepino temperado", cat: "conservas", ardencia: 1, cor: "#4d7d25", tipo: "pote", tamanhos: ["540 g"], texto: "Pepino inteiro com tempero da casa." },
    { id: "pepino-gergelim", nome: "Pepino fatiado com gergelim", cat: "conservas", ardencia: 0, cor: "#7aa33a", tipo: "pote", tamanhos: ["540 g"], texto: "Fatias de pepino com gergelim, para lanche e salada." },

    { id: "oleo-pequi", nome: "Óleo de pequi", cat: "oleos", ardencia: 0, cor: "#e4a50c", tipo: "garrafa", tamanhos: ["150 ml"], texto: "Gotas de pequi para dar o perfume do cerrado ao arroz e à galinhada." },
    { id: "dende", nome: "Azeite de dendê", cat: "oleos", ardencia: 0, cor: "#d9541a", tipo: "garrafa", tamanhos: ["150 ml"], texto: "Dendê para moqueca, acarajé e farofa." },
    { id: "manteiga-garrafa", nome: "Manteiga de garrafa", cat: "oleos", ardencia: 0, cor: "#f1c94b", tipo: "garrafa", tamanhos: ["250 ml"], texto: "A manteiga da roça, para carne de sol, mandioca e cuscuz." }
  ],
  ondeEncontrar: [
    { nome: "Empório da Terra", lugar: "Belo Horizonte e Contagem - MG", obs: "Revendedor com loja virtual e lojas físicas." }
    // PENDENTE: mercados e empórios de Coromandel e região que revendem a Nativa
  ]
};

// Fotos reais dos produtos (rótulo da Nativa), em img/produtos/<id>.webp
window.NATIVA.produtos.forEach(function (p) { p.foto = p.foto || "img/produtos/" + p.id + ".webp"; });
