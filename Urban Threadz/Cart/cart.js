import { auth } from "../Database/firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getCart, removeLine, changeQuantity } from "./cart-storage.js";

const cartItemsEl = document.getElementById("cart-items");
const totalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("cart-checkout");

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeHtmlAttr(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
    .replace(/</g, "&lt;");
}

function formatMoney(n) {
  const num = Number(n);
  if (Number.isNaN(num)) return "0.00";
  return num.toFixed(2);
}

function setCheckoutEnabled(enabled) {
  if (checkoutBtn) {
    checkoutBtn.disabled = !enabled;
  }
}

function renderCart() {
  if (!cartItemsEl || !totalEl) return;

  const user = auth.currentUser;
  if (!user) {
    cartItemsEl.innerHTML =
      '<p class="cart-empty">Sign in to add items to your cart and view them here.</p>';
    totalEl.textContent = "R0.00";
    setCheckoutEnabled(false);
    return;
  }

  const items = getCart(user.uid);
  if (items.length === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    totalEl.textContent = "R0.00";
    setCheckoutEnabled(false);
    return;
  }

  setCheckoutEnabled(true);

  let total = 0;
  cartItemsEl.innerHTML = items
    .map((line) => {
      const qty = line.qty || 1;
      const price = Number(line.price);
      const lineTotal = (Number.isNaN(price) ? 0 : price) * qty;
      total += lineTotal;
      const idAttr = escapeHtmlAttr(line.id);
      return `
        <div class="cart-line" data-product-id="${idAttr}">
          <img src="${escapeHtmlAttr(line.imageURL)}" width="72" height="72" alt="" />
          <div class="cart-line-middle">
            <p class="cart-line-name">${escapeHtml(line.name)}</p>
            <p class="cart-line-unit">R${formatMoney(price)} each</p>
            <div class="cart-qty" role="group" aria-label="Quantity for ${escapeHtmlAttr(line.name)}">
              <button type="button" class="cart-qty-btn" data-action="decrease" aria-label="Decrease quantity">−</button>
              <span class="cart-qty-num">${qty}</span>
              <button type="button" class="cart-qty-btn" data-action="increase" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <div class="cart-line-end">
            <p class="cart-line-sub">R${formatMoney(lineTotal)}</p>
            <button type="button" class="cart-remove-btn" data-action="remove">Remove</button>
          </div>
        </div>
      `;
    })
    .join("");

  totalEl.textContent = `R${formatMoney(total)}`;
}

function onCartItemsClick(e) {
  const btn = e.target.closest(".cart-qty-btn, .cart-remove-btn");
  if (!btn || !cartItemsEl.contains(btn)) return;

  const lineEl = btn.closest(".cart-line");
  if (!lineEl) return;

  const productId = lineEl.dataset.productId;
  const user = auth.currentUser;
  if (!user || !productId) return;

  const action = btn.dataset.action;
  if (action === "remove") {
    removeLine(user.uid, productId);
  } else if (action === "increase") {
    changeQuantity(user.uid, productId, 1);
  } else if (action === "decrease") {
    changeQuantity(user.uid, productId, -1);
  }

  renderCart();
}

if (cartItemsEl) {
  cartItemsEl.addEventListener("click", onCartItemsClick);
}

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    if (checkoutBtn.disabled) return;
    const user = auth.currentUser;
    if (!user || getCart(user.uid).length === 0) return;
    window.alert("Thanks! Payment and checkout will be available in a future update.");
  });
}

onAuthStateChanged(auth, renderCart);
