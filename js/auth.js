// إدارة المصادقة والمستخدمين
document.addEventListener("DOMContentLoaded", function () {
  initAuthPage();
});

function initAuthPage() {
  setupAuthTabs();
  setupEventListeners();
  checkPasswordStrength();
}

// إعداد ألسنة المصادقة
function setupAuthTabs() {
  const tabs = document.querySelectorAll(".auth-tab");
  const forms = document.querySelectorAll(".auth-form");

  tabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      const targetTab = this.dataset.tab;

      // إزالة النشاط من جميع الألسنة والنماذج
      tabs.forEach((t) => t.classList.remove("active"));
      forms.forEach((f) => f.classList.remove("active"));

      // إضافة النشاط للسان والنموذج المحدد
      this.classList.add("active");
      document.getElementById(targetTab + "Form").classList.add("active");
    });
  });
}

// إعداد مستمعي الأحداث
function setupEventListeners() {
  // نموذج تسجيل الدخول
  const loginForm = document.getElementById("loginFormElement");
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  // نموذج إنشاء حساب
  const registerForm = document.getElementById("registerFormElement");
  if (registerForm) {
    registerForm.addEventListener("submit", handleRegister);
  }

  // تبديل كلمات المرور
  setupPasswordToggles();

  // التحقق من قوة كلمة المرور
  const passwordInput = document.getElementById("registerPassword");
  if (passwordInput) {
    passwordInput.addEventListener("input", checkPasswordStrength);
  }
}

// إعداد تبديل كلمات المرور
function setupPasswordToggles() {
  const toggleButtons = document.querySelectorAll(".toggle-password");

  toggleButtons.forEach((button) => {
    button.addEventListener("click", function () {
      const input = this.parentElement.querySelector("input");
      const icon = this.querySelector("i");

      if (input.type === "password") {
        input.type = "text";
        icon.classList.remove("fa-eye");
        icon.classList.add("fa-eye-slash");
      } else {
        input.type = "password";
        icon.classList.remove("fa-eye-slash");
        icon.classList.add("fa-eye");
      }
    });
  });
}

// معالجة تسجيل الدخول
function handleLogin(e) {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  if (!validateLoginForm(email, password)) {
    return;
  }

  // إظهار حالة التحميل
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري الدخول...';
  submitBtn.classList.add("btn-loading");

  // محاكاة عملية تسجيل الدخول
  setTimeout(() => {
    const user = authenticateUser(email, password);

    if (user) {
      // حفظ بيانات المستخدم
      localStorage.setItem("currentUser", JSON.stringify(user));
      showAlert("تم تسجيل الدخول بنجاح!", "success");

      // التوجيه إلى الصفحة الرئيسية
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1500);
    } else {
      showAlert("البريد الإلكتروني أو كلمة المرور غير صحيحة", "error");
      submitBtn.innerHTML = originalText;
      submitBtn.classList.remove("btn-loading");
    }
  }, 1500);
}

// معالجة إنشاء الحساب
function handleRegister(e) {
  e.preventDefault();

  const formData = getRegisterFormData();

  if (!validateRegisterForm(formData)) {
    return;
  }

  // إظهار حالة التحميل
  const submitBtn = e.target.querySelector('button[type="submit"]');
  const originalText = submitBtn.innerHTML;
  submitBtn.innerHTML =
    '<i class="fas fa-spinner fa-spin"></i> جاري إنشاء الحساب...';
  submitBtn.classList.add("btn-loading");

  // محاكاة عملية إنشاء الحساب
  setTimeout(() => {
    const user = createUser(formData);

    if (user) {
      // حفظ بيانات المستخدم
      localStorage.setItem("currentUser", JSON.stringify(user));
      showAlert("تم إنشاء الحساب بنجاح!", "success");

      // التوجيه إلى الصفحة الرئيسية
      setTimeout(() => {
        window.location.href = "index.html";
      }, 1500);
    } else {
      showAlert("البريد الإلكتروني مسجل مسبقاً", "error");
      submitBtn.innerHTML = originalText;
      submitBtn.classList.remove("btn-loading");
    }
  }, 1500);
}

// الحصول على بيانات نموذج التسجيل
function getRegisterFormData() {
  return {
    firstName: document.getElementById("firstName").value.trim(),
    lastName: document.getElementById("lastName").value.trim(),
    email: document.getElementById("registerEmail").value.trim(),
    password: document.getElementById("registerPassword").value,
    confirmPassword: document.getElementById("confirmPassword").value,
    phone: document.getElementById("phone").value.trim(),
    agreeTerms: document.getElementById("agreeTerms").checked,
  };
}

// التحقق من صحة نموذج تسجيل الدخول
function validateLoginForm(email, password) {
  if (!email) {
    showAlert("يرجى إدخال البريد الإلكتروني", "error");
    return false;
  }

  if (!isValidEmail(email)) {
    showAlert("يرجى إدخال بريد إلكتروني صحيح", "error");
    return false;
  }

  if (!password) {
    showAlert("يرجى إدخال كلمة المرور", "error");
    return false;
  }

  return true;
}

