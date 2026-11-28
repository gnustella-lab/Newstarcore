# Publicar a página

A página está pronta para publicar. Antes de pôr no ar, **uma coisa falta, e só a pessoa dona do domínio pode fazer**:
o domínio. Sem ele, o link compartilhado no WhatsApp, no X e no LinkedIn **não mostra a prévia**.

## O que falta (precisa do domínio)

No `index.html`, no `<head>`:

1. **`og:image` e `twitter:image`** — estão como `share.jpg` (caminho relativo). O Open Graph exige URL
   **absoluta**; hoje, troque pelos endereços completos:
   ```html
   <meta property="og:image" content="https://EXEMPLO.com/share.jpg">
   <meta name="twitter:image" content="https://EXEMPLO.com/share.jpg">
   ```
   A imagem é 1440×900 (o mínimo recomendado pelo Facebook é 600×315; o formato de card grande pede
   ~1.91:1). Deixe os `width`/`height` em 1440/900 — eles já batem com o arquivo.
2. **`canonical` e `og:url`** — há duas linhas de exemplo comentadas logo depois do script do tema.
   Com a página publicada em um endereço só, troque `[dominio]` e descomente as duas. Se a mesma página
   também for servida em um subcaminho (ex.: `/stella/`) ou em outro host, **o canonical é o que evita
   que o buscador indexe cópias**: não deixe mais de uma versão pública no ar.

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
Se o host for o `gnustella-lab.github.io`, é o mesmo endereço do GitHub e o `canonical` fica
`https://gnustella-lab.github.io/` enquanto o domínio próprio não chega.
