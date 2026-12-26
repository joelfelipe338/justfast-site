// Telas desenhadas em canvas: o app e o site do visitante, o rabisco e as camadas internas.
const IC = {
  barbearia: ['M9 6a3 3 0 1 1-6 0a3 3 0 1 1 6 0M8.12 8.12 12 12M20 4 8.12 15.88M9 18a3 3 0 1 1-6 0a3 3 0 1 1 6 0M14.8 14.8 20 20'],
  restaurante: ['M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7'],
  loja: ['M16 10a4 4 0 0 1-8 0M3.103 6.034h17.794M3.4 5.467a2 2 0 0 0-.4 1.2V20a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6.667a2 2 0 0 0-.4-1.2l-2-2.667A2 2 0 0 0 17 2H7a2 2 0 0 0-1.6.8z'],
  clinica: ['M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5M3.22 13H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27'],
  academia: ['M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829zM5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829zM9.6 14.4l4.8-4.8'],
  casa: ['M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z'],
  agenda: ['M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM3 9h18'],
  perfil: ['M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
};
const T = '"Hanken Grotesk Variable",sans-serif', D = '"Anybody Variable",sans-serif', R = 'Caveat,cursive';
export const textoSobre = (hex) => { const n = parseInt(hex.slice(1), 16), l = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] > 0.3 ? '#07104a' : '#ffffff'; };
const cx = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
function icone(g, n, x, y, t, cor, esp = 2) { g.save(); g.translate(x, y); g.scale(t / 24, t / 24); g.strokeStyle = cor; g.lineWidth = esp; g.lineCap = g.lineJoin = 'round'; for (const p of IC[n]) g.stroke(new Path2D(p)); g.restore(); }
function cabe(g, txt, x, y, larg, tam, fonte, est = '800') { let s = tam; do { g.font = `${est} ${s}px ${fonte}`; s -= 2; } while (g.measureText(txt).width > larg && s > 14); g.fillText(txt, x, y); }
function linhas(g, txt, x, y, larg, alt, max = 3) { const p = txt.split(' '); let l = '', n = 0; for (const w of p) { if (g.measureText(l + w).width > larg && l) { g.fillText(l.trim(), x, y + n++ * alt); l = ''; if (n >= max) return n; } l += w + ' '; } g.fillText(l.trim(), x, y + n * alt); return n + 1; }