// التحقق من صحة نموذج إنشاء الحساب
function validateRegisterForm(data) {
  if (!data.firstName) {
    showAlert("يرجى إدخال الاسم الأول", "error");
    return false;
  }

  if (!data.lastName) {
    showAlert("يرجى إدخال اسم العائلة", "error");
    return false;
  }

  if (!data.email) {
    showAlert("يرجى إدخال البريد الإلكتروني", "error");
    return false;
  }

  if (!isValidEmail(data.email)) {
    showAlert("يرجى إدخال بريد إلكتروني صحيح", "error");
    return false;
  }

  if (!data.password) {
    showAlert("يرجى إدخال كلمة المرور", "error");
    return false;
  }

  if (data.password.length < 6) {
    showAlert("كلمة المرور يجب أن تكون 6 أحرف على الأقل", "error");
    return false;
  }

  if (data.password !== data.confirmPassword) {
    showAlert("كلمتا المرور غير متطابقتين", "error");
    return false;
  }

  if (!data.agreeTerms) {
    showAlert("يرجى الموافقة على الشروط والأحكام", "error");
    return false;
  }

  return true;
}

// التحقق من قوة كلمة المرور
function checkPasswordStrength() {
  const password = document.getElementById("registerPassword").value;
  const strengthBar = document.getElementById("passwordStrength");
  const strengthText = document.getElementById("passwordStrengthText");

  if (!password) {
    strengthBar.className = "strength-fill";
    strengthBar.style.width = "0%";
    strengthText.textContent = "قوة كلمة المرور";
    strengthText.style.color = "var(--gray)";
    return;
  }

  let strength = 0;

  // طول كلمة المرور
  if (password.length >= 8) strength += 25;

  // أحرف كبيرة وصغيرة
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength += 25;

  // أرقام
  if (/\d/.test(password)) strength += 25;

  // رموز خاصة
  if (/[^A-Za-z0-9]/.test(password)) strength += 25;

  // تحديث المظهر المرئي
  strengthBar.style.width = strength + "%";

  if (strength < 50) {
    strengthBar.className = "strength-fill strength-weak";
    strengthText.textContent = "ضعيفة";
    strengthText.style.color = "var(--danger)";
  } else if (strength < 75) {
    strengthBar.className = "strength-fill strength-medium";
    strengthText.textContent = "متوسطة";
    strengthText.style.color = "var(--warning)";
  } else {
    strengthBar.className = "strength-fill strength-strong";
    strengthText.textContent = "قوية";
    strengthText.style.color = "var(--success)";
  }
}

// مصادقة المستخدم
function authenticateUser(email, password) {
  const users = JSON.parse(localStorage.getItem("users")) || [];

  // التحقق من وجود المستخدم الافتراضي
  if (users.length === 0) {
    createDefaultUsers();
    return authenticateUser(email, password); // إعادة المحاولة بعد إنشاء المستخدمين الافتراضيين
  }

  const user = users.find((u) => u.email === email && u.password === password);
  return user ? { ...user, password: undefined } : null;
}

// إنشاء مستخدم جديد
function createUser(data) {
  const users = JSON.parse(localStorage.getItem("users")) || [];

  // التحقق من عدم وجود البريد الإلكتروني مسبقاً
  if (users.find((u) => u.email === data.email)) {
    return null;
  }

  const newUser = {
    id: generateUserId(),
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    password: data.password, // في تطبيق حقيقي، يجب تشفير كلمة المرور
    phone: data.phone,
    joinDate: new Date().toLocaleString("ar-SA"),
    role: "user",
    address: null,
    wishlist: [],
    orders: [],
  };

  users.push(newUser);
  localStorage.setItem("users", JSON.stringify(users));

  return { ...newUser, password: undefined };
}

// إنشاء مستخدمين افتراضيين
function createDefaultUsers() {
  const defaultUsers = [
    {
      id: "user_1",
      firstName: "أحمد",
      lastName: "محمد",
      email: "user@example.com",
      password: "password123",
      phone: "0551234567",
      joinDate: new Date().toLocaleString("ar-SA"),
      role: "user",
      address: null,
      wishlist: [],
      orders: [],
    },
    {
      id: "admin_1",
      firstName: "مدير",
      lastName: "النظام",
      email: "admin@example.com",
      password: "admin123",
      phone: "0557654321",
      joinDate: new Date().toLocaleString("ar-SA"),
      role: "admin",
      address: null,
      wishlist: [],
      orders: [],
    },
  ];

  localStorage.setItem("users", JSON.stringify(defaultUsers));
}

// إنشاء معرف فريد للمستخدم
function generateUserId() {
  return "user_" + Date.now() + "_" + Math.random().toString(36).substr(2, 9);
}

// التحقق من صحة البريد الإلكتروني
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// تسجيل الخروج
function logout() {
  localStorage.removeItem("currentUser");
  showAlert("تم تسجيل الخروج بنجاح", "success");
  setTimeout(() => {
    window.location.href = "index.html";
  }, 1500);
}

// التحقق مما إذا كان المستخدم مسجلاً
function isUserLoggedIn() {
  return localStorage.getItem("currentUser") !== null;
}

// الحصول على بيانات المستخدم الحالي
function getCurrentUser() {
  const userData = localStorage.getItem("currentUser");
  return userData ? JSON.parse(userData) : null;
}

// التحقق من صلاحيات المدير
function isAdmin() {
  const user = getCurrentUser();
  return user && user.role === "admin";
}

// تحديث بيانات المستخدم
function updateUserProfile(updatedData) {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const currentUser = getCurrentUser();

  if (!currentUser) return false;

  const userIndex = users.findIndex((u) => u.id === currentUser.id);

  if (userIndex !== -1) {
    users[userIndex] = { ...users[userIndex], ...updatedData };
    localStorage.setItem("users", JSON.stringify(users));

    // تحديث بيانات المستخدم الحالي
    const updatedUser = { ...currentUser, ...updatedData };
    localStorage.setItem("currentUser", JSON.stringify(updatedUser));

    return true;
  }

  return false;
}
