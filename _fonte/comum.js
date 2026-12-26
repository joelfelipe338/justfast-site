export const D = JSON.parse(document.getElementById('dados')?.textContent || '{}'), $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
export const guarda = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
export const evento = (n, p) => window.gtag?.('event', n, p), ZAP = 'https://wa.me/5584986028006?text=';
export const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* idioma: blog e portfólio leem jf-lang */
const antes = guarda.get('jf-lang'), nav = (navigator.language || 'pt').slice(0, 2), quer = antes || (nav === 'pt' || nav === 'es' ? nav : 'en');
const sug = $('#sugere'), alvo = $('a', sug).dataset.idioma;
if (quer === alvo && quer !== D.cod && !guarda.get('jf-sug')) sug.hidden = false; else guarda.set('jf-lang', D.cod);
$('button', sug).onclick = () => { sug.hidden = true; guarda.set('jf-sug', '1'); guarda.set('jf-lang', D.cod); };
$$('[data-idioma]').forEach((a) => a.addEventListener('click', () => guarda.set('jf-lang', a.dataset.idioma)));

/* menu */
const abre = $('.abre-menu'), topo = $('#topo'), fecha = (v) => { topo.classList.toggle('aberto', v); abre.setAttribute('aria-expanded', v); };
abre.onclick = () => fecha(!topo.classList.contains('aberto'));
$$('#menu a').forEach((a) => a.addEventListener('click', () => fecha(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && topo.classList.contains('aberto')) { fecha(false); abre.focus(); } });
$$('a[href*="wa.me"]').forEach((a) => a.addEventListener('click', () => evento('whatsapp_click', { local: a.closest('section,header')?.id || a.closest('section')?.className || 'outro' })));


/* cabeçalho: escolhe a cor conforme o que está atrás dele */
const claras = $$('.corpo,.ficha'), ceus = $$('.dentro,.previa'); let temCena = false;
export const tema = () => {
  const em = (e, l) => { const r = e.getBoundingClientRect(); return r.top < l && r.bottom > 40; };
  const solido = claras.some((e) => em(e, 70)), dia = solido || (temCena && ceus.some((e) => em(e, innerHeight * 0.45)));
  topo.classList.toggle('dia', dia); topo.classList.toggle('solido', solido || (!temCena && scrollY > 40));
};
addEventListener('scroll', tema, { passive: true }); tema();

/* cena 3D: entra depois do texto; sem WebGL a página continua completa, com as fotos */
export async function abrePalco({ prefs, aoMudar, aoIniciar }) {
  const cv = $('#cena'), raiz = document.documentElement;
  let ok = false, fraca = false;
  try { // sem aceleração de vídeo o 3D ainda roda, em modo leve
    const t = document.createElement('canvas').getContext('webgl2'); ok = !!t;
    if (t) { const x = t.getExtension('WEBGL_debug_renderer_info'), nome = t.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : t.RENDERER); fraca = /swiftshader|llvmpipe|basic render|software/i.test(nome) && !window.__teste; t.getExtension('WEBGL_lose_context')?.loseContext(); }
  } catch {}
  const volta = (motivo) => { console.warn('3D indisponível:', motivo); evento('sem_3d', { motivo: String(motivo).slice(0, 90) }); temCena = false; raiz.classList.remove('com3d'); raiz.classList.add('sem3d'); aoIniciar?.(null); tema(); };
  // rede instável: tenta de novo antes de desistir
  const baixa = async () => { let erro; for (let i = 0; i < 4; i++) { try { return await import(new URL('./cena.js?v=' + __VERSAO_CENA__ + (i ? '-' + i : ''), import.meta.url).href); } catch (e) { erro = e; await new Promise((r) => setTimeout(r, 700 * 2 ** i)); } } throw erro; };
  const prazo = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  if (!ok) { volta('sem WebGL2'); return; }
  raiz.classList.add('com3d'); // já reserva as alturas
  if (location.hash.length > 1) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
  try {
    const [{ iniciaCena }] = await Promise.all([baixa(), ...['italic 800 40px "Anybody Variable"', '700 40px "Hanken Grotesk Variable"', '700 40px Caveat'].map((f) => prazo(document.fonts.load(f).catch(() => {}), 2500))]);
    const cena = iniciaCena(cv, { base: D.base, calmo, fraca, prefs, aoFalhar: volta, aoMudar }); temCena = true;
    cv.classList.add('viva'); if (window.__teste) window.__cena = cena; aoIniciar?.(cena);
  } catch (err) { volta(err); }
  tema();
}
