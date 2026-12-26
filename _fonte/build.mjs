// node build.mjs  -> gera index.html, en/index.html, es/index.html e assets/
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto';
import { T, PRECOS, MENSAL, HORA, RAMOS } from './textos.mjs';
const aqui = import.meta.dirname, sai = process.env.SAIDA || path.join(aqui, '..'), le = (f) => fs.readFileSync(path.join(aqui, f), 'utf8');
const deps = JSON.parse(le('depoimentos.json')), faq = JSON.parse(le('faq.json')), empresa = JSON.parse(le('empresa.json'));
const SITE = 'https://justfast.com.br', ZAP = 'https://wa.me/5584986028006?text=';
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const din = (c, o) => (c === 'pt' ? 'R$ ' + o.brl.toLocaleString('pt-BR') : '$' + o.usd.toLocaleString('en-US'));
const CORES = [['#0a5cff', 'Azul'], ['#e0452f', 'Vermelho'], ['#0e8a5f', 'Verde'], ['#ffc043', 'Amarelo'], ['#d6317f', 'Rosa'], ['#1c1c28', 'Preto']];
fs.mkdirSync(path.join(sai, 'assets/fontes'), { recursive: true });
const nm = fs.existsSync(path.join(aqui, 'node_modules')) ? path.join(aqui, 'node_modules') : path.join(aqui, '../node_modules');
for (const [a, b] of [['@fontsource-variable/anybody/files/anybody-latin-standard-italic.woff2', 'anybody.woff2'], ['@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2', 'hanken.woff2'], ['@fontsource/caveat/files/caveat-latin-700-normal.woff2', 'caveat.woff2']]) fs.copyFileSync(path.join(nm, a), path.join(sai, 'assets/fontes', b));
// Nomes fixos (cena.js, site.js) com ?v=: uma página guardada no cache nunca pede um arquivo que já foi apagado.
const md5 = (f) => createHash('md5').update(fs.readFileSync(path.join(sai, 'assets', f))).digest('hex').slice(0, 8);
const op = { outdir: path.join(sai, 'assets'), bundle: true, format: 'esm', minify: true, target: 'es2020', legalComments: 'none' };
await build({ ...op, entryPoints: [path.join(aqui, 'cena.js')] });
await build({ ...op, entryPoints: [path.join(aqui, 'site.js')], define: { __VERSAO_CENA__: JSON.stringify(md5('cena.js')) } });
const css = (await build({ entryPoints: [path.join(aqui, 'estilo.css')], bundle: true, minify: true, write: false, external: ['*.woff2', 'IMG/*'] })).outputFiles[0].text;

