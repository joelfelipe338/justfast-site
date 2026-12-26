const D = JSON.parse(document.getElementById('dados').textContent), $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const guarda = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const evento = (n, p) => window.gtag?.('event', n, p), ZAP = 'https://wa.me/5584986028006?text=';
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

/* velocidade real medida neste aparelho */
try { new PerformanceObserver((l) => { const f = l.getEntriesByName('first-contentful-paint')[0]; if (f && f.startTime < 6000) { const v = $('#veloz'); v.textContent = D.veloz.replace('{s}', (f.startTime / 1000).toLocaleString(D.cod === 'en' ? 'en' : D.cod, { minimumFractionDigits: 1, maximumFractionDigits: 1 })); v.hidden = false; } }).observe({ type: 'paint', buffered: true }); } catch {}

/* prévia do visitante */
const prefs = { nome: D.exemplo, ramo: D.ramos[0], cor: '#0a5cff', camadas: D.camadas, textos: Object.fromEntries(D.ramos.map((r) => [r.id, r.t])) };
const COR_RAMO = { barbearia: '#0a5cff', restaurante: '#e0452f', loja: '#d6317f', clinica: '#0e8a5f', academia: '#ffc043' }; let corEscolhida = false;
let cena = null, rab = false; const pZap = $('#pZap'), pRab = $('#pRab');
const ligaZap = () => { pZap.href = ZAP + encodeURIComponent(D.previaMsg.replace('{nome}', prefs.nome).replace('{ramo}', prefs.ramo.nome)); };
const muda = (refaz) => { ligaZap(); if (rab && refaz) { rab = false; pRab.textContent = D.rabisco; } cena?.atualiza(refaz); };
$('#pNome').addEventListener('input', (e) => { prefs.nome = e.target.value.trim() || D.exemplo; muda(false); });
$('#pNome').addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.blur(); });
$$('[name=ramo]').forEach((r) => r.addEventListener('change', () => { prefs.ramo = D.ramos[+r.value]; if (!corEscolhida) { prefs.cor = COR_RAMO[prefs.ramo.id]; $(`[name=cor][value="${prefs.cor}"]`).checked = true; } muda(true); evento('previa_ramo', { ramo: prefs.ramo.id }); }));
$$('[name=cor]').forEach((r) => r.addEventListener('change', () => { corEscolhida = true; prefs.cor = r.value; muda(false); }));
pRab.onclick = () => { rab = !rab; pRab.textContent = rab ? D.pronto : D.rabisco; cena?.rabisco(rab); }; ligaZap();

/* orçamento */
const din = (v) => (D.cod === 'pt' ? 'R$ ' + v.toLocaleString('pt-BR') : '$' + v.toLocaleString('en-US')), caixas = $$('.itens input');
const soma = () => { const s = D.precos.filter((p) => caixas.find((c) => c.value === p.id).checked); return [s, s.reduce((a, p) => a + p.v, 0)]; };
let mostrado = 0, anima = 0; const totalEl = $('#total');
function conta() {
  const [s, v] = soma(); let n = 0; $$('.placa').forEach((p) => { const on = s.some((x) => x.id === p.dataset.id); p.classList.toggle('acesa', on); p.style.setProperty('--n', on ? n++ : 0); });
  $('#pilha').style.setProperty('--q', n);
  $('#parcela').textContent = v ? D.quatro.replace('{v}', din(Math.ceil(v / 4))) : D.nada;
  const de = mostrado, t0 = performance.now(); cancelAnimationFrame(anima);
  const vai = (t) => { const k = calmo ? 1 : Math.min(1, (t - t0) / 350); mostrado = Math.round(de + (v - de) * (1 - (1 - k) ** 3)); totalEl.textContent = din(mostrado); if (k < 1) anima = requestAnimationFrame(vai); }; vai(t0);
}
caixas.forEach((c) => c.addEventListener('change', conta)); conta();
const form = $('#contatoForm');
$('#pedeOrc').addEventListener('click', () => { const [s, v] = soma(); if (!s.length) return; form.mensagem.value = D.orcMsg.replace('{itens}', s.map((p) => p.n).join(', ')).replace('{total}', din(v)); form.servico.value = s.at(-1).valor; evento('orcamento', { value: v, itens: s.map((p) => p.id).join(',') }); });