// "Caneta": o mesmo layout sai limpo ou como rabisco à mão.
const TINTA = '#07104a', CLARO = '#ffffff';
function caneta(g, rab) {
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5);
  const lin = (a, b, c, d) => { g.beginPath(); g.moveTo(a + r() * 5, b + r() * 5); g.bezierCurveTo(a + (c - a) * 0.3 + r() * 8, b + (d - b) * 0.3 + r() * 8, a + (c - a) * 0.7 + r() * 8, b + (d - b) * 0.7 + r() * 8, c + r() * 4, d + r() * 4); g.stroke(); };
  const lapis = () => { g.strokeStyle = '#16245f'; g.lineWidth = 4; g.lineCap = 'round'; };
  const P = {
    rab, g,
    fundo(c, W, H) { g.fillStyle = rab ? '#fbfcff' : c; g.fillRect(0, 0, W, H); if (rab) { g.fillStyle = '#cbdcf5'; for (let y = 30; y < H; y += 36) for (let x = 30; x < W; x += 36) g.fillRect(x, y, 3, 3); } },
    bloco(x, y, w, h, raio, c, borda) { if (rab) { lapis(); lin(x, y, x + w, y); lin(x + w, y, x + w, y + h); lin(x + w, y + h, x, y + h); lin(x, y + h, x, y); return; } cx(g, x, y, w, h, raio); if (c) { g.fillStyle = c; g.fill(); } if (borda) { g.strokeStyle = borda; g.lineWidth = 3; g.stroke(); } },
    bola(x, y, raio, c, borda) { g.beginPath(); if (rab) { lapis(); g.ellipse(x, y, raio * (1 + r() * 0.08), raio * (1 + r() * 0.08), r(), 0.1, 6.5); g.stroke(); return; } g.arc(x, y, raio, 0, 6.2832); if (c) { g.fillStyle = c; g.fill(); } if (borda) { g.strokeStyle = borda; g.lineWidth = 4; g.stroke(); } },
    traco(d, x, y, e, c, borda) { g.save(); g.translate(x, y); g.scale(e, e); const p = new Path2D(d); if (rab) { lapis(); g.lineWidth = 4 / e; g.stroke(p); } else { if (c) { g.fillStyle = c; g.fill(p); } if (borda) { g.strokeStyle = borda; g.lineWidth = 3 / e; g.stroke(p); } } g.restore(); },
    txt(t, x, y, tam, c, o = {}) { const { larg = 999, est = 700, d = false, al = 'left' } = o; g.textAlign = al; g.fillStyle = rab ? '#16245f' : c; cabe(g, t, x, y, larg, rab ? tam * 1.3 : tam, rab ? R : d ? D : T, rab ? '700' : d ? 'italic 800' : est); g.textAlign = 'left'; },
    par(t, x, y, tam, c, larg, max = 3) { g.fillStyle = rab ? '#16245f' : c; g.font = rab ? `700 ${tam * 1.25}px ${R}` : `700 ${tam}px ${T}`; return linhas(g, t, x, y, larg, tam * 1.13, max); },
    ico(n, x, y, t, c, e = 2) { icone(g, n, x, y, t, rab ? '#16245f' : c, rab ? 1.4 : e); },
    anel(x, y, raio, k, c, fundo, larg) { g.lineCap = 'round'; g.lineWidth = rab ? 4 : larg; g.strokeStyle = rab ? '#16245f' : fundo; g.beginPath(); g.arc(x, y, raio, 0, 6.2832); g.stroke(); g.strokeStyle = rab ? '#16245f' : c; g.lineWidth = rab ? 12 : larg; g.beginPath(); g.arc(x, y, raio, -1.57, -1.57 + 6.2832 * k); g.stroke(); },
  }; return P;
}
// Ilustrações simples, em caixa de 100 x 100
const PRODUTO = ['M30 12 L42 20 Q50 26 58 20 L70 12 L94 30 L82 46 L74 40 L74 90 L26 90 L26 40 L18 46 L6 30 Z', 'M20 42 L80 42 L90 90 L10 90 Z M34 42 C34 10 66 10 66 42', 'M10 66 C30 60 40 40 62 40 C80 40 92 56 92 66 C92 76 10 78 10 66 Z M34 58 C40 34 58 26 72 42'];
function prato(P, x, y, r, n) { P.bola(x, y, r, '#ffffff', '#e3dccf'); P.bola(x, y, r * 0.72, null, '#efe8dc');
  if (n === 0) { P.traco('M8 50 C26 18 62 20 78 46 L96 28 L94 74 L78 56 C62 82 26 82 8 50 Z', x - r * 0.6, y - r * 0.58, r * 0.012, '#f08a4b'); P.bola(x - r * 0.32, y - r * 0.04, r * 0.05, '#3a1d10'); P.bola(x + r * 0.2, y + r * 0.45, r * 0.14, '#ffd84a'); }
  if (n === 1) { for (const [a, b] of [[-0.3, -0.12], [0.05, -0.24], [0.02, 0.14]]) P.bloco(x + a * r - r * 0.2, y + b * r - r * 0.1, r * 0.52, r * 0.26, r * 0.1, '#8a3b22'); P.bola(x + r * 0.36, y + r * 0.26, r * 0.17, '#f5e08a'); P.bola(x - r * 0.34, y + r * 0.34, r * 0.12, '#4f9d4a'); }
  if (n === 2) { P.traco('M50 6 L92 90 L8 90 Z', x - r * 0.5, y - r * 0.55, r * 0.01, '#f3c152'); P.bola(x, y - r * 0.38, r * 0.12, '#c9302c'); } }
function pessoa(P, x, y, r, pele, cabelo, roupa) { const g = P.g; P.bola(x, y, r, '#dfe9f8'); g.save(); if (!P.rab) { g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); } P.bola(x, y + r * 1.05, r * 0.72, roupa); P.bola(x, y - r * 0.2, r * 0.44, cabelo); P.bola(x, y - r * 0.05, r * 0.36, pele); g.restore(); }
const GENTE = [['#c98a5e', '#2a1810', '#ffffff'], ['#f0c39c', '#7a4a22', '#9ad4ff'], ['#8a5636', '#160d09', '#ffd9a0']];

