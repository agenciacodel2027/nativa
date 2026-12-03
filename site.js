(function () {
  "use strict";
  const N = window.NATIVA, C = window.NATIVA_COMUM;
  const $ = (s) => document.querySelector(s);
  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const cat = C.catalogo();
  const nomeCat = (id) => (N.categorias.find((c) => c.id === id) || {}).nome || "";
  const ARDOR = [
    { n: "Sem ardor", ex: "Biquinho, conservas", cor: "#3f7d20" },
    { n: "Suave", ex: "Saborosa, molho de pequi", cor: "#8a9a1a" },
    { n: "Médio", ex: "Dedo-de-moça, jalapeño", cor: "#d49a0c" },
    { n: "Ardido", ex: "Bode, mista, Tabasco", cor: "#e2621b" },
    { n: "Bravo", ex: "Cumari, malagueta", cor: "#c8161d" },
    { n: "Muito forte", ex: "Habanero, Scorpion, Reaper", cor: "#5e0a0e" }
  ];

  // ---------- topo ----------
  if (cat.aviso) { $("#avisoTopo").textContent = cat.aviso; $("#avisoTopo").hidden = false; }
  $("#rodCnpj").textContent = "CNPJ " + N.empresa.cnpj;
  $("#rodEnd").textContent = N.empresa.endereco;
  const totalTam = cat.produtos.reduce((s, p) => s + p.tamanhos.length, 0);
  $("#numeros").innerHTML = `<li><b>${cat.produtos.length}</b><span>produtos</span></li><li><b>${totalTam}</b><span>tamanhos, do pote de mesa ao galão</span></li><li><b>${N.categorias.length}</b><span>linhas</span></li>`;

  const destaque = ["biquinho-amarela", "molho-tabasco", "pepino-temperado", "mista"].map((id) => cat.produtos.find((p) => p.id === id)).filter(Boolean);
  $("#vitrine").innerHTML = destaque.map((p) => `<div class="pote">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : C.embalagem(p)}</div>`).join("") +
    `<span class="flutua" style="top:10%;left:8%">direto da fábrica</span><span class="flutua" style="top:18%;right:8%;animation-delay:-2s">do cerrado</span>`;

  // ---------- filtros ----------
  let catAtual = "", termo = "", ardor = "";
  const abas = [{ id: "", nome: "Tudo" }].concat(N.categorias);
  $("#abasCat").innerHTML = abas.map((c) => `<button role="tab" data-cat="${c.id}" aria-selected="${c.id === ""}">${esc(c.nome)}</button>`).join("");
  $("#abasCat").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    catAtual = b.dataset.cat;
    document.querySelectorAll("#abasCat button").forEach((x) => x.setAttribute("aria-selected", x === b));
    desenhar();
  });
  $("#busca").addEventListener("input", (e) => { termo = e.target.value.trim().toLowerCase(); desenhar(); });
  $("#filtroArdor").addEventListener("change", (e) => { ardor = e.target.value; desenhar(); });

  const semAcento = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  function passa(p) {
    if (catAtual && p.cat !== catAtual) return false;
    if (ardor) { const [a, b] = ardor.split("-").map(Number); if (p.ardencia < a || p.ardencia > (b == null ? a : b)) return false; }
    if (termo) { const t = semAcento(termo); if (!semAcento(p.nome + " " + p.texto + " " + p.tamanhos.join(" ")).includes(t)) return false; }
    return true;
  }
  const medidor = (n) => `<span class="pimentometro${n ? "" : " zero"}" title="Ardor ${n} de 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join("")}</span>`;
  const figura = (p, t) => (p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy">` : C.embalagem(p, t));

  function desenhar() {
    const lista = cat.produtos.filter(passa);
    $("#contagem").textContent = lista.length === 1 ? "1 produto" : lista.length + " produtos";
    $("#grade").innerHTML = lista.length ? lista.map((p, i) => `
      <article class="card${p.esgotado ? " sem-estoque" : ""}" data-id="${p.id}" style="animation-delay:${Math.min(i, 12) * 30}ms" tabindex="0" aria-label="${esc(p.nome)}">
        ${p.esgotado ? '<span class="etiqueta esgotado">Em falta</span>' : p.novidade ? '<span class="etiqueta">Novidade</span>' : ""}
        <div class="figura">${figura(p)}</div>
        <h3>${esc(p.nome)}</h3>
        <p class="tam">${esc(p.tamanhos.join(" · "))}</p>
        <div class="rodape-card">${medidor(p.ardencia)}<button class="mais" data-add="${p.id}" aria-label="Pôr ${esc(p.nome)} na lista"${p.esgotado ? " disabled" : ""}>+</button></div>
      </article>`).join("") : `<p class="vazio">Nada com esse filtro. Tente outra palavra.</p>`;
  }
  desenhar();

  $("#grade").addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) { e.stopPropagation(); const p = cat.produtos.find((x) => x.id === add.dataset.add); pôr(p, p.tamanhos[0]); return; }
    const card = e.target.closest(".card"); if (card) abrirDetalhe(card.dataset.id);
  });
  $("#grade").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.classList.contains("card")) abrirDetalhe(e.target.dataset.id); });

  // ---------- escala ----------
  $("#escala").innerHTML = ARDOR.map((a, i) => `<li style="background:${a.cor}"><span>${i} de 5</span><b>${a.n}</b><span>${a.ex}</span></li>`).join("");

  // ---------- onde encontrar ----------
  $("#onde-lista").innerHTML = (N.ondeEncontrar || []).map((o) => `<article><h3>${esc(o.nome)}</h3><p>${esc(o.lugar)}</p><p>${esc(o.obs || "")}</p></article>`).join("") +
    `<article class="convite"><h3>Seu comércio aqui</h3><p>Revende Nativa? <a href="#revenda">Fale com a fábrica</a> para aparecer nesta lista.</p></article>`;

  // ---------- detalhe ----------
  const dlg = $("#detalhe");
  function abrirDetalhe(id) {
    const p = cat.produtos.find((x) => x.id === id); if (!p) return;
    let tam = p.tamanhos[0];
    const pintar = () => {
      $("#detalheCorpo").innerHTML = `
        <div class="detalhe-fig">${figura(p, tam)}</div>
        <div class="detalhe-info">
          <span class="cat">${esc(nomeCat(p.cat))}</span>
          <h2>${esc(p.nome)}</h2>
          ${medidor(p.ardencia)}
          <p>${esc(p.texto)}</p>
          <div><b>Tamanho</b><div class="tamanhos">${p.tamanhos.map((t) => `<button type="button" data-t="${esc(t)}" aria-pressed="${t === tam}">${esc(t)}</button>`).join("")}</div></div>
          ${p.precos && p.precos[tam] ? `<p class="preco">Preço sugerido: <b>${esc(p.precos[tam])}</b></p>` : `<p class="preco">Preço e condições pelo WhatsApp.</p>`}
          <button class="btn" id="detalheAdd"${p.esgotado ? " disabled" : ""}>${p.esgotado ? "Em falta no momento" : "Pôr na minha lista"}</button>
          
        </div>`;
    };
    pintar();
    $("#detalheCorpo").onclick = (e) => {
      const b = e.target.closest("[data-t]"); if (b) { tam = b.dataset.t; pintar(); return; }
      if (e.target.id === "detalheAdd") { pôr(p, tam); dlg.close(); }
    };
    dlg.showModal();
  }
  $("#fecharDetalhe").onclick = () => dlg.close();
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  // ---------- lista de pedido ----------
  let lista = [];
  try { lista = JSON.parse(localStorage.getItem("nativa_lista") || "[]"); } catch (e) {}
  const guardar = () => { localStorage.setItem("nativa_lista", JSON.stringify(lista)); contar(); };
  function contar() {
    const n = lista.reduce((s, i) => s + i.q, 0);
    $("#contaLista").textContent = n;
    const b = $("#abrirLista"); b.classList.remove("pulo"); void b.offsetWidth; b.classList.add("pulo");
  }
  function pôr(p, t) {
    const it = lista.find((i) => i.id === p.id && i.t === t);
    if (it) it.q++; else lista.push({ id: p.id, t, q: 1 });
    guardar(); pintarLista();
  }
  function pintarLista() {
    $("#itensLista").innerHTML = lista.length ? lista.map((i, k) => {
      const p = cat.todos.find((x) => x.id === i.id) || { nome: i.id, tamanhos: [i.t], cor: "#999", id: i.id, tipo: "pote", cat: "" };
      return `<div class="item">${p.foto ? `<img src="${esc(p.foto)}" alt="">` : C.embalagem(p, i.t)}<div><b>${esc(p.nome)}</b><small>${esc(i.t)}</small></div>
        <div class="qtd"><button data-k="${k}" data-d="-1" aria-label="Tirar um">−</button><span>${i.q}</span><button data-k="${k}" data-d="1" aria-label="Pôr mais um">+</button></div></div>`;
    }).join("") : `<p class="vazio">Seu pedido está vazio. Toque no + dos produtos.</p>`;
  }
  $("#itensLista").addEventListener("click", (e) => {
    const b = e.target.closest("[data-k]"); if (!b) return;
    const i = lista[+b.dataset.k]; i.q += +b.dataset.d;
    if (i.q <= 0) lista.splice(+b.dataset.k, 1);
    guardar(); pintarLista();
  });
  const abrir = () => { pintarLista(); $("#gaveta").hidden = false; $("#veu").hidden = false; };
  const fechar = () => { $("#gaveta").hidden = true; $("#veu").hidden = true; };
  $("#abrirLista").onclick = abrir; $("#fecharLista").onclick = fechar; $("#veu").onclick = fechar;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") fechar(); });
  contar();

  // ---------- WhatsApp ----------
  function mandar(texto, msgEl) {
    const num = String(cat.whatsapp || "").replace(/\D/g, "");
    if (!num) { msgEl.textContent = "O WhatsApp de vendas ainda não foi cadastrado no painel (demonstração)."; return false; }
    window.open("https://wa.me/" + (num.length <= 11 ? "55" + num : num) + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    msgEl.textContent = ""; return true;
  }
  $("#formPedido").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, m = $("#msgPedido");
    if (!lista.length) { m.textContent = "Ponha pelo menos um produto no pedido."; return; }
    if (!f.nome.value.trim() || !f.cidade.value.trim()) { m.textContent = "Preencha nome e cidade."; return; }
    const linhas = lista.map((i) => { const p = cat.todos.find((x) => x.id === i.id) || { nome: i.id }; return `• ${i.q}x ${p.nome} (${i.t})`; });
    const txt = `Olá, Nativa! Quero fazer um pedido de atacado:\n\n${linhas.join("\n")}\n\nNome: ${f.nome.value.trim()}\nCidade: ${f.cidade.value.trim()}` + (f.obs.value.trim() ? `\nObs.: ${f.obs.value.trim()}` : "") + `\n\n(pedido montado no site)`;
    if (mandar(txt, m)) { lista = []; guardar(); pintarLista(); }
  });
  $("#formRevenda").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target, m = $("#msgRevenda");
    if (!f.nome.value.trim() || !f.loja.value.trim() || !f.cidade.value.trim()) { m.textContent = "Preencha nome, comércio e cidade."; return; }
    mandar(`Olá, Nativa! Quero comprar no atacado.\n\nNome: ${f.nome.value.trim()}\nComércio: ${f.loja.value.trim()} (${f.tipo.value})\nCidade: ${f.cidade.value.trim()}\n\nPode me mandar a tabela de atacado?`, m);
  });
})();
