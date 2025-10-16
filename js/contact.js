// js/contact.js
// إدارة صفحة الاتصال
document.addEventListener("DOMContentLoaded", function () {
  initContactPage();
});

function initContactPage() {
  setupContactForm();
  setupFAQAccordion();
  addFloatingButtons();
}

// إعداد نموذج الاتصال
function setupContactForm() {
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", handleContactForm);
  }
}

// معالجة نموذج الاتصال
function handleContactForm(e) {
  e.preventDefault();

  if (!validateContactForm()) {
    return;
  }

  // إظهار حالة التحميل
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML =
    '<i class="fas fa-spinner fa-spin"></i> جاري الإرسال...';
  submitBtn.disabled = true;

  // محاكاة إرسال الرسالة
  setTimeout(() => {
    const formData = getContactFormData();
    saveContactMessage(formData);

    // إظهار رسالة النجاح
    showContactSuccess();

    // إعادة تعيين النموذج
    contactForm.reset();

    // إعادة تعيين الزر
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
  }, 2000);
}

// الحصول على بيانات نموذج الاتصال
function getContactFormData() {
  return {
    name: document.getElementById("name").value.trim(),
    email: document.getElementById("email").value.trim(),
    subject: document.getElementById("subject").value.trim(),
    message: document.getElementById("message").value.trim(),
    date: new Date().toLocaleString("ar-SA"),
    id: generateMessageId(),
  };
}

// التحقق من صحة نموذج الاتصال
function validateContactForm() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name) {
    showAlert("يرجى إدخال الاسم الكامل", "error");
    return false;
  }

  if (!email) {
    showAlert("يرجى إدخال البريد الإلكتروني", "error");
    return false;
  }

  if (!isValidEmail(email)) {
    showAlert("يرجى إدخال بريد إلكتروني صحيح", "error");
    return false;
  }

  if (!subject) {
    showAlert("يرجى إدخال موضوع الرسالة", "error");
    return false;
  }

  if (!message) {
    showAlert("يرجى إدخال محتوى الرسالة", "error");
    return false;
  }

  if (message.length < 10) {
    showAlert("الرسالة قصيرة جداً، يرجى كتابة رسالة مفصلة", "error");
    return false;
  }

  return true;
}

// حفظ رسالة الاتصال
function saveContactMessage(message) {
  const messages = JSON.parse(localStorage.getItem("contactMessages")) || [];
  messages.push(message);
  localStorage.setItem("contactMessages", JSON.stringify(messages));
}

// إظهار رسالة النجاح
function showContactSuccess() {
  const successHtml = `
        <div class="contact-success fade-in">
            <i class="fas fa-check-circle"></i>
            <strong>تم إرسال رسالتك بنجاح!</strong>
            <p>سنرد عليك في أقرب وقت ممكن. شكراً لتواصلك معنا.</p>
        </div>
    `;

  const contactForm = document.getElementById("contactForm");
  contactForm.insertAdjacentHTML("beforebegin", successHtml);

  // إزالة رسالة النجاح بعد 5 ثوان
  setTimeout(() => {
    const successMessage = document.querySelector(".contact-success");
    if (successMessage) {
      successMessage.remove();
    }
  }, 5000);
}

// إعداد الأسئلة الشائعة
function setupFAQAccordion() {
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach((item) => {
    const question = item.querySelector(".faq-question");

    question.addEventListener("click", function () {
      // إغلاق جميع العناصر الأخرى
      faqItems.forEach((otherItem) => {
        if (otherItem !== item && otherItem.classList.contains("active")) {
          otherItem.classList.remove("active");
        }
      });

      // تبديل العنصر الحالي
      item.classList.toggle("active");
    });
  });
}

// إضافة الأزرار العائمة لجميع الصفحات
function addFloatingButtons() {
  // زر الواتساب (موجود بالفعل في HTML)
  // نضيف زر خدمة العملاء فقط إذا لم يكن موجوداً
  if (!document.querySelector(".floating-support")) {
    const supportBtn = `
            <div class="floating-support">
                <a href="contact.html" class="support-btn">
                    <i class="fas fa-headset"></i>
                    <span class="support-tooltip">خدمة العملاء</span>
                </a>
            </div>
        `;
    document.body.insertAdjacentHTML("beforeend", supportBtn);
  }
}

// إنشاء معرف فريد للرسالة
function generateMessageId() {
  return "msg_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
}

// إضافة زر الاتصال العائم لجميع الصفحات
function addFloatingButtonsToAllPages() {
  // هذه الدالة ستستدعى من main.js لتطبيق الأزرار على جميع الصفحات
  if (!document.querySelector(".floating-whatsapp")) {
    const whatsappBtn = `
            <div class="floating-whatsapp">
                <a href="https://wa.me/9660541575334" target="_blank" class="whatsapp-btn">
                    <i class="fab fa-whatsapp"></i>
                    <span class="whatsapp-tooltip">راسلنا على الواتساب</span>
                </a>
            </div>
        `;
    document.body.insertAdjacentHTML("beforeend", whatsappBtn);
  }

  if (!document.querySelector(".floating-support")) {
    const supportBtn = `
            <div class="floating-support">
                <a href="contact.html" class="support-btn">
                    <i class="fas fa-headset"></i>
                    <span class="support-tooltip">خدمة العملاء</span>
                </a>
            </div>
        `;
    document.body.insertAdjacentHTML("beforeend", supportBtn);
  }
}