const versao = md5('site.js');
for (const c of ['pt', 'en', 'es']) {
  const t = T[c], b = c === 'pt' ? '' : '../', r = RAMOS[c], pag = (h) => (h[0] === '#' ? h : b + h);
  const zap = (m, cls, tx) => `<a class="${cls}" href="${ZAP}${encodeURIComponent(m)}" target="_blank" rel="noopener">${tx}</a>`;
  const dados = { cod: c, base: b, ramos: r, camadas: t.camadas, exemplo: t.exemplo, previaMsg: t.previaMsg, rabisco: t.rabisco, pronto: t.pronto, veloz: t.veloz, orcMsg: t.orcMsg, quatro: t.quatro, nada: t.nada, enviar: t.enviar, enviando: t.enviando, ok: t.ok, falha: t.falha, precos: PRECOS.map((p) => ({ id: p.id, v: c === 'pt' ? p.brl : p.usd, n: p.n[c], valor: p.valor })) };
  const org = { ...empresa, url: SITE + t.url, description: t.desc, inLanguage: t.lang };
  const ldFaq = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: t.lang, mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.p[c], acceptedAnswer: { '@type': 'Answer', text: f.r[c] } })) };
  const ldServ = { '@context': 'https://schema.org', '@type': 'OfferCatalog', name: t.servT, itemListElement: PRECOS.map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: p.n[c], description: p.d[c] }, priceSpecification: { '@type': 'PriceSpecification', minPrice: c === 'pt' ? p.brl : p.usd, priceCurrency: c === 'pt' ? 'BRL' : 'USD' } })) };
  const alt = Object.values(T).map((x) => `<link rel="alternate" hreflang="${x.lang}" href="${SITE}${x.url}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${SITE}/">`;
  const langs = Object.values(T).map((x) => `<a href="${b}${x.cod === 'pt' ? (b ? '' : './') : x.cod + '/'}" hreflang="${x.lang}" lang="${x.lang}" aria-label="${x.idioma}" data-idioma="${x.cod}"${x.cod === c ? ' aria-current="page"' : ''}>${x.sigla}</a>`).join('');
  const img = (n, w, h, a) => `<img src="${b}assets/img/projeto${n}.webp" width="${w}" height="${h}" alt="${e(a)}" loading="lazy" decoding="async">`;
  const fig = [img('1.3', 1400, 637, t.projetos[0][2]), img('2.1', 353, 775, t.projetos[1][2]) + img('2.4', 360, 777, '') + img('2.3', 352, 778, ''), img('3.4', 1400, 642, t.projetos[2][2])];
  const html = `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(t.titulo)}</title>
<meta name="description" content="${e(t.desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="Just Fast Technologies">
<link rel="canonical" href="${SITE}${t.url}">
${alt}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Just Fast Technologies">
<meta property="og:title" content="${e(t.titulo)}">
<meta property="og:description" content="${e(t.desc)}">
<meta property="og:url" content="${SITE}${t.url}">
<meta property="og:image" content="${SITE}/imagens/capa-3d.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${{ pt: 'pt_BR', en: 'en_US', es: 'es_ES' }[c]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/imagens/capa-3d.jpg">
<meta name="theme-color" content="#07104a">
<link rel="icon" type="image/png" sizes="32x32" href="${b}imagens/favicon_32.png">
<link rel="apple-touch-icon" href="${b}imagens/favicon_192.png">
<link rel="manifest" href="${b}manifest.json">
<link rel="preload" href="${b}assets/fontes/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${b}assets/fontes/hanken.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.className='js'</script>
<style>${css.replaceAll('FONTES/', b + 'assets/fontes/').replaceAll('IMG/', b + 'assets/img/')}</style>
${[org, ldFaq, ldServ].map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
<script async src="https://www.googletagmanager.com/gtag/js?id=G-S4EN95ZJG4"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-S4EN95ZJG4');</script>
</head>
<body>
<a class="pular" href="#portfolio">${t.pular}</a>
<canvas id="cena" aria-hidden="true"></canvas>
<header class="topo" id="topo">
  <a class="marca" href="#inicio" aria-label="Just Fast Technologies"><img class="noite" src="${b}assets/img/marca.webp" width="440" height="141" alt="Just Fast Technologies"><img class="dia" src="${b}assets/img/marca-escura.webp" width="440" height="141" alt=""></a>
  <button class="abre-menu" type="button" aria-expanded="false" aria-controls="menu">${t.menu}</button>
  <nav id="menu">${t.nav.map(([h, x]) => `<a href="${pag(h)}">${x}</a>`).join('')}<span class="idiomas">${langs}</span></nav>
  ${zap(t.zapMsg, 'botao sol pequeno', t.zap.replace(/^(.*) WhatsApp$/, '<span class="longo">$1 </span>WhatsApp'))}
</header>
<div class="sugere" id="sugere" hidden><span>${t.sugere[0]}</span> <a href="${c === 'pt' ? 'en/' : '../'}" data-idioma="${c === 'pt' ? 'en' : 'pt'}">${t.sugere[1]}</a><button type="button" aria-label="OK">×</button></div>
<main>
<div class="palco">
  <section class="etapa abertura" id="inicio" data-etapa>
    <div class="fixo"><div class="texto">
      <h1>${t.h1}</h1>
      <p class="sub">${t.sub}</p>
      <p class="acoes">${zap(t.zapMsg, 'botao sol', t.zap)}<a class="botao vazado leva-previa" href="#previa">${t.ctaPrevia}</a></p>
      <p class="veloz" id="veloz" hidden></p>
    </div></div>
  </section>
  <div id="portfolio">${t.projetos.map(([h, p], i) => `
  <section class="etapa projeto" id="projeto-${i + 1}" data-etapa>
    <div class="fixo"><div class="texto">
      <h2>${h}</h2><p>${p}</p>
      <p class="acoes"><a class="elo" href="${b}portfolio.html#projeto-${i + 1}">${t.verProjeto}</a>${i === 2 ? `<a class="elo" href="${b}portfolio.html">${t.todos}</a>` : ''}</p>
    </div><div class="figura">${fig[i]}</div></div>
  </section>`).join('')}
  </div>
  <section class="etapa dentro" data-etapa>
    <div class="fixo"><div class="texto">
      <h2>${t.dentroT}</h2>
      <ol class="passos">${t.dentro.map(([h, p], i) => `<li><button type="button" data-passo="${i}"><b>${h}</b><span>${p}</span></button></li>`).join('')}</ol>
    </div></div>
  </section>
  <section class="etapa previa" id="previa" data-etapa>
    <div class="fixo"><form class="texto" id="formPrevia" onsubmit="return false">
      <h2>${t.previaT}</h2><p class="some-celular">${t.previaP}</p>
      <label class="campo"><span>${t.nome}</span><input id="pNome" type="text" maxlength="28" autocomplete="organization" placeholder="${e(t.nomeEx)}"></label>
      <fieldset class="opcoes"><legend>${t.ramo}</legend>${r.map((x, i) => `<label><input type="radio" name="ramo" value="${i}"${i ? '' : ' checked'}><span>${x.nome}</span></label>`).join('')}</fieldset>
      <fieldset class="cores"><legend>${t.cor}</legend>${CORES.map(([h, n], i) => `<label><input type="radio" name="cor" value="${h}" aria-label="${n}"${i ? '' : ' checked'}><span style="background:${h}"></span></label>`).join('')}</fieldset>
      <p class="acoes"><a class="botao azul" id="pZap" href="${ZAP}" target="_blank" rel="noopener">${t.previaCta}</a><button class="botao linha so3d" id="pRab" type="button">${t.rabisco}</button></p>
      <p class="nota some-celular">${t.previaNota}</p>
    </form></div>
  </section>
</div>
<div class="corpo">
  <section class="orcamento" id="servicos"><span id="serviços"></span>
    <div class="cab"><h2>${t.servT}</h2><p>${t.servP}</p></div>
    <div class="grade">
      <ul class="itens">${PRECOS.map((p) => `<li><label><input type="checkbox" value="${p.id}"><span class="marcador"></span><span class="qual"><b>${p.n[c]}</b><span>${p.d[c]}</span></span><span class="preco"><small>${t.apartir}</small> ${din(c, p)}</span></label></li>`).join('')}
        <li class="avulso"><b>${t.avulso[0]}</b><span>${t.avulso[1].replace('{m}', din(c, MENSAL))}</span></li><li class="avulso"><b>${t.avulso[2]}</b><span>${t.avulso[3].replace('{h}', din(c, HORA))}</span></li></ul>
      <aside><div class="pilha" id="pilha" aria-hidden="true">${PRECOS.map((p) => `<div class="placa" data-id="${p.id}"><i>${p.n[c]}</i><i></i><i></i></div>`).join('')}</div>
        <div class="soma" aria-live="polite"><span>${t.total}</span><strong id="total">${c === 'pt' ? 'R$ 0' : '$0'}</strong><p id="parcela">${t.nada}</p></div>
        <a class="botao azul" id="pedeOrc" href="#contato">${t.enviarOrc}</a></aside>
    </div>
  </section>
  <section class="garantia" id="diferenciais"><h2>${t.confT}</h2><dl>${t.conf.map(([h, p]) => `<div><dt>${h}</dt><dd>${p}</dd></div>`).join('')}</dl></section>
  <section class="processo" id="processo"><h2>${t.procT}</h2><ol>${t.proc.map(([h, p]) => `<li><b>${h}</b><p>${p}</p></li>`).join('')}</ol></section>
  <section class="sobre" id="sobre"><h2>${t.sobreT}</h2><div><p>${t.sobre}</p><p class="paises">${t.paises}</p></div></section>
  <section class="falas" id="depoimentos"><h2>${t.depT}</h2><div class="fita" tabindex="0" role="group" aria-label="${t.depT}">${deps.map((d) => `<figure><blockquote>${e(d[c])}</blockquote><figcaption>${e(d.nome)}</figcaption></figure>`).join('')}</div></section>
  <section class="duvidas" id="faq"><h2>${t.faqT}</h2><div>${faq.map((f) => `<details name="faq"><summary>${e(f.p[c])}</summary><p>${e(f.r[c])}</p></details>`).join('')}</div></section>
  <section class="leitura"><h2>${t.blogT}</h2><ul>${t.blog.map(([h, x]) => `<li><a href="${b}${h}">${x}</a></li>`).join('')}<li><a href="${b}blog.html">${t.blogTodos}</a></li></ul></section>
  <section class="contato" id="contato"><h2>${t.contT}</h2>
    <form id="contatoForm">
      <p class="frase">${t.frase[0]}<input name="nome" required autocomplete="name" aria-label="${t.fNome}" placeholder="${t.fNome}">${t.frase[1]}<select name="servico" required aria-label="${t.fServ}"><option value="" disabled selected>${t.fServ}</option>${t.opcoes.map(([v, x]) => `<option value="${e(v)}">${x}</option>`).join('')}</select><i>.</i>${t.frase[2].slice(1)}<input name="email" type="email" required autocomplete="email" aria-label="${t.fEmail}" placeholder="${t.fEmail}"><i>.</i></p>
      <label class="recado"><span>${t.fMsg}</span><textarea name="mensagem" rows="3" required></textarea></label>
      <button class="botao sol" type="submit">${t.enviar}</button><p id="formStatus" role="status"></p>
    </form>
    <p class="direto">${t.ou} ${zap(t.zapMsg, '', '+55 84 98602-8006')} <a href="mailto:justfast.tech@gmail.com">justfast.tech@gmail.com</a></p>
  </section>
</div>
</main>
<footer><img src="${b}assets/img/marca.webp" width="440" height="141" alt="Just Fast Technologies" loading="lazy"><nav>${t.nav.map(([h, x]) => `<a href="${pag(h)}">${x}</a>`).join('')}<a href="${b}portfolio.html">${t.todos}</a></nav><p>© 2026 Just Fast Technologies. ${t.direitos}</p></footer>
<script type="application/json" id="dados">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
<script type="module" src="${b}assets/site.js?v=${versao}"></script>
</body>
</html>`;
  const f = path.join(sai, c === 'pt' ? 'index.html' : c + '/index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); console.log(f, (html.length / 1024).toFixed(0) + ' KB');
}
