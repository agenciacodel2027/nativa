(function () {
  "use strict";
  // =====================================================================
  //  Painel da fábrica Nativa Alimentos
  //  Tudo fica neste aparelho (localStorage "nativa_painel").
  //  Só o mostruário vai para o site (publicado.js ou, na demonstração,
  //  "nativa_catalogo" neste mesmo navegador).
  // =====================================================================
  const N = window.NATIVA, C = window.NATIVA_COMUM;
  const CHAVE = "nativa_painel";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => [...(el || document).querySelectorAll(s)];
  const esc = (x) => String(x == null ? "" : x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const hoje = () => new Date().toISOString().slice(0, 10);
  const somaDias = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const dias = (iso) => (iso ? Math.round((new Date(iso + "T12:00:00") - new Date(hoje() + "T12:00:00")) / 864e5) : null);
  const dataBR = (iso) => (iso ? iso.split("-").reverse().join("/") : "—");
  const num = (v) => { const n = parseFloat(String(v == null ? "" : v).replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3})/g, "").replace(",", ".")); return isNaN(n) ? 0 : n; };
  const real = (n) => (n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const chave = (p, t) => p + "|" + t;
  const prod = (pid) => N.produtos.find((p) => p.id === pid) || { id: pid, nome: pid, tamanhos: [], cor: "#999", tipo: "pote", cat: "" };
  const SIT = { novo: "Novo", separando: "Separando", pronto: "Pronto", entregue: "Entregue", pago: "Pago" };

  // ---------------- dados ----------------
  let D = carregar();
  function carregar() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(CHAVE) || "null"); } catch (e) {}
    d = d || {};
    ["pedidos", "lotes", "clientes"].forEach((k) => (d[k] = d[k] || []));
    d.estoque = d.estoque || {}; d.minimo = d.minimo || {}; d.precos = d.precos || {};
    d.catalogo = d.catalogo || { produtos: {}, aviso: "" };
    d.config = d.config || { whatsapp: N.empresa.whatsapp || "" };
    return d;
  }
  function salvar() { localStorage.setItem(CHAVE, JSON.stringify(D)); }
  const cliente = (cid) => D.clientes.find((c) => c.id === cid) || { nome: "—", cidade: "" };
  const totalPed = (p) => p.itens.reduce((s, i) => s + num(i.q) * num(i.preco), 0);
  const minimoDe = (k) => (D.minimo[k] != null ? D.minimo[k] : 12);
  const zap = (fone, texto) => { const n = String(fone || "").replace(/\D/g, ""); return n ? "https://wa.me/" + (n.length <= 11 ? "55" + n : n) + "?text=" + encodeURIComponent(texto) : ""; };

  // ---------------- tela ----------------
  let tt;
  function avisar(t) { const el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(tt); tt = setTimeout(() => (el.hidden = true), 2600); }
  function irPara(aba) {
    $$(".abas button").forEach((b) => b.classList.toggle("ativa", b.dataset.aba === aba));
    $$("[data-parte]").forEach((s) => (s.hidden = s.dataset.parte !== aba));
    location.hash = aba; pintar();
  }
  $$(".abas button").forEach((b) => (b.onclick = () => irPara(b.dataset.aba)));

  function pintar() {
    const aba = (location.hash || "#hoje").slice(1);
    ({ hoje: pHoje, pedidos: pPedidos, producao: pProducao, estoque: pEstoque, clientes: pClientes, catalogo: pCatalogo, ajustes: pAjustes }[aba] || pHoje)();
  }

  // ---------------- automações (o "robô") ----------------
  function robo() {
    const a = [], baixo = [];
    // estoque baixo (vai para o fim da lista)
    N.produtos.forEach((p) => p.tamanhos.forEach((t) => {
      const k = chave(p.id, t), q = D.estoque[k];
      if (q != null && q < minimoDe(k)) baixo.push({ nivel: q <= 0 ? "urgente" : "", t: `${p.nome} ${t}: ${q <= 0 ? "acabou" : "só " + q + " un."}`, s: `Mínimo ${minimoDe(k)}. Programe um lote.`, acao: { txt: "Lançar lote", fn: () => janelaLote({ prod: p.id, tam: t }) } });
    }));
    // lote vencendo
    D.lotes.forEach((l) => { const d = dias(l.val); if (d != null && d <= 30 && (l.resta == null || l.resta > 0)) a.push({ nivel: d < 0 ? "urgente" : "", t: `Lote ${l.lote || ""} de ${prod(l.prod).nome} ${l.tam}`, s: d < 0 ? `Venceu em ${dataBR(l.val)}.` : `Vence em ${d} dia(s) (${dataBR(l.val)}). Ofereça primeiro.` }); });
    // pedidos
    D.pedidos.forEach((p) => {
      const c = cliente(p.cli);
      if (p.situacao === "novo" && dias(p.data) <= -2) a.push({ nivel: "urgente", t: `Pedido de ${c.nome} parado há ${-dias(p.data)} dias`, s: "Ainda não começou a separar.", acao: { txt: "Abrir", fn: () => janelaPedido(p) } });
      if (p.situacao === "pronto") { const u = zap(c.whats, `Olá, ${c.nome.split(" ")[0]}! Aqui é da Nativa Alimentos. Seu pedido está pronto (${real(totalPed(p))}). Podemos combinar a entrega?`); a.push({ nivel: "bom", t: `Pedido de ${c.nome} está pronto`, s: "Avise o cliente.", acao: u ? { txt: "Avisar no WhatsApp", url: u } : null }); }
      if (p.situacao === "entregue" && p.vence && dias(p.vence) < 0) { const u = zap(c.whats, `Olá, ${c.nome.split(" ")[0]}! Tudo bem? Passando para lembrar do pagamento do pedido de ${dataBR(p.data)}, no valor de ${real(totalPed(p))}, que venceu em ${dataBR(p.vence)}. Qualquer coisa, estou à disposição.`); a.push({ nivel: "urgente", t: `${c.nome}: pagamento vencido há ${-dias(p.vence)} dias`, s: real(totalPed(p)), acao: u ? { txt: "Lembrar no WhatsApp", url: u } : null }); }
    });
    // revendedor sem pedir
    D.clientes.forEach((c) => {
      const ult = D.pedidos.filter((p) => p.cli === c.id).map((p) => p.data).sort().pop();
      if (ult && dias(ult) <= -30) { const u = zap(c.whats, `Olá, ${c.nome.split(" ")[0]}! Aqui é da Nativa. Já faz um tempinho do último pedido: quer que eu separe a reposição? Temos biquinho, cumari e os molhos de 900 ml prontos.`); a.push({ nivel: "", t: `${c.nome} não pede há ${-dias(ult)} dias`, s: c.cidade, acao: u ? { txt: "Oferecer reposição", url: u } : null }); }
    });
    return a.concat(baixo);
  }

  // ---------------- Hoje ----------------
  function pHoje() {
    $("#hojeData").textContent = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
    const mes = hoje().slice(0, 7);
    const doMes = D.pedidos.filter((p) => p.data.slice(0, 7) === mes);
    const aReceber = D.pedidos.filter((p) => p.situacao === "entregue").reduce((s, p) => s + totalPed(p), 0);
    const abertos = D.pedidos.filter((p) => ["novo", "separando", "pronto"].includes(p.situacao)).length;
    const un = Object.values(D.estoque).reduce((s, q) => s + Math.max(0, q), 0);
    $("#kpis").innerHTML = [["Vendido no mês", real(doMes.reduce((s, p) => s + totalPed(p), 0))], ["A receber", real(aReceber)], ["Pedidos em aberto", abertos], ["Unidades em estoque", un.toLocaleString("pt-BR")]]
      .map(([a, b]) => `<div class="kpi"><span>${a}</span><b>${b}</b></div>`).join("");
    const al = robo();
    $("#alertas").innerHTML = al.length ? al.map((x, i) => `<li class="${x.nivel}"><div><b>${esc(x.t)}</b><small>${esc(x.s || "")}</small></div>${x.acao ? (x.acao.url ? `<a class="btn mini zap" target="_blank" rel="noopener" href="${esc(x.acao.url)}">${esc(x.acao.txt)}</a>` : `<button class="btn mini sec" data-al="${i}">${esc(x.acao.txt)}</button>`) : "<span></span>"}</li>`).join("")
      : `<li class="bom"><div><b>Tudo em dia.</b><small>Nenhum estoque baixo, lote vencendo ou cobrança atrasada.</small></div><span></span></li>`;
    $$("[data-al]").forEach((b) => (b.onclick = () => al[+b.dataset.al].acao.fn()));
    // gráfico 6 meses
    const meses = []; const d0 = new Date(); d0.setDate(1);
    for (let i = 5; i >= 0; i--) { const d = new Date(d0); d.setMonth(d.getMonth() - i); meses.push(d.toISOString().slice(0, 7)); }
    const v = meses.map((m) => D.pedidos.filter((p) => p.data.slice(0, 7) === m).reduce((s, p) => s + totalPed(p), 0));
    const max = Math.max(1, ...v);
    $("#grafico").innerHTML = meses.map((m, i) => `<div title="${real(v[i])}"><i style="height:${(v[i] / max) * 100}%"></i>${["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"][+m.slice(5) - 1]}</div>`).join("");
    const cont = {};
    D.pedidos.forEach((p) => p.itens.forEach((i) => (cont[i.prod + "|" + i.tam] = (cont[i.prod + "|" + i.tam] || 0) + num(i.q))));
    const top = Object.entries(cont).sort((a, b) => b[1] - a[1]).slice(0, 5);
    $("#top").innerHTML = top.length ? top.map(([k, q]) => { const [p, t] = k.split("|"); return `<li>${esc(prod(p).nome)} ${esc(t)} <b>· ${q} un.</b></li>`; }).join("") : "<li>Ainda sem pedidos.</li>";
  }

  // ---------------- Pedidos ----------------
  $("#filtroSit").innerHTML += Object.entries(SIT).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
  $("#buscaPed").oninput = pPedidos; $("#filtroSit").onchange = pPedidos;
  function pPedidos() {
    const t = $("#buscaPed").value.toLowerCase(), f = $("#filtroSit").value;
    const lista = D.pedidos.filter((p) => { const c = cliente(p.cli); return (!t || (c.nome + " " + c.cidade).toLowerCase().includes(t)) && (!f || p.situacao === f); });
    $("#quadroPedidos").innerHTML = Object.entries(SIT).map(([k, v]) => {
      const col = lista.filter((p) => p.situacao === k).sort((a, b) => b.data.localeCompare(a.data));
      return `<div class="coluna" data-col="${k}"><h3>${v}<span>${col.length}</span></h3>${col.map((p) => { const c = cliente(p.cli); const venc = p.situacao === "entregue" && p.vence && dias(p.vence) < 0;
        return `<div class="ped" draggable="true" data-ped="${p.id}">${p.exemplo ? '<span class="tag ex">EXEMPLO</span>' : ""}${venc ? '<span class="tag alerta">vencido</span>' : ""}<b>${esc(c.nome)}</b><small>${esc(c.cidade)} · ${dataBR(p.data)} · ${p.itens.length} item(ns)</small><div class="valor">${real(totalPed(p))}</div></div>`; }).join("") || '<p class="vazio">—</p>'}</div>`;
    }).join("");
    $$(".ped").forEach((el) => {
      el.onclick = () => janelaPedido(D.pedidos.find((p) => p.id === el.dataset.ped));
      el.ondragstart = (e) => e.dataTransfer.setData("text", el.dataset.ped);
    });
    $$(".coluna").forEach((col) => {
      col.ondragover = (e) => { e.preventDefault(); col.classList.add("alvo"); };
      col.ondragleave = () => col.classList.remove("alvo");
      col.ondrop = (e) => { e.preventDefault(); col.classList.remove("alvo"); mudarSituacao(D.pedidos.find((p) => p.id === e.dataTransfer.getData("text")), col.dataset.col); };
    });
  }
  // Automação: ao entregar, baixa o estoque e marca o vencimento do pagamento
  function mudarSituacao(p, nova) {
    if (!p || p.situacao === nova) return;
    if (nova === "entregue" || nova === "pago") {
      if (!p.baixado) { p.itens.forEach((i) => { const k = chave(i.prod, i.tam); D.estoque[k] = (D.estoque[k] || 0) - num(i.q); }); p.baixado = true; avisar("Estoque baixado sozinho."); }
      if (!p.vence) p.vence = somaDias(hoje(), num(p.prazo) || 28);
    }
    if (nova === "pago") p.pagoEm = hoje();
    p.situacao = nova; salvar(); pintar();
  }

  function opcoesProd(sel) { return N.produtos.map((p) => `<option value="${p.id}"${p.id === sel ? " selected" : ""}>${esc(p.nome)}</option>`).join(""); }
  function opcoesTam(pid, sel) { return prod(pid).tamanhos.map((t) => `<option${t === sel ? " selected" : ""}>${esc(t)}</option>`).join(""); }

  function janelaPedido(p) {
    const novo = !p;
    p = p ? JSON.parse(JSON.stringify(p)) : { id: id(), data: hoje(), situacao: "novo", prazo: 28, itens: [{ prod: "biquinho", tam: "180 g", q: 12, preco: "" }], cli: (D.clientes[0] || {}).id };
    const f = $("#formJanela");
    const linhaItem = (i, k) => `<div class="it" data-k="${k}"><select name="prod">${opcoesProd(i.prod)}</select><select name="tam">${opcoesTam(i.prod, i.tam)}</select><input name="q" type="number" min="1" value="${esc(i.q)}" aria-label="Quantidade"><input name="preco" value="${esc(i.preco === "" ? (D.precos[chave(i.prod, i.tam)] || "") : i.preco)}" placeholder="R$ un." aria-label="Preço unitário"><button type="button" class="btn mini sec" data-tira="${k}" aria-label="Tirar item">×</button></div>`;
    f.innerHTML = `<h2>${novo ? "Novo pedido" : "Pedido de " + esc(cliente(p.cli).nome)}</h2>
      ${D.clientes.length ? "" : '<p class="sub">Cadastre um revendedor antes (aba Revendedores).</p>'}
      <div class="linha"><label class="campo">Cliente<select name="cli">${D.clientes.map((c) => `<option value="${c.id}"${c.id === p.cli ? " selected" : ""}>${esc(c.nome)} · ${esc(c.cidade)}</option>`).join("")}</select></label>
      <label class="campo">Data<input type="date" name="data" value="${p.data}"></label></div>
      <div class="linha"><label class="campo">Situação<select name="situacao">${Object.entries(SIT).map(([k, v]) => `<option value="${k}"${k === p.situacao ? " selected" : ""}>${v}</option>`).join("")}</select></label>
      <label class="campo">Prazo para pagar (dias após entregar)<input type="number" name="prazo" value="${esc(p.prazo)}"></label></div>
      <b>Itens</b><div class="itens-ped" id="itensPed">${p.itens.map(linhaItem).join("")}</div>
      <button type="button" class="btn sec mini" id="maisItem">+ item</button>
      <p><b>Total: <span id="totPed"></span></b></p>
      <div class="botoes"><button class="btn" value="ok">Salvar</button><button class="btn sec" value="cancel" formnovalidate>Fechar</button>${novo ? "" : '<button type="button" class="btn perigo" id="apagaPed">Apagar</button>'}</div>`;
    const ler = () => { p.itens = $$(".it", f).map((el) => ({ prod: $("[name=prod]", el).value, tam: $("[name=tam]", el).value, q: num($("[name=q]", el).value), preco: num($("[name=preco]", el).value) })); $("#totPed").textContent = real(totalPed(p)); };
    f.oninput = ler;
    f.onchange = (e) => { if (e.target.name === "prod") { const el = e.target.closest(".it"); $("[name=tam]", el).innerHTML = opcoesTam(e.target.value); const pr = D.precos[chave(e.target.value, $("[name=tam]", el).value)]; if (pr) $("[name=preco]", el).value = pr; } ler(); };
    f.onclick = (e) => {
      if (e.target.id === "maisItem") { ler(); p.itens.push({ prod: "biquinho", tam: "180 g", q: 6, preco: "" }); $("#itensPed").innerHTML = p.itens.map(linhaItem).join(""); ler(); }
      if (e.target.dataset.tira != null) { ler(); p.itens.splice(+e.target.dataset.tira, 1); $("#itensPed").innerHTML = p.itens.map(linhaItem).join(""); ler(); }
      if (e.target.id === "apagaPed" && confirm("Apagar este pedido?")) { D.pedidos = D.pedidos.filter((x) => x.id !== p.id); salvar(); $("#janela").close(); pintar(); }
    };
    ler();
    abrirJanela(() => {
      if (!D.clientes.length) return;
      ler(); p.cli = f.cli.value; p.data = f.data.value || hoje(); p.prazo = num(f.prazo.value);
      p.itens.forEach((i) => { if (i.preco) D.precos[chave(i.prod, i.tam)] = i.preco; });
      const sit = f.situacao.value, antigo = D.pedidos.find((x) => x.id === p.id);
      if (antigo) Object.assign(antigo, p, { situacao: antigo.situacao }); else D.pedidos.push(Object.assign(p, { situacao: "novo" }));
      mudarSituacao(D.pedidos.find((x) => x.id === p.id), sit);
      salvar(); pintar(); avisar("Pedido salvo.");
    });
  }

  // ---------------- Produção ----------------
  function pProducao() {
    const l = D.lotes.slice().sort((a, b) => b.fab.localeCompare(a.fab));
    $("#tabLotes").innerHTML = `<tr><th>Lote</th><th>Produto</th><th>Qtd.</th><th>Fabricado</th><th>Validade</th><th></th></tr>` +
      (l.length ? l.map((x) => { const d = dias(x.val); return `<tr><td>${x.exemplo ? '<span class="tag ex">EXEMPLO</span>' : ""}${esc(x.lote)}</td><td>${esc(prod(x.prod).nome)} ${esc(x.tam)}</td><td>${x.qtd}</td><td>${dataBR(x.fab)}</td><td>${dataBR(x.val)} ${d < 0 ? '<span class="tag alerta">vencido</span>' : d <= 30 ? '<span class="tag alerta">' + d + " dias</span>" : '<span class="tag ok">ok</span>'}</td><td><button class="btn mini sec" data-apaga="${x.id}">Apagar</button></td></tr>`; }).join("") : `<tr><td colspan="6" class="vazio">Nenhum lote lançado.</td></tr>`);
    $$("[data-apaga]").forEach((b) => (b.onclick = () => { const x = D.lotes.find((y) => y.id === b.dataset.apaga); if (!confirm("Apagar o lote? O estoque volta a ficar sem ele.")) return; const k = chave(x.prod, x.tam); D.estoque[k] = (D.estoque[k] || 0) - x.qtd; D.lotes = D.lotes.filter((y) => y !== x); salvar(); pintar(); }));
  }
  function janelaLote(pre) {
    pre = pre || {};
    const p0 = pre.prod || "biquinho", f = $("#formJanela");
    const seq = String(D.lotes.length + 1).padStart(3, "0");
    f.innerHTML = `<h2>Lançar lote</h2>
      <div class="linha"><label class="campo">Produto<select name="prod">${opcoesProd(p0)}</select></label><label class="campo">Tamanho<select name="tam">${opcoesTam(p0, pre.tam)}</select></label></div>
      <div class="linha"><label class="campo">Quantidade (unidades)<input type="number" name="qtd" min="1" value="120" required></label><label class="campo">Número do lote<input name="lote" value="L${hoje().slice(2, 7).replace("-", "")}-${seq}"></label></div>
      <div class="linha"><label class="campo">Fabricado em<input type="date" name="fab" value="${hoje()}"></label><label class="campo">Validade (meses)<input type="number" name="meses" value="12" min="1"></label></div>
      <p class="sub">A validade padrão de 12 meses é só uma sugestão: ajuste para a de cada produto (PENDENTE com a fábrica).</p>
      <div class="botoes"><button class="btn" value="ok">Lançar e somar no estoque</button><button class="btn sec" value="cancel" formnovalidate>Fechar</button></div>`;
    f.onchange = (e) => { if (e.target.name === "prod") f.tam.innerHTML = opcoesTam(e.target.value); };
    f.oninput = null; f.onclick = null;
    abrirJanela(() => {
      const fab = f.fab.value || hoje(), d = new Date(fab + "T12:00:00"); d.setMonth(d.getMonth() + num(f.meses.value));
      const l = { id: id(), prod: f.prod.value, tam: f.tam.value, qtd: num(f.qtd.value), lote: f.lote.value, fab, val: d.toISOString().slice(0, 10) };
      D.lotes.push(l); const k = chave(l.prod, l.tam); D.estoque[k] = (D.estoque[k] || 0) + l.qtd;
      salvar(); pintar(); avisar("Lote lançado e somado no estoque.");
    });
  }

  // ---------------- Estoque ----------------
  $("#buscaEst").oninput = pEstoque; $("#soBaixo").onchange = pEstoque;
  function pEstoque() {
    const t = $("#buscaEst").value.toLowerCase(), so = $("#soBaixo").checked, linhas = [];
    N.produtos.forEach((p) => p.tamanhos.forEach((tm) => {
      const k = chave(p.id, tm), q = D.estoque[k] || 0, baixo = q < minimoDe(k);
      if (t && !(p.nome + " " + tm).toLowerCase().includes(t)) return;
      if (so && !baixo) return;
      linhas.push(`<tr class="${baixo ? "baixo" : ""}"><td>${esc(p.nome)}</td><td>${esc(tm)}</td><td><input type="number" data-est="${esc(k)}" value="${q}" aria-label="Estoque"></td><td><input type="number" data-min="${esc(k)}" value="${minimoDe(k)}" aria-label="Mínimo"></td><td><input data-preco="${esc(k)}" value="${esc(D.precos[k] || "")}" placeholder="R$" aria-label="Preço de revenda"></td><td>${baixo ? '<span class="tag alerta">baixo</span>' : '<span class="tag ok">ok</span>'}</td></tr>`);
    }));
    $("#tabEstoque").innerHTML = `<tr><th>Produto</th><th>Tamanho</th><th>Estoque</th><th>Mínimo</th><th>Preço revenda</th><th></th></tr>` + (linhas.join("") || `<tr><td colspan="6" class="vazio">Nada aqui.</td></tr>`);
    $$("#tabEstoque input").forEach((i) => (i.onchange = () => {
      if (i.dataset.est) D.estoque[i.dataset.est] = num(i.value);
      if (i.dataset.min) D.minimo[i.dataset.min] = num(i.value);
      if (i.dataset.preco) D.precos[i.dataset.preco] = num(i.value) || "";
      salvar(); pEstoque();
    }));
  }

  // ---------------- Revendedores ----------------
  function pClientes() {
    $("#listaClientes").innerHTML = D.clientes.length ? D.clientes.map((c) => {
      const ps = D.pedidos.filter((p) => p.cli === c.id), ult = ps.map((p) => p.data).sort().pop();
      const tot = ps.reduce((s, p) => s + totalPed(p), 0);
      return `<div class="cartao">${c.exemplo ? '<span><span class="tag ex">EXEMPLO</span></span>' : ""}<b>${esc(c.nome)}</b><small>${esc(c.tipo)} · ${esc(c.cidade)}</small>
        <small>${ps.length} pedido(s) · ${real(tot)} no total · último: ${dataBR(ult)}</small>
        <div class="botoes">${c.whats ? `<a class="btn mini zap" target="_blank" rel="noopener" href="${esc(zap(c.whats, "Olá, " + c.nome.split(" ")[0] + "! Aqui é da Nativa Alimentos."))}">WhatsApp</a>` : ""}<button class="btn mini sec" data-edcli="${c.id}">Editar</button></div></div>`;
    }).join("") : '<p class="vazio">Nenhum revendedor ainda.</p>';
    $$("[data-edcli]").forEach((b) => (b.onclick = () => janelaCliente(D.clientes.find((c) => c.id === b.dataset.edcli))));
  }
  function janelaCliente(c) {
    const novo = !c; c = c || { id: id(), nome: "", cidade: "", tipo: "Mercado ou empório", whats: "", obs: "" };
    const f = $("#formJanela");
    f.innerHTML = `<h2>${novo ? "Novo revendedor" : esc(c.nome)}</h2>
      <label class="campo">Nome do comércio<input name="nome" value="${esc(c.nome)}" required></label>
      <div class="linha"><label class="campo">Cidade<input name="cidade" value="${esc(c.cidade)}"></label><label class="campo">Tipo<select name="tipo">${["Mercado ou empório", "Restaurante ou lanchonete", "Distribuidor", "Feira ou loja de presente"].map((t) => `<option${t === c.tipo ? " selected" : ""}>${t}</option>`).join("")}</select></label></div>
      <label class="campo">WhatsApp<input name="whats" inputmode="tel" value="${esc(c.whats)}"></label>
      <label class="campo">Observação<textarea name="obs" rows="2">${esc(c.obs)}</textarea></label>
      <div class="botoes"><button class="btn" value="ok">Salvar</button><button class="btn sec" value="cancel" formnovalidate>Fechar</button>${novo ? "" : '<button type="button" class="btn perigo" id="apagaCli">Apagar</button>'}</div>`;
    f.oninput = null; f.onchange = null;
    f.onclick = (e) => { if (e.target.id === "apagaCli" && confirm("Apagar este revendedor? Os pedidos dele ficam.")) { D.clientes = D.clientes.filter((x) => x.id !== c.id); salvar(); $("#janela").close(); pintar(); } };
    abrirJanela(() => {
      Object.assign(c, { nome: f.nome.value.trim(), cidade: f.cidade.value.trim(), tipo: f.tipo.value, whats: f.whats.value.trim(), obs: f.obs.value.trim() });
      if (!c.nome) return; if (novo) D.clientes.push(c); salvar(); pintar(); avisar("Revendedor salvo.");
    });
  }

  // ---------------- Mostruário ----------------
  function pCatalogo() {
    $("#avisoSite").value = D.catalogo.aviso || "";
    $("#gradeCat").innerHTML = N.produtos.map((p) => {
      const a = D.catalogo.produtos[p.id] || {};
      const pp = Object.assign({}, p, a);
      return `<div class="pcat${a.oculto ? " oculto" : ""}" data-p="${p.id}"><div class="fig">${(a.foto || p.foto) ? `<img src="${esc(a.foto || p.foto)}" alt="">` : C.embalagem(p)}</div><b>${esc(p.nome)}</b>
        <label><input type="checkbox" data-k="oculto"${a.oculto ? " checked" : ""}> Esconder do site</label>
        <label><input type="checkbox" data-k="novidade"${a.novidade ? " checked" : ""}> Novidade</label>
        <label><input type="checkbox" data-k="esgotado"${a.esgotado ? " checked" : ""}> Em falta</label>
        <input data-k="foto" placeholder="Trocar foto: link (opcional)" value="${esc(a.foto || "")}">
        <input data-k="preco" placeholder="Preço sugerido ${esc(pp.tamanhos[0])}" value="${esc(a.precos ? a.precos[pp.tamanhos[0]] || "" : "")}"></div>`;
    }).join("");
    $$("#gradeCat input").forEach((i) => (i.onchange = () => {
      const pid = i.closest("[data-p]").dataset.p, a = (D.catalogo.produtos[pid] = D.catalogo.produtos[pid] || {});
      if (i.type === "checkbox") a[i.dataset.k] = i.checked;
      else if (i.dataset.k === "preco") { a.precos = a.precos || {}; a.precos[prod(pid).tamanhos[0]] = i.value.trim(); }
      else a[i.dataset.k] = i.value.trim();
      salvar(); if (i.dataset.k === "oculto" || i.dataset.k === "foto") pCatalogo();
    }));
  }
  $("#avisoSite").onchange = (e) => { D.catalogo.aviso = e.target.value.trim(); salvar(); };
  // Automação: marca "Em falta" no site o produto que zerou em todos os tamanhos
  $("#btnAutoFalta").onclick = () => {
    let n = 0;
    N.produtos.forEach((p) => {
      const zerado = p.tamanhos.every((t) => (D.estoque[chave(p.id, t)] || 0) <= 0);
      const a = (D.catalogo.produtos[p.id] = D.catalogo.produtos[p.id] || {});
      if (a.esgotado !== zerado) n++; a.esgotado = zerado;
    });
    salvar(); pCatalogo(); avisar(n + " produto(s) atualizados pelo estoque.");
  };
  $("#btnPublicar").onclick = () => {
    const pub = { em: new Date().toISOString(), whatsapp: D.config.whatsapp || "", aviso: D.catalogo.aviso || "", produtos: D.catalogo.produtos };
    localStorage.setItem("nativa_catalogo", JSON.stringify(pub));
    const arq = "// Catálogo publicado pelo painel em " + new Date().toLocaleString("pt-BR") + "\nwindow.NATIVA_PUBLICADO = " + JSON.stringify(pub, null, 1) + ";\n";
    baixar("publicado.js", arq, "text/javascript");
    avisar("Publicado neste navegador. Para o site no ar, suba o publicado.js baixado.");
  };

  // ---------------- Ajustes ----------------
  function pAjustes() { $("#cfgWhats").value = D.config.whatsapp || ""; }
  $("#salvarCfg").onclick = () => { D.config.whatsapp = $("#cfgWhats").value.trim(); salvar(); avisar("WhatsApp salvo. Publique o mostruário para valer no site."); };
  function baixar(nome, txt, tipo) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([txt], { type: tipo })); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  $("#baixarCopia").onclick = () => baixar("nativa-copia-" + hoje() + ".json", JSON.stringify(D, null, 1), "application/json");
  $("#restaurar").onchange = (e) => {
    const r = new FileReader();
    r.onload = () => { try { const d = JSON.parse(r.result); if (!d.pedidos) throw 0; localStorage.setItem(CHAVE, JSON.stringify(d)); D = carregar(); pintar(); avisar("Cópia restaurada."); } catch (x) { avisar("Esse arquivo não é uma cópia do painel."); } };
    r.readAsText(e.target.files[0]);
  };
  $("#limparTudo").onclick = () => { if (confirm("Apagar pedidos, estoque, lotes e revendedores deste aparelho? Baixe a cópia antes.")) { localStorage.removeItem(CHAVE); D = carregar(); pintar(); } };

  // ---------------- exemplos ----------------
  $("#btnExemplos").onclick = () => {
    if (D.pedidos.some((p) => p.exemplo) && !confirm("Os exemplos já estão aqui. Carregar de novo?")) return;
    const cl = [["Empório Exemplo", "Coromandel", "Mercado ou empório"], ["Lanchonete Exemplo", "Patos de Minas", "Restaurante ou lanchonete"], ["Distribuidora Exemplo", "Patrocínio", "Distribuidor"], ["Mercearia Exemplo", "Monte Carmelo", "Mercado ou empório"]]
      .map(([nome, cidade, tipo]) => ({ id: id(), nome, cidade, tipo, whats: "", obs: "Cliente fictício para demonstração.", exemplo: true }));
    D.clientes.push(...cl);
    const preco = { "biquinho|180 g": 9.5, "cumari-verde|30 g": 5.2, "molho-habanero|900 ml": 11.9, "molho-biquinho|5 L": 48, "pequi-fatiado|180 g": 9.8, "creme-alho|900 ml": 12.5, "malagueta-vinagre|60 g": 5.6, "jurubeba|310 g": 10.4 };
    Object.assign(D.precos, preco);
    const ks = Object.keys(preco);
    const sits = ["pago", "pago", "pago", "pago", "entregue", "entregue", "pronto", "separando", "novo", "novo"];
    for (let i = 0; i < 16; i++) {
      const data = somaDias(hoje(), -Math.round(i * 11 + (i % 3) * 2)), sit = i < sits.length ? sits[sits.length - 1 - i] : "pago";
      const itens = [0, 1, 2].map((j) => { const k = ks[(i + j * 3) % ks.length].split("|"); return { prod: k[0], tam: k[1], q: 6 * (1 + ((i + j) % 4)), preco: preco[k.join("|")] }; });
      D.pedidos.push({ id: id(), cli: cl[i % cl.length].id, data, situacao: sit, prazo: 28, itens, baixado: ["entregue", "pago"].includes(sit), vence: ["entregue", "pago"].includes(sit) ? somaDias(data, i === 5 ? 3 : 28) : "", exemplo: true });
    }
    // o último pedido da Mercearia fica antigo, para mostrar o aviso de reposição
    D.pedidos.filter((p) => p.cli === cl[3].id).forEach((p, j) => (p.data = somaDias(hoje(), -40 - j * 15)));
    N.produtos.forEach((p, i) => p.tamanhos.forEach((t, j) => { const k = chave(p.id, t); if (D.estoque[k] == null) D.estoque[k] = (i * 7 + j * 13) % 9 === 0 ? 4 : 20 + ((i * 17 + j * 5) % 90); }));
    D.lotes.push({ id: id(), prod: "biquinho", tam: "180 g", qtd: 240, lote: "EX-001", fab: somaDias(hoje(), -340), val: somaDias(hoje(), 25), exemplo: true },
      { id: id(), prod: "molho-habanero", tam: "900 ml", qtd: 120, lote: "EX-002", fab: somaDias(hoje(), -20), val: somaDias(hoje(), 345), exemplo: true });
    salvar(); pintar(); avisar("Exemplos carregados (marcados EXEMPLO).");
  };

  // ---------------- janela ----------------
  function abrirJanela(aoSalvar) {
    const j = $("#janela");
    j.onclose = () => { if (j.returnValue === "ok") aoSalvar(); j.returnValue = ""; };
    j.showModal();
  }
  $$("[data-novo]").forEach((b) => (b.onclick = () => ({ pedido: () => janelaPedido(), lote: () => janelaLote(), cliente: () => janelaCliente() }[b.dataset.novo]())));

  irPara((location.hash || "#hoje").slice(1));
})();
