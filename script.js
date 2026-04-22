const menuItems = [
  {
    id: 1,
    name: "Smoky Paneer Tikka Pizza",
    category: "Main Course",
    tags: ["Veg", "Popular"],
    description: "Thin crust pizza topped with paneer tikka, onions, and mint drizzle.",
    price: 320,
  },
  {
    id: 2,
    name: "Peri Peri Fries",
    category: "Starters",
    tags: ["Veg", "Crispy"],
    description: "Crisp fries tossed in house peri peri seasoning.",
    price: 140,
  },
  {
    id: 3,
    name: "Grilled Chicken Bowl",
    category: "Main Course",
    tags: ["Non-Veg", "High Protein"],
    description: "Rice bowl with grilled chicken, sauteed vegetables, and garlic sauce.",
    price: 290,
  },
  {
    id: 4,
    name: "Cold Coffee Float",
    category: "Beverages",
    tags: ["Cold", "Sweet"],
    description: "Chilled coffee topped with vanilla ice cream and cocoa dust.",
    price: 110,
  },
  {
    id: 5,
    name: "Veg Hakka Noodles",
    category: "Main Course",
    tags: ["Veg", "Spicy"],
    description: "Wok-tossed noodles with crunchy vegetables and chili garlic sauce.",
    price: 220,
  },
  {
    id: 6,
    name: "Chocolate Lava Cake",
    category: "Desserts",
    tags: ["Dessert", "Popular"],
    description: "Warm chocolate cake with molten center.",
    price: 160,
  },
];

const workflowStages = [
  "Order Placed",
  "Kitchen Preparing",
  "Out for Delivery",
  "Delivered",
];

const menuGrid = document.getElementById("menu-grid");
const categoryFilters = document.getElementById("category-filters");
const tagFilters = document.getElementById("tag-filters");
const searchInput = document.getElementById("search-input");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const subtotalText = document.getElementById("subtotal");
const totalText = document.getElementById("total");
const checkoutForm = document.getElementById("checkout-form");
const checkoutStatus = document.getElementById("checkout-status");
const workflowSteps = document.getElementById("workflow-steps");
const advanceWorkflowBtn = document.getElementById("advance-workflow");
const orderHistory = document.getElementById("order-history");
const clearOrdersBtn = document.getElementById("clear-orders");

let selectedCategory = "All";
let selectedTag = "All";
let cart = [];
let workflowIndex = 0;

const categories = ["All", ...new Set(menuItems.map((item) => item.category))];
const tags = ["All", ...new Set(menuItems.flatMap((item) => item.tags))];

function formatPrice(value) {
  return `Rs ${value}`;
}

function renderFilterButtons(container, items, activeValue, onSelect) {
  container.innerHTML = items
    .map(
      (item) => `
        <button
          type="button"
          class="chip ${item === activeValue ? "active" : ""}"
          data-value="${item}"
        >
          ${item}
        </button>
      `
    )
    .join("");

  [...container.querySelectorAll(".chip")].forEach((button) => {
    button.addEventListener("click", () => onSelect(button.dataset.value));
  });
}

function getFilteredMenu() {
  const query = searchInput.value.trim().toLowerCase();

  return menuItems.filter((item) => {
    const matchCategory = selectedCategory === "All" || item.category === selectedCategory;
    const matchTag = selectedTag === "All" || item.tags.includes(selectedTag);
    const matchQuery =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);

    return matchCategory && matchTag && matchQuery;
  });
}

function renderMenu() {
  const filtered = getFilteredMenu();

  if (!filtered.length) {
    menuGrid.innerHTML = '<div class="menu-card empty-state">No dishes match the current filters.</div>';
    return;
  }

  menuGrid.innerHTML = filtered
    .map(
      (item) => `
        <article class="menu-card">
          <div class="menu-card-top">
            <div>
              <h3>${item.name}</h3>
              <p>${item.category}</p>
            </div>
            <strong>${formatPrice(item.price)}</strong>
          </div>
          <p>${item.description}</p>
          <div>${item.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}</div>
          <button class="primary-btn add-btn" type="button" data-id="${item.id}">Add to Cart</button>
        </article>
      `
    )
    .join("");

  [...document.querySelectorAll(".add-btn")].forEach((button) => {
    button.addEventListener("click", () => addToCart(Number(button.dataset.id)));
  });
}

function addToCart(itemId) {
  const existingItem = cart.find((item) => item.id === itemId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    const sourceItem = menuItems.find((item) => item.id === itemId);
    cart.push({ ...sourceItem, quantity: 1 });
  }

  renderCart();
}

function updateQuantity(itemId, delta) {
  cart = cart
    .map((item) =>
      item.id === itemId ? { ...item, quantity: item.quantity + delta } : item
    )
    .filter((item) => item.quantity > 0);

  renderCart();
}

