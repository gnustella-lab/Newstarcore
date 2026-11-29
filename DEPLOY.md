# Publicar a página

A página está pronta para publicar. O código já aponta para o domínio `stella404.tech`; falta registrar o
domínio e configurar o DNS no registrador.

## Domínio (código já configurado)

No `index.html`, no `<head>`:

1. **`og:image` e `twitter:image`** — já estão como URLs absolutas
   (`https://stella404.tech/share.jpg`). O Open Graph exige URL absoluta; a imagem é 1440×900 e os
   `width`/`height` batem com o arquivo.
2. **`canonical` e `og:url`** — já apontam para `https://stella404.tech/`. O canonical evita que o
   buscador indexe cópias caso a página também responda em outro host ou subcaminho.
3. **DNS** — no registrador, para o domínio apex:
   - `A` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `AAAA` (opcional) → `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
   - `www` → `CNAME gnustella-lab.github.io`
4. **HTTPS** — depois que o DNS propagar, ative *Enforce HTTPS* em **Settings → Pages** (o certificado
   é emitido automaticamente depois que o domínio resolve para o GitHub Pages).

## O que já está pronto (não muda no deploy)

- **Fontes self-hosted** — `assets/fonts/` e o `@font-face` no `styles.css`. Nenhuma requisição a
  `fonts.googleapis.com` nem a `fonts.gstatic.com`: nada de IP de visitante saindo para terceiros numa
  página que fala de privacidade, e o primeiro texto não espera duas conexões externas.
- **`target="_blank" rel="noopener"`** em todos os 18 links externos — o card não "sequestra" a aba aberta
  (sem isso, uma extensão de launcher no NeoLauncher poderia levar a aba da visitante para outro endereço
  sem que ele realizasse; é a mesma classe de problema que o GhostPrint existe para fechar).
- **Dark mode antes do primeiro pintar** — o script do tema roda no `<head>`; nenhum flash de branco.
- **`prefers-reduced-motion`** — a entrada do hero vira estado final, nada some.
- **`aria-label` só em papel** — o terminal virou `role="region"`; o botão do menu tem `aria-controls`
  apontando para o `id` da lista; o toggle de tema alterna `aria-pressed` e o nome.
- **`skip-link`** — o primeiro Tab da página foca "Ir para o conteúdo" em qualquer largura (medido a 320,
  390, 414, 820 e 1440), com anel de foco visível e sem quebrar a barra.
- **`share.jpg`** — não é uma cópia de tile: é a captura da primeira tela real (hero), 1440×900, e o
  `og:image:alt` descreve o que ela mostra.

## O que convém rodar antes de publicar

- A auditoria: `node consistency.mjs` (ou o caminho do checker do kit) apontando para `index.html` **na
  raiz do projeto**, servido por HTTP, e não para uma cópia em `.taste-skill/consistency/rendered.html`.
  A cópia em cache é o que produz laudos contraditórios ("PASS em assets, FAIL em no-visual" e
  `"offGrid": 0` com `section-*` falhando) — ela mede a página de horas atrás, não a de agora.
- As screenshots: `shoot.mjs` (ou o tiro do kit) contra a página atual, antes de qualquer refino visual.
  `shots/` e `.taste-skill/consistency/` estão no `.gitignore` exatamente por isso: regere, não versione.
- Contraste: `text-contrast` e `muted` foram ajustados nos quatro grounds (claro, escuro, `ground-inverse`,
  `footer--statement`); confira com o checker antes do deploy, porque a página de privacidade é lida por
  gente que usa leitor de tela e modo de alto contraste.

## Hospedagem

Página estática de um só arquivo de entrada (`index.html`) + `styles.css` + `assets/`. Serve em
qualquer host estático (GitHub Pages, Netlify, Cloudflare Pages). Não há backend, formulário nem analytics.
Se o host for o GitHub Pages, o endereço `gnustella-lab.github.io/Newstarcore/` redireciona para o
domínio próprio `stella404.tech`, e o `canonical` já aponta para o endereço final. Enquanto o DNS do
domínio não existir, o site fica inacessível — registre o domínio e configure os registros acima.