/* contato: EmailJS só carrega quando a pessoa começa a escrever */
let mail; const carregaMail = () => (mail ??= new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js'; s.onload = () => { window.emailjs.init('LpU135T2S3NnRozvU'); ok(window.emailjs); }; s.onerror = () => { mail = null; erro(); }; document.head.append(s); }));
form.addEventListener('focusin', () => carregaMail().catch(() => {}), { once: true });
form.addEventListener('submit', async (e) => {
  e.preventDefault(); const b = $('button', form), st = $('#formStatus'), nome = form.elements.nome.value, email = form.elements.email.value, servico = form.servico.value, msg = form.mensagem.value;
  b.disabled = true; b.textContent = D.enviando; st.textContent = '';
  try { const m = await carregaMail(); await m.send('service_55mo2iq', 'template_x4d5rmt', { from_name: nome, from_email: email, service: servico, service_type: servico, message: msg }); form.reset(); st.textContent = D.ok; evento('generate_lead', { servico }); }
  catch { window.open(ZAP + encodeURIComponent(`${nome}\n${email}\n${servico}\n\n${msg}`), '_blank'); st.textContent = D.falha; }
  b.disabled = false; b.textContent = D.enviar;
});

/* cena 3D: entra depois do texto; sem WebGL a página continua completa, com as fotos */
const passos = $$('[data-passo]');
const tema = () => { const y = scrollY, d = $('.dentro').offsetTop - innerHeight * 0.45, fora = $('.palco').offsetHeight - 70; topo.classList.toggle('dia', y > d); topo.classList.toggle('solido', y > fora || (!cena && y > 40)); };
addEventListener('scroll', tema, { passive: true });
(async () => {
  const cv = $('#cena'); let ok = false, fraca = false;
  try { // sem aceleração de vídeo o 3D ainda roda, em modo leve
    const t = document.createElement('canvas').getContext('webgl2'); ok = !!t;
    if (t) { const x = t.getExtension('WEBGL_debug_renderer_info'), nome = t.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : t.RENDERER); fraca = /swiftshader|llvmpipe|basic render|software/i.test(nome) && !window.__teste; t.getExtension('WEBGL_lose_context')?.loseContext(); }
  } catch {}
  const volta = (motivo) => { console.warn('3D indisponível:', motivo); evento('sem_3d', { motivo: String(motivo).slice(0, 90) }); cena = null; document.documentElement.classList.remove('com3d'); document.documentElement.classList.add('sem3d'); tema(); };
  // rede instável: tenta de novo antes de desistir
  const baixa = async () => { let erro; for (let i = 0; i < 4; i++) { try { return await import(new URL('./cena.js?v=' + __VERSAO_CENA__ + (i ? '-' + i : ''), import.meta.url).href); } catch (e) { erro = e; await new Promise((r) => setTimeout(r, 700 * 2 ** i)); } } throw erro; };
  const prazo = (p, ms) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  if (!ok) { volta('sem WebGL2'); return; }
  document.documentElement.classList.add('com3d'); // já reserva as alturas
  if (location.hash.length > 1) requestAnimationFrame(() => document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView());
  try {
    const [{ iniciaCena }] = await Promise.all([baixa(), ...['italic 800 40px "Anybody Variable"', '700 40px "Hanken Grotesk Variable"', '700 40px Caveat'].map((f) => prazo(document.fonts.load(f).catch(() => {}), 2500))]);
    let foco = -2; cena = iniciaCena(cv, { base: D.base, calmo, fraca, prefs, aoFalhar: volta, aoMudar: (S, f) => { if (f !== foco) { foco = f; passos.forEach((p, i) => p.setAttribute('aria-current', i === f ? 'step' : 'false')); } } });
    cv.classList.add('viva'); passos.forEach((p, i) => (p.onclick = () => cena.irPara(i))); if (window.__teste) window.__cena = cena;
  } catch (err) { volta(err); }
  tema();
})();
