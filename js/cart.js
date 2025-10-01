// إدارة عربة التسوق
document.addEventListener("DOMContentLoaded", function () {
  initCartPage();
});

function initCartPage() {
  loadCartItems();
  setupEventListeners();
  updateCartSummary();
}

// تحميل عناصر السلة
function loadCartItems() {
  const cartItemsContainer = document.getElementById("cart-items");
  const cart = JSON.parse(localStorage.getItem("cart")) || [];

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <h3>سلة التسوق فارغة</h3>
                <p>لم تقم بإضافة أي منتجات إلى سلة التسوق بعد.</p>
                <a href="products.html" class="btn btn-primary" style="margin-top: 1rem;">
                    <i class="fas fa-shopping-bag"></i> تصفح المنتجات
                </a>
            </div>
        `;
    return;
  }

  cartItemsContainer.innerHTML = cart
    .map(
      (item) => `
        <div class="cart-item fade-in" data-product-id="${item.id}">
            <div class="cart-item-image">
                ${item.image}
            </div>
            <div class="cart-item-content">
                <div class="cart-item-header">
                    <h3 class="cart-item-title">${item.name}</h3>
                    <div class="cart-item-price">${formatPrice(
                      item.price
                    )}</div>
                </div>
                <p class="cart-item-description">${item.description}</p>
                <div class="cart-item-actions">
                    <button class="remove-btn" onclick="removeFromCart(${
                      item.id
                    })">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                    <div class="quantity-control">
                        <button class="quantity-btn" onclick="decreaseQuantity(${
                          item.id
                        })">-</button>
                        <input type="number" class="quantity-input" value="${
                          item.quantity
                        }" min="1" max="10" 
                               onchange="updateItemQuantity(${
                                 item.id
                               }, this.value)">
                        <button class="quantity-btn" onclick="increaseQuantity(${
                          item.id
                        })">+</button>
                    </div>
                    <div class="cart-item-total">
                        ${formatPrice(item.price * item.quantity)}
                    </div>
                </div>
            </div>
        </div>
    `
    )
    .join("");
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
  // زر اتمام الشراء
  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) {
    checkoutBtn.addEventListener("click", proceedToCheckout);
  }

  // تطبيق كود الخصم
  const applyPromoBtn = document.getElementById("apply-promo");
  if (applyPromoBtn) {
    applyPromoBtn.addEventListener("click", applyPromoCode);
  }

  // تفعيل الإدخال عند الضغط على Enter
  const promoInput = document.getElementById("promo-code");
  if (promoInput) {
    promoInput.addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        applyPromoCode();
      }
    });
  }
}

// تحديث ملخص الطلب
function updateCartSummary() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const itemsCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const shipping = subtotal > 200 ? 0 : 25;
  const discount = calculateDiscount(subtotal);
  const total = subtotal + shipping - discount;

  document.getElementById("items-count").textContent = itemsCount;
  document.getElementById("subtotal").textContent = formatPrice(subtotal);
  document.getElementById("shipping").textContent = formatPrice(shipping);
  document.getElementById("discount").textContent = `-${formatPrice(discount)}`;
  document.getElementById("total").textContent = formatPrice(total);
}

// حساب الخصم
function calculateDiscount(subtotal) {
  const promoCode = localStorage.getItem("appliedPromoCode");
  if (promoCode === "WELCOME10") {
    return subtotal * 0.1; // خصم 10%
  }
  return 0;
}

// زيادة كمية المنتج
function increaseQuantity(productId) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const item = cart.find((item) => item.id === productId);

  if (item && item.quantity < 10) {
    item.quantity++;
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartItem(productId, item.quantity);
    updateCartSummary();
    updateCartCounter();
  }
}

// تقليل كمية المنتج
function decreaseQuantity(productId) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const item = cart.find((item) => item.id === productId);

  if (item && item.quantity > 1) {
    item.quantity--;
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartItem(productId, item.quantity);
    updateCartSummary();
    updateCartCounter();
  }
}

// تحديث كمية المنتج من الإدخال
function updateItemQuantity(productId, newQuantity) {
  const quantity = parseInt(newQuantity);
  if (quantity >= 1 && quantity <= 10) {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const item = cart.find((item) => item.id === productId);

    if (item) {
      item.quantity = quantity;
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartSummary();
      updateCartCounter();
    }
  } else {
    // إعادة تحميل القيمة السابقة إذا كانت غير صالحة
    loadCartItems();
  }
}

// تحديث عنصر السلة في الواجهة
function updateCartItem(productId, quantity) {
  const cartItem = document.querySelector(
    `.cart-item[data-product-id="${productId}"]`
  );
  if (cartItem) {
    const quantityInput = cartItem.querySelector(".quantity-input");
    const totalElement = cartItem.querySelector(".cart-item-total");
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    const item = cart.find((item) => item.id === productId);

    if (quantityInput && totalElement && item) {
      quantityInput.value = quantity;
      totalElement.textContent = formatPrice(item.price * quantity);
    }
  }
}

// إزالة المنتج من السلة
function removeFromCart(productId) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart = cart.filter((item) => item.id !== productId);
  localStorage.setItem("cart", JSON.stringify(cart));

  // إزالة العنصر من الواجهة
  const cartItem = document.querySelector(
    `.cart-item[data-product-id="${productId}"]`
  );
  if (cartItem) {
    cartItem.style.animation = "fadeOut 0.3s ease-out";
    setTimeout(() => {
      loadCartItems();
      updateCartSummary();
      updateCartCounter();
    }, 300);
  }
}

// تطبيق كود الخصم
function applyPromoCode() {
  const promoInput = document.getElementById("promo-code");
  const promoCode = promoInput.value.trim().toUpperCase();

  const validPromoCodes = {
    WELCOME10: 10, // خصم 10%
    SAVE15: 15, // خصم 15%
    FIRST20: 20, // خصم 20%
  };

  if (validPromoCodes[promoCode]) {
    localStorage.setItem("appliedPromoCode", promoCode);
    showAlert(
      `تم تطبيق كود الخصم بنجاح! خصم ${validPromoCodes[promoCode]}%`,
      "success"
    );
    updateCartSummary();
    promoInput.value = "";
  } else {
    showAlert("كود الخصم غير صالح", "error");
    promoInput.focus();
  }
}

// اتمام عملية الشراء
function proceedToCheckout() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const user = JSON.parse(localStorage.getItem("currentUser"));

  if (cart.length === 0) {
    showAlert("سلة التسوق فارغة", "error");
    return;
  }

  if (!user) {
    showAlert("يجب تسجيل الدخول أولاً", "error");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 2000);
    return;
  }

  // إنشاء طلب جديد
  const order = {
    id: generateId(),
    userId: user.id,
    items: cart,
    total: getCartTotal(),
    status: "قيد المعالجة",
    date: new Date().toLocaleString("ar-SA"),
    shippingAddress: user.address || "لم يتم تحديد عنوان",
  };

  // حفظ الطلب
  const orders = JSON.parse(localStorage.getItem("orders")) || [];
  orders.push(order);
  localStorage.setItem("orders", JSON.stringify(orders));

  // تفريغ السلة
  localStorage.removeItem("cart");
  localStorage.removeItem("appliedPromoCode");

  showAlert("تم إنشاء الطلب بنجاح!", "success");

  setTimeout(() => {
    window.location.href = "orders.html";
  }, 2000);
}

// الحصول على إجمالي السلة
function getCartTotal() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const shipping = subtotal > 200 ? 0 : 25;
  const discount = calculateDiscount(subtotal);
  return subtotal + shipping - discount;
}
