
const productContainer = document.getElementById("product-container");
const searchInput = document.getElementById("search-input");
const productCount = document.getElementById("product-count");
const cartCount = document.getElementById("cart-count");
const filterButtons = document.querySelectorAll(".filter-button");

const imageMap = {
    electronics: [
        "images/electronics.jpg",
        "images/electronics1.jpg",
        "images/electronics2.jpg",
        "images/electronics3.jpg",
        "images/electronics4.jpg",
        "images/electronics5.jpg",
        "images/electronics6.jpg",
        "images/electronics7.jpg"
    ],
    office: [
        "images/Office.jpg",
        "images/office1.jpg",
        "images/office2.jpg",
        "images/office3.jpg",
        "images/office4.jpg",
        "images/office5.jpg",
        "images/office6.jpg",
        "images/office7.jpg"
    ],
    accessories: [
        "images/accessories.jpg",
        "images/accessories1.jpg",
        "images/accessories2.jpg",
        "images/accessories3.jpg",
        "images/accessories4.jpg",
        "images/accessories5.jpg",
        "images/accessories6.jpg",
        "images/accessories7.jpg"
    ],
    home: [
        "images/home.jpg",
        "images/home1.jpg"
    ]
};

let products = [];
let selectedCategory = "All";
let cart = [];

function parseCSV(csvText) {
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];

        if (char === '"') {
            if (insideQuotes && csvText[i + 1] === '"') {
                value += '"';
                i++;
            } else {
                insideQuotes = !insideQuotes;
            }
        } else if (char === "," && !insideQuotes) {
            row.push(value.trim());
            value = "";
        } else if ((char === "\n" || char === "\r") && !insideQuotes) {
            if (value || row.length) {
                row.push(value.trim());
                rows.push(row);
                row = [];
                value = "";
            }

            if (char === "\r" && csvText[i + 1] === "\n") i++;
        } else {
            value += char;
        }
    }

    if (value || row.length) {
        row.push(value.trim());
        rows.push(row);
    }

    const headers = rows.shift().map(header => header.trim());

    return rows.map(values => {
        const product = {};

        headers.forEach((header, index) => {
            product[header] = values[index] ?? "";
        });

        return product;
    });
}

function assignProductImages(productList) {
    const categoryIndexes = {};

    productList.forEach((product, index) => {
        product.cartKey = `${product.product_id}-${index}`;

        const category = product.category.toLowerCase();
        const images = imageMap[category] || [];
        const imageIndex = categoryIndexes[category] || 0;

        product.image = images.length
            ? images[imageIndex % images.length]
            : "";

        categoryIndexes[category] = imageIndex + 1;
    });
}

function getStock(product) {
    return Number(product.stock);
}

function getPrice(product) {
    return Number(product.price);
}

function getCartQuantity(cartKey) {
    const item = cart.find(item => item.cartKey === cartKey);
    return item ? item.quantity : 0;
}

