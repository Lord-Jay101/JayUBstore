import { db, auth } from "../Database/firebase.js";
import { collection, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { addToCart } from "../Cart/cart-storage.js";

const container = document.getElementById("products");
const searchInput = document.getElementById("shop-search-input");
const categoryLinks = document.querySelectorAll(".category-link");

const CATEGORY_FILTERS = {
  sneakers: ["sneaker", "sneakers"],
  hoodies: ["hoodie", "hoodies"],
  "t-shirts": ["t-shirt", "t-shirts", "tshirt", "tshirts", "tee", "tees"],
  accessories: ["accessory", "accessories"],
};

let selectedCategoryKey = "all";
let allProducts = [];

function escapeHtmlAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;");
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function normalizeCategories(raw) {
  if (raw == null || raw === "") return [];
  if (Array.isArray(raw)) return raw.map((c) => String(c));
  return [String(raw)];
}

function normalizeCategoryToken(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/-/g, "");
}

function productMatchesCategory(product, key) {
  if (!key || key === "all") return true;

  const allowed = CATEGORY_FILTERS[key];
  if (!allowed) return true;

  const allowedNorm = allowed.map(normalizeCategoryToken);
  const cats = normalizeCategories(product.categories ?? product.category).map(
    normalizeCategoryToken
  );

  return cats.some((c) =>
    allowedNorm.some((a) => c === a || c.includes(a) || a.includes(c))
  );
}

function buildSearchBlob(product) {
  const parts = [
    product.name,
    product.description,
    ...normalizeCategories(product.categories ?? product.category),
    String(product.price ?? ""),
  ];
  return parts
    .filter((p) => p != null && p !== "")
    .join(" ")
    .toLowerCase();
}

function matchesQuery(product, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return buildSearchBlob(product).includes(q);
}

function renderProducts(products) {
  container.innerHTML = "";

  products.forEach((product) => {
    const id = product.id;
    const categories = normalizeCategories(product.categories ?? product.category);
    const categoriesJson = JSON.stringify(categories);

    container.innerHTML += `
      <div
        class="product"
        data-id="${escapeHtmlAttr(id)}"
        data-categories="${escapeHtmlAttr(categoriesJson)}"
      >
        <img src="${escapeHtmlAttr(product.imageURL)}" width="150" alt="" />
        <h3>${escapeHtml(product.name)}</h3>
        <p>R${escapeHtml(String(product.price ?? ""))}</p>
        <button type="button" class="add-to-cart-btn">Add to Cart</button>
      </div>
    `;
  });

  if (products.length === 0) {
    container.innerHTML =
      '<p class="products-empty" role="status">No products match your filters.</p>';
  } else {
    updateAddToCartButtons();
  }
}

function updateAddToCartButtons() {
  const user = auth.currentUser;
  container.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
    btn.title = user
      ? "Add this item to your cart"
      : "Sign in to add items";
  });
}

function setActiveCategoryLink(activeLink) {
  categoryLinks.forEach((link) => link.classList.remove("is-active"));
  if (activeLink) activeLink.classList.add("is-active");
}

function applyFilter() {
  const q = searchInput ? searchInput.value : "";
  let list = allProducts.filter((p) => productMatchesCategory(p, selectedCategoryKey));
  list = list.filter((p) => matchesQuery(p, q));
  renderProducts(list);
}

async function loadProducts() {
  const querySnapshot = await getDocs(collection(db, "products"));
  allProducts = [];

  querySnapshot.forEach((docSnap) => {
    allProducts.push({ id: docSnap.id, ...docSnap.data() });
  });

  categoryLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const key = link.dataset.category || "all";
      selectedCategoryKey = key;
      setActiveCategoryLink(link);
      applyFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyFilter);
  }

  applyFilter();

  container.addEventListener("click", onAddToCartClick);
  onAuthStateChanged(auth, () => {
    updateAddToCartButtons();
  });
}

function onAddToCartClick(e) {
  const btn = e.target.closest(".add-to-cart-btn");
  if (!btn || btn.disabled) return;
  const user = auth.currentUser;
  if (!user) {
    window.location.href = "../Login/login.html";
    return;
  }
  const card = btn.closest(".product");
  if (!card) return;
  const id = card.dataset.id;
  const product = allProducts.find((p) => p.id === id);
  if (!product) return;

  addToCart(user.uid, {
    id: product.id,
    name: product.name,
    price: product.price,
    imageURL: product.imageURL,
  });

  const prev = btn.textContent;
  btn.textContent = "Added ✓";
  btn.disabled = true;
  setTimeout(() => {
    btn.textContent = prev;
    btn.disabled = false;
    updateAddToCartButtons();
  }, 1200);
}

loadProducts();
