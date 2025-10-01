// إدارة إضافة المنتجات
document.addEventListener("DOMContentLoaded", function () {
  initAddProductPage();
});

function initAddProductPage() {
  setupEventListeners();
  loadRecentProducts();
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
  const form = document.getElementById("productForm");
  if (form) {
    form.addEventListener("submit", handleFormSubmit);
  }

  // إضافة حدث للتحقق من الصورة المرفوعة
  const fileInput = document.getElementById("productImage");
  if (fileInput) {
    fileInput.addEventListener("change", function (e) {
      if (this.files && this.files[0]) {
        const file = this.files[0];
        if (file.size > 5 * 1024 * 1024) {
          // 5MB
          showAlert("حجم الصورة كبير جداً. الحد الأقصى هو 5MB", "error");
          this.value = "";
          return;
        }
      }
    });
  }
}

// معالجة إرسال النموذج
function handleFormSubmit(e) {
  e.preventDefault();

  if (!validateForm()) {
    return;
  }

  // إظهار حالة التحميل
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML =
    '<i class="fas fa-spinner fa-spin"></i> جاري الإضافة...';
  submitBtn.disabled = true;

  // محاكاة عملية الإضافة (في تطبيق حقيقي، سيكون هذا طلب AJAX)
  setTimeout(() => {
    const product = createProductObject();
    saveProduct(product);

    // إعادة تعيين النموذج
    resetForm();

    // إعادة تعيين الزر
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;

    showAlert("تم إضافة المنتج بنجاح!", "success");
    loadRecentProducts();
  }, 1500);
}

// التحقق من صحة النموذج
function validateForm() {
  const name = document.getElementById("productName").value.trim();
  const price = document.getElementById("productPrice").value;
  const category = document.getElementById("productCategory").value;
  const description = document
    .getElementById("productDescription")
    .value.trim();
  const icon = document.getElementById("productIcon").value;
  const stock = document.getElementById("productStock").value;

  if (!name) {
    showAlert("يرجى إدخال اسم المنتج", "error");
    return false;
  }

  if (!price || price <= 0) {
    showAlert("يرجى إدخال سعر صحيح للمنتج", "error");
    return false;
  }

  if (!category) {
    showAlert("يرجى اختيار فئة المنتج", "error");
    return false;
  }

  if (!description) {
    showAlert("يرجى إدخال وصف للمنتج", "error");
    return false;
  }

  if (!icon) {
    showAlert("يرجى اختيار أيقونة للمنتج", "error");
    return false;
  }

  if (!stock || stock < 0) {
    showAlert("يرجى إدخال كمية صحيحة للمنتج", "error");
    return false;
  }

  return true;
}

// إنشاء كائن المنتج
function createProductObject() {
  const name = document.getElementById("productName").value.trim();
  const price = parseFloat(document.getElementById("productPrice").value);
  const category = document.getElementById("productCategory").value;
  const description = document
    .getElementById("productDescription")
    .value.trim();
  const icon = document.getElementById("productIcon").value;
  const stock = parseInt(document.getElementById("productStock").value);
  const sku =
    document.getElementById("productSku").value.trim() || `SKU-${Date.now()}`;
  const featured = document.getElementById("featuredProduct").checked;
  const inStock = document.getElementById("inStock").checked;
  const freeShipping = document.getElementById("freeShipping").checked;
  const tags = document
    .getElementById("productTags")
    .value.split(",")
    .map((tag) => tag.trim())
    .filter((tag) => tag);

  return {
    id: generateId(),
    name: name,
    price: price,
    description: description,
    category: category,
    image: icon,
    stock: stock,
    sku: sku,
    featured: featured,
    inStock: inStock,
    freeShipping: freeShipping,
    tags: tags,
    createdAt: new Date().toLocaleString("ar-SA"),
    rating: 0,
    reviews: [],
  };
}

// حفظ المنتج
function saveProduct(product) {
  const products = JSON.parse(localStorage.getItem("products")) || [];
  products.push(product);
  localStorage.setItem("products", JSON.stringify(products));

  // حفظ المنتجات المضافة حديثاً
  const recentProducts =
    JSON.parse(localStorage.getItem("recentProducts")) || [];
  recentProducts.unshift(product);

  // الاحتفاظ بأحدث 6 منتجات فقط
  if (recentProducts.length > 6) {
    recentProducts.pop();
  }

  localStorage.setItem("recentProducts", JSON.stringify(recentProducts));
}