function renderProducts() {
    const searchText = searchInput.value.toLowerCase();

    const filteredProducts = products.filter(product => {
        const matchesCategory =
            selectedCategory === "All" ||
            product.category.toLowerCase() === selectedCategory.toLowerCase();

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.product_id.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    productCount.textContent = filteredProducts.length;
    productContainer.innerHTML = "";

    if (filteredProducts.length === 0) {
        productContainer.innerHTML =
            "<p class='empty-message'>No products found.</p>";
        return;
    }

    filteredProducts.forEach(product => {
        const stock = getStock(product);
        const price = getPrice(product);
        const quantity = getCartQuantity(product.cartKey);

        const validProduct =
            Number.isFinite(stock) && stock >= 0 &&
            Number.isFinite(price) && price >= 0;

        const card = document.createElement("div");
        card.className = "product-card";

        card.innerHTML = `
            <img class="product-image"
                 src="${product.image}"
                 alt="${product.name}"
                 onerror="this.style.display='none'">

            <div class="product-details">
                <p class="product-category">${product.category}</p>
                <h3>${product.name}</h3>
                <p>Product ID: ${product.product_id}</p>
                <p class="product-price">₹${price.toFixed(2)}</p>

                <p class="${stock > 0 ? "in-stock" : "out-of-stock"}">
                    ${stock > 0 ? `Stock: ${stock}` : "Out of stock"}
                </p>

                <button class="add-button"
                    data-cart-key="${product.cartKey}"
                    ${!validProduct || stock <= quantity ? "disabled" : ""}>
                    ${stock <= quantity && stock > 0
                        ? "Stock Limit Reached"
                        : "Add to Cart"}
                </button>
            </div>
        `;

        productContainer.appendChild(card);
    });
}

function createCartSection() {
    const cartSection = document.createElement("section");
    cartSection.id = "cart-section";
    cartSection.className = "cart-section";

    cartSection.innerHTML = `
        <div class="cart-heading">
            <h2>Your Shopping Cart</h2>
            <button id="close-cart" class="close-cart">Close</button>
        </div>

        <div id="cart-items"></div>

        <div class="cart-summary">
            <h3>Subtotal: <span id="cart-subtotal">₹0.00</span></h3>
        </div>
    `;

    const footer = document.querySelector("footer");

    if (footer) {
        document.body.insertBefore(cartSection, footer);
    } else {
        document.body.appendChild(cartSection);
    }

    cartSection.style.display = "none";

    document.getElementById("close-cart").addEventListener("click", () => {
        cartSection.style.display = "none";
    });
}

function renderCart() {
    const cartItemsContainer = document.getElementById("cart-items");
    const subtotalElement = document.getElementById("cart-subtotal");

    cartItemsContainer.innerHTML = "";

    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity, 0
    );

    cartCount.textContent = totalQuantity;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML =
            "<p class='empty-message'>Your cart is empty.</p>";

        subtotalElement.textContent = "₹0.00";
        return;
    }

    let subtotal = 0;

    cart.forEach(item => {
        const lineTotal = getPrice(item) * item.quantity;
        subtotal += lineTotal;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>₹${getPrice(item).toFixed(2)} each</p>
                <p>Line total: ₹${lineTotal.toFixed(2)}</p>
            </div>

            <div class="quantity-controls">
                <button class="quantity-button"
                    data-action="decrease"
                    data-cart-key="${item.cartKey}">−</button>

                <span>${item.quantity}</span>

                <button class="quantity-button"
                    data-action="increase"
                    data-cart-key="${item.cartKey}"
                    ${item.quantity >= getStock(item) ? "disabled" : ""}>+</button>
            </div>

            <button class="remove-button"
                data-action="remove"
                data-cart-key="${item.cartKey}">
                Remove
            </button>
        `;

        cartItemsContainer.appendChild(cartItem);
    });

    subtotalElement.textContent = `₹${subtotal.toFixed(2)}`;
}

function addToCart(cartKey) {
    const product = products.find(
        item => item.cartKey === cartKey
    );

    if (!product) return;

    const stock = getStock(product);
    const price = getPrice(product);

    if (!Number.isFinite(stock) || stock < 0 ||
        !Number.isFinite(price) || price < 0) {
        alert("This product has invalid stock or price information.");
        return;
    }

    const existingItem = cart.find(
        item => item.cartKey === cartKey
    );

    if (existingItem) {
        if (existingItem.quantity >= stock) {
            alert("You cannot add more than the available stock.");
            return;
        }

        existingItem.quantity++;
    } else {
        if (stock <= 0) {
            alert("This product is out of stock.");
            return;
        }

        cart.push({
            ...product,
            quantity: 1
        });
    }

    renderCart();
    renderProducts();
}

function updateCart(action, cartKey) {
    const item = cart.find(
        item => item.cartKey === cartKey
    );

    if (!item) return;

    if (action === "increase") {
        if (item.quantity < getStock(item)) {
            item.quantity++;
        } else {
            alert("You have reached the available stock limit.");
        }
    }

    if (action === "decrease") {
        item.quantity--;

        if (item.quantity <= 0) {
            cart = cart.filter(
                cartItem => cartItem.cartKey !== cartKey
            );
        }
    }

    if (action === "remove") {
        cart = cart.filter(
            cartItem => cartItem.cartKey !== cartKey
        );
    }

    renderCart();
    renderProducts();
}

productContainer.addEventListener("click", event => {
    const button = event.target.closest(".add-button");

    if (button && !button.disabled) {
        addToCart(button.dataset.cartKey);
    }
});

document.addEventListener("click", event => {
    const button = event.target.closest(
        ".quantity-button, .remove-button"
    );

    if (button) {
        updateCart(
            button.dataset.action,
            button.dataset.cartKey
        );
    }
});

searchInput.addEventListener("input", renderProducts);

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");

        selectedCategory = button.textContent.trim();
        renderProducts();
    });
});

createCartSection();

const cartLink = document.querySelector(".cart");

if (cartLink) {
    cartLink.style.cursor = "pointer";

    cartLink.addEventListener("click", event => {
        event.preventDefault();

        const cartSection = document.getElementById("cart-section");

        cartSection.style.display =
            cartSection.style.display === "none" ? "block" : "none";

        renderCart();
        cartSection.scrollIntoView({ behavior: "smooth" });
    });
}

function validateProducts(productList) {
    if (!Array.isArray(productList)) {
        throw new Error("Product data must be a JSON array.");
    }

    productList.forEach((product, index) => {
        const validFields =
            product.product_id !== undefined && String(product.product_id).trim() !== "" &&
            product.name !== undefined && String(product.name).trim() !== "" &&
            product.category !== undefined && String(product.category).trim() !== "";

        const price = Number(product.price);
        const stock = Number(product.stock);

        if (!validFields || product.price === undefined || product.price === "" ||
            product.stock === undefined || product.stock === "" ||
            !Number.isFinite(price) || price < 0 ||
            !Number.isInteger(stock) || stock < 0) {
            throw new Error(`Invalid product data at record ${index + 1}. Check required fields, price and stock.`);
        }

        product.price = price;
        product.stock = stock;
    });
}

async function mockFetchProducts() {
    const testMode = new URLSearchParams(window.location.search).get("test");

    await new Promise(resolve => setTimeout(resolve, 500));

    if (testMode === "error") {
        throw new Error("Simulated mock API error.");
    }

    if (testMode === "empty") {
        return [];
    }

    const dataFile = testMode === "invalid"
        ? "data/test-invalid.json"
        : "data/products.json";

    const response = await fetch(dataFile);

    if (!response.ok) {
        throw new Error("Unable to fetch product data.");
    }

    return response.json();
}

async function loadProducts() {
    productCount.textContent = "Loading products...";
    productContainer.innerHTML = "<p class='loading-message'>Loading products...</p>";

    try {
        products = await mockFetchProducts();
        validateProducts(products);

        if (products.length === 0) {
            productCount.textContent = "0 products";
            productContainer.innerHTML = "<p class='empty-message'>No products available.</p>";
            return;
        }

        assignProductImages(products);
        renderProducts();
        renderCart();
    } catch (error) {
        products = [];
        productCount.textContent = "Products unavailable";
        productContainer.innerHTML =
            `<p class='error-message'>Unable to load products. ${error.message}</p>`;
        console.error(error);
    }
}

loadProducts();
