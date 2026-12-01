const productsContainer = document.getElementById("products-container");
const cartCount = document.getElementById("cart-count");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");

// Get cart from localStorage
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Fetch products
async function getProducts() {
  if (!productsContainer) return;

  const response = await fetch("https://fakestoreapi.com/products");

  const products = await response.json();

  displayProducts(products);
}

// Display products

function displayProducts(products) {
  productsContainer.innerHTML = "";

  products.forEach((product) => {
    const card = document.createElement("div");

    card.className = "product-card";

    card.innerHTML = `
            <a href="product.html?id=${product.id}" class="product-link">

                <img src="${product.image}" alt="${product.title}">

                <h3>${product.title}</h3>

                <p>Price: $${product.price}</p>

            </a>

            <button onclick="addToCart(${product.id})">
                Add to Cart
            </button>
        `;

    productsContainer.appendChild(card);
  });
}

async function getProductDetails() {
  const productDetails = document.getElementById("product-details");

  if (!productDetails) return;

  // Get product ID from URL
  const params = new URLSearchParams(window.location.search);

  const productId = params.get("id");

  // Fetch selected product
  const response = await fetch(
    `https://fakestoreapi.com/products/${productId}`,
  );

  const product = await response.json();

  // Display product details
  productDetails.innerHTML = `

        <img src="${product.image}" alt="${product.title}">

        <div class="product-info">

            <h1>${product.title}</h1>

            <p class="category">${product.category}</p>

            <p class="price">$${product.price}</p>

            <p class="description">
                ${product.description}
            </p>

            <button onclick="addToCart(${product.id})">
                Add to Cart
            </button>

        </div>

    `;
}

// Add product to cart
function addToCart(productId) {
  const product = cart.find((item) => item.id === productId);

  if (product) {
    product.quantity++;
  } else {
    cart.push({
      id: productId,
      quantity: 1,
    });
  }

  saveCart();
}

// Save cart
function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));

  updateCartCount();

  displayCart();
}

// Update cart count
function updateCartCount() {
  const count = cart.reduce((total, item) => {
    return total + item.quantity;
  }, 0);

  if (cartCount) {
    cartCount.innerText = count;
  }
}

// Display cart items
async function displayCart() {
  if (!cartItems) return;

  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = `
            <p class="empty-cart">Your cart is empty.</p>
        `;

    cartTotal.innerText = "0.00";

    return;
  }

  const response = await fetch("https://fakestoreapi.com/products");

  const products = await response.json();

  let total = 0;

  cart.forEach((item) => {
    const product = products.find((p) => p.id === item.id);

    if (!product) return;

    const itemTotal = product.price * item.quantity;

    total += itemTotal;

    const div = document.createElement("div");

    div.className = "cart-item";

    div.innerHTML = `
            <img src="${product.image}" alt="${product.title}">

            <div class="cart-item-details">

                <h3>${product.title}</h3>

                <p>Price: $${product.price}</p>

                <div class="quantity-controls">

                    <button onclick="changeQuantity(${product.id}, -1)">
                        -
                    </button>

                    <span>${item.quantity}</span>

                    <button onclick="changeQuantity(${product.id}, 1)">
                        +
                    </button>

                </div>

            </div>

            <div>
                <p>$${itemTotal.toFixed(2)}</p>

                <button class="remove-btn"
                    onclick="removeFromCart(${product.id})">
                    Remove
                </button>
            </div>
        `;

    cartItems.appendChild(div);
  });

  cartTotal.innerText = total.toFixed(2);
}

// Change quantity
function changeQuantity(productId, change) {
  const product = cart.find((item) => item.id === productId);

  if (!product) return;

  product.quantity += change;

  if (product.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
}

// Remove product
function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);

  saveCart();
}

// Checkout
const checkoutBtn = document.getElementById("checkout-btn");

if (checkoutBtn) {
  checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
    } else {
      alert("Order placed successfully!");

      cart = [];

      saveCart();
    }
  });
}

updateCartCount();

getProducts();

displayCart();

getProductDetails();
