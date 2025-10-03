let cart = [];

// Add to Cart
function addToCart(name, price) {
  cart.push({ name, price });
  updateCart();
  alert(`${name} added to cart`);
}

// Update Cart Sidebar
function updateCart() {
  const cartItems = document.getElementById("cartItems");
  const cartCount = document.getElementById("cartCount");
  cartItems.innerHTML = "";
  cart.forEach((item, index) => {
    const li = document.createElement("li");
    li.classList.add("d-flex", "justify-content-between", "align-items-center", "mb-2");
    li.innerHTML = `
      ${item.name} - ₹${item.price}
      <button class="btn btn-sm btn-danger" onclick="removeFromCart(${index})">Remove</button>
    `;
    cartItems.appendChild(li);
  });
  cartCount.textContent = cart.length;
}

// Remove item from cart
function removeFromCart(index) {
  cart.splice(index, 1);
  updateCart();
}

// Toggle cart sidebar
function toggleCart() {
  document.getElementById("cartSidebar").classList.toggle("open");
}

// Select product directly (Place Order)
function selectProduct(name, price) {
  document.getElementById("selectedProductName").value = name;
  document.getElementById("selectedProductPrice").value = price;
  document.getElementById("selectedProductText").textContent = `${name} — ₹${price}`;
  new bootstrap.Modal(document.getElementById("orderModal")).show();
}

// Open modal from cart
function openCartOrderModal() {
  document.getElementById("selectedProductText").textContent = `You are ordering ${cart.length} item(s).`;
  new bootstrap.Modal(document.getElementById("orderModal")).show();
}

// Submit order
function submitOrder(event) {
  event.preventDefault();
  alert("Order placed successfully!");
  cart = [];
  updateCart();
  bootstrap.Modal.getInstance(document.getElementById("orderModal")).hide();
}

// 🔎 Search Function
function filterProducts() {
  const searchValue = document.getElementById("searchBar").value.toLowerCase();
  const products = document.querySelectorAll(".card");

  products.forEach(product => {
    const title = product.querySelector(".card-title").textContent.toLowerCase();
    const description = product.querySelector(".card-text").textContent.toLowerCase();
    if (title.includes(searchValue) || description.includes(searchValue)) {
      product.parentElement.style.display = "block";  // Show matched
    } else {
      product.parentElement.style.display = "none";   // Hide not matched
    }
  });
}
