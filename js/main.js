/* StoreBooks - lógica da loja: catálogo, filtros, carrinho, favoritos, checkout, animações */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const money = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignora */ } },
  };

  const BOOKS = window.BOOKS || [];
  const byId = (id) => BOOKS.find((b) => b.id === id);
  const FREE_SHIPPING = 99, SHIPPING = 14.9;
  let cart = store.get("sb_cart", {});          // { id: qtd }
  let wish = store.get("sb_wish", []);          // [id]
  let coupon = store.get("sb_coupon", "");
  const state = { cat: "Todos", q: "", sort: "relevance", onlyWish: false };

  /* ---------- Capas reais (Open Library) com fallback ---------- */
  const olUrl = (isbn) => `https://covers.openlibrary.org/b/isbn/${isbn}-L.jpg?default=false`;
  const cover = (b, cls = "") =>
    `<img src="${olUrl(b.isbns[0])}" data-isbns="${b.isbns.join(",")}" data-try="1" data-fallback="assets/${b.id}.svg" alt="Capa do livro ${b.title}" class="${cls}" loading="lazy">`;
  function nextCover(img) {
    const list = (img.dataset.isbns || "").split(",").filter(Boolean);
    const n = +img.dataset.try || 0;
    if (n < list.length) { img.dataset.try = n + 1; img.src = olUrl(list[n]); }
    else if (!img.src.includes(img.dataset.fallback)) { img.src = img.dataset.fallback; }
  }
  document.addEventListener("error", (e) => { if (e.target.tagName === "IMG" && e.target.dataset.fallback) nextCover(e.target); }, true);
  document.addEventListener("load", (e) => {
    const i = e.target;
    if (i.tagName === "IMG" && i.dataset.fallback && i.src.includes("openlibrary") && i.naturalWidth < 60) nextCover(i);
  }, true);

  /* ---------- Toast ---------- */
  function toast(msg, icon = "bi-check-circle-fill") {
    const box = $("#toasts");
    const el = document.createElement("div");
    el.className = "toast align-items-center border-0 bg-ink-600 text-mist animate-fadeIn";
    el.setAttribute("role", "status");
    el.innerHTML = `<div class="d-flex"><div class="toast-body"><i class="bi ${icon} text-brand-400 me-2"></i>${msg}</div><button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Fechar"></button></div>`;
    box.appendChild(el);
    const t = new bootstrap.Toast(el, { delay: 2800 });
    el.addEventListener("hidden.bs.toast", () => el.remove());
    t.show();
  }

  /* ---------- Catálogo ---------- */
  function filtered() {
    let list = BOOKS.filter((b) => {
      const okCat = state.cat === "Todos" || b.cat === state.cat;
      const q = state.q.toLowerCase();
      const okQ = !q || `${b.title} ${b.author} ${b.cat}`.toLowerCase().includes(q);
      const okW = !state.onlyWish || wish.includes(b.id);
      return okCat && okQ && okW;
    });
    const s = state.sort;
    if (s === "price-asc") list.sort((a, b) => a.price - b.price);
    if (s === "price-desc") list.sort((a, b) => b.price - a.price);
    if (s === "title") list.sort((a, b) => a.title.localeCompare(b.title, "pt-BR"));
    if (s === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }

  function cardHTML(b) {
    const w = wish.includes(b.id);
    return `
    <article class="group bg-ink-700 border border-ink-500 rounded-2xl p-4 shadow-book flex flex-col transition duration-300 ease-out hover:scale-105 hover:shadow-2xl hover:animate-shadowPulse">
      <div class="relative">
        <button type="button" data-act="detail" data-id="${b.id}" class="block w-full" aria-label="Ver detalhes de ${b.title}">
          ${cover(b, "w-full aspect-[3/4] object-cover rounded-lg mb-4 bg-ink-600")}
        </button>
        <button type="button" data-act="wish" data-id="${b.id}" aria-label="Favoritar ${b.title}" aria-pressed="${w}"
          class="absolute top-2 right-2 w-9 h-9 rounded-full bg-ink-900/80 text-brand-400 grid place-items-center transition duration-150 hover:bg-ink-900 active:scale-90 ${w ? "wish-on" : ""}">
          <i class="bi bi-heart"></i>
        </button>
      </div>
      <span class="text-xs uppercase tracking-wider text-brand-400 font-semibold">${b.cat}</span>
      <h3 class="font-display text-lg font-bold mt-1">${b.title}</h3>
      <p class="text-sm text-mist-muted mb-0">${b.author}</p>
      <p class="text-xs text-mist-muted mt-1"><i class="bi bi-star-fill text-brand-400 me-1"></i>${b.rating.toFixed(1)}</p>
      <div class="flex items-center justify-between mt-auto pt-4 gap-2">
        <span class="font-bold text-brand-300">${money(b.price)}</span>
        <button type="button" data-act="add" data-id="${b.id}" class="px-4 py-2 rounded-full bg-brand-500 text-ink-900 text-sm font-semibold transition duration-150 ease-out hover:bg-brand-400 active:scale-95">Comprar</button>
      </div>
    </article>`;
  }

  function renderBooks() {
    const list = filtered();
    $("#books-grid").innerHTML = list.map(cardHTML).join("");
    $("#empty").classList.toggle("hidden", list.length > 0);
    $("#count").textContent = `${list.length} ${list.length === 1 ? "livro" : "livros"}`;
    $$("[data-cat-chip]").forEach((c) => {
      const on = c.dataset.catChip === state.cat;
      c.classList.toggle("bg-brand-500", on); c.classList.toggle("text-ink-900", on);
      c.classList.toggle("bg-ink-600", !on); c.classList.toggle("text-mist", !on);
    });
    const fb = $("#fav-filter");
    fb.classList.toggle("bg-brand-500", state.onlyWish); fb.classList.toggle("text-ink-900", state.onlyWish);
    fb.classList.toggle("bg-ink-600", !state.onlyWish); fb.classList.toggle("text-mist", !state.onlyWish);
    $("#wish-count").textContent = wish.length;
  }

  /* ---------- Carrinho ---------- */
  const cartItems = () => Object.entries(cart).map(([id, q]) => ({ b: byId(id), q })).filter((x) => x.b);
  const subtotal = () => cartItems().reduce((s, x) => s + x.b.price * x.q, 0);
  const discount = () => (coupon === "VERDE10" ? subtotal() * 0.1 : 0);
  const shipping = () => (subtotal() === 0 || subtotal() - discount() >= FREE_SHIPPING ? 0 : SHIPPING);
  const total = () => subtotal() - discount() + shipping();
  const saveCart = () => { store.set("sb_cart", cart); store.set("sb_coupon", coupon); };

  function renderCart() {
    const items = cartItems();
    const qty = items.reduce((s, x) => s + x.q, 0);
    const badge = $("#cart-count");
    badge.textContent = qty;
    badge.classList.toggle("hidden", qty === 0);
    badge.classList.remove("animate-pop"); void badge.offsetWidth; badge.classList.add("animate-pop");

    $("#cart-empty").classList.toggle("hidden", items.length > 0);
    $("#cart-footer").classList.toggle("hidden", items.length === 0);
    $("#cart-list").innerHTML = items.map(({ b, q }) => `
      <li class="flex gap-3 py-3 border-b border-ink-500">
        ${cover(b, "w-16 h-22 object-cover rounded-md bg-ink-600")}
        <div class="flex-1 min-w-0">
          <p class="font-semibold mb-0 truncate">${b.title}</p>
          <p class="text-xs text-mist-muted mb-2">${b.author}</p>
          <div class="flex items-center gap-2">
            <button type="button" data-act="dec" data-id="${b.id}" class="w-7 h-7 rounded-full bg-ink-600 transition active:scale-90 hover:bg-ink-500" aria-label="Diminuir">−</button>
            <span class="w-6 text-center">${q}</span>
            <button type="button" data-act="inc" data-id="${b.id}" class="w-7 h-7 rounded-full bg-ink-600 transition active:scale-90 hover:bg-ink-500" aria-label="Aumentar">+</button>
            <button type="button" data-act="remove" data-id="${b.id}" class="ms-auto text-mist-muted hover:text-red-400 transition" aria-label="Remover"><i class="bi bi-trash3"></i></button>
          </div>
        </div>
        <div class="text-end text-brand-300 font-semibold">${money(b.price * q)}</div>
      </li>`).join("");

    const sub = subtotal();
    const missing = Math.max(0, FREE_SHIPPING - (sub - discount()));
    $("#ship-msg").textContent = missing > 0 ? `Faltam ${money(missing)} para frete grátis` : "Você ganhou frete grátis!";
    $("#ship-bar").style.width = Math.min(100, ((sub - discount()) / FREE_SHIPPING) * 100) + "%";
    $("#sum-sub").textContent = money(sub);
    $("#sum-disc").textContent = discount() ? "− " + money(discount()) : "—";
    $("#sum-ship").textContent = shipping() ? money(shipping()) : "Grátis";
    $("#sum-total").textContent = money(total());
    $("#coupon-input").value = coupon;
  }

  function addToCart(id, openCart = false) {
    cart[id] = (cart[id] || 0) + 1;
    saveCart(); renderCart();
    toast(`<strong>${byId(id).title}</strong> adicionado ao carrinho`);
    if (openCart) bootstrap.Offcanvas.getOrCreateInstance("#cartPanel").show();
  }
  function setQty(id, q) {
    if (q <= 0) delete cart[id]; else cart[id] = q;
    saveCart(); renderCart();
  }
  function toggleWish(id) {
    wish = wish.includes(id) ? wish.filter((x) => x !== id) : [...wish, id];
    store.set("sb_wish", wish);
    toast(wish.includes(id) ? "Adicionado aos favoritos" : "Removido dos favoritos", "bi-heart-fill");
    renderBooks(); syncDetailWish();
  }

  /* ---------- Modal de detalhes ---------- */
  let detailId = null;
  function openDetail(id) {
    const b = byId(id); if (!b) return;
    detailId = id;
    $("#detail-cover").innerHTML = cover(b, "w-full rounded-xl shadow-book");
    $("#detail-cat").textContent = b.cat;
    $("#detail-title").textContent = b.title;
    $("#detail-author").textContent = b.author;
    $("#detail-desc").textContent = b.desc;
    $("#detail-price").textContent = money(b.price);
    $("#detail-rating").textContent = b.rating.toFixed(1);
    syncDetailWish();
    bootstrap.Modal.getOrCreateInstance("#detailModal").show();
  }
  function syncDetailWish() {
    const btn = $("#detail-wish"); if (!btn || !detailId) return;
    const w = wish.includes(detailId);
    btn.innerHTML = `<i class="bi ${w ? "bi-heart-fill" : "bi-heart"} me-1"></i>${w ? "Nos favoritos" : "Favoritar"}`;
  }

  /* ---------- Checkout ---------- */
  function openCheckout() {
    if (!cartItems().length) return toast("Seu carrinho está vazio", "bi-cart-x");
    $("#checkout-form").classList.remove("hidden", "was-validated");
    $("#checkout-form").reset();
    $("#checkout-done").classList.add("hidden");
    $("#checkout-total").textContent = money(total());
    bootstrap.Offcanvas.getInstance("#cartPanel")?.hide();
    bootstrap.Modal.getOrCreateInstance("#checkoutModal").show();
  }
  $("#checkout-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity()) { f.classList.add("was-validated"); return; }
    const order = "SB-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    $("#order-id").textContent = order;
    $("#order-mail").textContent = f.email.value;
    $("#order-total").textContent = money(total());
    f.classList.add("hidden");
    $("#checkout-done").classList.remove("hidden");
    cart = {}; coupon = ""; saveCart(); renderCart();
  });
  $("#cep").addEventListener("input", (e) => {
    const d = e.target.value.replace(/\D/g, "").slice(0, 8);
    e.target.value = d.length > 5 ? d.slice(0, 5) + "-" + d.slice(5) : d;
  });

  /* ---------- Ações delegadas (todos os botões) ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-act],[data-cat-chip],[data-cat]");
    if (!t) return;
    if (t.dataset.catChip || t.dataset.cat) {
      state.cat = t.dataset.catChip || t.dataset.cat;
      renderBooks();
      if (t.dataset.cat) $("#livros").scrollIntoView({ behavior: "smooth" });
      return;
    }
    const id = t.dataset.id;
    switch (t.dataset.act) {
      case "add": addToCart(id); break;
      case "add-open": addToCart(id, true); break;
      case "wish": toggleWish(id); break;
      case "detail": openDetail(id); break;
      case "inc": setQty(id, (cart[id] || 0) + 1); break;
      case "dec": setQty(id, (cart[id] || 0) - 1); break;
      case "remove": setQty(id, 0); break;
      case "clear": cart = {}; coupon = ""; saveCart(); renderCart(); toast("Carrinho esvaziado", "bi-trash3"); break;
      case "checkout": openCheckout(); break;
      case "detail-add": addToCart(detailId); break;
      case "detail-wish": toggleWish(detailId); break;
      case "fav-filter": state.onlyWish = !state.onlyWish; renderBooks(); $("#livros").scrollIntoView({ behavior: "smooth" }); break;
      case "reset": state.cat = "Todos"; state.q = ""; state.onlyWish = false; $("#search").value = ""; renderBooks(); break;
      case "top": window.scrollTo({ top: 0, behavior: "smooth" }); break;
      case "continue": bootstrap.Modal.getInstance("#checkoutModal")?.hide(); break;
    }
  });

  /* ---------- Busca, ordenação, cupom, newsletter ---------- */
  $("#search").addEventListener("input", (e) => { state.q = e.target.value.trim(); renderBooks(); });
  $("#search").addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); $("#livros").scrollIntoView({ behavior: "smooth" }); }
    if (e.key === "Escape") { e.target.value = ""; state.q = ""; renderBooks(); e.target.blur(); }
  });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; renderBooks(); });
  $("#coupon-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const code = $("#coupon-input").value.trim().toUpperCase();
    if (code === "VERDE10") { coupon = code; saveCart(); renderCart(); toast("Cupom aplicado: 10% de desconto"); }
    else { coupon = ""; saveCart(); renderCart(); toast("Cupom inválido. Tente VERDE10", "bi-x-circle-fill"); }
  });
  $("#newsletter").addEventListener("submit", (e) => {
    e.preventDefault();
    const f = e.target;
    if (!f.checkValidity()) { f.classList.add("was-validated"); return; }
    toast("Inscrição confirmada! Obrigado."); f.reset(); f.classList.remove("was-validated");
  });

  /* ---------- Scroll: slide-in (Intersection Observer) e voltar ao topo ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.style.animationDelay = (el.dataset.delay || 0) + "ms";
      el.classList.remove("opacity-0");
      el.classList.add("animate-slideIn");
      io.unobserve(el);
    });
  }, { threshold: 0.2 });
  $$(".reveal").forEach((el) => io.observe(el));

  const topBtn = $("#back-top");
  const onScroll = () => topBtn.classList.toggle("hidden", window.scrollY < 500);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Fecha o menu mobile ao clicar em um link
  $$("#menu a[href^='#']").forEach((a) => a.addEventListener("click", () => {
    const m = $("#menu"); if (m.classList.contains("show")) bootstrap.Collapse.getInstance(m)?.hide();
  }));

  // Capa do livro em destaque
  const featured = byId("hobbit");
  if (featured) $("#featured-cover").innerHTML = cover(featured, "w-3/4 md:w-full max-w-xs mx-auto rounded-xl shadow-2xl transition duration-500 hover:scale-105 hover:-rotate-2");

  const heroBook = byId("dom-casmurro");
  const hero = $("#hero-cover");
  if (hero && heroBook) { hero.outerHTML = cover(heroBook, "w-56 lg:w-64 mx-auto rounded-xl shadow-book animate-floatY"); }

  renderBooks(); renderCart();
})();