export function desenhaApp(g, p, rabisco) {
  const { width: W, height: H } = g.canvas, id = p.ramo.id, t = p.textos[id], cor = p.cor, so = textoSobre(cor), P = caneta(g, rabisco);
  g.save(); g.clearRect(0, 0, W, H); g.fontStretch = 'expanded';
  const escuro = id === 'academia' || id === 'barbearia', papel = { barbearia: '#17171d', restaurante: '#fff6ea', loja: '#ffffff', clinica: '#eef7f5', academia: '#0f1116' }[id], tx = escuro ? CLARO : TINTA, sub = escuro ? '#b9bdcb' : '#56618a', cart = escuro ? '#262731' : CLARO;
  P.fundo(papel, W, H); const hora = (c) => P.txt('9:41', 40, 50, 24, c);
  const barra = (ics) => { P.bloco(-10, H - 128, W + 20, 140, 0, escuro ? '#1d1e27' : CLARO); ics.forEach((n, i) => { const x = 50 + i * 126; if (!i) P.bloco(x - 14, H - 110, 72, 56, 28, cor); P.ico(n, x + 2, H - 102, 40, i ? sub : so); }); };

  if (id === 'barbearia') { // agenda de horários
    hora(CLARO); P.txt(p.nome, 40, 122, 46, CLARO, { d: true, larg: W - 80 }); P.txt(t.ola, 40, 162, 24, sub, { est: 500 });
    P.bloco(28, 192, W - 56, 236, 28, cor); if (!rabisco) { g.globalAlpha = 0.25; } P.ico(id, 330, 212, 190, so, 1.4); g.globalAlpha = 1; P.par(t.chamada, 56, 264, 42, so, 280, 3);
    [12, 13, 14, 15, 16].forEach((d, i) => { const x = 28 + i * 99; P.bloco(x, 456, 88, 88, 20, i === 1 ? cor : cart); P.txt(String(d), x + 44, 514, 36, i === 1 ? so : CLARO, { al: 'center' }); });
    ['9:00', '9:40', '10:20', '11:00', '14:00', '14:40'].forEach((h, i) => { const x = 28 + (i % 3) * 165, y = 566 + (i >> 1 > 0 && i > 2 ? 78 : 0); P.bloco(x, y, 154, 66, 33, i === 4 ? cor : null, i === 4 ? null : '#565867'); P.txt(h, x + 77, y + 43, 27, i === 4 ? so : CLARO, { al: 'center' }); });
    t.itens.forEach(([n, d, v], i) => { const y = 736 + i * 92; P.bloco(28, y, W - 56, 80, 18, cart); P.txt(n, 52, y + 50, 27, CLARO, { larg: 210 }); P.txt(d, 280, y + 50, 22, sub, { est: 500 }); P.txt(v, W - 50, y + 50, 27, CLARO, { al: 'right' }); });
    barra([id, 'agenda', 'perfil', 'casa']);
  } else if (id === 'restaurante') { // cardápio com fotos e sacola
    P.bloco(0, 0, W, 214, 0, cor); hora(so); P.txt(p.nome, 40, 126, 48, so, { d: true, larg: W - 80 }); P.txt(t.ola, 40, 172, 25, so, { est: 500 });
    P.par(t.chamada, 40, 288, 42, tx, 230, 3); prato(P, 402, 336, 118, 0);
    t.menu.forEach((m, i) => { const x = 28 + i * 164; P.bloco(x, 468, 152, 56, 28, i ? null : TINTA, i ? '#d8c9b2' : null); P.txt(m, x + 76, 504, 22, i ? tx : CLARO, { al: 'center', larg: 134 }); });
    t.itens.slice(0, 2).forEach(([n, d, v], i) => { const x = 28 + i * 248; P.bloco(x, 552, 236, 318, 28, CLARO); prato(P, x + 118, 652, 80, i); P.txt(n, x + 20, 784, 26, tx, { larg: 196 }); P.txt(d, x + 20, 814, 21, sub, { est: 500, larg: 196 }); P.txt(v, x + 20, 850, 26, tx); P.bola(x + 200, 838, 21, cor); P.txt('+', x + 200, 849, 32, so, { al: 'center' }); });
    { const [n, d, v] = t.itens[2]; P.bloco(28, 890, W - 56, 128, 28, CLARO); prato(P, 96, 954, 48, 2); P.txt(n, 166, 946, 27, tx); P.txt(d, 166, 980, 22, sub, { est: 500 }); P.txt(v, W - 52, 962, 27, tx, { al: 'right' }); }
    P.bloco(28, H - 142, W - 56, 90, 45, cor); P.ico('loja', 60, H - 118, 42, so); P.txt(t.botao, W / 2 + 20, H - 86, 31, so, { al: 'center' });
  } else if (id === 'loja') { // vitrine em grade
    hora(tx); P.txt(p.nome, W / 2, 126, 44, tx, { d: true, larg: W - 180, al: 'center' }); P.ico('loja', W - 78, 90, 40, tx);
    P.bloco(0, 164, W, 268, 0, cor); P.par(t.chamada, 40, 246, 46, so, 270, 3); P.traco(PRODUTO[0], 312, 184, 2.1, so);
    P.txt(t.lista, 28, 490, 31, tx);
    const chao = ['#f6e7dc', '#e3ecfb', '#e8f1df', '#fbe3ec'], tom = ['#c4643c', '#c99a4b', '#4a7c4e', cor];
    [0, 1, 2, 1].forEach((k, i) => { const [n, , v] = t.itens[k], x = 28 + (i % 2) * 248, y = 516 + (i >> 1) * 268; P.bloco(x, y, 236, 184, 16, chao[i]); P.traco(PRODUTO[i === 3 ? 0 : k], x + 50, y + 22, 1.36, tom[i], k === 1 && i < 3 ? '#7a5a22' : k === 2 ? '#2f5433' : null); P.txt(i === 3 ? t.itens[0][0] : n, x + 4, y + 216, 22, tx, { est: 500, larg: 150 }); P.txt(i === 3 ? t.itens[0][2] : v, x + 234, y + 216, 23, tx, { al: 'right' }); });
    barra(['casa', 'loja', 'agenda', 'perfil']);
  } else if (id === 'clinica') { // consulta e médicos
    hora(tx); P.bola(66, 120, 32, cor); P.ico(id, 48, 102, 36, so); P.txt(p.nome, 114, 136, 38, tx, { d: true, larg: W - 150 });
    P.par(t.chamada, 40, 236, 47, tx, 460, 2);
    P.bloco(28, 326, W - 56, 280, 32, cor); P.txt(t.itens[1][0], 58, 384, 31, so); P.txt(t.itens[1][1], 58, 422, 24, so, { est: 500 }); pessoa(P, 426, 408, 56, ...GENTE[1]);
    g.lineWidth = 6; g.strokeStyle = rabisco ? '#16245f' : so; g.lineJoin = 'round'; g.beginPath(); g.moveTo(56, 494); for (const [x, y] of [[170, 494], [190, 470], [208, 516], [232, 440], [256, 528], [274, 494], [W - 58, 494]]) g.lineTo(x, y); g.stroke();
    P.bloco(56, 534, 250, 54, 27, so); P.txt(t.botao, 181, 570, 23, so === CLARO ? cor : CLARO, { al: 'center', larg: 220 });
    P.txt(t.lista, 40, 664, 31, tx); t.itens.forEach(([n, d, v], i) => { const y = 690 + i * 120; P.bloco(28, y, W - 56, 106, 24, CLARO); pessoa(P, 88, y + 53, 38, ...GENTE[i]); P.txt(n, 146, y + 48, 27, tx, { larg: 220 }); P.txt(d, 146, y + 80, 22, sub, { est: 500 }); P.txt(v, W - 50, y + 62, 24, tx, { al: 'right' }); });
    barra(['casa', 'agenda', id, 'perfil']);
  } else { // academia: treino do dia
    hora(CLARO); P.txt(p.nome, 40, 122, 46, CLARO, { d: true, larg: W - 80 }); P.txt(t.ola, 40, 164, 25, sub, { est: 500 });
    P.anel(W / 2, 352, 138, 0.72, cor, '#2b2d38', 30); P.txt('72%', W / 2, 372, 74, CLARO, { d: true, al: 'center' }); P.ico(id, W / 2 - 24, 398, 48, cor);
    [44, 78, 60, 100, 72, 34, 18].forEach((v, i) => P.bloco(40 + i * 67, 664 - v * 1.15, 50, v * 1.15, 12, i === 3 ? cor : '#363845'));
    P.bloco(28, 690, W - 56, 82, 41, cor); P.txt(t.botao, W / 2, 742, 31, so, { al: 'center' });
    t.itens.forEach(([n, d, v], i) => { const y = 796 + i * 84; P.bloco(28, y, W - 56, 72, 18, cart); P.txt(n, 52, y + 46, 27, CLARO, { larg: 200 }); P.txt(d, 288, y + 46, 23, cor === '#1c1c28' ? CLARO : cor, { al: 'center' }); P.txt(v, W - 50, y + 46, 22, sub, { al: 'right', est: 500 }); });
    barra(['casa', id, 'agenda', 'perfil']);
  }
  g.restore();
}

