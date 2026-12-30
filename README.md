# Responsive Product Catalog

## 1. Project Overview

This project is a responsive retail product catalog developed using HTML, CSS and JavaScript.

It displays product information from a supplied CSV file and provides product search, category filtering and a basic cart counter.

## 2. Technologies Used

- HTML5
- CSS3
- JavaScript
- CSV

## 3. Input Data

The project uses the supplied practice-data.csv file.

The CSV contains 24 product records with the following fields:

- product_id
- name
- category
- price
- stock

## 4. Assumptions and Decisions

| Area | Decision |
|---|---|
| Input data | Used the supplied practice-data.csv file. |
| Product names | Preserved the original sample product names. |
| Product images | Stored images locally in the images folder. |
| Categories | Supported Electronics, Office, Accessories and Home. |
| Price | Displayed the supplied price without a currency symbol because no currency was specified. |
| Stock | Products with stock greater than zero are shown as In Stock; others are shown as Out of Stock. |
| Layout | Used a responsive grid for desktop, tablet and mobile screens. |
| Search | Added product search by name, category and product ID. |
| Filters | Added category-based filtering. |
| Cart | Added a basic cart counter that resets when the page is refreshed. |

## 5. Validation

Three validation tests were performed:

- T01: Normal input – PASS
- T02: Missing CSV file – PASS
- T03: Negative stock – FAIL

The application displays a product with negative stock as Out of Stock instead of rejecting the invalid value.

## 6. Limitations

- Cart information is not saved after refreshing the page.
- Negative stock values are not rejected by the application.
- Product images are assigned based on category order rather than a unique product-image mapping.
- This is a frontend demonstration and does not use a backend or database.

## 7. Project Structure

- index.html – Main webpage
- css/style.css – Website styling and responsive layout
- js/script.js – Product loading, search, filters and cart functionality
- data/ – CSV input and test data
- images/ – Local product images
- evidence/ – Validation screenshots
- validation-template.csv – Validation test results

## 8. How to Run

1. Open the project folder in Visual Studio Code.
2. Open index.html.
3. Run the file using the Live Server extension.
4. The product catalog will load in the browser.


## Task 2: Implement Cart Interactions

### Objective
Implemented shopping cart functionality for the simulated retail storefront.

### Features
- Add products to cart.
- Increase and decrease product quantities.
- Remove products from cart.
- Prevent quantities from exceeding available stock.
- Calculate individual product totals and cart subtotal.
- Display cart item count.
- Handle empty cart state.

### Input Data
Used the supplied practice-data.csv containing fictional product records.

Fields used:
- product_id
- name
- category
- price
- stock

### Assumptions
- Original stock values are used as quantity limits.
- Cart information is temporary and resets after refreshing the page.
- No actual inventory or payment system is connected.
- Duplicate product IDs are handled using unique internal cart identifiers.

### Validation
Three test cases were completed:

1. Normal cart operations – PASS
2. Empty cart – PASS
3. Stock quantity limit – PASS

Screenshots are available in the evidence folder.

### Setup
1. Open the project folder in VS Code.
2. Run index.html using Live Server.
3. Add products and test the cart interactions.

### Limitations
- Cart data is not stored permanently.
- No checkout or payment functionality.
- Stock values are not updated in the original CSV.


## Task 3: Integrate Mock Product API

### Objective
Loaded the product catalog from a local JSON file using a mock fetch function. The project remains a frontend-only simulation and does not connect to a real API or production system.

### Input and Working Output
- Original input: `practice-data.csv` (24 records).
- Supplied JSON reference: `mock-input.json` (24 records).
- Working JSON output: `data/products.json`.
- Invalid test input: `data/test-invalid.json`, created from the supplied invalid test CSV.

The working JSON preserves the original five fields: `product_id` (text identifier), `name` (text), `category` (text), `price` (numeric value; source unit not specified), and `stock` (non-negative whole-number quantity). No currency unit is assumed.

### Features and Decisions
- Loads JSON data through `fetch()` inside `mockFetchProducts()`.
- Displays a loading message while the mock request is processed.
- Displays an empty-state message when the JSON array has no records.
- Displays an error message if the mock request fails or the JSON data is invalid.
- Validates required fields, non-negative numeric prices, and non-negative whole-number stock values. Invalid records are rejected; values are not silently replaced.
- Preserves all 24 source records, including repeated product IDs, by assigning a unique internal cart key to each record.
- Keeps the existing search, category filters and cart interactions.

### Validation Modes
Use these query strings in the browser after the page URL:
- Normal case: no query string.
- Empty case: `?test=empty`.
- Invalid stock case: `?test=invalid`.
- Mock API error case: `?test=error`.

Results and screenshots are recorded in `validation-task3.csv` and the `evidence` folder after browser testing.

### Setup
1. Open the project folder in VS Code.
2. Run `index.html` using Live Server.
3. Use the validation modes above to test the normal, empty, invalid and error states.

### Limitations
- The mock API reads local JSON and is not a real backend service.
- Product data is fictional and stored locally.
- Cart data resets after refreshing the page.
