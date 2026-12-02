const PRODUCTS = [
  { id: 1, name: "Organic Moso Bamboo Cutlery Set", category: "Bamboo & Kitchen", price: 349, ecoScore: 95, plasticSavedG: 180, desc: "Reusable fork, spoon, chopsticks, and straw in a washable linen roll." },
  { id: 2, name: "Recycled Cotton Market Tote", category: "Recycled Goods", price: 299, ecoScore: 92, plasticSavedG: 450, desc: "Sturdy 100% post-consumer recycled cotton bag rated up to 12 kg." },
  { id: 3, name: "Plantable Seed Paper Notebook", category: "Sustainable Stationery", price: 229, ecoScore: 94, plasticSavedG: 95, desc: "Acid-free recycled pages with wildflower seed cover that sprouts when planted." },
  { id: 4, name: "Cold-Process Neem & Tulsi Soap Bar", category: "Home & Self-Care", price: 179, ecoScore: 90, plasticSavedG: 120, desc: "Zero-palm-oil bathing bar wrapped in compostable kraft paper." },
  { id: 5, name: "Borosilicate Glass & Bamboo Bottle", category: "Bamboo & Kitchen", price: 549, ecoScore: 93, plasticSavedG: 600, desc: "Odor-free 750 ml glass bottle protected by a natural bamboo sleeve." },
  { id: 6, name: "Reclaimed PET Desk Organizer", category: "Recycled Goods", price: 449, ecoScore: 89, plasticSavedG: 320, desc: "Modular stationery tray crafted from upcycled plastic bottles." }
];

let state = {
  cart: [],
  orders: [],
  plasticSavedTotalG: 14820,
  carbonOffsetKg: 312
};

const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");

function formatINR(num) {
  return "₹" + Number(num).toLocaleString("en-IN");
}

function getFilteredProducts() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = categoryFilter.value;
  const sort = sortSelect.value;

  let list = PRODUCTS.filter((p) => {
    const matchesCat = cat === "all" || p.category === cat;
    const matchesQ = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
    return matchesCat && matchesQ;
  });

  if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (sort === "eco-desc") list.sort((a, b) => b.ecoScore - a.ecoScore);
  return list;
}

function renderProducts() {
  const items = getFilteredProducts();
  if (!items.length) {
    productGrid.innerHTML = `<p class="muted">No eco products match your current filter.</p>`;
    return;
  }
  productGrid.innerHTML = items.map((p) => `
    <article class="card">
      <div>
        <div class="card-top">
          <span class="tag">${p.category}</span>
          <span class="eco-score">Eco ${p.ecoScore}/100</span>
        </div>
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
      </div>
      <div>
        <div class="price-row">
          <span class="price">${formatINR(p.price)}</span>
          <span class="small-note">Saves ${p.plasticSavedG}g plastic</span>
        </div>
        <div class="card-actions">
          <button class="btn btn-secondary" onclick="openDetail(${p.id})">Details</button>
          <button class="btn btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>
    </article>
  `).join("");
}

function addToCart(id) {
  const prod = PRODUCTS.find((item) => item.id === id);
  if (!prod) return;
  const existing = state.cart.find((c) => c.id === id);
  if (existing) existing.qty += 1;
  else state.cart.push({ ...prod, qty: 1 });
  renderCart();
}

function changeQty(id, delta) {
  const item = state.cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((c) => c.id !== id);
  renderCart();
}

function renderCart() {
  const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const plastic = state.cart.reduce((sum, item) => sum + item.plasticSavedG * item.qty, 0);

  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartSubtotal").textContent = formatINR(subtotal);
  document.getElementById("cartPlastic").textContent = `${plastic} g`;

  const container = document.getElementById("cartItems");
  if (!state.cart.length) {
    container.innerHTML = `<p class="muted">Your eco bag is empty.</p>`;
    return;
  }
  container.innerHTML = state.cart.map((item) => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong><br />
        <span class="small-note">${formatINR(item.price)} each</span>
      </div>
      <div>
        <button class="btn btn-secondary" onclick="changeQty(${item.id}, -1)">-</button>
        <span style="margin:0 6px;">${item.qty}</span>
        <button class="btn btn-secondary" onclick="changeQty(${item.id}, 1)">+</button>
      </div>
    </div>
  `).join("");
}

function openDetail(id) {
  const p = PRODUCTS.find((item) => item.id === id);
  if (!p) return;
  document.getElementById("modalContent").innerHTML = `
    <span class="tag">${p.category} • Eco Score ${p.ecoScore}/100</span>
    <h3>${p.name}</h3>
    <p>${p.desc}</p>
    <p><strong>Sustainability Impact:</strong> Prevents ~${p.plasticSavedG} g of single-use plastic waste per unit and ships in 100% recyclable cardboard.</p>
    <p><strong>Price:</strong> ${formatINR(p.price)}</p>
    <div class="card-actions">
      <button class="btn btn-primary" onclick="addToCart(${p.id}); closeModal();">Add to Cart</button>
      <button class="btn btn-secondary" onclick="closeModal()">Close</button>
    </div>
  `;
  document.getElementById("detailModal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("detailModal").classList.add("hidden");
}

document.getElementById("openCartBtn").addEventListener("click", () => {
  document.getElementById("cartDrawer").classList.remove("hidden");
});
document.getElementById("closeCartBtn").addEventListener("click", () => {
  document.getElementById("cartDrawer").classList.add("hidden");
});
document.getElementById("drawerCheckoutBtn").addEventListener("click", () => {
  document.getElementById("cartDrawer").classList.add("hidden");
  document.getElementById("account").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("detailModal").addEventListener("click", (e) => {
  if (e.target.id === "detailModal") closeModal();
});

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);
sortSelect.addEventListener("change", renderProducts);

document.getElementById("newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("newsletterEmail").value.trim();
  document.getElementById("newsletterMsg").textContent = `Subscribed ${email} for monthly sustainability guides & offers.`;
  e.target.reset();
});

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!state.cart.length) {
    document.getElementById("checkoutMsg").textContent = "Please add at least one product to your cart first.";
    return;
  }
  const name = document.getElementById("custName").value.trim();
  const promo = document.getElementById("promoCode").value.trim().toUpperCase();
  let total = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const savedPlastic = state.cart.reduce((s, i) => s + i.plasticSavedG * i.qty, 0);
  if (promo === "GREEN10") total = Math.round(total * 0.9);

  state.plasticSavedTotalG += savedPlastic;
  state.carbonOffsetKg += Math.max(1, Math.round(savedPlastic / 150));
  document.getElementById("plasticSavedStat").textContent = `${state.plasticSavedTotalG.toLocaleString("en-IN")} g`;
  document.getElementById("carbonOffsetStat").textContent = `${state.carbonOffsetKg} kg`;

  const orderId = "VK-" + Math.floor(1000 + Math.random() * 9000);
  state.orders.unshift({ id: orderId, name, total });
  document.getElementById("orderHistory").innerHTML = `
    <h4>Recent Orders</h4>
    <ul class="review-list">
      ${state.orders.map((o) => `<li><strong>#${o.id}</strong> — ${o.name} (${formatINR(o.total)})</li>`).join("")}
    </ul>
  `;

  document.getElementById("checkoutMsg").textContent =
    `Order ${orderId} confirmed for ${name}! Total: ${formatINR(total)} (Plastic avoided: ${savedPlastic}g).`;
  state.cart = [];
  renderCart();
  e.target.reset();
});

renderProducts();
renderCart();