export function desenhaSite(g, p) {
  const { width: W, height: H } = g.canvas, id = p.ramo.id, t = p.textos[id], cor = p.cor, so = textoSobre(cor), P = caneta(g, false); g.save(); g.fontStretch = 'expanded';
  const escuro = id === 'academia' || id === 'barbearia', papel = { barbearia: '#17171d', restaurante: '#fff6ea', loja: '#ffffff', clinica: '#eef7f5', academia: '#0f1116' }[id], tx = escuro ? CLARO : TINTA, sub = escuro ? '#b9bdcb' : '#56618a';
  P.fundo(papel, W, H); P.bloco(0, 0, W, 44, 0, '#dfe9f8'); ['#ff6b5e', '#ffc04d', '#3ecf7a'].forEach((c, i) => P.bola(26 + i * 24, 22, 7, c)); P.bloco(110, 9, 420, 26, 13, CLARO);
  const dom = p.nome.normalize('NFD').replace(/[^a-zA-Z0-9]/g, '').toLowerCase().slice(0, 26); P.txt('www.' + (dom || 'suaempresa') + '.com.br', 128, 27, 15, '#4a5a8c', { est: 500 });
  P.txt(p.nome, 46, 104, 32, tx, { d: true, larg: 430 }); t.menu.forEach((m, i) => P.txt(m, 660 + i * 145, 100, 18, tx, { est: 600 }));
  const bot = (x, y, w, f, c) => { P.bloco(x, y, w, 58, 29, f); P.txt(t.botao, x + w / 2, y + 37, 22, c, { al: 'center', larg: w - 30 }); };
  if (id === 'barbearia') {
    P.par(t.chamada, 46, 240, 82, CLARO, 540, 3); bot(46, 440, 250, cor, so); P.traco('M0 0 L100 0 L70 100 L-30 100 Z', 720, 136, 4.1, cor); P.ico(id, 730, 190, 290, so, 1.3);
    t.itens.forEach(([n, d, v], i) => { const x = 46 + i * 350; P.bloco(x, 574, 328, 92, 14, '#262731'); P.txt(n, x + 22, 630, 25, CLARO); P.txt(v, x + 306, 630, 25, CLARO, { al: 'right' }); });
  } else if (id === 'restaurante') {
    P.bloco(560, 136, 560, 320, 0, cor); prato(P, 840, 300, 170, 0); P.par(t.chamada, 46, 236, 72, tx, 480, 3); bot(46, 392, 230, cor, so);
    t.itens.forEach(([n, d, v], i) => { const x = 46 + i * 350; P.bloco(x, 500, 328, 164, 20, CLARO); prato(P, x + 82, 582, 60, i); P.txt(n, x + 160, 560, 23, tx, { larg: 150 }); P.txt(d, x + 160, 590, 18, sub, { est: 500 }); P.txt(v, x + 160, 634, 26, tx); });
  } else if (id === 'loja') {
    P.bloco(46, 140, 500, 520, 0, cor); P.par(t.chamada, 80, 230, 64, so, 420, 3); P.traco(PRODUTO[0], 236, 380, 2.7, so);
    [['#f6e7dc', '#c4643c', 0], ['#e3ecfb', '#c99a4b', 1], ['#e8f1df', '#4a7c4e', 2], ['#fbe3ec', cor, 1]].forEach(([c, f, k], i) => { const x = 570 + (i % 2) * 262, y = 140 + (i >> 1) * 266, [n, , v] = t.itens[k]; P.bloco(x, y, 242, 204, 0, c); P.traco(PRODUTO[k], x + 48, y + 28, 1.45, f, k ? '#5a4a2a' : null); P.txt(n, x, y + 236, 19, tx, { est: 500, larg: 150 }); P.txt(v, x + 242, y + 236, 20, tx, { al: 'right' }); });
  } else if (id === 'clinica') {
    P.par(t.chamada, 46, 236, 66, tx, 560, 3); bot(46, 392, 260, cor, so); P.bloco(690, 146, 384, 330, 30, cor); pessoa(P, 882, 270, 90, ...GENTE[0]); P.txt(t.itens[0][0], 882, 408, 28, so, { al: 'center' }); P.txt(t.itens[0][1], 882, 442, 21, so, { al: 'center', est: 500 });
    t.itens.forEach(([n, d], i) => { const x = 46 + i * 350; P.bloco(x, 520, 328, 140, 24, CLARO); pessoa(P, x + 66, 590, 42, ...GENTE[i]); P.txt(n, x + 126, 584, 23, tx, { larg: 190 }); P.txt(d, x + 126, 616, 19, sub, { est: 500 }); });
  } else {
    P.bloco(0, 136, W, 330, 0, cor); P.par(t.chamada, 46, 230, 78, so, 640, 3); P.ico(id, 760, 150, 300, so, 1.8); bot(46, 390, 250, so === CLARO ? CLARO : TINTA, so === CLARO ? TINTA : CLARO);
    t.itens.forEach(([n, d, v], i) => { const x = 46 + i * 350; P.anel(x + 62, 574, 46, [0.8, 0.55, 0.35][i], cor === '#1c1c28' ? CLARO : cor, '#2b2d38', 14); P.txt(n, x + 132, 566, 25, CLARO, { larg: 200 }); P.txt(`${d}, ${v}`, x + 132, 600, 19, sub, { est: 500, larg: 200 }); });
  }
  g.restore();
}
export function desenhaCamada(g, n, p) {
  const { width: W, height: H } = g.canvas, c = p.camadas[n]; g.save(); g.clearRect(0, 0, W, H);
  g.fillStyle = ['#0c3bd0', '#0a2a9c', '#07186c'][n]; g.fillRect(0, 0, W, H); g.lineWidth = 3; g.fillStyle = '#ffffff'; g.fontStretch = 'expanded'; cabe(g, c.titulo, 40, 100, W - 80, 50, D, 'italic 800'); g.lineCap = 'round';
  const cel = (x, y, w, h, tx, cheio) => { cx(g, x, y, w, h, 18); g.fillStyle = cheio ? '#8df0ff' : 'rgba(255,255,255,.12)'; g.fill(); g.strokeStyle = '#7fd4ff'; g.stroke(); g.fillStyle = cheio ? '#07104a' : '#ffffff'; g.font = `600 27px ${T}`; g.fillText(tx, x + 24, y + h / 2 + 9); };
  if (n === 0) c.itens.forEach((tx, i) => { const y = 170 + i * 190, x = i % 2 ? 100 : 40; if (i) { const xa = (i - 1) % 2 ? 100 : 40; g.strokeStyle = '#8df0ff'; g.beginPath(); g.moveTo(xa + 200, y - 80); g.bezierCurveTo(xa + 200, y - 30, x + 200, y - 50, x + 200, y); g.stroke(); } cel(x, y, W - 140, 108, tx, i === 2); });
  if (n === 1) { const cols = [40, 232, 392]; g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(24, 160, W - 48, 62); g.fillStyle = '#8df0ff'; g.font = `700 24px ${T}`; c.cab.forEach((t, i) => g.fillText(t, cols[i], 200)); g.font = `500 25px ${T}`;
    c.linhas.forEach((l, i) => { const y = 222 + i * 92; if (i === 0) { g.fillStyle = '#8df0ff'; g.fillRect(24, y + 6, W - 48, 80); } g.fillStyle = i ? '#ffffff' : '#07104a'; l.forEach((t, k) => g.fillText(t, cols[k], y + 55)); g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(24, y + 90, W - 48, 2); }); }
  if (n === 2) c.itens.forEach(([q, tx], i) => { const eu = q === 'a', y = 170 + i * 196; g.fillStyle = eu ? '#8df0ff' : 'rgba(255,255,255,.15)'; g.beginPath(); g.roundRect(eu ? 110 : 30, y, W - 140, 166, eu ? [30, 30, 6, 30] : [30, 30, 30, 6]); g.fill(); g.fillStyle = eu ? '#07104a' : '#ffffff'; g.font = `600 29px ${T}`; linhas(g, tx, eu ? 140 : 60, y + 56, W - 205, 38, 3); });
  g.restore();
}