// إعادة تعيين النموذج
function resetForm() {
  document.getElementById("productForm").reset();
  document.getElementById("selectedIcon").innerHTML =
    "<span>لم يتم اختيار أيقونة</span>";
  removeImage();

  // إعادة تعيين الأيقونات المحددة
  document.querySelectorAll(".icon-option").forEach((option) => {
    option.classList.remove("selected");
  });
}

// معاينة الصورة
function previewImage(input) {
  const uploadPlaceholder = document.getElementById("uploadPlaceholder");
  const imagePreview = document.getElementById("imagePreview");
  const previewImg = document.getElementById("previewImg");

  if (input.files && input.files[0]) {
    const reader = new FileReader();

    reader.onload = function (e) {
      previewImg.src = e.target.result;
      uploadPlaceholder.style.display = "none";
      imagePreview.style.display = "block";
    };

    reader.readAsDataURL(input.files[0]);
  }
}

// إزالة الصورة
function removeImage() {
  const uploadPlaceholder = document.getElementById("uploadPlaceholder");
  const imagePreview = document.getElementById("imagePreview");
  const fileInput = document.getElementById("productImage");

  uploadPlaceholder.style.display = "block";
  imagePreview.style.display = "none";
  fileInput.value = "";
}

// اختيار الأيقونة
function selectIcon(icon) {
  document.getElementById("productIcon").value = icon;
  document.getElementById("selectedIcon").innerHTML = `<span>${icon}</span>`;

  // تحديث المظهر المرئي للأيقونات
  document.querySelectorAll(".icon-option").forEach((option) => {
    option.classList.remove("selected");
    if (option.dataset.icon === icon) {
      option.classList.add("selected");
    }
  });
}

// تحميل المنتجات المضافة حديثاً
function loadRecentProducts() {
  const recentProducts =
    JSON.parse(localStorage.getItem("recentProducts")) || [];
  const recentProductsSection = document.getElementById("recentProducts");
  const recentProductsGrid = document.getElementById("recentProductsGrid");

  if (recentProducts.length === 0) {
    recentProductsSection.style.display = "none";
    return;
  }

  recentProductsSection.style.display = "block";

  recentProductsGrid.innerHTML = recentProducts
    .map(
      (product) => `
        <div class="product-card fade-in">
            <div class="product-image">
                ${product.image}
            </div>
            <div class="product-content">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-meta">
                    <span class="product-category">${product.category}</span>
                    <span class="product-stock">${product.stock} متوفر</span>
                </div>
                <div class="product-price">${formatPrice(product.price)}</div>
                <div class="product-actions">
                    <button class="btn btn-sm btn-outline" onclick="editProduct('${
                      product.id
                    }')">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="btn btn-sm btn-primary" onclick="viewProduct('${
                      product.id
                    }')">
                        <i class="fas fa-eye"></i> عرض
                    </button>
                </div>
            </div>
        </div>
    `
    )
    .join("");
}

// عرض المنتج
function viewProduct(productId) {
  window.location.href = `product-details.html?id=${productId}`;
}

// تعديل المنتج
function editProduct(productId) {
  const products = JSON.parse(localStorage.getItem("products")) || [];
  const product = products.find((p) => p.id === productId);

  if (product) {
    // تعبئة النموذج ببيانات المنتج
    document.getElementById("productName").value = product.name;
    document.getElementById("productPrice").value = product.price;
    document.getElementById("productCategory").value = product.category;
    document.getElementById("productDescription").value = product.description;
    document.getElementById("productStock").value = product.stock;
    document.getElementById("productSku").value = product.sku;
    document.getElementById("productTags").value = product.tags.join(", ");
    document.getElementById("featuredProduct").checked = product.featured;
    document.getElementById("inStock").checked = product.inStock;
    document.getElementById("freeShipping").checked = product.freeShipping;

    // اختيار الأيقونة
    selectIcon(product.image);

    // التمرير إلى أعلى النموذج
    window.scrollTo({ top: 0, behavior: "smooth" });

    showAlert("تم تحميل بيانات المنتج للتعديل", "info");
  }
}

// إنشاء معرف فريد للمنتج
function generateId() {
  return "prod_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
}
