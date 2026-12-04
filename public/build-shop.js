const PRICE = 28;

const form = document.getElementById("product-form");
const quantityInput = document.getElementById("quantity");
const totalDisplay = document.getElementById("live-total");
const sizeError = document.getElementById("size-error");
const quantityError = document.getElementById("quantity-error");

const bagCount = document.getElementById("bag-count");
const bagStatus = document.getElementById("bag-status");
const bagItems = document.getElementById("bag-items");
const clearBagButton = document.getElementById("clear-bag");

const customerName = document.getElementById("customer-name");
const placeOrderButton = document.getElementById("place-order");
const orderMessage = document.getElementById("order-message");
const orderHistory = document.getElementById("order-history");

let bag = null;

const orderStorageKey = window.location.pathname.includes("build-b")
  ? "offhourOrdersBuildB"
  : "offhourOrdersBuildA";

function updateTotal() {
  const quantity = Number(quantityInput.value);

  if (quantity >= 1 && quantity <= 5) {
    totalDisplay.textContent = `$${(PRICE * quantity).toFixed(2)}`;
  }
}

function renderBag() {
  bagItems.innerHTML = "";

  if (!bag) {
    bagCount.textContent = "0";
    bagStatus.textContent =
      "Your demo bag is empty. Choose a size and quantity to try it.";
    clearBagButton.disabled = true;
    return;
  }

  bagCount.textContent = bag.quantity;

  bagStatus.textContent = "Your demo shirt is ready for checkout.";

  const item = document.createElement("li");

  item.textContent =
    `White T-Shirt — Size ${bag.size} — Quantity ${bag.quantity} — Total $${bag.total.toFixed(2)}`;

  bagItems.appendChild(item);

  clearBagButton.disabled = false;
}

function getOrders() {
  return JSON.parse(localStorage.getItem(orderStorageKey) || "[]");
}

function saveOrders(orders) {
  localStorage.setItem(orderStorageKey, JSON.stringify(orders));
}

function renderOrders() {
  const orders = getOrders();

  if (orders.length === 0) {
    orderHistory.innerHTML = "<p>No demo orders yet.</p>";
    return;
  }

  orderHistory.innerHTML = orders
    .map(
      (order) => `
        <article class="order-record">
          <p><strong>Reference:</strong> ${order.reference}</p>
          <p><strong>Size:</strong> ${order.size}</p>
          <p><strong>Quantity:</strong> ${order.quantity}</p>
          <p><strong>Total:</strong> $${order.total.toFixed(2)}</p>
        </article>
      `
    )
    .join("");
}

quantityInput.addEventListener("input", updateTotal);

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const selectedSize =
    document.querySelector('input[name="size"]:checked');

  const quantity = Number(quantityInput.value);

  sizeError.hidden = true;
  quantityError.hidden = true;

  if (!selectedSize) {
    sizeError.hidden = false;
    return;
  }

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 5
  ) {
    quantityError.hidden = false;
    return;
  }

  bag = {
    size: selectedSize.value,
    quantity: quantity,
    total: PRICE * quantity
  };

  renderBag();

  document
    .getElementById("demo-bag")
    .scrollIntoView({ behavior: "smooth" });
});

clearBagButton.addEventListener("click", function () {
  bag = null;
  renderBag();
  orderMessage.textContent = "";
});

placeOrderButton.addEventListener("click", function () {
  if (!bag) {
    orderMessage.textContent =
      "Add a shirt to your demo bag before placing an order.";
    return;
  }

  if (!customerName.value.trim()) {
    orderMessage.textContent =
      "Enter a fake demo customer name.";
    return;
  }

  const reference =
    "OFF-" + Math.floor(100000 + Math.random() * 900000);

  const order = {
    reference: reference,
    size: bag.size,
    quantity: bag.quantity,
    total: bag.total
  };

  const orders = getOrders();

  orders.unshift(order);

  saveOrders(orders);
  renderOrders();

  orderMessage.textContent =
    `Demo order placed. Reference ${reference}. Total $${bag.total.toFixed(2)}.`;

  bag = null;

  renderBag();

  customerName.value = "";
});

updateTotal();
renderBag();
renderOrders();
