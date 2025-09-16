const role = localStorage.getItem("role") || "guest";
const userId = localStorage.getItem("userId") || "";

const navbarHTML = `
<nav class="navbar">
  <div class="navbar-container">
    <a  class="navbar-logo">IndustryBridge</a>
    <div class="navbar-right">
      <ul class="navbar-menu">
        ${role === "guest" ? `
          <li><a href="/index.html" class="nav-link">Anasayfa</a></li>
          <li><a href="#yardim" class="nav-link">Yardım</a></li>
        ` : ""}
        ${role === "sector" ? `
          <li><a href="/dashboard/sector.html" class="nav-link">Panelim</a></li>
          <li><a href="/components/profil.html?role=sector&id=${userId}" class="nav-link">Profil</a></li>
        ` : ""}
        ${role === "academic" ? `
          <li><a href="/dashboard/academic.html" class="nav-link">Panelim</a></li>
          <li><a href="/components/profil.html?role=academic&id=${userId}" class="nav-link">Profil</a></li>
        ` : ""}
        ${role === "tto" ? `
          <li><a href="/dashboard/tto.html" class="nav-link">TTO Paneli</a></li>
          <li><a href="/components/profil.html?role=tto&id=${userId}" class="nav-link">Profil</a></li>
        ` : ""}
      </ul>
      ${role !== "guest" ? `
        <a href="/index.html" class="nav-link logout-link" onclick="logout()">Çıkış</a>
      ` : ""}
    </div>
  </div>
</nav>
`;

document.getElementById("navbar-container").innerHTML = navbarHTML;

// ✅ Burayı window'a bağlıyoruz
window.logout = function () {
  localStorage.clear();
  window.location.href = "/index.html";
};
/*emre*/