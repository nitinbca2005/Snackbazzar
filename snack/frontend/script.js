// Cleaned, single-file frontend script (duplicates removed)

const API = '/snack/backend/products.php';

// DOM refs (may be null if element missing)
const productListEl = document.getElementById('productList');
const productsStatus = document.getElementById('productsStatus');
const categoryFilterEl = document.getElementById('categoryFilter');
const cartItemsEl = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');
const clearCartBtn = document.getElementById('clearCart');
const gotoCheckoutBtn = document.getElementById('gotoCheckout');
const checkoutForm = document.getElementById('checkoutForm');
const orderResult = document.getElementById('orderResult');
const cartBtn = document.getElementById('cartBtn');
const cartCountEl = document.getElementById('cartCount');

let PRODUCTS = [];
let CART = loadCart();

// INIT
document.addEventListener('DOMContentLoaded', () => {
  loadProducts();
  renderCart();
  setupAuthUI();
  setupModals();
  if (cartBtn) cartBtn.addEventListener('click', () => document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth' }));
});

// Helpers
function saveCart() { localStorage.setItem('snack_cart_v1', JSON.stringify(CART)); }
function loadCart() { try { return JSON.parse(localStorage.getItem('snack_cart_v1') || '{}'); } catch { return {}; } }
function updateHeaderCartCount() { const count = Object.values(CART).reduce((s, i) => s + (i.qty || 0), 0); if (cartCountEl) cartCountEl.textContent = count; }
function escapeHtml(s) { return String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function resolveImageUrl(u) {
  if (!u) return '';
  u = String(u).trim();
  if (/^https?:\/\//i.test(u)) return u;
  if (u.startsWith('/')) return location.origin + u;
  if (u.startsWith('images/')) return location.origin + '/snack/frontend/' + u;
  if (u.includes('\\')) u = u.replace(/\\/g, '/');
  return location.origin + '/snack/frontend/images/' + encodeURIComponent(u);
}

// Load products
async function loadProducts() {
  if (productsStatus) productsStatus.textContent = 'Loading products...';
  try {
    const res = await fetch(API, { cache: 'no-store' });
    const data = await res.json();
    PRODUCTS = Array.isArray(data) ? data : (Array.isArray(data.products) ? data.products : []);
  } catch (err) {
    console.warn('Products API failed, using demo product', err);
    PRODUCTS = [{ id: 1, name: 'Demo Biscuit', category: 'Biscuits', price: 45, description: 'Demo item', image: 'images/b2.jpg' }];
  }
  if (productsStatus) productsStatus.textContent = `Found ${PRODUCTS.length} products.`;
  renderCategorySections();
  renderCategoryFilter();
  renderCart();
  updateHeaderCartCount();
}

// Group helper
function groupByCategory(list) {
  const map = new Map();
  for (const p of list) {
    const cat = p.category || 'Uncategorized';
    if (!map.has(cat)) map.set(cat, []);
    map.get(cat).push(p);
  }
  return map;
}

// Render products by category
function renderCategorySections() {
  if (!productListEl) return;
  productListEl.innerHTML = '';
  const map = groupByCategory(PRODUCTS);
  for (const [cat, items] of map.entries()) {
    const section = document.createElement('section');
    section.className = 'category-section';
    section.dataset.category = cat;
    section.innerHTML = `
      <div class="category-header">
        <h3>${escapeHtml(cat)} <small>(${items.length})</small></h3>
        <div class="category-actions">
          <button class="secondary goto-cart">Go to cart</button>
          <button class="primary add-all" data-cat="${escapeHtml(cat)}">Add all</button>
        </div>
      </div>
      <div class="category-grid"></div>
    `;
    productListEl.appendChild(section);
    const grid = section.querySelector('.category-grid');
    for (const p of items) {
      const imgUrl = resolveImageUrl(p.image) || 'https://via.placeholder.com/400x300?text=No+Image';
      const qtyInCart = (CART[String(p.id)] && CART[String(p.id)].qty) || 0;
      const card = document.createElement('div');
      card.className = 'card';
      card.dataset.id = p.id;
      card.innerHTML = `
        <img class="product-img" data-id="${p.id}" src="${imgUrl}" alt="${escapeHtml(p.name || '')}">
        <div class="card-body">
          <h4>${escapeHtml(p.name || 'Untitled')}</h4>
          <div class="meta"><div>${escapeHtml(p.category || '')}</div><div>₹${p.price ?? '—'}</div></div>
          <div class="desc">${escapeHtml(p.description || '')}</div>
          <div class="card-actions">
            <div class="qty-controls">
              <button class="secondary qty-decrease" data-id="${p.id}">-</button>
              <span class="qty" data-id="${p.id}">${qtyInCart}</span>
              <button class="primary qty-increase" data-id="${p.id}">+</button>
            </div>
            <div class="item-buttons">
              <button class="primary add-to-cart" data-id="${p.id}">Add</button>
              <button class="secondary view-details" data-id="${p.id}">View</button>
            </div>
          </div>
        </div>
      `;
      grid.appendChild(card);
    }
  }

  // attach single delegated listener (remove old first)
  if (productListEl._hasProductListener) {
    productListEl.removeEventListener('click', productListClickHandler);
  }
  productListEl.addEventListener('click', productListClickHandler);
  productListEl._hasProductListener = true;

  // attach small helpers
  productListEl.querySelectorAll('.goto-cart').forEach(b => b.addEventListener('click', () => document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth' })));
  productListEl.querySelectorAll('.add-all').forEach(b => b.addEventListener('click', e => addCategoryToCart(e.currentTarget.dataset.cat)));
}

// Delegated click handler
function productListClickHandler(e) {
  const btn = e.target.closest('button');
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.classList.contains('add-to-cart')) {
    addToCart(id, 1);
    updateQtyDisplay(id);
    animateAddFromButton(btn);
  } else if (btn.classList.contains('qty-increase')) {
    addToCart(id, 1);
    updateQtyDisplay(id);
  } else if (btn.classList.contains('qty-decrease')) {
    changeCartQty(id, -1);
    updateQtyDisplay(id);
  } else if (btn.classList.contains('view-details')) {
    const p = PRODUCTS.find(x => String(x.id) === String(id));
    if (p) alert(`${p.name}\n\n${p.description || 'No description'}\n\nPrice: ₹${p.price ?? '—'}`);
  }
}

// Category filter
function renderCategoryFilter() {
  if (!categoryFilterEl) return;
  categoryFilterEl.innerHTML = '';
  const cats = Array.from(new Set(PRODUCTS.map(p => p.category).filter(Boolean)));
  const allBtn = document.createElement('button');
  allBtn.textContent = 'All';
  allBtn.addEventListener('click', () => renderCategorySections());
  categoryFilterEl.appendChild(allBtn);
  for (const c of cats) {
    const b = document.createElement('button');
    b.textContent = c;
    b.addEventListener('click', () => {
      productListEl.innerHTML = '';
      const items = PRODUCTS.filter(p => p.category === c);
      // render only this category
      const section = document.createElement('section');
      section.className = 'category-section';
      section.dataset.category = c;
      section.innerHTML = `
        <div class="category-header">
          <h3>${escapeHtml(c)} <small>(${items.length})</small></h3>
          <div class="category-actions">
            <button class="secondary goto-cart">Go to cart</button>
            <button class="primary add-all" data-cat="${escapeHtml(c)}">Add all</button>
          </div>
        </div>
        <div class="category-grid"></div>
      `;
      productListEl.appendChild(section);
      const grid = section.querySelector('.category-grid');
      for (const p of items) {
        const imgUrl = resolveImageUrl(p.image) || 'https://via.placeholder.com/400x300?text=No+Image';
        const qtyInCart = (CART[String(p.id)] && CART[String(p.id)].qty) || 0;
        const card = document.createElement('div');
        card.className = 'card';
        card.dataset.id = p.id;
        card.innerHTML = `
          <img class="product-img" data-id="${p.id}" src="${imgUrl}" alt="${escapeHtml(p.name || '')}">
          <div class="card-body">
            <h4>${escapeHtml(p.name || 'Untitled')}</h4>
            <div class="meta"><div>${escapeHtml(p.category || '')}</div><div>₹${p.price ?? '—'}</div></div>
            <div class="desc">${escapeHtml(p.description || '')}</div>
            <div class="card-actions">
              <div class="qty-controls">
                <button class="secondary qty-decrease" data-id="${p.id}">-</button>
                <span class="qty" data-id="${p.id}">${qtyInCart}</span>
                <button class="primary qty-increase" data-id="${p.id}">+</button>
              </div>
              <div class="item-buttons">
                <button class="primary add-to-cart" data-id="${p.id}">Add</button>
                <button class="secondary view-details" data-id="${p.id}">View</button>
              </div>
            </div>
          </div>
        `;
        grid.appendChild(card);
      }
      // re-attach delegated listener (safe)
      if (productListEl._hasProductListener) productListEl.removeEventListener('click', productListClickHandler);
      productListEl.addEventListener('click', productListClickHandler);
      productListEl._hasProductListener = true;
      // small helpers
      section.querySelectorAll('.goto-cart').forEach(b => b.addEventListener('click', () => document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth' })));
      section.querySelectorAll('.add-all').forEach(b => b.addEventListener('click', e => addCategoryToCart(e.currentTarget.dataset.cat)));
    });
    categoryFilterEl.appendChild(b);
  }
}

// CART functions
function addToCart(id, qty = 1) {
  const p = PRODUCTS.find(x => String(x.id) === String(id));
  if (!p) return;
  const key = String(id);
  if (!CART[key]) CART[key] = { ...p, qty: 0 };
  CART[key].qty += Number(qty);
  if (CART[key].qty <= 0) delete CART[key];
  saveCart();
  renderCart();
  updateHeaderCartCount();
}

function changeCartQty(id, delta) {
  const key = String(id);
  if (!CART[key]) return;
  CART[key].qty = Math.max(0, (CART[key].qty || 0) + delta);
  if (CART[key].qty === 0) delete CART[key];
  saveCart();
  renderCart();
  updateHeaderCartCount();
}

function addCategoryToCart(cat) {
  const items = PRODUCTS.filter(p => p.category === cat);
  items.forEach(p => addToCart(p.id, 1));
  items.forEach(p => updateQtyDisplay(p.id));
}

function updateQtyDisplay(id) {
  const v = (CART[String(id)] && CART[String(id)].qty) || 0;
  productListEl?.querySelectorAll(`.qty[data-id="${id}"], .qty-num[data-id="${id}"]`).forEach(el => el.textContent = v);
}

// Render cart
function renderCart() {
  if (!cartItemsEl || !cartTotalEl) return;
  cartItemsEl.innerHTML = '';
  const items = Object.values(CART);
  if (items.length === 0) {
    cartItemsEl.innerHTML = '<div class="status">Cart is empty.</div>';
    cartTotalEl.textContent = 'Total: ₹0';
    productListEl?.querySelectorAll('.qty').forEach(el => (el.textContent = '0'));
    updateHeaderCartCount();
    return;
  }
  let total = 0;
  for (const it of items) {
    total += (Number(it.price) || 0) * (it.qty || 0);
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <img src="${resolveImageUrl(it.image)}" alt="${escapeHtml(it.name)}">
      <div class="info">
        <div><strong>${escapeHtml(it.name)}</strong></div>
        <div>₹${it.price} × ${it.qty} = ₹${(Number(it.price)||0)*(it.qty||0)}</div>
        <div class="qty">
          <button class="secondary qty-decrease" data-id="${it.id}">-</button>
          <span>${it.qty}</span>
          <button class="secondary qty-increase" data-id="${it.id}">+</button>
          <button class="secondary remove-item" data-id="${it.id}">Remove</button>
        </div>
      </div>`;
    cartItemsEl.appendChild(el);
  }
  cartTotalEl.textContent = `Total: ₹${total}`;

  cartItemsEl.querySelectorAll('.qty-increase').forEach(b => b.addEventListener('click', e => { addToCart(e.currentTarget.dataset.id, 1); updateQtyDisplay(e.currentTarget.dataset.id); }));
  cartItemsEl.querySelectorAll('.qty-decrease').forEach(b => b.addEventListener('click', e => { changeCartQty(e.currentTarget.dataset.id, -1); updateQtyDisplay(e.currentTarget.dataset.id); }));
  cartItemsEl.querySelectorAll('.remove-item').forEach(b => b.addEventListener('click', e => { delete CART[e.currentTarget.dataset.id]; saveCart(); renderCart(); updateHeaderCartCount(); }));
  updateHeaderCartCount();
}

// Buttons
clearCartBtn?.addEventListener('click', () => { CART = {}; saveCart(); renderCart(); updateHeaderCartCount(); });
gotoCheckoutBtn?.addEventListener('click', () => document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth' }));

// Checkout
checkoutForm?.addEventListener('submit', e => {
  e.preventDefault();
  const items = Object.values(CART);
  if (items.length === 0) { orderResult && (orderResult.textContent = 'Cart empty. Add products first.'); return; }
  const form = new FormData(checkoutForm);
  const payload = { customer: Object.fromEntries(form.entries()), items, total: items.reduce((s, it) => s + (Number(it.price) || 0) * (it.qty || 0), 0) };
  console.log('Order payload', payload);
  orderResult && (orderResult.textContent = 'Order placed successfully! 🎉');
  CART = {}; saveCart(); renderCart(); checkoutForm.reset();
});

// Animation (button-based cloned image)
function animateAddFromButton(btn) {
  if (!btn || !cartBtn) return;
  const card = btn.closest('.card');
  const img = card?.querySelector('img.product-img') || card?.querySelector('img');
  if (!img) return;
  const clone = img.cloneNode(true);
  const imgRect = img.getBoundingClientRect();
  const cartRect = cartBtn.getBoundingClientRect();
  clone.style.position = 'fixed';
  clone.style.left = imgRect.left + 'px';
  clone.style.top = imgRect.top + 'px';
  clone.style.width = imgRect.width + 'px';
  clone.style.height = imgRect.height + 'px';
  clone.style.transition = 'transform .7s ease, opacity .7s ease';
  clone.style.zIndex = 9999;
  document.body.appendChild(clone);
  requestAnimationFrame(() => {
    const dx = (cartRect.left + cartRect.width / 2) - (imgRect.left + imgRect.width / 2);
    const dy = (cartRect.top + cartRect.height / 2) - (imgRect.top + imgRect.height / 2);
    clone.style.transform = `translate(${dx}px, ${dy}px) scale(0.15)`;
    clone.style.opacity = '0.5';
  });
  setTimeout(() => clone.remove(), 800);
}

// Auth & modals (minimal)
function setupAuthUI() {
  const loginBtn = document.getElementById('loginBtn');
  const registerBtn = document.getElementById('registerBtn');
  const logoutBtn = document.getElementById('logoutBtn');
  const userGreeting = document.getElementById('userGreeting');
  const user = localStorage.getItem('snack_user');
  if (user && userGreeting) {
    userGreeting.textContent = `Hi, ${user}`;
    loginBtn && (loginBtn.style.display = 'none');
    registerBtn && (registerBtn.style.display = 'none');
    logoutBtn && (logoutBtn.style.display = 'inline-block');
  }
  loginBtn?.addEventListener('click', () => openModal('loginModal'));
  registerBtn?.addEventListener('click', () => openModal('registerModal'));
  logoutBtn?.addEventListener('click', () => { localStorage.removeItem('snack_user'); location.reload(); });

  document.getElementById('loginForm')?.addEventListener('submit', e => { e.preventDefault(); const email = new FormData(e.target).get('email') || 'User'; localStorage.setItem('snack_user', email); closeModal('loginModal'); setupAuthUI(); });
  document.getElementById('registerForm')?.addEventListener('submit', e => { e.preventDefault(); const email = new FormData(e.target).get('email') || 'User'; localStorage.setItem('snack_user', email); closeModal('registerModal'); setupAuthUI(); });
  document.getElementById('openRegister')?.addEventListener('click', e => { e.preventDefault(); closeModal('loginModal'); openModal('registerModal'); });
}

function setupModals() {
  document.querySelectorAll('.modal .close').forEach(b => b.addEventListener('click', e => e.currentTarget.closest('.modal')?.setAttribute('aria-hidden', 'true')));
  document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) m.setAttribute('aria-hidden', 'true'); }));
}
function openModal(id) { document.getElementById(id)?.setAttribute('aria-hidden', 'false'); }
function closeModal(id) { document.getElementById(id)?.setAttribute('aria-hidden', 'true'); }

updateHeaderCartCount();