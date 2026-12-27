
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
let cartItems = 0;

function parseCSV(csvText) {
    const rows = [];
    let row = [];
    let value = "";
    let insideQuotes = false;

    for (let i = 0; i < csvText.length; i++) {
        const char = csvText[i];
        const nextChar = csvText[i + 1];

        if (char === '"' && insideQuotes && nextChar === '"') {
            value += '"';
            i++;
        } else if (char === '"') {
            insideQuotes = !insideQuotes;
        } else if (char === "," && !insideQuotes) {
            row.push(value.trim());
            value = "";
        } else if ((char === "\n" || char === "\r") && !insideQuotes) {
            if (char === "\r" && nextChar === "\n") {
                i++;
            }

            row.push(value.trim());

            if (row.some(item => item !== "")) {
                rows.push(row);
            }

            row = [];
            value = "";
        } else {
            value += char;
        }
    }

    row.push(value.trim());

    if (row.some(item => item !== "")) {
        rows.push(row);
    }

    const headers = rows[0].map(header => header.trim());

    return rows.slice(1).map(rowData => {
        const product = {};

        headers.forEach((header, index) => {
            product[header] = rowData[index] ?? "";
        });

        return product;
    });
}

function assignProductImages(productList) {
    const categoryCounts = {
        electronics: 0,
        office: 0,
        accessories: 0,
        home: 0
    };

    return productList.map(product => {
        const category = product.category.toLowerCase();
        const images = imageMap[category];

        if (!images) {
            return { ...product, image: "" };
        }

        const imageIndex = categoryCounts[category] % images.length;
        categoryCounts[category]++;

        return {
            ...product,
            image: images[imageIndex]
        };
    });
}

function renderProducts() {
    const searchText = searchInput.value.trim().toLowerCase();

    const filteredProducts = products.filter(product => {
        const matchesCategory =
            selectedCategory === "All" ||
            product.category.toLowerCase() === selectedCategory.toLowerCase();

        const matchesSearch =
            product.name.toLowerCase().includes(searchText) ||
            product.category.toLowerCase().includes(searchText) ||
            product.product_id.toLowerCase().includes(searchText);

        return matchesCategory && matchesSearch;
    });

    productCount.textContent =
        `Showing ${filteredProducts.length} of ${products.length} products`;

    if (filteredProducts.length === 0) {
        productContainer.innerHTML =
            '<p class="empty-message">No products found.</p>';
        return;
    }

    productContainer.innerHTML = filteredProducts.map(product => {
        const inStock = Number(product.stock) > 0;

        return `
            <article class="product-card">
                <img
                    class="product-image"
                    src="${product.image}"
                    alt="${product.name}"
                >

                <div class="product-details">
                    <p class="product-category">${product.category}</p>
                    <h3>${product.name}</h3>
                    <p class="product-id">Product ID: ${product.product_id}</p>
                    <p class="product-price">Price: ${product.price}</p>

                    <p class="stock-status ${inStock ? "in-stock" : "out-of-stock"}">
                        ${inStock ? "In Stock" : "Out of Stock"}
                    </p>

                    <button class="add-button" ${inStock ? "" : "disabled"}>
                        ${inStock ? "Add to Cart" : "Out of Stock"}
                    </button>
                </div>
            </article>
        `;
    }).join("");

    const addButtons = productContainer.querySelectorAll(".add-button");

    addButtons.forEach(button => {
        button.addEventListener("click", () => {
            cartItems++;
            cartCount.textContent = cartItems;
            button.textContent = "Added to Cart";
            button.disabled = true;
        });
    });
}

searchInput.addEventListener("input", renderProducts);

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        filterButtons.forEach(item => item.classList.remove("active"));

        button.classList.add("active");
        selectedCategory = button.dataset.category;

        renderProducts();
    });
});

fetch("data/practice-data.csv")
    .then(response => {
        if (!response.ok) {
            throw new Error("Unable to load product data.");
        }

        return response.text();
    })
    .then(csvText => {
        products = assignProductImages(parseCSV(csvText));

        if (products.length === 0) {
            throw new Error("No product records found.");
        }

        renderProducts();
    })
    .catch(error => {
        console.error("Error:", error);

        productContainer.innerHTML =
            '<p class="error-message">Unable to load products. Please check your CSV file.</p>';

        productCount.textContent = "Products unavailable";
    });
