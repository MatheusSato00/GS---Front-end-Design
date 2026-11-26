# StoreBooks

Loja fictícia de livros: **CSS Grid** (áreas nomeadas), **TailwindCSS** (tema verde/neutros escuros, keyframes em `tailwind.config.js`) e **Bootstrap** (navbar, header, footer, modais e offcanvas).

## Funcionalidades
- Catálogo com capas reais (Open Library por ISBN, com fallback em SVG local)
- Busca, filtro por categoria, ordenação e favoritos
- Carrinho (quantidades, remoção, cupom `VERDE10`, frete grátis acima de R$ 99), salvo no navegador
- Detalhes do livro e checkout com validação
- Newsletter, voltar ao topo, toasts e animações (fade-in, slide-in, underline, pulse, spin)

## Publicar no GitHub Pages
1. Envie todos os arquivos para o repositório (o `index.html` fica na raiz).
2. Settings → Pages → Branch `main` / `/ (root)` → Save.
3. Acesse `https://SEU-USUARIO.github.io/NOME-DO-REPO/`.

## Estrutura
`index.html` · `tailwind.config.js` · `css/style.css` · `js/books.js` (dados) · `js/main.js` (lógica) · `assets/` (capas de reserva)
