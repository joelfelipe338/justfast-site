# Manutenção do Site - Just Fast Technologies

## Links Importantes

| O que | Link |
|-------|------|
| Site ao vivo | https://justfast.com.br |
| GitHub (código) | https://github.com/joelfelipe338/justfast-site |
| Google Search Console | https://search.google.com/search-console |
| EmailJS (formulário) | https://www.emailjs.com |
| Hostinger (hospedagem) | https://www.hostinger.com.br |

---

## Tarefas Semanais

- [ ] Verificar o **Search Console** para erros de rastreamento
- [ ] Publicar **1-2 posts** no blog (ver seção abaixo)
- [ ] Compartilhar cada post novo no **LinkedIn**

## Tarefas Mensais

- [ ] Verificar aba **"Desempenho"** no Search Console (quais termos trazem visitantes)
- [ ] Verificar se o **formulário de contato** está funcionando (enviar teste)
- [ ] Atualizar preços no site se necessário

---

## Como Criar um Novo Post no Blog

As páginas do blog são **geradas**. Não edite `blog.html`, `blog/`, `en/`, `es/` nem `sitemap.xml` à mão.

1. Copie um post de `_fonte/blog/` (ex: `quanto-custa-criar-site.html`) com o novo nome: minúsculas, sem acento, separado por hífen.
2. Escreva o conteúdo dentro do `<article>`, com `data-pt`, `data-en` e `data-es` em cada texto. Troque também o `<title>` e a `<meta name="description">`.
3. Acrescente o post em `_fonte/blog/posts.json` (slug, data, tag e descrição nos três idiomas).
4. Opcional: salve a capa em `assets/capas/nome-do-post.jpg` (1200x630). Sem ela, entra a capa padrão.
5. Gere e publique:

```bash
cd _fonte && npm install && npm run gerar && cd ..
git add -A blog.html blog en es assets sitemap.xml _fonte
git commit -m "Adiciona post: Nome do Tema"
git push origin main
```

A lista do blog, as três versões de idioma, os dados para o Google e o sitemap saem sozinhos.

### Solicitar indexação

- Ir no Google Search Console
- Colar a URL do novo post na barra "Inspeção de URL"
- Clicar em "Solicitar indexação"

---

## Como Divulgar no LinkedIn

### Modelo de Post para LinkedIn

```
[Emoji relevante] Novo artigo no blog da Just Fast!

[Título do artigo]

[2-3 frases resumindo o que o leitor vai aprender]

Confira o artigo completo:
[link do post]

#DesenvolvimentoWeb #Tecnologia #JustFast #InteligenciaArtificial #Apps
```

### Exemplo:

```
🚀 Novo artigo no blog da Just Fast!

Quanto Custa Criar um Site Profissional em 2026?

Muita gente quer ter um site mas não sabe quanto investir.
Nesse artigo, comparamos preços de landing pages, sites institucionais,
e-commerces e sistemas web para você tomar a melhor decisão.

Confira o artigo completo:
https://justfast.com.br/blog/quanto-custa-criar-site.html

#DesenvolvimentoWeb #CriarSite #Tecnologia #JustFast #WebDesign
```

### Dicas para o LinkedIn:
- Poste entre **8h-10h** ou **17h-19h** (horários de maior alcance)
- Use **3-5 hashtags** relevantes
- Marque pessoas ou empresas se o post mencionar algum caso
- Responda todos os comentários para aumentar o alcance
- Poste o artigo **no mesmo dia** que publicar no blog

---

## Ideias de Novos Posts

1. "Como escolher uma empresa de desenvolvimento de software"
2. "Quanto tempo demora para criar um aplicativo?"
3. "Site próprio vs só redes sociais: qual a melhor estratégia?"
4. "5 sinais de que sua empresa precisa de um sistema personalizado"
5. "Como a automação pode reduzir custos no seu negócio"
6. "PWA vs App Nativo: qual a diferença e quando usar cada um"
7. "O que é SaaS e como criar um produto digital"
8. "Como a IA está transformando o atendimento ao cliente"
9. "Landing page que converte: o que não pode faltar"
10. "Manutenção de site: por que é essencial e quanto custa"

---

## Pendência: EmailJS

Para o tipo de serviço aparecer nos emails recebidos:
1. Acesse https://www.emailjs.com e faça login
2. Vá em **Email Templates**
3. Edite o template usado no formulário
4. Adicione `{{service}}` onde quiser que o serviço apareça (ex: no corpo do email)
5. Salve o template

---

## Site em 3D (desde 26/12/2026)

As páginas são geradas. **Não edite os `.html` à mão**: a próxima geração apaga a mudança.

| O que mudar | Arquivo |
|-------------|---------|
| Textos e preços (PT, EN, ES) | `_fonte/textos.mjs` |
| Dúvidas frequentes | `_fonte/faq.json` |
| Depoimentos | `_fonte/depoimentos.json` |
| Cores e layout | `_fonte/estilo.css` |
| Cena 3D | `_fonte/cena.js` |
| Telas do app de prévia | `_fonte/telas.js` |
| Portfólio e textos do blog | `_fonte/textos-paginas.mjs` |
| Layout do portfólio e do blog | `_fonte/paginas.css` |

Para gerar de novo (precisa do Node 20.11 ou mais novo):

```bash
cd _fonte
npm install
npm run gerar
```

O 3D não abre com dois cliques no arquivo; para ver no computador, rode `npx serve` na pasta do site.
