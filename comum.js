// Partes usadas pelo site e pelo painel: o desenho das embalagens e o catálogo publicado.
(function () {
  "use strict";
  const N = window.NATIVA;

  // Mistura uma cor com branco (t>0) ou preto (t<0)
  function tom(hex, t) {
    const n = parseInt(hex.slice(1), 16);
    let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const alvo = t > 0 ? 255 : 0, k = Math.abs(t);
    r = Math.round(r + (alvo - r) * k); g = Math.round(g + (alvo - g) * k); b = Math.round(b + (alvo - b) * k);
    return "#" + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }

  // Semente fixa por produto: o mesmo produto sai sempre com o mesmo desenho
  function sorteio(txt) {
    let s = 0; for (const c of txt) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  }

  // Ilustração da embalagem (vetor). Não é foto do produto.
  function embalagem(p, tamanho) {
    const c = p.cor, esc = tom(c, -0.35), cla = tom(c, 0.35), rnd = sorteio(p.id);
    const uid = "e" + p.id.replace(/[^a-z0-9]/gi, "");
    const rot = `<g font-family="Fraunces, Georgia, serif" text-anchor="middle">
      <text x="100" y="146" font-size="15" font-weight="700" fill="#2a1a12">NATIVA</text>
      <text x="100" y="160" font-size="7.5" letter-spacing="1.5" fill="#7a5a44" font-family="Inter, Arial, sans-serif">${(p.nome.length > 26 ? p.nome.slice(0, 25) + "…" : p.nome).toUpperCase()}</text>
      <text x="100" y="172" font-size="7" fill="#7a5a44" font-family="Inter, Arial, sans-serif">${tamanho || p.tamanhos[0]}</text></g>`;
    let miolo = "";
    const tipo = p.tipo;
    if (tipo === "pote" || tipo === "balde") {
      // pimentinhas dentro do vidro
      let frutos = "";
      for (let i = 0; i < 34; i++) {
        const x = 58 + rnd() * 84, y = 78 + rnd() * 118, r = 5 + rnd() * 6;
        const cor = rnd() > 0.5 ? c : (rnd() > 0.5 ? esc : cla);
        frutos += p.cat === "pimentas"
          ? `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 1.35).toFixed(1)}" transform="rotate(${Math.round(rnd() * 180)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${cor}"/>`
          : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 1.1).toFixed(1)}" fill="${cor}"/>`;
      }
      miolo = `<defs><clipPath id="${uid}"><rect x="52" y="66" width="96" height="136" rx="18"/></clipPath>
        <linearGradient id="${uid}v" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs>
        <rect x="52" y="66" width="96" height="136" rx="18" fill="${tom(c, 0.75)}"/>
        <g clip-path="url(#${uid})">${frutos}</g>
        <rect x="52" y="66" width="96" height="136" rx="18" fill="url(#${uid}v)" stroke="#2a1a12" stroke-opacity=".15"/>
        <rect x="58" y="44" width="84" height="26" rx="5" fill="#2a1a12"/><rect x="58" y="44" width="84" height="7" rx="3" fill="#4a3426"/>
        <rect x="56" y="128" width="88" height="52" rx="4" fill="#f6efe2"/>${rot}`;
    } else if (tipo === "galao") {
      miolo = `<path d="M46 70 h108 a10 10 0 0 1 10 10 v116 a10 10 0 0 1 -10 10 h-108 a10 10 0 0 1 -10 -10 v-116 a10 10 0 0 1 10 -10z" fill="${c}"/>
        <rect x="120" y="44" width="28" height="28" rx="4" fill="#2a1a12"/><path d="M60 70 v-14 a8 8 0 0 1 8 -8 h30 a8 8 0 0 1 8 8 v14" fill="none" stroke="${esc}" stroke-width="8"/>
        <rect x="46" y="70" width="10" height="136" fill="#fff" opacity=".15"/>
        <rect x="52" y="128" width="96" height="52" rx="4" fill="#f6efe2"/>${rot}`;
    } else if (tipo === "frasco") {
      miolo = `<rect x="88" y="22" width="24" height="26" rx="4" fill="#2a1a12"/>
        <path d="M90 48 h20 v14 c0 8 30 14 30 30 v104 a10 10 0 0 1 -10 10 h-60 a10 10 0 0 1 -10 -10 v-104 c0 -16 30 -22 30 -30z" fill="${c}"/>
        <path d="M66 96 v100" stroke="#fff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>
        <rect x="58" y="128" width="84" height="52" rx="4" fill="#f6efe2"/>${rot}`;
    } else if (tipo === "bisnaga") {
      miolo = `<path d="M70 36 h60 l12 160 a10 10 0 0 1 -10 10 h-64 a10 10 0 0 1 -10 -10z" fill="${c}" stroke="#2a1a12" stroke-opacity=".12"/>
        <rect x="80" y="206" width="40" height="16" rx="4" fill="#2a1a12"/>
        <rect x="64" y="40" width="72" height="8" fill="${esc}" opacity=".5"/>
        <rect x="60" y="128" width="80" height="52" rx="4" fill="#f6efe2"/>${rot}`;
    } else {
      miolo = `<rect x="90" y="18" width="20" height="18" rx="3" fill="#2a1a12"/>
        <path d="M92 36 h16 v24 c0 10 26 16 26 34 v104 a10 10 0 0 1 -10 10 h-48 a10 10 0 0 1 -10 -10 v-104 c0 -18 26 -24 26 -34z" fill="${c}" opacity=".92"/>
        <path d="M74 104 v92" stroke="#fff" stroke-opacity=".4" stroke-width="6" stroke-linecap="round"/>
        <rect x="62" y="128" width="76" height="52" rx="4" fill="#f6efe2"/>${rot}`;
    }
    return `<svg viewBox="0 0 200 230" role="img" aria-label="Ilustração: ${p.nome}"><ellipse cx="100" cy="218" rx="64" ry="7" fill="#2a1a12" opacity=".12"/>${miolo}</svg>`;
  }

  // O catálogo que o painel publicou: arquivo publicado.js (site no ar) ou, na demonstração,
  // o que foi salvo neste mesmo navegador pelo painel.
  function catalogo() {
    let pub = window.NATIVA_PUBLICADO || null;
    try { const local = JSON.parse(localStorage.getItem("nativa_catalogo") || "null"); if (local && (!pub || (local.em || "") > (pub.em || ""))) pub = local; } catch (e) {}
    const ajustes = (pub && pub.produtos) || {};
    const lista = N.produtos.concat((pub && pub.novos) || []).map((p) => Object.assign({}, p, ajustes[p.id] || {}));
    return {
      produtos: lista.filter((p) => !p.oculto),
      todos: lista,
      whatsapp: (pub && pub.whatsapp) || N.empresa.whatsapp || "",
      aviso: (pub && pub.aviso) || ""
    };
  }

  window.NATIVA_COMUM = { embalagem, catalogo, tom };
})();