function renderCart() {
  if (!cart.length) {
    cartItems.innerHTML = '<div class="cart-card empty-state">Your cart is empty.</div>';
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
          <article class="cart-card">
            <div class="cart-card-top">
              <div>
                <h3>${item.name}</h3>
                <p>${formatPrice(item.price)} each</p>
              </div>
              <strong>${formatPrice(item.price * item.quantity)}</strong>
            </div>
            <div class="item-controls">
              <div>
                <button class="qty-btn" type="button" data-action="decrease" data-id="${item.id}">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" type="button" data-action="increase" data-id="${item.id}">+</button>
              </div>
            </div>
          </article>
        `
      )
      .join("");
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryCharge = cart.length ? 40 : 0;
  const total = subtotal + deliveryCharge;

  cartCount.textContent = `${cart.reduce((sum, item) => sum + item.quantity, 0)} items`;
  subtotalText.textContent = formatPrice(subtotal);
  totalText.textContent = formatPrice(total);

  [...document.querySelectorAll(".qty-btn")].forEach((button) => {
    const itemId = Number(button.dataset.id);
    const delta = button.dataset.action === "increase" ? 1 : -1;
    button.addEventListener("click", () => updateQuantity(itemId, delta));
  });
}

function renderWorkflow() {
  workflowSteps.innerHTML = workflowStages
    .map((step, index) => {
      let stateClass = "";
      if (index < workflowIndex) {
        stateClass = "complete";
      } else if (index === workflowIndex) {
        stateClass = "active";
      }

      return `
        <article class="workflow-step ${stateClass}">
          <p class="eyebrow">Step ${index + 1}</p>
          <h3>${step}</h3>
        </article>
      `;
    })
    .join("");
}

function saveOrder(order) {
  const existing = JSON.parse(localStorage.getItem("restaurantOrders") || "[]");
  const updated = [{ ...order, orderedAt: new Date().toLocaleString() }, ...existing].slice(0, 5);
  localStorage.setItem("restaurantOrders", JSON.stringify(updated));
  renderOrderHistory();
}

function renderOrderHistory() {
  const orders = JSON.parse(localStorage.getItem("restaurantOrders") || "[]");

  if (!orders.length) {
    orderHistory.innerHTML = '<div class="order-card empty-state">No orders placed yet.</div>';
    return;
  }

  orderHistory.innerHTML = orders
    .map(
      (order) => `
        <article class="order-card">
          <h3>${order.customerName}</h3>
          <p><strong>Items:</strong> ${order.items}</p>
          <p><strong>Total:</strong> ${formatPrice(order.total)}</p>
          <p><strong>Payment:</strong> ${order.paymentMethod}</p>
          <p><strong>Ordered:</strong> ${order.orderedAt}</p>
        </article>
      `
    )
    .join("");
}

function handleCategorySelect(value) {
  selectedCategory = value;
  renderFilterButtons(categoryFilters, categories, selectedCategory, handleCategorySelect);
  renderMenu();
}

function handleTagSelect(value) {
  selectedTag = value;
  renderFilterButtons(tagFilters, tags, selectedTag, handleTagSelect);
  renderMenu();
}

renderFilterButtons(categoryFilters, categories, selectedCategory, handleCategorySelect);
renderFilterButtons(tagFilters, tags, selectedTag, handleTagSelect);

searchInput.addEventListener("input", renderMenu);

checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!cart.length) {
    checkoutStatus.textContent = "Add at least one item before placing the order.";
    checkoutStatus.className = "status-text error";
    return;
  }

  const formData = Object.fromEntries(new FormData(checkoutForm).entries());
  if (!/^\d{10}$/.test(formData.phone.trim())) {
    checkoutStatus.textContent = "Enter a valid 10-digit mobile number.";
    checkoutStatus.className = "status-text error";
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + 40;

  saveOrder({
    ...formData,
    items: cart.map((item) => `${item.name} x${item.quantity}`).join(", "),
    total,
  });

  cart = [];
  workflowIndex = 0;
  renderCart();
  renderWorkflow();
  checkoutForm.reset();
  checkoutStatus.textContent = "Order placed successfully. Use Advance Status to simulate delivery flow.";
  checkoutStatus.className = "status-text success";
});

advanceWorkflowBtn.addEventListener("click", () => {
  workflowIndex = (workflowIndex + 1) % workflowStages.length;
  renderWorkflow();
});

clearOrdersBtn.addEventListener("click", () => {
  localStorage.removeItem("restaurantOrders");
  renderOrderHistory();
});

renderMenu();
renderCart();
renderWorkflow();
renderOrderHistory();
