// js/products.js
// إدارة المنتجات
document.addEventListener("DOMContentLoaded", function () {
  initProductsPage();
});

function initProductsPage() {
  loadProductsGrid();
  setupEventListeners();
  setupPagination();
}

// تحميل شبكة المنتجات
function loadProductsGrid(filteredProducts = null) {
  const productsGrid = document.getElementById("products-grid");
  const products = filteredProducts || loadProducts();

  if (products.length === 0) {
    productsGrid.innerHTML = `
            <div class="no-products">
                <i class="fas fa-box-open"></i>
                <h3>لا توجد منتجات</h3>
                <p>لم يتم العثور على أي منتجات تطابق معايير البحث.</p>
            </div>
        `;
    return;
  }

  productsGrid.innerHTML = products
    .map(
      (product) => `
        <div class="product-card fade-in">
            ${product.featured ? '<span class="product-badge">مميز</span>' : ""}
            <div class="product-image">
                ${product.image}
            </div>
            <div class="product-content">
                <span class="product-category">${product.category}</span>
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">
                    ${formatPrice(product.price)}
                    ${
                      product.originalPrice
                        ? `
                        <span class="original-price">${formatPrice(
                          product.originalPrice
                        )}</span>
                        <span class="discount">${calculateDiscount(
                          product.originalPrice,
                          product.price
                        )}%</span>
                    `
                        : ""
                    }
                </div>
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="decreaseQuantity(${
                      product.id
                    })">-</button>
                    <input type="number" class="quantity-input" id="quantity-${
                      product.id
                    }" value="1" min="1" max="10">
                    <button class="quantity-btn" onclick="increaseQuantity(${
                      product.id
                    })">+</button>
                </div>
                <div class="product-actions">
                    <button class="btn btn-primary btn-block" onclick="addToCartFromProducts(${
                      product.id
                    })">
                        <i class="fas fa-cart-plus"></i> إضافة إلى السلة
                    </button>
                </div>
            </div>
        </div>
    `
    )
    .join("");
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
  // البحث
  const searchInput = document.getElementById("search-input");
  if (searchInput) {
    searchInput.addEventListener("input", debounce(filterProducts, 300));
  }

  // الفلترة
  const categoryFilter = document.getElementById("category-filter");
  const sortBy = document.getElementById("sort-by");

  if (categoryFilter) {
    categoryFilter.addEventListener("change", filterProducts);
  }

  if (sortBy) {
    sortBy.addEventListener("change", filterProducts);
  }

  // زر البحث
  const searchBtn = document.querySelector(".search-btn");
  if (searchBtn) {
    searchBtn.addEventListener("click", filterProducts);
  }
}

// إعداد التصفح
function setupPagination() {
  const prevPage = document.getElementById("prev-page");
  const nextPage = document.getElementById("next-page");

  if (prevPage) {
    prevPage.addEventListener("click", goToPrevPage);
  }

  if (nextPage) {
    nextPage.addEventListener("click", goToNextPage);
  }
}

// فلترة المنتجات
function filterProducts() {
  const searchTerm = document
    .getElementById("search-input")
    .value.toLowerCase();
  const category = document.getElementById("category-filter").value;
  const sortBy = document.getElementById("sort-by").value;

  let filteredProducts = loadProducts();

  // التصفية حسب البحث
  if (searchTerm) {
    filteredProducts = filteredProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
  }

  // التصفية حسب الفئة
  if (category) {
    filteredProducts = filteredProducts.filter(
      (product) => product.category === category
    );
  }

  // الترتيب
  filteredProducts = sortProducts(filteredProducts, sortBy);

  loadProductsGrid(filteredProducts);
}

// ترتيب المنتجات
function sortProducts(products, criteria) {
  switch (criteria) {
    case "name":
      return products.sort((a, b) => a.name.localeCompare(b.name));
    case "price-low":
      return products.sort((a, b) => a.price - b.price);
    case "price-high":
      return products.sort((a, b) => b.price - a.price);
    case "newest":
      return products.sort((a, b) => b.id - a.id);
    default:
      return products;
  }
}

// حساب الخصم
function calculateDiscount(originalPrice, currentPrice) {
  return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
}

// زيادة الكمية
function increaseQuantity(productId) {
  const input = document.getElementById(`quantity-${productId}`);
  if (input && input.value < 10) {
    input.value = parseInt(input.value) + 1;
  }
}

// تقليل الكمية
function decreaseQuantity(productId) {
  const input = document.getElementById(`quantity-${productId}`);
  if (input && input.value > 1) {
    input.value = parseInt(input.value) - 1;
  }
}

// إضافة إلى السلة من صفحة المنتجات
function addToCartFromProducts(productId) {
  const products = loadProducts();
  const product = products.find((p) => p.id === productId);
  const quantityInput = document.getElementById(`quantity-${productId}`);
  const quantity = quantityInput ? parseInt(quantityInput.value) : 1;

  if (product) {
    addToCart(product, quantity);
  }
}

// الانتقال للصفحة السابقة
function goToPrevPage() {
  // سيتم تطبيق المنطق في الإصدارات القادمة
  showAlert("هذه الميزة قيد التطوير", "info");
}

// الانتقال للصفحة التالية
function goToNextPage() {
  // سيتم تطبيق المنطق في الإصدارات القادمة
  showAlert("هذه الميزة قيد التطوير", "info");
}

// دالة تأخير للبحث
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
