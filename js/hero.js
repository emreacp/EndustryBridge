// js/hero.js - DOMContentLoaded ile güvenli yükleme
document.addEventListener('DOMContentLoaded', function() {
  // Namespace kullanarak variable conflict'i önle
  window.HeroModule = window.HeroModule || {};
  
  const HeroModule = {
    init: function() {
      const userRole = localStorage.getItem("role") || "guest";
      const usernameTarget = document.getElementById("hero-title");

      if (!usernameTarget) {
        console.warn("hero-title elementi bulunamadı");
        return;
      }

      this.loadUserData(userRole, usernameTarget);
    },

    loadUserData: function(userRole, targetElement) {
      fetch("../data/mock.json")
        .then(res => {
          if (!res.ok) {
            throw new Error(`HTTP error! status: ${res.status}`);
          }
          return res.json();
        })
        .then(data => {
          const displayName = this.getDisplayName(userRole, data);
          this.updateHeroTitle(targetElement, displayName);
        })
        .catch(err => {
          console.error("Kullanıcı bilgisi alınamadı:", err);
          this.updateHeroTitle(targetElement, "Hoş Geldiniz");
        });
    },

    getDisplayName: function(userRole, data) {
      switch(userRole) {
        case "academic":
          const academic = data.academics?.[0];
          return academic ? academic.full_name : "Akademisyen";
          
        case "sector":
          const employee = data.Sector_Employees?.[0];
          return employee ? employee.full_name : "Sektör Temsilcisi";
          
        case "tto_review":
          const ttoUser = data.tto_users?.[0];
          return ttoUser ? (ttoUser.full_name || "TTO Uzmanı") : "TTO Uzmanı";
          
        default:
          return "Ziyaretçi";
      }
    },

    updateHeroTitle: function(element, name) {
      element.style.opacity = '0';
      element.style.transition = 'opacity 0.5s ease-in-out';
      
      setTimeout(() => {
        element.textContent = `Hoş Geldiniz, ${name}`;
        element.style.opacity = '1';
      }, 100);
    }
  };

  // Modülü başlat
  HeroModule.init();
});
