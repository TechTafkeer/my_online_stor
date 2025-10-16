// js/main.js
// الدوال العامة والمشتركة للمتجر

// تهيئة التطبيق
document.addEventListener("DOMContentLoaded", function () {
  initApp();
});

function initApp() {
  // تهيئة شريط التنقل
  initNavigation();

  // تحميل حالة المستخدم
  loadUserState();

  // تحميل عداد السلة
  updateCartCounter();

  // إضافة تأثيرات للصور
  initImageEffects();
  // إضافة الأزرار العائمة لجميع الصفحات
  addFloatingButtonsToAllPages();
}

// إدارة شريط التنقل
function initNavigation() {
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector(".nav-menu");

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      navMenu.classList.toggle("active");
      this.classList.toggle("active");
    });
  }

  // إغلاق القائمة عند النقر على رابط
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", function () {
      navMenu.classList.remove("active");
      navToggle.classList.remove("active");
    });
  });
}

// تحميل حالة المستخدم
function loadUserState() {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  const authSection = document.getElementById("auth-section");

  if (user && authSection) {
    authSection.innerHTML = `
            <div class="user-menu">
                <span class="user-greeting">مرحباً، ${user.name}</span>
                <button class="btn btn-outline btn-sm logout-btn">تسجيل الخروج</button>
            </div>
        `;

    // إضافة حدث تسجيل الخروج
    document.querySelector(".logout-btn").addEventListener("click", logout);
  }
}

// تسجيل الخروج
function logout() {
  localStorage.removeItem("currentUser");
  localStorage.removeItem("cart");
  showAlert("تم تسجيل الخروج بنجاح", "success");
  setTimeout(() => {
    window.location.href = "index.html";
  }, 1500);
}

// تحديث عداد السلة
function updateCartCounter() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const cartCount = document.querySelector(".cart-count");
  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  if (cartCount) {
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? "flex" : "none";
  }
}

// عرض التنبيهات
function showAlert(message, type = "info") {
  // إزالة التنبيهات القديمة
  const oldAlert = document.querySelector(".alert");
  if (oldAlert) {
    oldAlert.remove();
  }

  const alert = document.createElement("div");
  alert.className = `alert alert-${type} fade-in`;
  alert.textContent = message;

  // إضافة الزر لإغلاق التنبيه
  const closeBtn = document.createElement("button");
  closeBtn.innerHTML = "&times;";
  closeBtn.style.cssText = `
        background: none;
        border: none;
        font-size: 1.2rem;
        cursor: pointer;
        margin-right: auto;
    `;
  closeBtn.addEventListener("click", () => alert.remove());

  alert.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        right: 20px;
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 15px 20px;
        border-radius: 8px;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease-out;
    `;

  alert.appendChild(closeBtn);
  document.body.appendChild(alert);

  // إزالة التنبيه تلقائياً بعد 5 ثوان
  setTimeout(() => {
    if (alert.parentNode) {
      alert.remove();
    }
  }, 5000);
}

// تأثيرات الصور
function initImageEffects() {
  const images = document.querySelectorAll("img");
  images.forEach((img) => {
    img.addEventListener("load", function () {
      this.classList.add("fade-in");
    });
  });
}

// تنسيق الأسعار
function formatPrice(price) {
  return new Intl.NumberFormat("ar-SA", {
    style: "currency",
    currency: "SAR",
  }).format(price);
}

// التحقق من صحة البريد الإلكتروني
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// التحقق من صحة كلمة المرور
function isValidPassword(password) {
  return password.length >= 6;
}

// إضافة منتج إلى السلة
function addToCart(product, quantity = 1) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const existingItem = cart.find((item) => item.id === product.id);

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      ...product,
      quantity: quantity,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCounter();
  showAlert(`تم إضافة ${product.name} إلى السلة`, "success");
}

// إزالة منتج من السلة
function removeFromCart(productId) {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  cart = cart.filter((item) => item.id !== productId);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCounter();
}

// تحديث كمية المنتج في السلة
function updateCartQuantity(productId, quantity) {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  const item = cart.find((item) => item.id === productId);

  if (item) {
    if (quantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = quantity;
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }

  updateCartCounter();
}

// الحصول على إجمالي السلة
function getCartTotal() {
  const cart = JSON.parse(localStorage.getItem("cart")) || [];
  return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

// تحميل المنتجات من localStorage
function loadProducts() {
  const products = JSON.parse(localStorage.getItem("products")) || [];

  // إذا لم تكن هناك منتجات، نقوم بتهيئة بعض المنتجات الافتراضية
  if (products.length === 0) {
    const defaultProducts = [
      {
        id: 1,
        name: "هاتف ذكي متطور",
        price: 1999,
        description: "أحدث هاتف ذكي بكاميرا متطورة وبطارية طويلة الأمد",
        category: "إلكترونيات",
        image: "📱",
        featured: true,
      },
      {
        id: 2,
        name: "سماعات لاسلكية",
        price: 299,
        description: "سماعات عالية الجودة مع تقنية إلغاء الضوضاء",
        category: "إلكترونيات",
        image: "🎧",
        featured: true,
      },
      {
        id: 3,
        name: "ساعة ذكية",
        price: 599,
        description: "ساعة ذكية تتبع اللياقة البدنية مع شاشة AMOLED",
        category: "إلكترونيات",
        image: "⌚",
        featured: true,
      },
      {
        id: 4,
        name: "حقيبة ظهر",
        price: 149,
        description: "حقيبة ظهر متينة مع حجرة مخصصة للابتوب",
        category: "أزياء",
        image: "🎒",
        featured: false,
      },
      {
        id: 5,
        name: "كتاب تطوير الويب",
        price: 89,
        description: "كتاب شامل لتعليم تطوير الويب من البداية للإحتراف",
        category: "كتب",
        image: "📚",
        featured: false,
      },
      {
        id: 6,
        name: "ماوس الألعاب",
        price: 199,
        description: "ماوس مخصص للألعاب بدقة تتبع عالية وأزرار قابلة للبرمجة",
        category: "إلكترونيات",
        image: "🖱️",
        featured: true,
      },
    ];

    localStorage.setItem("products", JSON.stringify(defaultProducts));
    return defaultProducts;
  }

  return products;
}

// حفظ المنتجات في localStorage
function saveProducts(products) {
  localStorage.setItem("products", JSON.stringify(products));
}

// توليد معرف فريد للمنتجات
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
