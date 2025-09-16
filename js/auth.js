

// 1) Oturum bilgisi
export function getCurrentUserRole() {
  return localStorage.getItem("role") || null;
}
export function getCurrentUserId() {
  return localStorage.getItem("userId") || null;
}
export function isAuthenticated() {
  return !!getCurrentUserRole();
}

// 2) Yalın yetki koruması (opsiyonel kullanım)
export function requireRole(allowedRoles = []) {
  const role = getCurrentUserRole();
  if (!role || (allowedRoles.length && !allowedRoles.includes(role))) {
    window.location.href = "/login/login.html";
  }
}

// 3) Giriş (mock)
export function login(role, userId) {
  localStorage.setItem("role", role);
  localStorage.setItem("userId", userId);

  if (role === "sector") {
    window.location.href = "/dashboard/sector.html";
  } else if (role === "academic") {
    window.location.href = "/dashboard/academic.html";
  } else if (role === "tto") {
    window.location.href = "/dashboard/tto.html";
  } else {
    window.location.href = "/login/login.html";
  }
}
