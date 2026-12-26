// Portfólio e blog
import { D, $, $$, calmo, abrePalco } from './comum.js';
if (D.tipo === 'portfolio') {
  const r = D.ramos[0];
  abrePalco({ prefs: { nome: 'Just Fast', ramo: r, cor: '#0a5cff', camadas: D.camadas, textos: { [r.id]: r.t } } });
  const dlg = $('#ampliada'), foto = $('img', dlg); let grupo = [], n = 0;
  const mostra = (i) => { n = (i + grupo.length) % grupo.length; foto.src = $('img', grupo[n]).src; foto.alt = $('img', grupo[n]).alt; };
  $$('.telas').forEach((t) => $$('button', t).forEach((b, i, todos) => (b.onclick = () => { grupo = todos; mostra(i); dlg.showModal(); })));
  dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.fecha')) dlg.close(); });
  dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') mostra(n + 1); if (e.key === 'ArrowLeft') mostra(n - 1); });
}
if (D.tipo === 'artigo') { // marca no índice a parte que está sendo lida
  const elos = $$('.indice a'), alvos = elos.map((a) => document.getElementById(a.hash.slice(1)));
  const marca = () => { let k = -1; alvos.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) k = i; }); elos.forEach((a, i) => (i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); };
  addEventListener('scroll', marca, { passive: true }); marca();
}
