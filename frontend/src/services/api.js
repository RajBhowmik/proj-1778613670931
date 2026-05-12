const API_BASE = "/api";

function getHeaders() {
  const headers = { "Content-Type": "application/json" };
  const token = localStorage.getItem("pickcraft_token");
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: getHeaders(),
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

// Auth
export function register(email, password, name) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
}

export function login(email, password) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function getMe() {
  return request("/auth/me");
}

// Taste Profile
export function getTasteProfile() {
  return request("/taste-profile");
}

export function updateTasteProfile(data) {
  return request("/taste-profile", {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

// Products
export function getProducts(params = {}) {
  const query = new URLSearchParams(params).toString();
  return request(`/products${query ? `?${query}` : ""}`);
}

export function getProduct(id) {
  return request(`/products/${id}`);
}

// Brands
export function getBrands() {
  return request("/brands");
}

export function getBrand(id) {
  return request(`/brands/${id}`);
}

// Categories
export function getCategories() {
  return request("/categories");
}

// Smart Pick
export function getSmartPicks() {
  return request("/smart-pick", { method: "POST" });
}

// Collections
export function getCollections() {
  return request("/collections");
}

export function createCollection(data) {
  return request("/collections", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getCollection(id) {
  return request(`/collections/${id}`);
}

export function updateCollection(id, data) {
  return request(`/collections/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteCollection(id) {
  return request(`/collections/${id}`, { method: "DELETE" });
}

export function addToCollection(collectionId, productId) {
  return request(`/collections/${collectionId}/items`, {
    method: "POST",
    body: JSON.stringify({ productId }),
  });
}

export function removeFromCollection(collectionId, itemId) {
  return request(`/collections/${collectionId}/items/${itemId}`, {
    method: "DELETE",
  });
}

// Price Alerts
export function getPriceAlerts() {
  return request("/price-alerts");
}

export function createPriceAlert(productId, targetPrice) {
  return request("/price-alerts", {
    method: "POST",
    body: JSON.stringify({ productId, targetPrice }),
  });
}

export function deletePriceAlert(id) {
  return request(`/price-alerts/${id}`, { method: "DELETE" });
}

// Orders
export function getOrders() {
  return request("/orders");
}

export function createOrder(items) {
  return request("/orders", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
}

export function getOrder(id) {
  return request(`/orders/${id}`);
}

export function reorder(orderId) {
  return request(`/orders/${orderId}/reorder`, { method: "POST" });
}

// Shelves
export function getShelves() {
  return request("/shelves");
}

export function createShelf(data) {
  return request("/shelves", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function getShelf(id) {
  return request(`/shelves/${id}`);
}

export function updateShelf(id, data) {
  return request(`/shelves/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export function deleteShelf(id) {
  return request(`/shelves/${id}`, { method: "DELETE" });
}

export function addToShelf(shelfId, productId, note) {
  return request(`/shelves/${shelfId}/items`, {
    method: "POST",
    body: JSON.stringify({ productId, note }),
  });
}

export function removeFromShelf(shelfId, itemId) {
  return request(`/shelves/${shelfId}/items/${itemId}`, { method: "DELETE" });
}