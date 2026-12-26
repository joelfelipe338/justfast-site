// node build.mjs  -> gera index.html, en/index.html, es/index.html e assets/
import { build } from 'esbuild'; import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { load } from 'cheerio'; import { PG } from './textos-paginas.mjs';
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
await build({ ...op, entryPoints: [path.join(aqui, 'site.js'), path.join(aqui, 'pagina.js')], define: { __VERSAO_CENA__: JSON.stringify(md5('cena.js')) } });
const estilo = async (f) => (await build({ entryPoints: [path.join(aqui, f)], bundle: true, minify: true, write: false, external: ['*.woff2', 'IMG/*'] })).outputFiles[0].text;
const css = await estilo('estilo.css'), cssPag = css + (await estilo('paginas.css'));

const versao = { site: md5('site.js'), pagina: md5('pagina.js') }, mapa = [];
// ---------- moldura comum: cabeça, topo e rodapé ----------
const zapPara = (m, cls, tx) => `<a class="${cls}" href="${ZAP}${encodeURIComponent(m)}" target="_blank" rel="noopener">${tx}</a>`;
function escreve(c, pagina, { titulo, desc, ld, dados, principal, palco, artigo, capa = 'imagens/capa-3d.jpg', data = '2026-12-26', peso }) {
  const t = T[c], home = !pagina, fundo = pagina.split('/').length - 1, l = '../'.repeat(fundo), b = l + (c === 'pt' ? '' : '../'), zap = zapPara, inicio = (l || './');
  const url = (x) => `${SITE}/${x === 'pt' ? '' : x + '/'}${pagina}`, rel = (x) => (b + (x === 'pt' ? '' : x + '/') + pagina) || './';
  const pag = (h) => (h[0] === '#' ? (home ? h : h === '#portfolio' ? l + 'portfolio.html' : inicio + h) : l + h);
  const alt = ['pt', 'en', 'es'].map((x) => `<link rel="alternate" hreflang="${T[x].lang}" href="${url(x)}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${url('pt')}">`;
  const langs = Object.values(T).map((x) => `<a href="${rel(x.cod)}" hreflang="${x.lang}" lang="${x.lang}" aria-label="${x.idioma}" data-idioma="${x.cod}"${x.cod === c ? ' aria-current="page"' : ''}>${x.sigla}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titulo)}</title>
<meta name="description" content="${e(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="Just Fast Technologies">
<link rel="canonical" href="${url(c)}">
${alt}
<meta property="og:type" content="${artigo ? 'article' : 'website'}">
<meta property="og:site_name" content="Just Fast Technologies">
<meta property="og:title" content="${e(titulo)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${url(c)}">
<meta property="og:image" content="${SITE}/${capa}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${{ pt: 'pt_BR', en: 'en_US', es: 'es_ES' }[c]}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${SITE}/${capa}">
<meta name="theme-color" content="#07104a">
<link rel="icon" type="image/png" sizes="32x32" href="${b}imagens/favicon_32.png">
<link rel="apple-touch-icon" href="${b}imagens/favicon_192.png">
<link rel="manifest" href="${b}manifest.json">
<link rel="preload" href="${b}assets/fontes/anybody.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${b}assets/fontes/hanken.woff2" as="font" type="font/woff2" crossorigin>
<script>document.documentElement.className='js'</script>
<style>${(home ? css : cssPag).replaceAll('FONTES/', b + 'assets/fontes/').replaceAll('IMG/', b + 'assets/img/')}</style>
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n')}
<script async src="https://www.googletagmanager.com/gtag/js?id=G-S4EN95ZJG4"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','G-S4EN95ZJG4');</script>
</head>
<body>
<a class="pular" href="#conteudo">${t.pular}</a>
${palco ? '<canvas id="cena" aria-hidden="true"></canvas>' : ''}
<header class="topo" id="topo">
  <a class="marca" href="${home ? '#inicio' : inicio}" aria-label="Just Fast Technologies"><img class="noite" src="${b}assets/img/marca.webp" width="440" height="141" alt="Just Fast Technologies"><img class="dia" src="${b}assets/img/marca-escura.webp" width="440" height="141" alt=""></a>
  <button class="abre-menu" type="button" aria-expanded="false" aria-controls="menu">${t.menu}</button>
  <nav id="menu">${t.nav.map(([h, x]) => `<a href="${pag(h)}">${x}</a>`).join('')}<span class="idiomas">${langs}</span></nav>
  ${zap(t.zapMsg, 'botao sol pequeno', t.zap.replace(/^(.*) WhatsApp$/, '<span class="longo">$1 </span>WhatsApp'))}
</header>
<div class="sugere" id="sugere" hidden><span>${t.sugere[0]}</span> <a href="${rel(c === 'pt' ? 'en' : 'pt')}" data-idioma="${c === 'pt' ? 'en' : 'pt'}">${t.sugere[1]}</a><button type="button" aria-label="OK">×</button></div>
${principal}
<footer><img src="${b}assets/img/marca.webp" width="440" height="141" alt="Just Fast Technologies" loading="lazy"><nav>${t.nav.map(([h, x]) => `<a href="${pag(h)}">${x}</a>`).join('')}<a href="${l}portfolio.html">${t.todos}</a></nav><p>© 2026 Just Fast Technologies. ${t.direitos}</p></footer>
<script type="application/json" id="dados">${JSON.stringify(dados).replace(/</g, '\\u003c')}</script>
<script type="module" src="${b}assets/${home ? 'site' : 'pagina'}.js?v=${home ? versao.site : versao.pagina}"></script>
</body>
</html>`;
  const f = path.join(sai, c === 'pt' ? '' : c, pagina || 'index.html'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html);
  mapa.push(`  <url>\n    <loc>${url(c)}</loc>\n    <lastmod>${data}</lastmod>\n    <priority>${peso || '0.7'}</priority>\n  </url>`);
}

for (const c of ['pt', 'en', 'es']) {
  const t = T[c], b = c === 'pt' ? '' : '../', r = RAMOS[c];
  const zap = zapPara;
  const dados = { cod: c, base: b, ramos: r, camadas: t.camadas, exemplo: t.exemplo, previaMsg: t.previaMsg, rabisco: t.rabisco, pronto: t.pronto, veloz: t.veloz, orcMsg: t.orcMsg, quatro: t.quatro, nada: t.nada, enviar: t.enviar, enviando: t.enviando, ok: t.ok, falha: t.falha, precos: PRECOS.map((p) => ({ id: p.id, v: c === 'pt' ? p.brl : p.usd, n: p.n[c], valor: p.valor })) };
  const org = { ...empresa, url: SITE + t.url, description: t.desc, inLanguage: t.lang };
  const ldFaq = { '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: t.lang, mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.p[c], acceptedAnswer: { '@type': 'Answer', text: f.r[c] } })) };
  const ldServ = { '@context': 'https://schema.org', '@type': 'OfferCatalog', name: t.servT, itemListElement: PRECOS.map((p) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: p.n[c], description: p.d[c] }, priceSpecification: { '@type': 'PriceSpecification', minPrice: c === 'pt' ? p.brl : p.usd, priceCurrency: c === 'pt' ? 'BRL' : 'USD' } })) };
  const img = (n, w, h, a) => `<img src="${b}assets/img/projeto${n}.webp" width="${w}" height="${h}" alt="${e(a)}" loading="lazy" decoding="async">`;
  const fig = [img('1.3', 1400, 637, t.projetos[0][2]), img('2.1', 353, 775, t.projetos[1][2]) + img('2.4', 360, 777, '') + img('2.3', 352, 778, ''), img('3.4', 1400, 642, t.projetos[2][2])];
  const principal = `<main id="conteudo">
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
      <p class="acoes"><a class="elo" href="portfolio.html#projeto-${i + 1}">${t.verProjeto}</a>${i === 2 ? `<a class="elo" href="portfolio.html">${t.todos}</a>` : ''}</p>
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
  <section class="leitura"><h2>${t.blogT}</h2><ul>${t.blog.map(([h, x]) => `<li><a href="${h}">${x}</a></li>`).join('')}<li><a href="blog.html">${t.blogTodos}</a></li></ul></section>
  <section class="contato" id="contato"><h2>${t.contT}</h2>
    <form id="contatoForm">
      <p class="frase">${t.frase[0]}<input name="nome" required autocomplete="name" aria-label="${t.fNome}" placeholder="${t.fNome}">${t.frase[1]}<select name="servico" required aria-label="${t.fServ}"><option value="" disabled selected>${t.fServ}</option>${t.opcoes.map(([v, x]) => `<option value="${e(v)}">${x}</option>`).join('')}</select><i>.</i>${t.frase[2].slice(1)}<input name="email" type="email" required autocomplete="email" aria-label="${t.fEmail}" placeholder="${t.fEmail}"><i>.</i></p>
      <label class="recado"><span>${t.fMsg}</span><textarea name="mensagem" rows="3" required></textarea></label>
      <button class="botao sol" type="submit">${t.enviar}</button><p id="formStatus" role="status"></p>
    </form>
    <p class="direto">${t.ou} ${zap(t.zapMsg, '', '+55 84 98602-8006')} <a href="mailto:justfast.tech@gmail.com">justfast.tech@gmail.com</a></p>
  </section>
</div>
</main>`;
  escreve(c, '', { titulo: t.titulo, desc: t.desc, ld: [org, ldFaq, ldServ], dados, principal, palco: true, peso: c === 'pt' ? '1.0' : '0.9' });
}

