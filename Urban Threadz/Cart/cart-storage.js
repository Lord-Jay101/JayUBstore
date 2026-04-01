const KEY_PREFIX = "urbanThreadz_cart_";

export function getCart(uid) {
  if (!uid) return [];
  try {
    const raw = localStorage.getItem(KEY_PREFIX + uid);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveCart(uid, items) {
  if (!uid) return;
  localStorage.setItem(KEY_PREFIX + uid, JSON.stringify(items));
}

export function addToCart(uid, item) {
  const cart = getCart(uid);
  const existing = cart.find((line) => line.id === item.id);
  if (existing) {
    existing.qty = (existing.qty || 1) + 1;
  } else {
    cart.push({
      id: item.id,
      name: item.name,
      price: item.price,
      imageURL: item.imageURL,
      qty: 1,
    });
  }
  saveCart(uid, cart);
}

export function removeLine(uid, productId) {
  const cart = getCart(uid).filter((line) => line.id !== productId);
  saveCart(uid, cart);
}

export function changeQuantity(uid, productId, delta) {
  const cart = getCart(uid);
  const line = cart.find((l) => l.id === productId);
  if (!line) return;
  const next = (line.qty || 1) + delta;
  if (next < 1) {
    removeLine(uid, productId);
  } else {
    line.qty = next;
    saveCart(uid, cart);
  }
}
