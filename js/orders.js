// js/orders.js
// إدارة الطلبات
document.addEventListener("DOMContentLoaded", function () {
  initOrdersPage();
});

function initOrdersPage() {
  loadOrders();
  setupEventListeners();
}

// تحميل الطلبات
function loadOrders(filter = "all") {
  const ordersList = document.getElementById("orders-list");
  const noOrders = document.getElementById("no-orders");
  const orders = JSON.parse(localStorage.getItem("orders")) || [];
  const user = JSON.parse(localStorage.getItem("currentUser"));

  // تصفية الطلبات حسب المستخدم الحالي
  let userOrders = orders;
  if (user) {
    userOrders = orders.filter((order) => order.userId === user.id);
  }

  // تطبيق الفلتر
  if (filter !== "all") {
    userOrders = userOrders.filter((order) => order.status === filter);
  }

  if (userOrders.length === 0) {
    ordersList.style.display = "none";
    noOrders.style.display = "block";
    return;
  }

  noOrders.style.display = "none";
  ordersList.style.display = "block";

  // ترتيب الطلبات من الأحدث إلى الأقدم
  userOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

  ordersList.innerHTML = userOrders
    .map(
      (order) => `
        <div class="order-card fade-in">
            <div class="order-header">
                <div class="order-info">
                    <div class="order-number">طلب #${order.id}</div>
                    <div class="order-date">${order.date}</div>
                </div>
                <div class="order-status ${getStatusClass(order.status)}">
                    ${order.status}
                </div>
            </div>
            
            <div class="order-details">
                <div class="order-items">
                    ${order.items
                      .map(
                        (item) => `
                        <div class="order-item">
                            <div class="order-item-image">
                                ${item.image}
                            </div>
                            <div class="order-item-info">
                                <div class="order-item-name">${item.name}</div>
                                <div class="order-item-price">${formatPrice(
                                  item.price
                                )}</div>
                            </div>
                            <div class="order-item-quantity">
                                ${item.quantity} ×
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
                
                <div class="order-summary">
                    <div class="summary-row">
                        <span>المجموع الجزئي:</span>
                        <span>${formatPrice(
                          order.items.reduce(
                            (sum, item) => sum + item.price * item.quantity,
                            0
                          )
                        )}</span>
                    </div>
                    <div class="summary-row">
                        <span>رسوم الشحن:</span>
                        <span>${formatPrice(order.shippingCost || 25)}</span>
                    </div>
                    <div class="summary-row total">
                        <span>المجموع الكلي:</span>
                        <span>${formatPrice(order.total)}</span>
                    </div>
                </div>
                
                ${
                  order.tracking
                    ? `
                <div class="order-tracking">
                    <h4>تتبع الشحنة</h4>
                    <div class="tracking-steps">
                        ${getTrackingSteps(order.tracking)}
                    </div>
                </div>
                `
                    : ""
                }
            </div>
            
            <div class="order-actions">
                <button class="btn btn-outline" onclick="viewOrderDetails('${
                  order.id
                }')">
                    <i class="fas fa-eye"></i> عرض التفاصيل
                </button>
                ${
                  order.status === "قيد المعالجة"
                    ? `
                <button class="btn btn-danger" onclick="cancelOrder('${order.id}')">
                    <i class="fas fa-times"></i> إلغاء الطلب
                </button>
                `
                    : ""
                }
                ${
                  order.status === "مكتمل"
                    ? `
                <button class="btn btn-outline" onclick="reorder('${order.id}')">
                    <i class="fas fa-redo"></i> إعادة الطلب
                </button>
                `
                    : ""
                }
            </div>
        </div>
    `
    )
    .join("");
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
  // فلاتر الطلبات
  const filterTabs = document.querySelectorAll(".filter-tab");
  filterTabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      // إزالة النشاط من جميع الألسنة
      filterTabs.forEach((t) => t.classList.remove("active"));
      // إضافة النشاط للسان المحدد
      this.classList.add("active");
      // تحميل الطلبات مع الفلتر المحدد
      loadOrders(this.dataset.filter);
    });
  });
}

// الحصول على كلاس الحالة
function getStatusClass(status) {
  const statusClasses = {
    "قيد المعالجة": "status-processing",
    "قيد الشحن": "status-shipped",
    مكتمل: "status-completed",
    ملغي: "status-cancelled",
  };
  return statusClasses[status] || "status-processing";
}

// الحصول على خطوات التتبع
function getTrackingSteps(tracking) {
  const steps = [
    { icon: "fas fa-shopping-cart", label: "تم الطلب", status: "completed" },
    {
      icon: "fas fa-cog",
      label: "قيد المعالجة",
      status: tracking.step >= 2 ? "completed" : "active",
    },
    {
      icon: "fas fa-shipping-fast",
      label: "قيد الشحن",
      status: tracking.step >= 3 ? "completed" : "inactive",
    },
    {
      icon: "fas fa-check",
      label: "تم التسليم",
      status: tracking.step >= 4 ? "completed" : "inactive",
    },
  ];

  return steps
    .map(
      (step, index) => `
        <div class="tracking-step ${
          step.status === "completed"
            ? "step-completed"
            : step.status === "active"
            ? "step-active"
            : ""
        }">
            <div class="step-icon">
                <i class="${step.icon}"></i>
            </div>
            <div class="step-label">${step.label}</div>
        </div>
    `
    )
    .join("");
}

// عرض تفاصيل الطلب
function viewOrderDetails(orderId) {
  const orders = JSON.parse(localStorage.getItem("orders")) || [];
  const order = orders.find((o) => o.id === orderId);

  if (order) {
    const detailsHtml = `
            <div class="order-details-modal">
                <h3>تفاصيل الطلب #${order.id}</h3>
                <div class="order-info">
                    <p><strong>تاريخ الطلب:</strong> ${order.date}</p>
                    <p><strong>الحالة:</strong> ${order.status}</p>
                    <p><strong>عنوان الشحن:</strong> ${
                      order.shippingAddress
                    }</p>
                </div>
                <div class="order-items">
                    <h4>المنتجات:</h4>
                    ${order.items
                      .map(
                        (item) => `
                        <div class="order-item">
                            <div class="order-item-image">
                                ${item.image}
                            </div>
                            <div class="order-item-info">
                                <div class="order-item-name">${item.name}</div>
                                <div class="order-item-price">${formatPrice(
                                  item.price
                                )}</div>
                            </div>
                            <div class="order-item-quantity">
                                الكمية: ${item.quantity}
                            </div>
                        </div>
                    `
                      )
                      .join("")}
                </div>
                <div class="order-summary">
                    <h4>ملخص الطلب:</h4>
                    <div class="summary-row">
                        <span>المجموع الجزئي:</span>
                        <span>${formatPrice(
                          order.items.reduce(
                            (sum, item) => sum + item.price * item.quantity,
                            0
                          )
                        )}</span>
                    </div>
                    <div class="summary-row">
                        <span>رسوم الشحن:</span>
                        <span>${formatPrice(order.shippingCost || 25)}</span>
                    </div>
                    <div class="summary-row total">
                        <span>المجموع الكلي:</span>
                        <span>${formatPrice(order.total)}</span>
                    </div>
                </div>
            </div>
        `;

    showModal("تفاصيل الطلب", detailsHtml);
  }
}

// إلغاء الطلب
function cancelOrder(orderId) {
  if (confirm("هل أنت متأكد من إلغاء هذا الطلب؟")) {
    const orders = JSON.parse(localStorage.getItem("orders")) || [];
    const orderIndex = orders.findIndex((o) => o.id === orderId);

    if (orderIndex !== -1) {
      orders[orderIndex].status = "ملغي";
      localStorage.setItem("orders", JSON.stringify(orders));
      showAlert("تم إلغاء الطلب بنجاح", "success");
      loadOrders();
    }
  }
}

// إعادة الطلب
function reorder(orderId) {
  const orders = JSON.parse(localStorage.getItem("orders")) || [];
  const order = orders.find((o) => o.id === orderId);

  if (order) {
    // إضافة منتجات الطلب إلى السلة
    order.items.forEach((item) => {
      addToCart(item, item.quantity);
    });

    showAlert("تم إضافة المنتجات إلى سلة التسوق", "success");
    setTimeout(() => {
      window.location.href = "cart.html";
    }, 1500);
  }
}

// عرض نافذة منبثقة
function showModal(title, content) {
  const modalHtml = `
        <div class="modal-overlay">
            <div class="modal">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary" onclick="closeModal()">موافق</button>
                </div>
            </div>
        </div>
    `;

  // إزالة أي نافذة منبثقة سابقة
  const existingModal = document.querySelector(".modal-overlay");
  if (existingModal) {
    existingModal.remove();
  }

  document.body.insertAdjacentHTML("beforeend", modalHtml);

  // إضافة أحداث الإغلاق
  const modalOverlay = document.querySelector(".modal-overlay");
  const closeBtn = document.querySelector(".modal-close");

  modalOverlay.addEventListener("click", function (e) {
    if (e.target === this) {
      closeModal();
    }
  });

  closeBtn.addEventListener("click", closeModal);

  // منع التمرير خلف النافذة المنبثقة
  document.body.style.overflow = "hidden";
}

// إغلاق النافذة المنبثقة
function closeModal() {
  const modal = document.querySelector(".modal-overlay");
  if (modal) {
    modal.remove();
    document.body.style.overflow = "auto";
  }
}