// ---------- portfólio ----------
const TELAS = [[['1.3', 1400, 637], ['1.1', 348, 775], ['1.2', 361, 776]], [['2.1', 353, 775], ['2.3', 352, 778], ['2.4', 360, 777], ['2.2', 348, 780]], [['3.4', 1400, 642], ['3.1', 1392, 697], ['3.3', 1400, 757], ['3.2', 1400, 767]]];
for (const c of ['pt', 'en', 'es']) {
  const t = T[c], g = PG[c], b = c === 'pt' ? '' : '../', r = g.rot, img = ([n, w, h], a) => `<img src="${b}assets/img/projeto${n}.webp" width="${w}" height="${h}" alt="${e(a)}" loading="lazy" decoding="async">`;
  const principal = `<main id="conteudo" class="folio"><div class="palco">
  <section class="etapa abertura" data-etapa="0"><div class="fixo"><div class="texto"><h1>${g.folioH}</h1><p class="sub">${g.folioP}</p>
    <p class="acoes">${g.proj.map((p, i) => `<a class="elo" href="#projeto-${i + 1}">${p.h}</a>`).join('')}</p></div></div></section>
  ${g.proj.map((p, i) => `<section class="etapa projeto" id="projeto-${i + 1}" data-etapa="${i + 1}"><div class="fixo"><div class="texto"><h2>${p.h}</h2><p>${p.p}</p>
    <dl class="fatos">${['valor', 'prazo', 'tipo'].map((k) => `<div><dt>${r[k]}</dt><dd>${p[k]}</dd></div>`).join('')}</dl></div><div class="figura">${img(TELAS[i][0], p.h)}</div></div></section>
  <div class="ficha"><div><h3>${r.desafio}</h3><p>${p.desafio}</p><h3>${r.solucao}</h3><p>${p.solucao}</p></div><div><h3>${r.entregue}</h3><ul class="feito">${p.itens.map((x) => `<li>${x}</li>`).join('')}</ul></div>
    <div class="telas" role="group" aria-label="${r.telas}">${TELAS[i].map((x, k) => `<button type="button" aria-label="${r.ampliar} ${k + 1}">${img(x, `${p.h}, ${k + 1}`)}</button>`).join('')}</div></div>`).join('\n  ')}
</div><div class="corpo"><section class="chamada"><h2>${g.ctaT}</h2><p>${g.ctaP}</p><p class="acoes">${zapPara(t.zapMsg, 'botao sol', g.ctaB)}<a class="botao vazado" href="./#servicos">${g.ctaO}</a></p></section></div>
<dialog id="ampliada" aria-label="${r.telas}"><button type="button" class="fecha">${r.fechar}</button><img alt=""></dialog></main>`;
  const ld = [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: g.folioH, inLanguage: t.lang, description: g.folioD, hasPart: g.proj.map((p) => ({ '@type': 'CreativeWork', name: p.h, description: p.p, creator: { '@type': 'Organization', name: 'Just Fast Technologies', url: SITE } })) }];
  escreve(c, 'portfolio.html', { titulo: g.folioT, desc: g.folioD, ld, dados: { tipo: 'portfolio', cod: c, base: b, ramos: RAMOS[c].slice(0, 1), camadas: t.camadas }, principal, palco: true, peso: '0.8' });
}

// ---------- blog ----------
const posts = JSON.parse(le('blog/posts.json')), fonte = {};
const dia = (d, c) => new Intl.DateTimeFormat(T[c].lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
const capaDe = (p) => (fs.existsSync(path.join(sai, 'assets/capas', p.slug + '.jpg')) ? `assets/capas/${p.slug}.jpg` : 'imagens/capa-3d.jpg');
function lePost(p, c) {
  const $ = load((fonte[p.slug] ??= le(`blog/${p.slug}.html`))); const raiz = $('article').first();
  raiz.find(`[data-${c}]`).each((_, x) => { $(x).html($(x).attr('data-' + c)); });
  const h1 = raiz.find('h1').first().text().trim(), tituloPt = $('title').text().split('|')[0].trim(), kw = $('meta[name=description]').attr('content');
  const tempo = raiz.find('.article-meta').text().match(/(\d+)\s*min/)?.[1];
  const cta = raiz.find('.cta-section, .cta-card').first(), ct = cta.find('h2,h3').first().text().trim(), cp = cta.find('p').first().text().trim(), cb = cta.find('a').first().text().trim();
  const x = raiz.is('.article-content') ? raiz : raiz.find('.article-content').first();
  x.find('.cta-section, .cta-card, .article-header, .article-divider, svg, script, style').remove(); x.find('h1, .article-tag, .article-meta').remove();
  x.find('table').each((_, y) => { const pai = $(y).parent(); if (pai.is('div') && pai.children().length === 1 && pai.attr('class')) pai.attr('class', 'rolo'); else $(y).wrap('<div class="rolo"></div>'); });
  x.find('*').each((_, y) => { for (const a of Object.keys(y.attribs)) if (/^(data-|style|id$)/.test(a)) $(y).removeAttr(a); });
  x.find('a[href]').each((_, y) => { const h = $(y).attr('href'); $(y).attr('href', h.replace('../index.html', '../').replace('#serviços', '#servicos')); });
  x.contents().filter((_, y) => y.type === 'comment').remove(); x.find('*').contents().filter((_, y) => y.type === 'comment').remove();
  const secoes = x.find('h2').map((i, y) => { $(y).attr('id', 'parte-' + (i + 1)); return { id: 'parte-' + (i + 1), n: $(y).text().trim() }; }).get();
  return { h1: h1 || tituloPt, meta: c === 'pt' ? kw || p.desc.pt : p.desc[c], tempo: tempo || Math.max(3, Math.round(x.text().split(/\s+/).length / 200)), cta: [ct, cp, cb], html: x.html().replace(/\n\s*\n+/g, '\n').trim(), secoes };
}
for (const c of ['pt', 'en', 'es']) {
  const t = T[c], g = PG[c], lidos = Object.fromEntries(posts.map((p) => [p.slug, lePost(p, c)])), b1 = c === 'pt' ? '' : '../', b2 = '../' + b1;
  const cartao = (p, b, dir, h, desc) => `<li><a href="${dir}${p.slug}.html"><img src="${b}${capaDe(p)}" width="1200" height="630" alt="" loading="lazy" decoding="async"><div>${desc ? `<p class="quando">${dia(p.data, c)}, ${lidos[p.slug].tempo} ${g.min}</p>` : ''}<${h}>${e(lidos[p.slug].h1)}</${h}>${desc ? `<p>${e(p.desc[c])}</p>` : ''}</div></a></li>`;
  escreve(c, 'blog.html', { titulo: g.blogT, desc: g.blogD, peso: '0.8', data: posts[0].data, dados: { tipo: 'blog', cod: c, base: b1 },
    ld: [{ '@context': 'https://schema.org', '@type': 'Blog', name: g.blogH, inLanguage: t.lang, description: g.blogD, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: lidos[p.slug].h1, datePublished: p.data, url: `${SITE}/${c === 'pt' ? '' : c + '/'}blog/${p.slug}.html` })) }],
    principal: `<main id="conteudo"><section class="capa"><div><h1>${g.blogH}</h1><p class="sub">${g.blogP}</p></div><img src="${b1}assets/capas/blog.jpg" width="1200" height="630" alt="" fetchpriority="high"></section>
<div class="corpo"><section><ul class="lista">${posts.map((p) => cartao(p, b1, 'blog/', 'h2', true)).join('')}</ul></section></div></main>` });
  posts.forEach((p, i) => {
    const a = lidos[p.slug], outros = [...posts.filter((q) => q !== p && q.tag.pt === p.tag.pt), ...posts.slice(i + 1), ...posts.slice(0, i)].filter((q, k, v) => q !== p && v.indexOf(q) === k).slice(0, 3), url = `${SITE}/${c === 'pt' ? '' : c + '/'}blog/${p.slug}.html`;
    const org = { '@type': 'Organization', name: 'Just Fast Technologies', url: SITE, logo: { '@type': 'ImageObject', url: SITE + '/imagens/logo_completa_2.png' } };
    escreve(c, `blog/${p.slug}.html`, { titulo: `${a.h1} | Just Fast`, desc: a.meta, artigo: true, capa: capaDe(p), data: p.data, dados: { tipo: 'artigo', cod: c, base: b2 },
      ld: [{ '@context': 'https://schema.org', '@type': 'BlogPosting', headline: a.h1, description: a.meta, inLanguage: t.lang, image: `${SITE}/${capaDe(p)}`, datePublished: p.data, dateModified: p.data, author: org, publisher: org, mainEntityOfPage: url },
        { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Just Fast', SITE + t.url], ['Blog', `${SITE}${t.url}blog.html`], [a.h1, url]].map(([name, item], k) => ({ '@type': 'ListItem', position: k + 1, name, item })) }],
      principal: `<main id="conteudo"><article><header class="capa"><div><h1>${e(a.h1)}</h1><p class="quando"><time datetime="${p.data}">${dia(p.data, c)}</time>, ${a.tempo} ${g.min}</p></div><img src="${b2}${capaDe(p)}" width="1200" height="630" alt="" fetchpriority="high"></header>
<div class="corpo"><section class="artigo">${a.secoes.length > 1 ? `<nav class="indice" aria-label="${g.nesta}"><b>${g.nesta}</b>${a.secoes.map((x) => `<a href="#${x.id}">${e(x.n)}</a>`).join('')}</nav>` : '<span></span>'}<div class="prosa">${a.html}</div></section>
<section class="chamada"><h2>${e(a.cta[0] || g.bctaT)}</h2><p>${e(a.cta[1] || g.ctaP)}</p><p class="acoes"><a class="botao sol" href="../#contato">${e(a.cta[2] || g.ctaO)}</a>${zapPara(t.zapMsg, 'botao vazado', g.ctaB)}</p></section>
<section class="mais"><h2>${g.leia}</h2><ul class="lista">${outros.map((q) => cartao(q, b2, '', 'h3', false)).join('')}</ul></section></div></article></main>` });
  });
}
fs.writeFileSync(path.join(sai, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${mapa.join('\n')}\n</urlset>\n`);
console.log(mapa.length + ' páginas geradas');
